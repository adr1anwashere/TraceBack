import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/classify/route";
import { ClassifyResponseSchema } from "@/engine/types";
import * as geminiModule from "@/lib/gemini";
import {
  classifyRateLimiter,
  extractClientIp,
  SlidingWindowRateLimiter,
} from "@/lib/rateLimit";

describe("SlidingWindowRateLimiter", () => {
  it("enforces sliding window quota and recovers after window elapses", () => {
    const limiter = new SlidingWindowRateLimiter({ maxRequests: 2, windowMs: 1000 });
    expect(limiter.check("10.0.0.1", 1000).allowed).toBe(true);
    expect(limiter.check("10.0.0.1", 1200).allowed).toBe(true);
    const blocked = limiter.check("10.0.0.1", 1500);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);

    // After first hit expires at t = 2001
    expect(limiter.check("10.0.0.1", 2001).allowed).toBe(true);
  });

  it("extracts client IP safely from proxy headers", () => {
    const h = new Headers({ "x-forwarded-for": "203.0.113.9, 10.0.0.1" });
    expect(extractClientIp(h)).toBe("203.0.113.9");
    expect(extractClientIp(new Headers())).toBe("local");
  });
});

describe("POST /api/classify contract & fallback resilience", () => {
  const originalKey = process.env.GEMINI_API_KEY;

  beforeEach(() => {
    delete process.env.GEMINI_API_KEY;
    classifyRateLimiter.reset();
  });

  afterEach(() => {
    if (originalKey === undefined) delete process.env.GEMINI_API_KEY;
    else process.env.GEMINI_API_KEY = originalKey;
    vi.restoreAllMocks();
  });

  it("returns 200 with deterministic fallback when GEMINI_API_KEY is unset (Biology)", async () => {
    const req = new Request("http://localhost:3000/api/classify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        domainId: "biology",
        nodeId: "competitive_inhibition",
        studentText:
          "The reaction rate keeps climbing linearly because tripling the substrate always causes triple the collisions.",
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const json: unknown = await res.json();
    const parsed = ClassifyResponseSchema.safeParse(json);
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;

    expect(parsed.data.mode).toBe("fallback");
    expect(parsed.data.result.matchedMisconceptionId).toBe("bio_m_linear_scaling");
    expect(parsed.data.result.isMasteredReasoning).toBe(false);
  });

  it("returns 200 with deterministic fallback for CS mastery reasoning", async () => {
    const req = new Request("http://localhost:3000/api/classify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        domainId: "cs",
        nodeId: "recursive_tracing",
        studentText:
          "Each recursive call pushes its own separate stack frame with an isolated local copy of n and pauses until unwinding.",
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const parsed = ClassifyResponseSchema.parse(await res.json());
    expect(parsed.mode).toBe("fallback");
    expect(parsed.result.isMasteredReasoning).toBe(true);
    expect(parsed.result.matchedMisconceptionId).toBeNull();
  });

  it("returns 400 on malformed JSON or invalid schema", async () => {
    const badJsonReq = new Request("http://localhost:3000/api/classify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{not-valid-json",
    });
    expect((await POST(badJsonReq)).status).toBe(400);

    const shortTextReq = new Request("http://localhost:3000/api/classify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        domainId: "biology",
        nodeId: "competitive_inhibition",
        studentText: "hi",
      }),
    });
    expect((await POST(shortTextReq)).status).toBe(400);
  });

  it("returns 404 when nodeId does not exist in ontology", async () => {
    const req = new Request("http://localhost:3000/api/classify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        domainId: "cs",
        nodeId: "nonexistent_node",
        studentText: "Some student explanation here.",
      }),
    });
    expect((await POST(req)).status).toBe(404);
  });

  it("returns mode='live' when GEMINI_API_KEY is set and Gemini succeeds", async () => {
    process.env.GEMINI_API_KEY = "test-key-mocked";
    vi.spyOn(geminiModule, "classifyWithGemini").mockResolvedValueOnce({
      model: "gemini-2.5-flash",
      result: {
        matchedMisconceptionId: "cs_m_loop_overwrite",
        isMasteredReasoning: false,
        confidence: 0.92,
        evidenceQuote: '"updated in place from 3 to 2 to 1"',
        briefRationale: "Student described single-variable loop mutation rather than stack frames.",
      },
    });

    const req = new Request("http://localhost:3000/api/classify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        domainId: "cs",
        nodeId: "recursive_tracing",
        studentText: "The variable n gets updated in place from 3 to 2 to 1.",
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const parsed = ClassifyResponseSchema.parse(await res.json());
    expect(parsed.mode).toBe("live");
    expect(parsed.model).toBe("gemini-2.5-flash");
    expect(parsed.result.matchedMisconceptionId).toBe("cs_m_loop_overwrite");
  });

  it("degrades seamlessly to mode='fallback' (HTTP 200) if Gemini throws or times out", async () => {
    process.env.GEMINI_API_KEY = "test-key-failing";
    vi.spyOn(geminiModule, "classifyWithGemini").mockRejectedValueOnce(
      new Error("AbortError: timeout exceeded")
    );

    const req = new Request("http://localhost:3000/api/classify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        domainId: "biology",
        nodeId: "competitive_inhibition",
        studentText: "Enzymes get used up and consumed during the reaction.",
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const parsed = ClassifyResponseSchema.parse(await res.json());
    expect(parsed.mode).toBe("fallback");
    expect(parsed.result.matchedMisconceptionId).toBe("bio_m_enzyme_consumed");
  });
});
