import { NextResponse } from "next/server";
import { getConceptNode, getOntology } from "@/data/ontologies";
import { classifyReasoningFallback } from "@/engine/fallbackClassifier";
import {
  ClassifyRequestSchema,
  ClassifyResponseSchema,
  type ClassifyResponse,
} from "@/engine/types";
import { classifyWithGemini } from "@/lib/gemini";
import { classifyRateLimiter, extractClientIp } from "@/lib/rateLimit";

const FALLBACK_MODEL_NAME = "deterministic-fallback-v1";

export async function POST(request: Request): Promise<NextResponse> {
  const startedAt = Date.now();

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON request body." },
      { status: 400 }
    );
  }

  const parsedRequest = ClassifyRequestSchema.safeParse(rawBody);
  if (!parsedRequest.success) {
    return NextResponse.json(
      {
        error: "Invalid classification request.",
        issues: parsedRequest.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 }
    );
  }

  const { domainId, nodeId, studentText } = parsedRequest.data;
  const ontology = getOntology(domainId);
  const node = getConceptNode(domainId, nodeId);

  if (!node) {
    return NextResponse.json(
      { error: `Unknown concept node "${nodeId}" for domain "${domainId}".` },
      { status: 404 }
    );
  }

  const hasApiKey = Boolean(process.env.GEMINI_API_KEY?.trim());
  const clientIp = extractClientIp(request.headers);
  const rateDecision = hasApiKey
    ? classifyRateLimiter.check(clientIp)
    : { allowed: false, remaining: 0, resetAfterMs: 0 };

  if (hasApiKey && rateDecision.allowed) {
    try {
      const live = await classifyWithGemini(node, studentText);
      const payload: ClassifyResponse = {
        mode: "live",
        model: live.model,
        latencyMs: Math.max(1, Date.now() - startedAt),
        result: live.result,
      };
      return NextResponse.json(ClassifyResponseSchema.parse(payload), { status: 200 });
    } catch {
      // Gracefully fall through to deterministic fallback (zero-flake demo guarantee)
    }
  }

  const fallbackResult = classifyReasoningFallback(ontology, node.id, studentText);
  const fallbackPayload: ClassifyResponse = {
    mode: "fallback",
    model: FALLBACK_MODEL_NAME,
    latencyMs: Math.max(1, Date.now() - startedAt),
    result: fallbackResult,
  };

  return NextResponse.json(ClassifyResponseSchema.parse(fallbackPayload), { status: 200 });
}
