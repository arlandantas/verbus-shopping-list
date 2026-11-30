# Rules: shell, background jobs and emulators

Why: on 2026-11-29 three `until … sleep` wait loops ran for 1–3 hours. Each polled `pgrep -f "pnpm check"` (or `"playwright test"`), which matches the loop's own command line, so the exit condition never came true.

## Never
- Write `until`/`while` + `sleep` loops to wait for a job. Never `pgrep -f`/`pkill -f` a pattern that also appears in your own command line (use an exact PID or `pgrep -x`).
- Leave a poll or wait running after the job it watches is gone.

## Instead
- Run long commands (`pnpm check`, `pnpm ci:local`, e2e) with the harness' background mode and wait for its completion notice; read the output file only once it exits.
- Any wait needs a hard limit: `timeout 600 …` (or the tool's `timeout`). If you must poll, `timeout N` around the whole loop and test a file or an exact PID, not a name pattern.
- Before ending a task, list what you started (`ps -eo pid,etime,cmd | grep -E 'until |sleep |vite|firebase|playwright|vitest'`) and stop your own leftovers by PID.

## Emulators
- One agent at a time uses the emulators (ports 8080 Firestore, 9099 Auth, 4400/4500/9150 hub; `tests/support/ports.ts`). A port clash shows as a "Hook timed out" or `EADDRINUSE`: wait for the other run, do not retry in a loop.
- `pnpm test:e2e` takes no spec filter. For a subset: `pnpm exec firebase emulators:exec --only auth,firestore "playwright test <spec>"`.
- Read-only roles (reviewer) run lint, typecheck and unit only, unless told they own the emulators.
- `pnpm dev:local` and `pnpm check` under load can time out (S-002 AC3, rules `beforeAll` 10 s): re-run alone before calling it a regression.
