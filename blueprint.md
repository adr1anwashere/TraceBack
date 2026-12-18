# TraceBack — Production Development Blueprint (`Blueprint.md`)

> **Hackathon:** ConstructEd 2026 · **Submission Deadline:** December 29, 2026 @ 12:45 PM GMT+7  
> **Target Code Freeze:** December 26, 2026 *(48-hour safety buffer for QA, demo video, and Devpost write-up)*  
> **Companion Docs:** [agent.md](./agent.md) · [ui.md](./ui.md) · [submission requirements.md](./submission%20requirements.md)  
> **UI/UX Design Skill:** Impeccable (`.agent/skills/impeccable/SKILL.md`, `Operate` mode)  
> **Mandatory Phase Documentation:** Every completed phase MUST produce `DOCUMENTATION_Phase X.md` (`DOCUMENTATION_Phase 0.md` through `DOCUMENTATION_Phase 7.md`) at the workspace root before advancing.

---

## 1. Strategic Alignment With Judging Rubric

| Criterion | Weight | Engineering & Product Lever |
| --- | :---: | --- |
| **Clarity & Significance of Educational Problem** | **30%** | Targets the exact hackathon thesis (*high grades/right answers masking broken upstream prerequisites*) with crystal-clear framing from the first 5 seconds of the app and video. |
| **Creativity & Originality** | **25%** | Backward Prerequisite-DAG bisection (*"git bisect for your mental model"*) + interactive **Visual Repair Micro-Labs** that run and break the student's own faulty rule. |
| **Quality of Solution or Prototype** | **25%** | Zero-login Next.js + React Flow app deployed on Vercel, MIT Cardinal editorial identity (Light/Dark), deterministic core, and unbreakable API fallback. |
| **Depth of Evaluation & Planning** | **20%** | Reproducible 60-trace benchmark (`npm run eval`) comparing TraceBack vs. a Vanilla LLM baseline, rendered transparently in an in-app **Evaluation & Architecture** dashboard. |

---

## Phase 0 — Project Scaffold, Tooling & Theme Architecture *(Dec 18)*

**Objective:** Stand up a clean, production-grade Next.js + TypeScript repository with CI-ready scripts, the MIT Cardinal Light/Dark theme system, and the collegiate `T.` brand identity.

### Tasks & Deliverables
1. **Scaffold Next.js App Router (TypeScript + Tailwind CSS):**
   - Enable `strict: true` in `tsconfig.json`.
   - Install `@xyflow/react`, `zod`, `@google/genai`, `lucide-react`, `vitest`, `tsx`.
   - Wire `package.json` scripts: `dev`, `build`, `start`, `typecheck`, `lint`, `test`, `eval`.
2. **Environment & Repo Hygiene:**
   - Create `.env.example` (`GEMINI_API_KEY=`, `GEMINI_MODEL=gemini-2.5-flash`).
   - Verify `.gitignore` excludes `.env.local`, `.next`, `node_modules`.
3. **Theme System & Collegiate Brand Mark ([ui.md](./ui.md)):**
   - Define full `--tb-*` Light (*Architectural Limestone*) and Dark (*Obsidian Lab*) custom properties + `.tb-dots` canvas utility + `prefers-reduced-motion` rules in `src/app/globals.css`.
   - Add inline pre-hydration theme script in `src/app/layout.tsx` (prevents white flash when reloading in Dark Mode) + Google Fonts (`Inter` + `JetBrains Mono`) + collegiate `T.` SVG favicon.
   - Build `src/components/TraceBackLogo.tsx` (stylized collegiate slab-serif `T.` SVG crest) and `src/components/Header.tsx` (logo, domain switcher, `Diagnostic Lab` | `Evaluation & Architecture` tabs, Reset, Light/Dark toggle).

### Phase 0 Exit Gate ✅
- `npm run typecheck`, `npm run lint`, `npm test`, and `npm run build` succeed with zero errors.
- Local dev server renders header + Light/Dark toggle with persistent `localStorage` theme and crisp `T.` monogram.
- Phase documentation written: [DOCUMENTATION_Phase 0.md](./DOCUMENTATION_Phase%200.md).

---

## Phase 1 — Knowledge Graph Ontologies & Misconception Catalogs *(Dec 19)*

**Objective:** Author the explicit Knowledge System schemas and curate two branching, pedagogically grounded STEM Prerequisite DAGs.

### Tasks & Deliverables
1. **Typed Ontology Contracts (`src/engine/types.ts`):**
   - Zod schemas for `DomainOntology`, `ConceptNode`, `PrerequisiteEdge`, `MisconceptionEntry`, `DiagnosticProbe`, `TransferChallenge`, `NodeBelief`, `TraceLogEntry`, and `SessionState`.
2. **Biology Ontology (`src/data/ontologies/biology.ts`) — *Enzyme Kinetics & Inhibition* (6 branching nodes):**
   - **Tier 0 (Surface Target):** `competitive_inhibition` *(Excess [S] overcomes inhibitor to restore Vmax)*
   - **Tier 1 (Parallel Branch):** `michaelis_menten_curve` *(Hyperbolic velocity plateau, Km & Vmax)* | `reversible_binding` *(Non-covalent E + S ⇌ ES equilibrium)*
   - **Tier 2 (Core Mechanism):** `active_site_saturation` *(Finite enzyme sites cap peak throughput)* | `allosteric_modulation` *(Non-competitive binding lowers effective Vmax)*
   - **Tier 3 (Foundation):** `catalyst_conservation` *(Enzymes accelerate reactions without being consumed)*
   - Each node defines: formal definition, 2–3 real Bio/Biochem misconceptions (with faulty mental rules & keyword signatures), a counterfactual stress-test/upstream probe, and a micro-lab link.
3. **CS Ontology (`src/data/ontologies/cs.ts`) — *Recursion & Call Stacks* (6 branching nodes):**
   - **Tier 0 (Surface Target):** `recursive_tracing` *(Correctly unwinding nested return values)*
   - **Tier 1 (Parallel Branch):** `base_case_winding` *(Termination condition stops descent & triggers return)* | `return_value_passing` *(Returned expression replaces suspended call site)*
   - **Tier 2 (Core Mechanism):** `per_frame_stack_scope` *(Each call allocates isolated local variables on the call stack)* | `stack_overflow_bounds` *(Unbounded frame growth exhausts stack memory)*
   - **Tier 3 (Foundation):** `function_invocation` *(Caller pauses execution until callee returns)*
4. **1-Click Judge Presets (`src/data/demoPresets.ts`):**
   - 4 polished presets (2 Biology, 2 CS) demonstrating realistic *"correct final answer, hidden upstream misconception"* cases.

### Phase 1 Exit Gate
- Write `src/engine/__tests__/ontology.test.ts`: asserts both DAGs have zero cycles, every edge references valid nodes, every misconception ID is unique, and all demo presets reference valid ontology IDs.
- Write `DOCUMENTATION_Phase 1.md`.

---

## Phase 2 — Deterministic Diagnostic Engine *(Dec 20)*

**Objective:** Implement the pure-TypeScript graph algorithms and Bayesian belief propagation (*zero LLM calls, 100% deterministic & unit-tested*).

### Tasks & Deliverables
1. **DAG Utilities (`src/engine/dagUtils.ts`):**
   - Topological sort, cycle detection, ancestor/descendant lookup, shortest upstream path extraction (`surface → intermediate → root`).
2. **Bayesian Belief Engine (`src/engine/beliefEngine.ts`):**
   - `initDomainBeliefs(ontology)` → initializes each node at prior `0.50` (`unvisited`).
   - `applyDiagnosticEvidence(beliefs, ontology, evidence)` → updates target node posterior using bounded Bayes rule; propagates mild suspicion upstream to unmet prerequisites when a surface concept fails, and lifts confidence on verified foundations.
   - `propagateMasteryRipple(beliefs, ontology, rootNodeId, tracePath)` → upon passing Stage 04 Transfer Check, marks root repaired (`0.94`) and cascades recovery upward along the traced path.
3. **Backward Bisection & Info-Gain Probe Selector (`src/engine/probeSelector.ts`):**
   - Scores candidate upstream prerequisite nodes by expected entropy reduction (`H(node)` weighted by downstream dependency count) so diagnosis converges in **2–3 probes** rather than linear scanning.
   - Clean stopping rule: isolates `rootCauseNodeId` when a node's mastery drops `< 0.30` and all its direct prerequisites are verified (`>= 0.70`) or it is a foundation node.
4. **Deterministic Fallback Classifier (`src/engine/fallbackClassifier.ts`):**
   - Normalized text tokenizer + negation-aware pattern/keyword matcher against each node's `MisconceptionEntry` catalog + mastery phrase detector; extracts exact evidence quote span from the student's text.

### Phase 2 Exit Gate
- `src/engine/__tests__/engine.test.ts` passes 100% in Vitest:
  - Verifies Biology & CS root-cause isolation converges in `<= 3` probes.
  - Verifies true-mastery responses do NOT falsely trigger root-cause errors.
  - Verifies `propagateMasteryRipple` turns the full traced path green.
- Write `DOCUMENTATION_Phase 2.md`.

---

## Phase 3 — Constrained Gemini Classifier API Route *(Dec 21)*

**Objective:** Build the server-side Gemini Flash classification endpoint with strict Zod validation, timeout guards, rate limiting, and seamless fallback.

### Tasks & Deliverables
1. **Server-Side Gemini Client (`src/lib/gemini.ts`):**
   - Uses `@google/genai` with `responseMimeType: "application/json"` and a tight system instruction restricting the model to the target node's exact `candidateMisconceptions[]` IDs.
   - Enforces a `6000ms` `AbortController` timeout.
2. **Rate Limiter (`src/lib/rateLimit.ts`):**
   - Lightweight in-memory sliding-window limiter (`30 req/min/IP`) protecting API quota during judging; overflows smoothly into fallback mode.
3. **API Route (`src/app/api/classify/route.ts`):**
   - Validates input with `ClassifyRequestSchema`.
   - Calls Gemini Flash when `GEMINI_API_KEY` is present and within rate limit; validates output with `ClassifyResultSchema` and checks `matchedMisconceptionId` membership in the ontology.
   - Falls back transparently to `fallbackClassifier.ts` on missing key, timeout, schema mismatch, or API error—returning `{ mode: "live" | "fallback", model, latencyMs, result }`.

### Phase 3 Exit Gate
- Verified both **with** a valid `GEMINI_API_KEY` (`mode: "live"`) and **without** a key (`mode: "fallback"`), confirming identical schema compliance and `< 1.5s` typical latency.
- Write `DOCUMENTATION_Phase 3.md`.

---

## Phase 4 — Core Split-Pane Diagnostic Lab & React Flow Graph *(Dec 22–23)*

**Objective:** Assemble the complete interactive split-pane application following [ui.md](./ui.md) with real-time React Flow visualization and `localStorage` session persistence.

### Tasks & Deliverables
1. **Session Store & Persistence (`src/lib/storage.ts`):**
   - Versioned `localStorage` hook (`traceback_session_v1`) with Zod recovery and clean Reset action.
2. **Guided Demo Onboarding (`src/components/GuidedDemoStrip.tsx`):**
   - Dismissible strip with 1-click Biology & CS judge presets that pre-populate realistic reasoning and immediately kick off the trace.
3. **Left Pane — 4-Stage Diagnostic Workspace:**
   - `StepperBar.tsx`: Interactive `01 Stress Test` → `02 Root-Cause Trace` → `03 Visual Repair Lab` → `04 Transfer Check` indicator.
   - `StressTestCard.tsx`: MIT Cardinal `4px` left border, `Final Answer: Correct ✓` + `Mental Model: Unverified` pills, counterfactual twist prompt, reasoning textarea, sample quick-fill chips, and inline classification shimmer.
   - `RootTraceCard.tsx`: Highlighted evidence quote, matched misconception + confidence %, monospace engine routing line, interactive upstream probe options, and the Signal Vermilion **Root Misconception Isolated** card.
   - `TransferCheckCard.tsx`: Novel transfer verification question + post-repair trace breadcrumb (`Surface → Upstream Root → Visual Lab → Repaired ✓`).
4. **Right Pane — Live React Flow Concept Map:**
   - `ConceptMapPane.tsx`: Branching 6-node hierarchical layout on `--tb-dot` background, fit-view & zoom controls, status legend, and animated dashed Signal Vermilion trace edges that switch to solid Lab Emerald upon repair.
   - `ConceptNode.tsx`: Custom React Flow node displaying status pill, `tabular-nums` belief `%`, title, 1-line summary, mastery progress bar, and selected focus ring.
   - `InspectorDrawer.tsx`: Bottom drawer with `Node Ontology` tab (definition + tracked misconceptions with live probabilities) and `Engine Trace Log` tab (timestamped monospace engine events + `Live · Gemini Flash` / `Offline · Fallback` badge).
5. **Responsive Mobile Layout:**
   - Sticky `< lg` segmented switcher (`Reasoning Workspace` | `Live Concept Map`) so narrow viewports never squash the DAG.

### Phase 4 Exit Gate
- **Impeccable UI Pass:** Read `.agent/skills/impeccable/reference/craft-floor.md` + `operate.md` before authoring; run `npx impeccable detect src/` and fix all flagged design/a11y anti-patterns.
- End-to-end click-through passes in Light and Dark mode on both desktop (`1440px`) and mobile (`375px`) viewports; refresh preserves state cleanly.
- Write `DOCUMENTATION_Phase 4.md`.

---

## Phase 5 — Hand-Crafted Visual Repair Micro-Labs *(Dec 24)*

**Objective:** Build the two signature Stage 03 interactive simulations that expose cognitive conflict by running the student's faulty mental model directly against reality.

### Tasks & Deliverables
1. **Biology Micro-Lab (`src/components/workspace/labs/EnzymeKineticsLab.tsx`):**
   - Interactive `[Substrate]` range slider (`2–100 mM`) + `Inhibitor Mode` selector (`None` | `Competitive` | `Non-Competitive`).
   - Responsive SVG plotting **Actual Michaelis-Menten Kinetics** (solid Lab Emerald) vs. **Student's Faulty Rule Prediction** (dashed Signal Vermilion) + live vertical divergence indicator.
   - Live **10-Slot Active-Site Occupancy Visualizer** showing enzyme active sites filling up as `[S]` rises + dynamic **Cognitive Conflict Callout** explaining *where and why* the student's rule breaks.
2. **CS Micro-Lab (`src/components/workspace/labs/CallStackLab.tsx`):**
   - Side-by-side highlighted `factorial(3)` code listing + vertical **Call-Stack Activation Frame Visualizer** (`Frame #1: local n = 3`, `Frame #2: local n = 2`, `Frame #3: local n = 1`) with `← Back`, `Step →`, and `Reset`.
   - Interactive **`Actual Isolated Frames` vs. `Buggy Shared Variable (Your Myth)`** mode toggle showing why overwriting `n` in place breaks unwinding (`1 * 1 * 1 = 1` instead of `6`).
3. **Repair Tracking:**
   - Interacting with the micro-lab logs an engine event (`[LAB] Cognitive conflict observed`) and enables `I See Why — Test My Fix →` to advance cleanly to Stage 04.

### Phase 5 Exit Gate
- **Impeccable UI Pass:** Apply `craft-floor` + `animate` + `delight` guidance to both micro-labs and verify clean `npx impeccable detect src/` scan.
- Both visual labs are smooth, responsive, keyboard-accessible, and crisp in both Light (*Architectural Limestone*) and Dark (*Obsidian Lab*) themes.
- Write `DOCUMENTATION_Phase 5.md`.

---

## Phase 6 — Evaluation Harness & In-App Benchmark Dashboard *(Dec 25)*

**Objective:** Deliver verifiable, reproducible empirical evidence directly targeting the **20% Depth of Evaluation & Planning** rubric weight.

### Tasks & Deliverables
1. **Curated Evaluation Corpus (`eval/dataset.json`):**
   - **60 realistic student traces** (`30 Biology`, `30 CS`) covering:
     - Multi-hop upstream misconceptions masked by a correct final answer (*"Right Answer, Broken Reasoning"*)
     - Single-hop and leaf misconceptions
     - True conceptual mastery cases (negative controls to measure false-positive rate)
2. **Benchmark Runner (`eval/runBenchmark.ts` via `npm run eval`):**
   - Evaluates **TraceBack (Prerequisite DAG + Classifier)** vs. **Vanilla Single-Prompt LLM Baseline** on all 60 traces.
   - Computes real metrics:
     - Root-Cause Localization Accuracy (overall + Biology & CS breakdown)
     - Mean Probes to Diagnosis
     - *"Right-Answer / Broken-Reasoning"* Catch Rate
     - False-Positive Rate on true-mastery controls
   - Writes structured output directly to `src/data/evalResults.json` (including run timestamp, model/mode metadata, and representative side-by-side comparison traces).
3. **Methodology Documentation (`eval/README.md`):**
   - Explains dataset design, baseline prompt fairness, metric definitions, failure-mode analysis, and future classroom pilot validation plan.
4. **In-App Dashboard (`src/components/evaluation/EvalDashboard.tsx`):**
   - Imports `src/data/evalResults.json` directly—renders 4 MIT-styled top-accent KPI cards, horizontal comparison bars, 3-stage system architecture visual, and a domain-filterable Sample Benchmark Trace Explorer table.

### Phase 6 Exit Gate
- **Impeccable UI Pass:** Apply `operate` + `clarify` playbooks to `EvalDashboard.tsx` for scannable KPI hierarchy and crisp labels; run `npx impeccable detect src/`.
- `npm run eval` runs cleanly from CLI, refreshes `src/data/evalResults.json`, and `Evaluation & Architecture` tab accurately displays the freshly computed metrics.
- Write `DOCUMENTATION_Phase 6.md`.

---

## Phase 7 — QA Hardening, Vercel Deployment & Devpost Submission *(Dec 26–28)*

**Objective:** Ship a spotless live prototype, public GitHub repository, tight demo video, and rubric-aligned Devpost write-up well before **Dec 29, 2026 @ 12:45 PM GMT+7**.

### Tasks & Deliverables
1. **Production Verification & Impeccable Final Pass (Dec 26):**
   - Run Impeccable **`critique`**, **`audit`**, **`harden`**, and **`polish`** playbooks + `npx impeccable detect src/` against the full UI.
   - Run full gate: `npm run typecheck && npm run lint && npm test && npm run build`.
   - Test cold load in incognito browser (no `localStorage`, both Light & Dark modes, desktop & mobile).
   - Test degraded mode (unset `GEMINI_API_KEY` → verify seamless `Offline · Deterministic Fallback`).
2. **Vercel Deployment & GitHub Polish (Dec 26–27):**
   - Deploy production branch to Vercel; configure `GEMINI_API_KEY` in Vercel project settings; verify live URL loads instantaneously with zero console errors.
   - Write comprehensive public `README.md`: problem thesis, Light/Dark screenshots, architecture diagram, local setup, `npm run eval` instructions, and explicit AI usage disclosure.
3. **Demonstration Video (`~2:30–3:00`, Dec 27):**
   - `0:00–0:30` — Problem hook: high grades / right answers hiding broken upstream mental models.
   - `0:30–1:30` — Live Biology trace: 1-click right-answer stress test → animated backward DAG bisection → Enzyme Kinetics visual counterexample breaking the linear myth → transfer check & emerald mastery ripple.
   - `1:30–2:05` — Switch to Dark Mode (*Obsidian Lab*) + CS Recursion Call-Stack stepper demonstrating domain generality.
   - `2:05–2:45` — `Evaluation & Architecture` tab: deterministic DAG core + 60-trace benchmark results vs. vanilla LLM baseline.
4. **Devpost Write-up & Final Submission (Dec 28 — 24h before deadline):**
   - Structure write-up explicitly around the 4 scoring criteria from [submission requirements.md](./submission%20requirements.md) (Problem Significance 30%, Creativity 25%, Prototype Quality 25%, Evaluation & Planning 20%).
   - Include transparent AI usage disclosure (permitted and encouraged by ConstructEd 2026).

### Final Submission Checklist
- [ ] `DOCUMENTATION_Phase 7.md` written (completing `Phase 0` → `Phase 7` audit trail)
- [ ] Devpost Project Write-up published (with AI disclosure)
- [ ] Public GitHub repo URL live & verified
- [ ] Public Vercel prototype URL live & verified (zero-login, fast, fallback-safe)
- [ ] Demonstration video uploaded & linked on Devpost
- [ ] Submitted cleanly before **Dec 29, 2026 @ 12:45 PM GMT+7**
