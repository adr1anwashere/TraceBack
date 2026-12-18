# TraceBack — Phase 0 Documentation (`DOCUMENTATION_Phase 0.md`)

> **Phase:** Phase 0 — Foundation, Tooling & Theme Architecture  
> **Status:** Completed & Verified  
> **Date:** December 18, 2026  
> **Related Docs:** [Blueprint.md](./Blueprint.md) · [ui.md](./ui.md) · [agent.md](./agent.md) · [submission requirements.md](./submission%20requirements.md)

---

## 1. Objective
Stand up a production-ready Next.js App Router + TypeScript + Tailwind CSS repository for **TraceBack** with zero-error verification gates (`typecheck`, `lint`, `test`, `build`), full Light (*Architectural Limestone*) & Dark (*Obsidian Lab*) **MIT Cardinal** design tokens, and the stylized collegiate **`T.`** brand identity.

---

## 2. Installed Stack & Tooling

| Category | Packages / Versions | Purpose |
| --- | --- | --- |
| **Core Framework** | `next@^16.5.3`, `react@^19.3.1`, `react-dom@^19.3.1` | App Router full-stack web app & serverless API routes |
| **Knowledge Graph UI** | `@xyflow/react@^13.1.0` | Interactive Prerequisite Knowledge Graph canvas |
| **Validation & AI** | `zod@^4.6.7`, `@google/genai@^3.11.1` | Strict schema contracts & server-side Gemini Flash client |
| **Icons & Styling** | `lucide-react@^1.94.0`, `tailwindcss@^4.3.5`, `@tailwindcss/postcss@^4.3.5` | Crisp editorial iconography & utility styling |
| **Quality & Testing** | `typescript@^6.0.3`, `eslint@^9.39.5`, `eslint-config-next@^16.5.3`, `vitest@^5.1.2`, `tsx@^4.23.16` | Strict typecheck, flat-config linting, unit tests, & eval CLI |

---

## 3. Files Created & Architectural Decisions

### Configuration & Hygiene
- [package.json](./package.json) — Scripts wired: `dev`, `build`, `start`, `typecheck`, `lint`, `test`, `eval`.
- [tsconfig.json](./tsconfig.json) — Strict TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`, `@/*` path alias).
- [next.config.ts](./next.config.ts) — `reactStrictMode: true`.
- [postcss.config.mjs](./postcss.config.mjs) — Tailwind v4 PostCSS plugin.
- [eslint.config.mjs](./eslint.config.mjs) — Flat ESLint config using `eslint-config-next/core-web-vitals` and `eslint-config-next/typescript`.
- [vitest.config.ts](./vitest.config.ts) — Node environment test runner with `@` alias mapped to `./src`.
- [.env.example](./.env.example) & [.gitignore](./.gitignore) — Documents `GEMINI_API_KEY` & `GEMINI_MODEL` while excluding `.env*.local` from VCS.

### MIT Cardinal Theme & Collegiate `T.` Identity
- [src/app/globals.css](./src/app/globals.css) — Defines all `--tb-*` Light (*Architectural Limestone* `#F7F6F3` / `#750014`) and Dark (*Obsidian Lab* `#0D0E10` / `#EB4C60`) CSS custom properties, `.tb-dots` notebook canvas grid, `tabular-nums` monospace utility (`.tb-mono`), and `prefers-reduced-motion` safeguards. Separates MIT Cardinal brand chrome (`--tb-accent`) from Root-Cause Signal Vermilion (`--tb-root`).
- [src/lib/theme.ts](./src/lib/theme.ts) — React 19 `useSyncExternalStore`-backed theme manager (`traceback_theme_v1` in `localStorage` + cross-tab `storage` listener) avoiding `setState`-in-`useEffect` cascading renders.
- [src/app/layout.tsx](./src/app/layout.tsx) — Loads `Inter` & `JetBrains Mono` via `next/font/google` and injects an inline pre-hydration script to prevent Light/Dark theme flash (FOUC).
- [src/app/icon.svg](./src/app/icon.svg) — Stylized collegiate slab-serif **`T.`** favicon served automatically by App Router.
- [src/components/TraceBackLogo.tsx](./src/components/TraceBackLogo.tsx) — Reusable collegiate slab-serif **`T.`** crest SVG component.
- [src/components/Header.tsx](./src/components/Header.tsx) — Sticky architectural header with collegiate `T.` mark, Biology/CS domain switcher, `Diagnostic Lab` | `Evaluation & Architecture` tabs, Reset button, and Light/Dark toggle.
- [src/app/page.tsx](./src/app/page.tsx) — Interactive Phase 0 shell verifying split-pane layout, theme switching, domain switching, and tab navigation.
- [src/engine/__tests__/sanity.test.ts](./src/engine/__tests__/sanity.test.ts) — Baseline Vitest test confirming Node test harness works cleanly.

---

## 4. Issues Encountered & Resolutions
- **React 19 Lint Rule (`react-hooks/set-state-in-effect`):** Initial `useEffect` hydration of theme state in `src/app/page.tsx` triggered `eslint-plugin-react-hooks`'s strict cascading-render rule.
  - **Fix:** Refactored `src/lib/theme.ts` to expose `subscribeTheme`, `getInitialTheme`, and `getServerTheme`, consumed via `useSyncExternalStore` in `src/app/page.tsx`. Eliminated the effect entirely with zero hydration mismatch and zero lint errors.

---

## 5. Verification Gate Results

| Check | Command | Result |
| --- | --- | --- |
| TypeScript | `npm run typecheck` | **PASS** (0 errors) |
| ESLint | `npm run lint` | **PASS** (0 errors, 0 warnings) |
| Unit Tests | `npm test` | **PASS** (1/1 tests passed) |
| Production Build | `npm run build` | **PASS** (Next.js 16.5.3 Turbopack; `/`, `/_not-found`, `/icon.svg` prerendered) |

---

## 6. Next Phase Handoff
- **Phase 1:** Define strict Zod ontology schemas (`src/engine/types.ts`), author the 6-node branching **Biology (Enzyme Kinetics)** and **CS (Recursion & Call Stacks)** prerequisite DAGs, add 4 one-click judge demo presets, and verify DAG integrity via Vitest.
