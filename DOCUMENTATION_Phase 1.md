# TraceBack — Phase 1 Documentation (`DOCUMENTATION_Phase 1.md`)

> **Phase:** Phase 1 — Knowledge Graph Ontologies & Misconception Catalogs  
> **Status:** Completed & Verified  
> **Date:** December 18, 2026  
> **Related Docs:** [Blueprint.md](./Blueprint.md) · [agent.md](./agent.md) · [ui.md](./ui.md) · [DOCUMENTATION_Phase 0.md](./DOCUMENTATION_Phase%200.md)

---

## 1. Objective
Establish the explicit **Knowledge System** foundation for TraceBack: strict Zod schemas for prerequisite DAGs, misconception taxonomies, diagnostic probes, transfer checks, and session state—plus two pedagogically grounded, branching 6-node STEM prerequisite ontologies (**Biology · Enzyme Kinetics & Inhibition** and **CS · Recursion & Call Stacks**) and 4 one-click judge demo presets.

---

## 2. Files Created & Architectural Decisions

### Pure Engine Schemas (Zero UI / Zero LLM Dependencies)
- [src/engine/types.ts](./src/engine/types.ts)
  - Defined Zod schemas and inferred TypeScript types for `DomainOntology`, `ConceptNode`, `PrerequisiteEdge`, `MisconceptionEntry`, `DiagnosticProbe`, `TransferChallenge`, `SurfaceProblem`, `NodeBelief`, `TraceLogEntry`, `DomainSessionState`, `DemoPreset`, and the `POST /api/classify` contracts (`ClassifyRequestSchema`, `ClassifyResultSchema`, `ClassifyResponseSchema`).
  - **Edge Orientation Convention:** Edges point `source (dependent concept) → target (prerequisite concept)` (e.g., `competitive_inhibition → michaelis_menten_curve`), making backward diagnostic traversal direct and unambiguous.
  - **Upstream Implication Hints:** Each `MisconceptionEntry` supports an optional `impliedUpstreamNodeId`, enabling Phase 2's Bayesian belief engine to focus suspicion on the most probable upstream prerequisite immediately after Stage 01 classification.

### Curated Prerequisite Ontologies
- [src/data/ontologies/biology.ts](./src/data/ontologies/biology.ts) — **Biology · Enzyme Kinetics & Inhibition (6 branching nodes, 7 edges, 11 misconceptions):**
  - *Tier 0 (Surface Target):* `competitive_inhibition`
  - *Tier 1 (Parallel Branch):* `michaelis_menten_curve` · `reversible_binding`
  - *Tier 2 (Core Mechanisms):* `active_site_saturation` · `allosteric_modulation`
  - *Tier 3 (Foundation):* `catalyst_conservation`
  - Grounded in biochemistry concept-inventory traps: linear rate scaling without saturation ceiling, permanent inhibitor destruction myths, Km-as-velocity confusion, and catalyst consumption myths.
- [src/data/ontologies/cs.ts](./src/data/ontologies/cs.ts) — **CS · Recursion & Call Stacks (6 branching nodes, 7 edges, 11 misconceptions):**
  - *Tier 0 (Surface Target):* `recursive_tracing`
  - *Tier 1 (Parallel Branch):* `base_case_winding` · `return_value_passing`
  - *Tier 2 (Core Mechanisms):* `per_frame_stack_scope` · `stack_overflow_bounds`
  - *Tier 3 (Foundation):* `function_invocation`
  - Grounded in CS1 recursion mental-model research: loop/shared-variable overwrite myths (`n` mutated in place), base-case global-exit myths, lost return values, and zero-memory infinite recursion myths.
- [src/data/ontologies/index.ts](./src/data/ontologies/index.ts) — Unified registry (`ONTOLOGIES`, `getOntology`, `getConceptNode`, `getMisconceptionById`).
- [src/data/demoPresets.ts](./src/data/demoPresets.ts) — 4 curated 1-click judge demo scenarios (`2 Biology`, `2 CS`), each pairing a correct surface answer with realistic broken upstream reasoning (`1–3` hops upstream).

### Automated DAG Integrity Test Suite
- [src/engine/__tests__/ontology.test.ts](./src/engine/__tests__/ontology.test.ts) — Verifies via Vitest:
  1. Strict `DomainOntologySchema` compliance for both domains.
  2. Acyclicity (3-color DFS cycle detection), valid node endpoints, no self-loops or duplicate edges, top-level target node in-degree `0`, and genuine branching (`out-degree >= 2`).
  3. Global uniqueness of misconception IDs per domain, valid `impliedUpstreamNodeId` targets, probe option consistency, and transfer challenge validity (`1` correct answer + `>= 1` distractor).
  4. Schema and referential integrity of all 4 `DEMO_PRESETS`.

---

## 3. Hygiene & Issues Resolved
- **ESLint scanning Impeccable vendor scripts:** After installing Impeccable skills into `.agent/`, `.claude/`, `.gemini/`, `.hermes/`, `.kiro/`, and `.opencode/`, `eslint .` reported 558 warnings inside third-party bundled JS scripts. Updated [eslint.config.mjs](./eslint.config.mjs) `globalIgnores` to exclude agent tool directories, restoring a clean `0 errors, 0 warnings` lint pass.

## 4. Verification Gate Results

| Check | Command | Result |
| --- | --- | --- |
| TypeScript | `npm run typecheck` | **PASS** (0 errors) |
| ESLint | `npm run lint` | **PASS** (0 errors, 0 warnings) |
| Unit Tests | `npm test` | **PASS** (8/8 tests across `sanity.test.ts` & `ontology.test.ts`) |
| Production Build | `npm run build` | **PASS** (Next.js 16.5.3 Turbopack clean build) |

---

## 4. Next Phase Handoff
- **Phase 2 — Deterministic Diagnostic Engine:** Implement `src/engine/dagUtils.ts`, `src/engine/beliefEngine.ts`, `src/engine/probeSelector.ts`, and `src/engine/fallbackClassifier.ts` (pure TypeScript, zero LLM/React imports) plus comprehensive Vitest coverage verifying `<= 3`-probe backward bisection convergence and mastery ripple propagation.
