# 02 Voice UI (the heart of the web app)
## MicButton
Fixed bottom-center (thumb zone), 72 px+, on every authenticated screen, safe-area aware, never hidden behind the keyboard. States: idle, requesting-permission, listening, processing, error. Tap to start; tap again OR 1.5 s of silence to stop. While listening: pulsing ring + live waveform + text "सुन रहा हूँ…" (translated per language).
## Recording
`navigator.mediaDevices.getUserMedia({audio:{noiseSuppression:true, echoCancellation:true, autoGainControl:true, channelCount:1}})`, `MediaRecorder` with best supported mime (`audio/webm;codecs=opus` -> `audio/mp4` fallback for Safari). Silence detection with Web Audio `AnalyserNode` (RMS threshold with auto-calibration to the first 300 ms noise floor, because the shop is noisy; stop after 1.5 s below threshold AFTER speech was detected; hard stop at 30 s). Never record before the user taps. Release tracks on stop.
## State machine (`voiceMachine.ts`, explicit states, unit-tested)
idle -> listening -> uploading(transcribe) -> editingTranscript -> interpreting -> (needsClarification <-> interpreting) -> awaitingConfirmation -> executing -> done(undo 60 s) | answered | error.
## Screens/sheets
1. Transcript sheet: editable text field with the transcript, buttons "भेजें" (send) and "फिर बोलें" (retry). Show original script as heard.
2. Clarification sheet: big tappable option buttons ("चीनी" / "चना"; people with "मोबाइल ...1234"), quantity input for vague quantities, "नया बनाएँ" for unknown entities.
3. Confirm card: summary lines + resolved date on each line + warnings. Buttons: ✅ हाँ / ✏️ बदलें / ❌ रद्द. Auto-read aloud (`spokenText`). Disabled double-tap (send the same idempotencyKey).
4. Result: toast/card with `spokenText` ("हो गया। चावल का स्टॉक अब 45 किलो है।"), 60 s countdown "वापस करें" (undo) button -> `/voice/:id/undo`.
5. Query answer: spoken text + `table`/`chart` from the response rendered with Recharts.
## TTS
Default: `speechSynthesis` with a voice matching the language (hi-IN, mr-IN, gu-IN, bn-IN, ta-IN, te-IN, en-IN). If no matching voice is installed, show the text and (if backend `/voice/tts` returns audio) play that. A speaker/mute toggle in the header. Do not block the UI waiting on speech.
## Failure handling (all must exist)
Mic permission denied -> plain message + how to enable + typing box (same `/voice/interpret`). Empty transcript -> "आवाज़ साफ़ नहीं आई, दोबारा बोलिए" + retry button. Offline/STT/LLM error -> plain error, KEEP the input text, offer typing fallback. 409 DUPLICATE_COMMAND -> warning sheet "अभी यही जोड़ा था - फिर जोड़ें?" with force option. INSUFFICIENT_STOCK -> show available stock, ask to adjust quantity. FORBIDDEN_ROLE -> polite refusal, no data. Low confidence -> editable transcript, never confirm automatically.
