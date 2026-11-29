# 01 Folder structure (create exactly)
```
frontend/web/
  index.html  vite.config.ts  tsconfig.json  tailwind.config.ts  postcss.config.js  .env.example  Dockerfile  nginx.conf
  public/  icons/ manifest (via vite-plugin-pwa)
  src/
    main.tsx  App.tsx  routes.tsx
    api/       client.ts (fetch wrapper, envelope unwrap, refresh-on-401), types.ts (mirror of API_CONTRACT), endpoints/*.ts
    auth/      AuthProvider.tsx, useAuth.ts, RequireRole.tsx
    i18n/      index.ts, locales/{hi,hinglish,en,mr,gu,bn,ta,te}.json   (identical key sets - add a test)
    voice/     MicButton.tsx, useRecorder.ts, useSilenceDetect.ts, Waveform.tsx, TranscriptEditor.tsx, ConfirmCard.tsx, ClarifyOptions.tsx, tts.ts, VoiceProvider.tsx, voiceMachine.ts
    components/ ui/ (Button, Card, Sheet, Table, Toast, EmptyState, ErrorBanner, BigNumber)  charts/ (BarChartCard, LineChartCard)
    features/  dashboard/ inventory/ sales/ purchases/ khata/ employees/ finance/ insights/ notifications/ assistant/ settings/ employee-home/
    lib/       format.ts (paise->rupee, Indian digit grouping, qty), date.ts, a11y.ts
    styles/    index.css
  tests/       unit/ components/ e2e/
```
