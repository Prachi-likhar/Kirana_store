# 05 API client and auth
`EXPO_PUBLIC_API_URL` base. Unwrap `{ok,data}`; typed `ApiError`. Tokens in `expo-secure-store` (never AsyncStorage for tokens). 401 TOKEN_EXPIRED -> single-flight refresh then retry once, else logout. Idempotency key from `expo-crypto` `randomUUID()` generated once per voice command. Android emulator reaches the host via `10.0.2.2`; physical device via LAN IP - document in README. Use cleartext HTTP only in dev via config plugin, never in release builds.
Types mirror `docs/API_CONTRACT.md`; ask via open-questions.md when unclear.
