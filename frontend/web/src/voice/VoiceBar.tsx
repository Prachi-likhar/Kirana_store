import { useRef, useState } from 'react';
import { Mic, MicOff, Send, Check, X, RotateCcw } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '../api/client';
import type { VoiceInterpretResponse } from '../api/types';
import { useAuth } from '../auth/AuthProvider';
import { Button } from '../components/ui/Button';

interface BrowserSpeechRecognition {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function getSpeechRecognitionCtor(): (new () => BrowserSpeechRecognition) | null {
  const w = window as unknown as Record<string, unknown>;
  return (w.SpeechRecognition || w.webkitSpeechRecognition || null) as
    | (new () => BrowserSpeechRecognition)
    | null;
}

export function VoiceBar() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<VoiceInterpretResponse | null>(null);
  const [executedId, setExecutedId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const speechRef = useRef<BrowserSpeechRecognition | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  async function interpretText(text: string) {
    if (!text.trim()) return;
    setBusy(true);
    setStatusMsg(null);
    try {
      const res = await apiRequest<VoiceInterpretResponse>('/voice/interpret', {
        method: 'POST',
        body: JSON.stringify({
          transcript: text.trim(),
          idempotencyKey: crypto.randomUUID(),
          locale: user?.language || 'hi',
        }),
      });
      setPending(res.data);
      setStatusMsg(res.data.spokenText);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Failed to interpret');
    } finally {
      setBusy(false);
    }
  }

  async function toggleMic() {
    if (recording) {
      speechRef.current?.stop();
      recorderRef.current?.stop();
      setRecording(false);
      return;
    }

    // Prefer Chrome/Edge built-in Web Speech API so mic works locally without external STT keys
    const SpeechCtor = getSpeechRecognitionCtor();
    if (SpeechCtor) {
      const rec = new SpeechCtor();
      const langMap: Record<string, string> = {
        hi: 'hi-IN',
        hinglish: 'hi-IN',
        en: 'en-IN',
        mr: 'mr-IN',
        gu: 'gu-IN',
        bn: 'bn-IN',
        ta: 'ta-IN',
        te: 'te-IN',
      };
      rec.lang = langMap[user?.language || 'hi'] || 'hi-IN';
      rec.interimResults = false;
      rec.maxAlternatives = 1;

      rec.onresult = async (event) => {
        const spoken = event.results?.[0]?.[0]?.transcript || '';
        setRecording(false);
        if (spoken.trim()) {
          setTranscript(spoken);
          await interpretText(spoken);
        } else {
          setStatusMsg(t('voice.tapToSpeak'));
        }
      };

      rec.onerror = (ev) => {
        setRecording(false);
        setStatusMsg(
          ev.error === 'not-allowed'
            ? 'Microphone permission denied. Allow mic access or type below.'
            : `Mic error (${ev.error}). You can type your command below.`,
        );
      };

      rec.onend = () => {
        setRecording(false);
      };

      speechRef.current = rec;
      setStatusMsg(null);
      setRecording(true);
      rec.start();
      return;
    }

    // Fallback to MediaRecorder -> /voice/transcribe if SpeechRecognition is unavailable
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4';
      const rec = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];

      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      rec.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        const blob = new Blob(chunksRef.current, { type: mimeType });
        const form = new FormData();
        form.append('audio', blob, 'voice.webm');
        form.append('languageHint', user?.language || 'hi');
        setBusy(true);
        try {
          const sttRes = await apiRequest<{ transcript: string; empty?: boolean }>('/voice/transcribe', {
            method: 'POST',
            body: form,
          });
          if (sttRes.data.empty || !sttRes.data.transcript) {
            setStatusMsg(t('voice.tapToSpeak'));
          } else {
            setTranscript(sttRes.data.transcript);
            await interpretText(sttRes.data.transcript);
          }
        } catch (err) {
          setStatusMsg(err instanceof Error ? err.message : 'Mic transcription error');
        } finally {
          setBusy(false);
        }
      };

      recorderRef.current = rec;
      rec.start();
      setRecording(true);
    } catch {
      setStatusMsg('Microphone permission denied or unavailable.');
    }
  }

  async function handleConfirm() {
    if (!pending) return;
    setBusy(true);
    try {
      const res = await apiRequest<{ voiceCommandId: string; spokenText: string }>(
        `/voice/${pending.voiceCommandId}/confirm`,
        { method: 'POST', body: JSON.stringify({ locale: user?.language || 'hi' }) },
      );
      setExecutedId(res.data.voiceCommandId);
      setStatusMsg(res.data.spokenText);
      setPending(null);
      setTranscript('');
      await queryClient.invalidateQueries();
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Confirmation failed');
    } finally {
      setBusy(false);
    }
  }

  async function handleCancel() {
    if (!pending) return;
    await apiRequest(`/voice/${pending.voiceCommandId}/cancel`, { method: 'POST' });
    setPending(null);
    setStatusMsg(null);
  }

  async function handleUndo() {
    if (!executedId) return;
    setBusy(true);
    try {
      const res = await apiRequest<{ spokenText: string }>(`/voice/${executedId}/undo`, {
        method: 'POST',
      });
      setStatusMsg(res.data.spokenText);
      setExecutedId(null);
      await queryClient.invalidateQueries();
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur">
      <div className="mx-auto max-w-4xl space-y-2">
        {pending && (
          <div className="rounded-xl border border-brand-600/30 bg-brand-50 p-3">
            <div className="font-bold text-slate-900">{pending.card.title}</div>
            <div className="mt-1 text-sm text-slate-700">{pending.spokenText}</div>
            {pending.clarifications.map((c) => (
              <div key={c.id} className="mt-2">
                <div className="text-xs font-semibold text-slate-600">{c.question}</div>
                <div className="mt-1 flex flex-wrap gap-2">
                  {c.options.map((opt) => (
                    <Button
                      key={opt.value}
                      variant="secondary"
                      className="text-sm"
                      onClick={() =>
                        interpretText(
                          c.kind === 'create_entity'
                            ? `add product ${opt.value}`
                            : `${transcript} ${opt.label}`,
                        )
                      }
                    >
                      {opt.label} {opt.hint ? `(${opt.hint})` : ''}
                    </Button>
                  ))}
                </div>
              </div>
            ))}
            {pending.requiresConfirmation && (
              <div className="mt-3 flex gap-2">
                <Button onClick={handleConfirm} disabled={busy} className="flex-1">
                  <Check className="h-5 w-5" /> {t('voice.confirm')}
                </Button>
                <Button variant="secondary" onClick={handleCancel} disabled={busy}>
                  <X className="h-5 w-5" /> {t('voice.cancel')}
                </Button>
              </div>
            )}
          </div>
        )}

        {statusMsg && !pending && (
          <div className="flex items-center justify-between rounded-xl bg-slate-100 px-3 py-2 text-sm text-slate-800">
            <span>{statusMsg}</span>
            {executedId && (
              <Button variant="ghost" className="min-h-[36px] px-2 text-brand-700" onClick={handleUndo}>
                <RotateCcw className="h-4 w-4" /> {t('voice.undo')}
              </Button>
            )}
          </div>
        )}

        <form
          className="flex items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            interpretText(transcript);
          }}
        >
          <input
            type="text"
            value={transcript}
            onChange={(e) => setTranscript(e.target.value)}
            placeholder={recording ? t('voice.listening') : t('voice.typeCommand')}
            className="min-h-[48px] flex-1 rounded-xl border border-slate-300 px-3 text-base focus:border-brand-700 focus:outline-none"
          />
          <Button type="submit" variant="secondary" disabled={busy || !transcript.trim()} aria-label="Send">
            <Send className="h-5 w-5" />
          </Button>
          <Button
            type="button"
            variant={recording ? 'danger' : 'primary'}
            onClick={toggleMic}
            disabled={busy}
            aria-label={t('voice.tapToSpeak')}
          >
            {recording ? <MicOff className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
          </Button>
        </form>
      </div>
    </div>
  );
}
