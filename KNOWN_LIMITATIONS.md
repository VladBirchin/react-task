# Known Limitations

- Storage adapter currently uses in-memory implementation by default (`appStorage`), so filter persistence resets after full app restart unless MMKV adapter is plugged in.
- UI is intentionally simple (assignment focus is behavior/architecture, not design polish).
- Real-device end-to-end flow depends on local network/API availability (`apps/api-mock`).
- No E2E tests included; validation is covered by unit tests and manual run flow.
