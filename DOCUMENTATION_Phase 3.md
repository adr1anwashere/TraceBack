# TraceBack — Phase 3 Documentation (`DOCUMENTATION_Phase 3.md`)

> **Phase:** Phase 3 — Constrained Gemini Classifier API Route  
> **Status:** Completed & Verified  
> **Date:** December 18, 2026  
> **Related Docs:** [Blueprint.md](./Blueprint.md) · [agent.md](./agent.md) · [DOCUMENTATION_Phase 2.md](./DOCUMENTATION_Phase%202.md)

---

## 1. Objective
Implement the server-only **Gemini Flash** reasoning classification endpoint (`POST /api/classify`) with strict Zod input/output boundaries, ontology membership verification (anti-hallucination guard), a `6000ms` timeout, sliding-window IP rate limiting, and seamless zero-flake degradation to `classifyReasoningFallback`.

---

## 2. Files Created & Architectural Decisions

### 2.1 Server-Side Gemini Classifier — [src/lib/gemini.ts](./src/lib/gemini.ts)
- Uses `@google/genai@^3.11.1` (`GoogleGenAI` + `Type` structured `responseSchema`) with `responseMimeType: "application/json"`, `temperature: 0.1`, and `DEFAULT_GEMINI_MODEL = "gemini-2.5-flash"` (overridable via `GEMINI_MODEL`).
- **Constrained System Prompt:** Supplies only the target concept's formal definition and exact candidate misconception IDs/rules; instructs Gemini strictly to classify (never tutor) and quote a short verbatim span from the student's response.
- **Safety & Integrity Guards:**
  1. `6000ms` `AbortController` timeout (`GEMINI_TIMEOUT_MS`) cleanly cleared in `finally`.
  2. Strict `ClassifyResultSchema.safeParse(...)` validation on JSON output.
  3. **Ontology Membership Guard:** Rejects any hallucinated `matchedMisconceptionId` not present in `node.misconceptions`.
  4. **Consistency Guard:** Enforces `isMasteredReasoning = false` if a misconception ID is matched.

### 2.2 Sliding-Window Rate Limiter — [src/lib/rateLimit.ts](./src/lib/rateLimit.ts)
- `SlidingWindowRateLimiter` enforcing `30 requests / 60s` per IP (`extractClientIp` reading `x-forwarded-for` / `x-real-ip`), with opportunistic map pruning to keep serverless memory bounded.
- When rate-limited, `/api/classify` degrades transparently into deterministic fallback mode instead of returning HTTP `429` errors during hackathon judging.

### 2.3 API Route Handler — [src/app/api/classify/route.ts](./src/app/api/classify/route.ts)
- Validates JSON parsing (`400` on malformed JSON) and request payload via `ClassifyRequestSchema` (`400` with concise field issues).
- Resolves `(domainId, nodeId)` against `ONTOLOGIES` (`404` on unknown node).
- Routes to `classifyWithGemini` when `GEMINI_API_KEY` is configured and within rate quota; automatically degrades to `classifyReasoningFallback` on missing key, quota exhaustion, timeout, network error, or schema/hallucination failure.
- Always returns HTTP `200` conforming to `ClassifyResponseSchema` (`{ mode: "live" | "fallback", model, latencyMs, result }`) without leaking secrets or stack traces.

### 2.4 Contract & Resilience Test Suite — [src/lib/__tests__/classifyRoute.test.ts](./src/lib/__tests__/classifyRoute.test.ts)
- 8 new Vitest tests covering:
  - Sliding-window quota enforcement, expiry recovery, and proxy IP extraction.
  - Fallback execution when `GEMINI_API_KEY` is unset (Biology misconception & CS mastery).
  - HTTP `400` validation errors (malformed JSON, too-short text) and HTTP `404` unknown node guard.
  - Mocked live Gemini success (`mode: "live"`, `gemini-2.5-flash`).
  - Simulated Gemini timeout/throw seamlessly degrading to HTTP `200` `mode: "fallback"`.

---

## 3. Verification Gate Results

| Check | Command | Result |
| --- | --- | --- |
| TypeScript | `npm run typecheck` | **PASS** (0 errors) |
| ESLint | `npm run lint` | **PASS** (0 errors, 0 warnings) |
| Unit Tests | `npm test` | **PASS** (26/26 tests across 4 suites) |
| Production Build | `npm run build` | **PASS** (`ƒ /api/classify` serverless route + static routes built cleanly) |

---

## 4. Next Phase Handoff
- **Phase 4 — Core Split-Pane Diagnostic Lab & Live React Flow Graph:** Load Impeccable's `craft-floor.md` + `operate.md` + `onboard.md`, implement versioned `localStorage` session persistence (`src/lib/storage.ts`), `GuidedDemoStrip`, the 4-stage Reasoning Workspace (`StepperBar`, `StressTestCard`, `RootTraceCard`, `TransferCheckCard`), and the live `@xyflow/react` Concept Map (`ConceptMapPane`, `ConceptNode`, `InspectorDrawer`), followed by `npx impeccable detect src/` and `DOCUMENTATION_Phase 4.md`.
