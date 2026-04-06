# Context

Orders demo monorepo with three apps:
- `apps/api-mock` - local mock backend
- `apps/web` - reference implementation
- `apps/mobile-rn` - React Native client

## Goal
Implement Orders flow in React Native using shared data/business layer from `packages/shared`.

## Local Run
```bash
pnpm install
pnpm dev:api
pnpm dev:rn
pnpm --filter @orders/mobile-rn android
# or
pnpm --filter @orders/mobile-rn ios
```

## Test Commands
```bash
pnpm test:mobile-coverage
pnpm typecheck
```

## Auth / Credentials
No authentication is required in this assignment.
