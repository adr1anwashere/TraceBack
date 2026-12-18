# TraceBack — Phase 2 Documentation (`DOCUMENTATION_Phase 2.md`)

> **Phase:** Phase 2 — Deterministic Diagnostic Engine  
> **Status:** Completed & Verified  
> **Date:** December 18, 2026  
> **Related Docs:** [Blueprint.md](./Blueprint.md) · [agent.md](./agent.md) · [DOCUMENTATION_Phase 1.md](./DOCUMENTATION_Phase%201.md)

---

## 1. Objective
Build the pure-TypeScript algorithmic diagnostic brain under `src/engine/` with **zero React imports and zero network/LLM calls**: Prerequisite DAG traversal, Bayesian mastery belief propagation, Shannon-entropy backward bisection (*"git bisect for mental models"*), mastery ripple propagation, and a negation-aware deterministic fallback classifier.

---

## 2. Files Created & Algorithmic Design

### 2.1 Graph Traversal — [src/engine/dagUtils.ts](./src/engine/dagUtils.ts)
- `getDirectPrerequisites`, `getDirectDependents`, `isFoundationNode`: O(E) structural queries over `source (dependent) → target (prerequisite)` edges.
- `getAllPrerequisites` & `getAllDependents`: BFS ancestor/descendant traversals ordered by hop distance.
- `getShortestTracePath(ontology, fromNodeId, toNodeId)`: BFS shortest upstream trace path powering both suspicion propagation and animated React Flow trace edges.
- `topologicalSort`: Kahn's algorithm ordering nodes from surface target (`tier 0`) down to foundations (`tier 3`), throwing explicitly if a cycle exists.

### 2.2 Bayesian Belief & Mastery Ripple — [src/engine/beliefEngine.ts](./src/engine/beliefEngine.ts)
- **Constants:** `PRIOR_MASTERY = 0.50`, `MASTERY_THRESHOLD = 0.72`, `ROOT_FAILURE_THRESHOLD = 0.34`, `REPAIRED_POSTERIOR = 0.94` (clamped safely to `[0.04, 0.98]`).
- **Exact Odds-Form Bayesian Update (`bayesUpdate`):**
  $$\text{odds}_{\text{post}} = \frac{p}{1 - p} \cdot LR, \quad p_{\text{post}} = \frac{\text{odds}_{\text{post}}}{1 + \text{odds}_{\text{post}}}$$
- **`applyClassificationEvidence`:** Applies Stage 01 reasoning classification results; lifts target + direct prerequisites on verified mastery, or lowers target belief and propagates upstream suspicion along `getShortestTracePath(surface, impliedUpstreamNodeId)` when a misconception is detected.
- **`applyProbeAnswer`:** Applies Stage 02 structured upstream probe answers (strong positive `LR = 6.0` on mastery, `LR = 0.16` on misconception).
- **`markRootCauseIsolated` & `propagateMasteryRipple`:** Marks isolated root cause cleanly and cascades mastery recovery (`>= 0.89`) upward along the traced path and dependent concepts once Stage 04 Transfer Verification passes.

### 2.3 Backward DAG Bisection — [src/engine/probeSelector.ts](./src/engine/probeSelector.ts)
- **Expected Information Gain (`scoreProbeCandidate`):** Combines Shannon binary entropy $H(p) = -p\log_2 p - (1-p)\log_2(1-p)$ with **balanced bisection centrality** (favoring mid-graph splitters where `downstreamRatio ≈ 0.5` over extreme leaf nodes), suspicion boost, and semantic evidence hints.
- **`evaluateBisectionStep`:** Discriminated decision engine returning `mastered` | `next_probe` | `root_isolated` within `MAX_DIAGNOSTIC_PROBES = 3`.
- **True `git bisect` Stopping Boundary:** Isolates the deepest probed failing node (`P < 0.34`) as soon as its deeper prerequisite/hint is verified (`P >= 0.72`), has no further upstream hint, or is a leaf foundation.

### 2.4 Deterministic Fallback Classifier — [src/engine/fallbackClassifier.ts](./src/engine/fallbackClassifier.ts)
- Negation-aware weighted phrase/keyword matcher (`NEGATION_PREFIXES` 22-char lookbehind window) + `antiKeywords` disambiguation + `masteryKeywords` detection.
- Extracts exact verbatim evidence spans (`evidenceQuote`) from the student's input text and always returns a `ClassifyResultSchema`-compliant object—guaranteeing zero-flake offline demo execution.

### 2.5 Unit Test Suite — [src/engine/__tests__/engine.test.ts](./src/engine/__tests__/engine.test.ts)
- 10 new Vitest suites covering topological sort, shortest trace paths, monotonic bounded Bayes updates, mastery ripple recovery, fallback classification on all 4 judge demo presets, negation/mastery false-positive resistance, binary entropy, multi-step `<= 3`-probe root isolation across all 4 presets, and branch pivoting under max probe budget.

---

## 3. Bugs Caught & Resolved During Testing
1. **Leaf-Bias Skew in Initial Info-Gain Formula:** Initially weighting `structuralWeight` linearly by `downstreamCount` caused foundation leaves (`function_invocation`, 5 dependents) to outscore directly hinted mid-tree prerequisites (`base_case_winding`).
   - **Fix:** Switched to balanced bisection centrality (`1.0 + 0.65 * (1 - |downstreamRatio - 0.5| * 1.4)`) + stronger semantic evidence prior (`hintBonus = 1.65`), matching true binary-search graph bisection.
2. **Bisection Boundary After Deeper Foundation Passes:** Initially `evaluateBisectionStep` only checked `lastProbedNodeId` for root isolation. When a student failed `base_case_winding` (hinting `function_invocation`) and then *passed* `function_invocation`, the engine needed to recognize the exact GOOD→BAD boundary at `base_case_winding`.
   - **Fix:** Updated Step 2 of `evaluateBisectionStep` to inspect all probed failing upstream nodes (deepest tier first) and immediately isolate any failing node whose deeper prerequisites/hints are now verified.

---

## 4. Verification Gate Results

| Check | Command | Result |
| --- | --- | --- |
| TypeScript | `npm run typecheck` | **PASS** (0 errors) |
| ESLint | `npm run lint` | **PASS** (0 errors, 0 warnings) |
| Unit Tests | `npm test` | **PASS** (18/18 tests across 3 suites) |
| Production Build | `npm run build` | **PASS** (Next.js 16.5.3 Turbopack clean build) |

---

## 5. Next Phase Handoff
- **Phase 3 — Constrained Gemini Classifier API Route:** Implement `src/lib/gemini.ts` (`@google/genai` JSON mode + `6000ms` timeout), `src/lib/rateLimit.ts` (`30 req/min/IP`), and `src/app/api/classify/route.ts` with Zod validation, ontology membership verification, and seamless degradation to `classifyReasoningFallback`, plus route tests and `DOCUMENTATION_Phase 3.md`.
