# Commands

- Install: `npm ci`
- Build and typecheck: `npm run build` (runs `tsc -b && vite build`)
- All tests: `npm test` (runs `vitest run`)
- One test file: `npx vitest run src/__tests__/scoring.test.ts`
- There is no lint script.

# Gotchas

- The Mode 2 round maximum includes a streak bonus, so it is 33, not 30. Use
  `MODE2_MAX_ROUND` (or `maxRoundScore`) from `src/utils/scoring.ts` instead of
  hard-coding a number.
- All localStorage access goes through the guarded helpers in
  `src/utils/storage.ts`, which swallow storage errors. Do not call
  `localStorage` directly from components or hooks.
- There is no vitest config, so tests run in the default node environment with
  no DOM. Tests that need localStorage stub it themselves with
  `vi.stubGlobal` (see `src/__tests__/storage.test.ts`).
- Question data is static JSON under `src/data/mode1` and `src/data/mode2`,
  imported in `src/data/index.ts`. There is no fetch or API.
- CI (`.github/workflows/ci.yml`) runs `npm ci`, `npm run build` and `npm test`
  on every push and pull request, so a type error fails CI even if tests pass.
