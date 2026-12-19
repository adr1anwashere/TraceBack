# ConstructEd 2026 — Devpost Submission Write-Up & Demo Script

> Ready to copy-paste into Devpost. Structured directly around ConstructEd 2026's four judging criteria from [submission requirements.md](./submission%20requirements.md).

## Submission Links
- **Live Prototype (Vercel):** https://trace-back-blond.vercel.app
- **Public GitHub Repository:** https://github.com/adr1anwashere/TraceBack
- **Demonstration Video:** *(add YouTube/Loom link after recording)*

---

## Tagline (Devpost Subtitle)
**Build beyond the right answer — trace misconceptions back to their root prerequisite.**

---

## 1. The Educational Problem & Inspiration *(30% — Clarity & Significance)*

Across high school and university STEM classrooms, **grade point averages stay flat or rise while actual conceptual readiness declines**. Today's homework platforms—and AI answer generators—overwhelmingly optimize for **output accuracy**: did the student type `6` for `factorial(3)` or `"Yes, Vmax stays unchanged"` on a competitive inhibition question?

In reality, students frequently produce the **exact right final answer** while holding a broken causal mental model (e.g., believing enzyme velocity scales linearly forever with substrate, or believing recursion overwrites a single shared variable `n` like a `while` loop). Worse, when those students later get stuck on an advanced topic, conventional tutoring tools re-explain the *surface* lesson—missing the real cause: **an invisible broken prerequisite 1 to 3 hops upstream**.

**TraceBack** was inspired by how senior engineers debug software: you don't stare at the top-level stack trace forever—you run `git bisect` to isolate the exact upstream commit where the assumption first broke.

---

## 2. What TraceBack Does & How It's Different *(25% — Creativity & Originality)*

TraceBack replaces open-ended AI tutoring chatbots with a structured 4-stage diagnostic loop—combining ConstructEd's **Understand & Diagnose**, **Explain & Explore**, and **Support & Empower** themes:

1. **Stage 01 · Stress Test (*Beyond the Right Answer*):** Even after a student produces the correct final answer, TraceBack poses a crisp counterfactual twist (*"Now imagine no inhibitor near Vmax—if we triple substrate [S], what happens and why?"*) that memorized procedures cannot fake.
2. **Stage 02 · Backward DAG Bisection (*"git bisect for your mental model"*):** A constrained Gemini Flash classifier maps the student's 1–2 sentence explanation onto a curated misconception catalog. A **pure-TypeScript Bayesian Belief & Entropy Bisection Engine** then walks *backward* across a live branching Prerequisite Knowledge Graph (`@xyflow/react`), choosing the highest information-gain upstream prerequisite probe to pinpoint the root misconception in **~2–3 steps**.
3. **Stage 03 · Visual Repair Micro-Labs (*Cognitive Conflict Over Text Walls*):** Once the root cause is isolated, TraceBack doesn't dump a textbook paragraph. It opens an interactive simulation tailored to that exact faulty rule:
   - **Biology · Enzyme Kinetics Lab:** Drag `[Substrate]` (`2–100 mM`) and switch inhibitor modes to watch your dashed faulty linear prediction visibly break away from the actual Michaelis-Menten curve as all 10 enzyme active-site slots saturate (plus a Turnover Cycle counter shattering the *"enzymes get consumed"* myth).
   - **CS · Call-Stack Frame Stepper:** Step through `factorial(3)` with live isolated activation frames (`local n = 3, 2, 1`), then toggle **"Buggy Shared `n`"** to watch overwriting a single variable yield `1 * 1 * 1 = 1` instead of `6`.
4. **Stage 04 · Transfer Verification & Mastery Ripple:** A novel transfer question confirms the repair generalized; passing flips the root node emerald and visibly ripples mastery confidence back up the Prerequisite Graph.

---

## 3. How We Built It *(25% — Quality of Solution or Prototype)*

- **Stack:** Next.js 16 (App Router, React 19, strict TypeScript), Tailwind CSS, `@xyflow/react` (interactive Knowledge Graph), Zod (strict runtime schemas), `@google/genai` (server-side `gemini-3.5-flash-lite`), Vitest (`27` automated tests), deployed on Vercel.
- **Strict Deterministic Core vs. Constrained AI Separation:**
  - `src/engine/` is 100% pure TypeScript with zero React or LLM dependencies (`dagUtils.ts`, `beliefEngine.ts`, `probeSelector.ts`, `fallbackClassifier.ts`).
  - `POST /api/classify` enforces strict Zod input/output schemas, an ontology membership guard (rejecting hallucinated misconception IDs), a `12s` serverless timeout (`maxDuration = 20`), env sanitization, sliding-window IP rate limiting, and seamless offline fallback so the live prototype **never breaks for learners or judges**.
- **Design System & Accessibility:** Built with an academic **MIT Cardinal & Architectural Limestone** Light/Dark design system, a custom collegiate `T.` monogram, zero-login `localStorage` session persistence, mobile split-view toggling, and zero detected UI/accessibility anti-patterns (`impeccable detect`).

---

## 4. Empirical Evaluation, Challenges & Future Plans *(20% — Depth of Evaluation & Planning)*

Rather than assuming our diagnostic engine works, we built a reproducible benchmark harness (`eval/runBenchmark.ts`, runnable via `npm run eval`) evaluating **60 curated Biology and CS student reasoning traces** (`48` misconceptions across `0–3` hops upstream + `12` true-mastery negative controls):

- **Root-Cause Localization Accuracy:** **87.5%** (TraceBack DAG Bisection) vs. **18.8%** (No-DAG Surface-Only Baseline) — **+68.7 percentage points** on exact upstream prerequisite isolation.
- **Diagnostic Efficiency:** **2.58 mean probes** vs. **4.29** linear scan (**40% fewer probes**).
- **Right-Answer Trap Catch Rate:** **100.0%** vs. **81.3%** baseline across traces where the student got the final answer correct.
- **Transparent Error Analysis (8 Logged Offline Misses):** Directly inspectable inside the app's **Evaluation & Architecture** tab! Our offline fallback flagged 2/12 purely metaphorical mastery controls (a diner analogy and a Russian-nesting-doll analogy)—quantifying exactly why combining our deterministic DAG engine with live Gemini Flash semantic understanding matters.

### Challenges Faced
- **Avoiding Leaf-Bias in DAG Bisection:** Early probe scoring favored extreme leaf nodes with maximum downstream counts; switching to balanced mid-graph bisection centrality + true GOOD→BAD boundary detection fixed convergence across all 4 demo traces.
- **Hydration-Safe Zero-Login Persistence:** Implemented `useSyncExternalStore`-backed `localStorage` stores with Zod schema recovery so sessions and themes persist across reloads with zero SSR hydration warnings.

### Future Plans
- **Classroom Think-Aloud Pilot:** Validate TraceBack with introductory Biology and CS1 cohorts, measuring pre/post normalized learning gain (`Hake g`) after Visual Micro-Lab repair.
- **Teacher Ontology Authoring & LTI Export:** Allow instructors to author custom prerequisite DAGs and misconception rubrics in JSON/YAML and pair them with reusable simulation templates.

### AI Usage Disclosure
AI coding assistants (Antigravity / Gemini) and the Impeccable design skill were used during development for scaffolding, code generation, test authoring, and UI/a11y auditing. All architecture, ontology curation, Bayesian diagnostic design, evaluation benchmarking, and verification passes were reviewed and verified end-to-end.

---

## 5. Demonstration Video Script (~2:45)

| Time | Screen / Action | Voiceover Beat |
| :---: | --- | --- |
| **0:00–0:25** | Open TraceBack Light Mode (`Diagnostic Lab`, Biology) | *"Students today can score 100% on homework while holding broken mental models underneath. When they later get stuck, tutoring tools re-explain the surface lesson—missing a broken prerequisite 2 or 3 steps earlier. This is TraceBack: `git bisect` for how you learn."* |
| **0:25–0:55** | Click 1-click preset: **`Right Answer, Broken Intuition: Active-Site Saturation`** | *"Watch a student who got competitive inhibition's Vmax question completely right. TraceBack asks one quick counterfactual twist. Our constrained Gemini Flash classifier extracts the student's faulty linear-scaling rule, and on the right, our deterministic Bayesian engine immediately updates the live Prerequisite Knowledge Graph and walks backward upstream."* |
| **0:55–1:35** | Pick faulty upstream probe option → Root Misconception Isolated → Click **`Open Visual Repair Lab`** → Drag `[S]` slider from `20` to `90 mM` & toggle `Non-Comp` | *"In just two probes, TraceBack isolates the true root cause 2 hops upstream: Active-Site Saturation. Instead of a wall of text, it launches an interactive Enzyme Kinetics micro-lab. As I drag substrate concentration up, you literally watch the student's dashed linear rule break away from reality while all 10 enzyme active sites fill up."* |
| **1:35–1:55** | Click **`I See Why — Test My Fix`** → Answer Transfer Check → Watch Graph turn Emerald | *"A fresh factory-throughput transfer check confirms the fix stuck—turning the root node green and rippling mastery all the way back up to Competitive Inhibition."* |
| **1:55–2:20** | Toggle **Dark Mode** + Switch to **`CS · Recursion`** → Show Call-Stack Lab toggling **`Actual Frames`** vs **`Buggy Shared n`** | *"TraceBack is domain-agnostic. Here in Dark Mode on CS Recursion, a student got `factorial(3) = 6` right using a broken loop myth—and our Call-Stack stepper proves why overwriting a shared `n` produces `1 * 1 * 1 = 1` instead of `6`."* |
| **2:20–2:45** | Click **`Evaluation & Architecture`** tab → Show KPI cards + click **`Error Analysis: Offline Misses (8)`** | *"Finally, we built a reproducible 60-trace benchmark (`npm run eval`) right into the repo. TraceBack hits 87.5% exact upstream root-cause accuracy vs. 18.8% for a No-DAG surface baseline in 40% fewer probes—and even logs all 8 offline edge cases transparently. Build beyond the right answer with TraceBack."* |
