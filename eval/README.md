# TraceBack Evaluation Harness (`eval/`)

This directory implements a reproducible quantitative benchmark for **TraceBack** targeting ConstructEd 2026's **Depth of Evaluation and Planning (20%)** criterion.

## 1. Corpus Composition (`eval/dataset.json`)
- **60 curated student reasoning traces** (`30 Biology · Enzyme Kinetics`, `30 CS · Recursion & Call Stacks`):
  - **48 misconception traces** (1–3 hops upstream of the surface topic, mixing *"right final answer, broken reasoning"* traps with explicit errors and colloquial paraphrases).
  - **12 true-mastery negative controls** (`6 Biology`, `6 CS`), including explicit negations (*"does not scale linearly"*, *"n is not overwritten in place"*) to measure **False-Positive Rate**.

## 2. Systems Compared (Fair Ablation)
1. **TraceBack (Prerequisite-DAG Bisection + Classifier):** Runs the actual production engine (`src/engine/beliefEngine.ts`, `src/engine/probeSelector.ts`, and `src/engine/fallbackClassifier.ts`, or live Gemini Flash when invoked with `--live`).
2. **Surface-Only / No-DAG Baseline:** Runs the exact same text classifier on the surface problem *without* a Prerequisite Knowledge Graph or entropy-guided backward bisection—reflecting how standard answer-key graders and single-turn AI tutors either praise correct final answers or re-explain the surface concept without localizing upstream prerequisite gaps.

## 3. How to Reproduce
```bash
# Deterministic offline ablation (zero API key required, 100% reproducible)
npm run eval

# Optional: run with live Gemini Flash classification (requires GEMINI_API_KEY in env)
npx tsx eval/runBenchmark.ts --live
```

Running `npm run eval` regenerates `src/data/evalResults.json`, which powers the in-app **Evaluation & Architecture** dashboard directly.

## 4. Metrics Reported
- **Root-Cause Localization Accuracy:** Exact match rate on the true upstream prerequisite node across all 48 misconception traces.
- **Mean Probes to Diagnosis:** Average diagnostic interactions needed to isolate the root prerequisite (TraceBack entropy bisection vs. linear untargeted scan).
- **"Right-Answer / Broken-Reasoning" Catch Rate:** Recall on traces where the student got the final homework answer *correct* while holding a faulty causal mental model.
- **True-Mastery False-Positive Rate:** Rate at which sound conceptual explanations are erroneously flagged as misconceptions.

## 5. Known Failure Modes & Planned Classroom Validation
- **Colloquial Paraphrasing in Offline Mode:** When `GEMINI_API_KEY` is unavailable, purely metaphorical phrasings without domain keywords (e.g., *"the beaker churns faster"*, *"remembers old numbers somewhere"*) fall back to the default misconception heuristic (`0.56` confidence) rather than exact semantic matching—live Gemini Flash handles these paraphrases cleanly.
- **Next Step (Real Classroom Pilot):** Replace simulated student probe responses with IRB-approved think-aloud sessions from introductory Biology and CS1 students, measuring pre/post normalized learning gain (`Hake g`) after completing the Visual Repair Micro-Labs.
