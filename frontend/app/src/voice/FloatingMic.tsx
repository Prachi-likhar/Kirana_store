import { useState } from 'react';
import { View, Text, TextInput, StyleSheet } from 'react-native';
import { AudioModule, RecordingPresets, useAudioRecorder } from 'expo-audio';
import * as Speech from 'expo-speech';
import { useTranslation } from 'react-i18next';
import { apiRequest } from '../api/client';
import type { VoiceInterpretResponse } from '../api/types';
import { useAuth } from '../auth/AuthProvider';
import { Button } from '../components/ui/Button';

export function FloatingMic() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const [recording, setRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [pending, setPending] = useState<VoiceInterpretResponse | null>(null);
  const [executedId, setExecutedId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  function speak(text: string) {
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
    Speech.speak(text, { language: langMap[user?.language || 'hi'] || 'hi-IN' });
  }

  async function interpretText(text: string) {
    if (!text.trim()) return;
    try {
      const idempotencyKey = `${Date.now()}-${Math.random().toString(16).slice(2, 10)}-0000-0000-000000000000`.slice(0, 36);
      const res = await apiRequest<VoiceInterpretResponse>('/voice/interpret', {
        method: 'POST',
        body: JSON.stringify({
          transcript: text.trim(),
          idempotencyKey,
          locale: user?.language || 'hi',
        }),
      });
      setPending(res.data);
      setStatusMsg(res.data.spokenText);
      speak(res.data.spokenText);
    } catch (err) {
      setStatusMsg(err instanceof Error ? err.message : 'Failed to interpret');
    }
  }

  async function toggleMic() {
    if (recording) {
      await recorder.stop();
      setRecording(false);
      if (recorder.uri) {
        const form = new FormData();
        form.append('audio', { uri: recorder.uri, name: 'voice.m4a', type: 'audio/m4a' } as unknown as Blob);
        form.append('languageHint', user?.language || 'hi');
        try {
          const res = await apiRequest<{ transcript: string; empty?: boolean }>('/voice/transcribe', {
            method: 'POST',
            body: form,
          });
          if (res.data.transcript && !res.data.empty) {
            setTranscript(res.data.transcript);
            await interpretText(res.data.transcript);
          } else {
            setStatusMsg(t('voice.tapToSpeak'));
          }
        } catch (err) {
          setStatusMsg(err instanceof Error ? err.message : 'STT failed');
        }
      }
      return;
    }

    const perm = await AudioModule.requestRecordingPermissionsAsync();
    if (!perm.granted) {
      setStatusMsg('Microphone permission denied. Please type your command.');
      return;
    }
    await recorder.prepareToRecordAsync();
    recorder.record();
    setRecording(true);
  }

  async function confirm() {
    if (!pending) return;
    const res = await apiRequest<{ voiceCommandId: string; spokenText: string }>(
      `/voice/${pending.voiceCommandId}/confirm`,
      { method: 'POST', body: JSON.stringify({ locale: user?.language || 'hi' }) },
    );
    setExecutedId(res.data.voiceCommandId);
    setStatusMsg(res.data.spokenText);
    speak(res.data.spokenText);
    setPending(null);
    setTranscript('');
  }

  async function undo() {
    if (!executedId) return;
    const res = await apiRequest<{ spokenText: string }>(`/voice/${executedId}/undo`, {
      method: 'POST',
    });
    setStatusMsg(res.data.spokenText);
    speak(res.data.spokenText);
    setExecutedId(null);
  }

  return (
    <View style={styles.container}>
      {pending ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>{pending.card.title}</Text>
          <Text style={styles.statusText}>{pending.spokenText}</Text>
          {pending.requiresConfirmation ? (
            <View style={styles.row}>
              <View style={styles.flex1}>
                <Button title={t('voice.confirm')} onPress={confirm} />
              </View>
              <Button title={t('voice.cancel')} variant="secondary" onPress={() => setPending(null)} />
            </View>
          ) : null}
        </View>
      ) : null}

      {statusMsg && !pending ? (
        <View style={styles.statusRow}>
          <Text style={styles.statusText}>{statusMsg}</Text>
          {executedId ? <Button title={t('voice.undo')} variant="secondary" onPress={undo} /> : null}
        </View>
      ) : null}

      <View style={styles.row}>
        <TextInput
          value={transcript}
          onChangeText={setTranscript}
          placeholder={recording ? t('voice.listening') : t('voice.typeCommand')}
          style={styles.input}
          onSubmitEditing={() => interpretText(transcript)}
        />
        <Button
          title={recording ? 'Stop' : 'Mic'}
          variant={recording ? 'danger' : 'primary'}
          onPress={toggleMic}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    backgroundColor: '#ffffff',
    padding: 12,
    gap: 8,
  },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  flex1: { flex: 1 },
  input: {
    flex: 1,
    minHeight: 56,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 16,
  },
  card: {
    backgroundColor: '#f0fdfa',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#0d9488',
    gap: 8,
  },
  cardTitle: { fontSize: 16, fontWeight: '700', color: '#0f172a' },
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  statusText: { fontSize: 14, color: '#334155', flex: 1 },
});
