# 01 Folder structure (create exactly)
```
frontend/app/
  app.config.ts  eas.json  package.json  tsconfig.json  babel.config.js  .env.example  README.md
  assets/ icons, splash, fonts
  src/
    app/ (Expo Router routes)  _layout.tsx  (auth)/login.tsx  (owner)/{index,inventory,sales,purchases,khata,employees,finance,insights,notifications,settings}.tsx  (employee)/home.tsx  assistant.tsx
    api/       client.ts, types.ts (mirror of API_CONTRACT), endpoints/*.ts
    auth/      AuthProvider.tsx, secureStore.ts, RoleGate.tsx
    i18n/      index.ts, locales/{hi,hinglish,en,mr,gu,bn,ta,te}.json
    voice/     FloatingMic.tsx, useRecorder.ts, useSilenceDetect.ts, Waveform.tsx, TranscriptSheet.tsx, ConfirmCard.tsx, ClarifySheet.tsx, tts.ts, VoiceProvider.tsx, voiceMachine.ts
    components/ ui/ (Button, Card, BottomSheet, Table, Toast, EmptyState, ErrorBanner, BigNumber) charts/
    features/  dashboard/ inventory/ sales/ purchases/ khata/ employees/ finance/ insights/ notifications/ settings/ employee-home/
    lib/       format.ts, date.ts, permissions.ts
  __tests__/
```
