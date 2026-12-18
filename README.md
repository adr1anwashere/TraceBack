# TraceBack

> **Build beyond the right answer — trace misconceptions back to their root prerequisite.**

- **Live Prototype:** https://trace-back-blond.vercel.app *(zero login required)*
- **Repository:** https://github.com/adr1anwashere/TraceBack
- **Event:** ConstructEd 2026

Built for **ConstructEd 2026**, **TraceBack** is a diagnostic learning engine designed to solve the widening gap between *getting the right homework answer* and *holding a coherent mental model*. Instead of grading output accuracy or dumping walls of AI-generated tutoring prose, TraceBack stress-tests a student's reasoning, runs **Bayesian backward bisection** (`git bisect` on a Prerequisite Knowledge Graph) to pinpoint the exact upstream misconception 1–3 hops earlier, repairs it through a **hand-crafted visual counterexample lab**, and verifies transfer before rippling mastery back up the graph.

---

## Architecture: Deterministic Core + Constrained AI

```mermaid
flowchart LR
  U["Student Reasoning<br/>(After Right Answer)"] --> API["POST /api/classify<br/>Zod + 6s Timeout + Rate Limit"]
  API --> AI["Gemini Flash<br/>Constrained JSON Classifier"]
  API -. "Offline / Quota Fallback" .-> FB["Deterministic Negation-Aware<br/>Fallback Classifier"]
  AI --> ENG["Pure-TS Diagnostic Engine<br/>Bayesian Updates + Entropy Bisection"]
  FB --> ENG
  ONTO["Curated Prerequisite DAG<br/>Biology & CS Ontologies"] --> ENG
  ENG --> MAP["Live React Flow<br/>Prerequisite Knowledge Graph"]
  ENG --> LAB["Visual Repair Micro-Labs<br/>Enzyme Kinetics & Call Stack"]
```

- **Zero Black-Box Chat Loops:** All DAG traversal (`src/engine/dagUtils.ts`), odds-form Bayesian posterior updates (`src/engine/beliefEngine.ts`), and balanced-bisection probe selection (`src/engine/probeSelector.ts`) run in pure, unit-tested TypeScript with zero LLM or React imports.
- **Constrained Semantic Classification:** Gemini Flash Lite (`gemini-3.5-flash-lite`) performs one strictly scoped, Zod-validated job: mapping free-text reasoning to an exact misconception ID in the node's ontology catalog (with an anti-hallucination membership guard) and extracting a verbatim quote.
- **Zero-Flake Judge Demo Guarantee:** Zero login walls, zero database cold starts, `localStorage` session persistence, and automatic deterministic fallback if `GEMINI_API_KEY` is unset or rate-limited.

---

## Curated STEM Domains & Visual Repair Labs

1. **Biology · Enzyme Kinetics & Inhibition (6 branching nodes, 7 edges, 11 misconceptions)**
   - Traces competitive inhibition & Michaelis-Menten curve errors back to **Active-Site Saturation** or **Catalyst Conservation**.
   - **Visual Repair Micro-Lab:** Interactive `[S]` slider (`2–100 mM`), Competitive/Non-Competitive inhibitor modes, live Michaelis-Menten SVG contrasting Actual Velocity against the student's dashed faulty linear prediction, and a 10-slot Enzyme Active-Site Occupancy Chamber + Turnover Cycle counter.
2. **Computer Science · Recursion & Call Stacks (6 branching nodes, 7 edges, 11 misconceptions)**
   - Traces recursive tracing errors back to **Per-Frame Stack Scope**, **Base Case & Unwinding**, or **Function Invocation**.
   - **Visual Repair Micro-Lab:** Step-by-step `factorial(3)` code trace, vertically stacked isolated activation frames (`local n`), and an **Actual Frames vs. Buggy Shared `n`** myth toggle exposing why overwriting `n` in place computes `1 * 1 * 1 = 1` instead of `6`.

---

## Quantitative Evaluation (`npm run eval`)

Run our reproducible benchmark across **60 labeled Biology & CS student reasoning traces** (`48` misconceptions across `0–3` hops upstream + `12` true-mastery negative controls):

```bash
npm run eval
# Optional live Gemini Flash evaluation (requires GEMINI_API_KEY):
npx tsx eval/runBenchmark.ts --live
```

| Metric (`N = 60`, `deterministic-dag-ablation`) | TraceBack (DAG Bisection) | No-DAG Surface Baseline | Delta |
| --- | :---: | :---: | :---: |
| **Root-Cause Localization Accuracy** (`48` misconceptions) | **87.5%** | 18.8% | **+68.7 pts** |
| **Mean Probes to Isolate Root** | **2.58** | 4.29 | **−40% probes** |
| **Right-Answer / Broken-Reasoning Catch Rate** | **100.0%** | 81.3% | **+18.7 pts** |
| **Offline Mastery False-Positive Rate** (`12` controls) | **16.7%** *(2/12 analogies)* | 0.0% | Handled by Gemini Flash |

Full methodology, error analysis of all 8 logged offline misses, and classroom validation plan live in [eval/README.md](./eval/README.md) and inside the in-app **Evaluation & Architecture** tab.

---

## Local Setup & Plugging In Gemini

### 1. Install & Run Locally
```bash
npm install
cp .env.example .env.local
npm run dev
```
Open [http://localhost:3000](http://localhost:3000). The app works immediately out of the box (falling back cleanly to the deterministic classifier if no key is set).

### 2. Enable Live Gemini Flash Classification
1. Generate a free Gemini API key at [Google AI Studio](https://aistudio.google.com/apikey).
2. Add it to `.env.local`:
   ```env
   GEMINI_API_KEY=your_api_key_here
   GEMINI_MODEL=gemini-3.5-flash-lite
   ```
3. Restart `npm run dev`. Submit any reasoning trace—the inspector badge at the bottom of the Concept Map will switch to **`Live · gemini-3.5-flash-lite`**.

### 3. Deploy to Vercel
1. Push this repository to GitHub (make the repository public for Devpost).
2. Import the repository in [Vercel](https://vercel.com/new) (Framework Preset: **Next.js** — auto-detected).
3. Under **Environment Variables**, add `GEMINI_API_KEY` (and optionally `GEMINI_MODEL=gemini-3.5-flash-lite`).
4. Click **Deploy**. Zero database or external services required.

---

## Verification Commands
```bash
npm run typecheck   # Strict TypeScript check
npm run lint        # ESLint flat config (0 warnings/errors)
npm test            # 26 Vitest unit tests (ontologies, engine, API contracts)
npm run eval        # Regenerates src/data/evalResults.json from 60 traces
npm run build       # Production Next.js Turbopack build
```

---

## AI Usage Disclosure
In accordance with ConstructEd 2026 guidelines, AI coding assistants (Antigravity / Gemini) and the open-source Impeccable design skill were used during development for scaffolding, TypeScript authoring, test generation, and UI/accessibility auditing. All product architecture, prerequisite ontologies, Bayesian diagnostic algorithms, evaluation methodology, and verification passes were designed, reviewed, and verified end-to-end.
