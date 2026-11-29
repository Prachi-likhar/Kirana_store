# Decisions (frontend/app)
Format: date | question | decision | reason | source URL | exact versions pinned

| Date | Question | Decision | Reason | Source URL | Versions |
| :--- | :--- | :--- | :--- | :--- | :--- |
| 2026-11-29 | Which Expo audio module to use (`expo-av` vs `expo-audio`)? | Use `expo-audio` (and `expo-speech` for TTS). | `expo-av` is deprecated and removed in newer Expo SDKs; `expo-audio` is the modern lightweight cross-platform replacement. | https://docs.expo.dev/versions/latest/sdk/audio/ | `expo-audio`: `~0.3.5`, `expo-speech`: `~13.0.1` |
| 2026-11-29 | Which navigation library to use? | Use Expo Router (`expo-router`) with `src/app/` file-based routes. | Declarative stack/tab layouts, automatic deep linking, and role-based route groups `(auth)`, `(owner)`, `(employee)`. | https://docs.expo.dev/router/introduction/ | `expo-router`: `~4.0.17` |
