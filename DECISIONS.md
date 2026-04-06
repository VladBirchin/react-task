# Technical Decisions

## 1) State boundaries
- Server state: React Query hooks from `@orders/shared`
- UI state: Zustand store for selected status filter

Why: keeps data-fetching/cache logic in shared layer and UI interaction state in app layer.

## 2) Feature architecture
- Screens use only shared repository hooks (`useOrdersQuery`, `useOrderDetailsQuery`, `useCancelOrderMutation`)
- RN screens do not call `fetch`/`axios` directly

Why: preserves architecture boundaries and keeps domain behavior reusable.

## 3) Error/loading/empty handling
- Both list and details screens handle loading, error/retry, and empty/not-found states
- Pull-to-refresh wired to query `refetch`

Why: predictable UX and explicit failure recovery path.

## 4) Test strategy
- Unit tests for screens, store, and reusable UI pieces
- Mobile coverage gate: `pnpm test:mobile-coverage`

Why: validate behavior without requiring simulator in CI/local checks.
