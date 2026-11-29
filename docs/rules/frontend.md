# Rules: front-end

- Mobile-first; touch targets ≥48px; high contrast; market mode usable one-handed, no forms.
- Optimistic updates; the UI never waits for the network. Show a discreet offline indicator.
- All user-visible strings live in `src/strings/` (pt-BR is the source and the type; ADR-0039). After S-150 import them from `@/strings`; after S-152 every new string ships with en and es in the same commit. Item/category data stays pt-BR.
- Service worker + manifest changes need a PWA E2E check (manifest, active SW, offline reload) in the story's acceptance criteria (ADR-0006; Lighthouse 12 dropped the PWA category).
- Components ≤300 lines; one screen per folder under `src/screens/`.
