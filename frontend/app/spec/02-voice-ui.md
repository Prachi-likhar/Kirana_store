# 02 Voice UI (native)
## FloatingMic
Fixed bottom-center above the tab bar (thumb zone), >= 72 dp, rendered in the root layout so it is on EVERY authenticated screen; respects keyboard and safe areas. States: idle, permission, listening, processing, error. Tap to start; tap again OR 1.5 s silence to stop. Pulsing ring (Reanimated, disabled if reduce-motion), waveform driven by metering, text "सुन रहा हूँ…" (translated).
## Recording
Request `RECORD_AUDIO` permission only on first tap with a plain-language rationale. Record mono AAC/m4a (or what the chosen module supports; check web-research) at 16 kHz if possible to keep upload small and fast. Silence detection from the metering level: calibrate noise floor in the first 300 ms, stop after 1.5 s below threshold AFTER speech was heard, hard stop at 30 s. Request audio focus; release the recorder on stop/unmount; handle app backgrounding (stop and discard).
## Flow (same state machine as web, copy the transitions)
idle -> listening -> uploading(`POST /voice/transcribe` multipart field `audio`) -> editingTranscript -> interpreting -> (needsClarification <-> interpreting) -> awaitingConfirmation -> executing -> done(undo 60 s) | answered | error.
Sheets: Transcript (editable, send / retry), Clarify (big option buttons with phone last-4 for people, quantity numeric keypad for vague qty, "नया बनाएँ"), Confirm card (summary + resolved dates + warnings + ✅ हाँ / ✏️ बदलें / ❌ रद्द, read aloud), Result with 60 s undo, Query answer (spoken + table/chart).
## TTS
`expo-speech` with language tags hi-IN/mr-IN/gu-IN/bn-IN/ta-IN/te-IN/en-IN; check installed voices (`getAvailableVoicesAsync`); if none, show text and try `/voice/tts` audio, else silent text. Stop speech when the user taps the mic. Mute toggle in the header.
## Failure handling (all required)
Permission denied -> plain message + "Open settings" button + typing box. Empty transcript -> "आवाज़ साफ़ नहीं आई, दोबारा बोलिए" + retry. Offline / STT_FAILED / LLM_FAILED -> plain error, keep input, typing fallback. 409 DUPLICATE_COMMAND -> warning with force option. INSUFFICIENT_STOCK -> show available stock and ask to adjust. FORBIDDEN_ROLE -> polite refusal, no data. Low confidence -> editable transcript only.
