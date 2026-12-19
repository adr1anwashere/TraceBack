import { GoogleGenAI, Type } from "@google/genai";
import {
  ClassifyResultSchema,
  type ClassifyResult,
  type ConceptNode,
} from "@/engine/types";

export const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";
export const GEMINI_TIMEOUT_MS = 12000;

export interface LiveClassificationOutcome {
  model: string;
  result: ClassifyResult;
}

function buildSystemInstruction(node: ConceptNode): string {
  const catalog = node.misconceptions
    .map(
      (m) =>
        `- ID: "${m.id}" | Title: "${m.title}" | Faulty Mental Rule: ${m.faultyMentalRule}`
    )
    .join("\n");

  return [
    "You are a strict educational reasoning classifier inside TraceBack.",
    "Your ONLY job is to classify a student's short explanation for a single concept against the provided misconception catalog.",
    "Do NOT act as a tutor. Do NOT invent new misconception IDs.",
    "",
    `Target Concept: ${node.title}`,
    `Formal Definition: ${node.formalDefinition}`,
    "",
    "Candidate Misconceptions (choose ONLY one of these exact IDs, or null if none apply):",
    catalog,
    "",
    "Classification Rules:",
    "1. If the student accurately explains the causal mechanism without holding a faulty rule, set isMasteredReasoning=true and matchedMisconceptionId=null.",
    "2. If the student expresses one of the candidate faulty mental rules, set isMasteredReasoning=false and matchedMisconceptionId to that exact ID.",
    "3. Pay close attention to negations (e.g., 'it does NOT scale linearly because sites saturate' indicates mastery, NOT linear scaling).",
    "4. Set evidenceQuote to a short verbatim quote from the student's text supporting your decision.",
    "5. Set briefRationale to 1 concise sentence explaining the classification.",
  ].join("\n");
}

/**
 * Calls Gemini Flash server-side with strict JSON schema output, a 6000ms AbortController timeout,
 * Zod validation, and ontology membership verification. Throws on any failure so callers
 * can cleanly degrade to the deterministic fallback classifier.
 */
function sanitizeEnvValue(raw: string | undefined): string {
  if (!raw) return "";
  return raw
    .trim()
    .replace(/^['"`]+|['"`]+$/g, "")
    .replace(/[\r\n]+/g, "")
    .trim();
}

function resolveGeminiModel(explicitModel?: string): string {
  const candidate = (
    explicitModel?.trim() ||
    sanitizeEnvValue(process.env.GEMINI_MODEL)
      .replace(/^GEMINI_MODEL=/i, "")
      .replace(/^models\//i, "")
      .trim()
  );
  // Only accept clean Gemini model identifiers (no spaces, slashes, or punctuation)
  if (/^gemini-[a-z0-9._-]+$/i.test(candidate)) {
    return candidate;
  }
  return DEFAULT_GEMINI_MODEL;
}

export async function classifyWithGemini(
  node: ConceptNode,
  studentText: string,
  options?: { apiKey?: string; model?: string; timeoutMs?: number }
): Promise<LiveClassificationOutcome> {
  const rawKey = options?.apiKey ?? process.env.GEMINI_API_KEY;
  const apiKey = sanitizeEnvValue(rawKey).replace(/^GEMINI_API_KEY=/i, "").trim();
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured");
  }

  const model = resolveGeminiModel(options?.model);
  const timeoutMs = options?.timeoutMs ?? GEMINI_TIMEOUT_MS;

  const ai = new GoogleGenAI({ apiKey });
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await ai.models.generateContent({
      model,
      contents: `Student explanation:\n"""\n${studentText}\n"""`,
      config: {
        systemInstruction: buildSystemInstruction(node),
        temperature: 0.1,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            matchedMisconceptionId: {
              type: Type.STRING,
              nullable: true,
              description: "Exact misconception ID from catalog, or null if mastered or no match.",
            },
            isMasteredReasoning: {
              type: Type.BOOLEAN,
              description: "True only when the student demonstrates sound causal reasoning.",
            },
            confidence: {
              type: Type.NUMBER,
              description: "Confidence score between 0.0 and 1.0.",
            },
            evidenceQuote: {
              type: Type.STRING,
              description: "Short verbatim span quoted from the student explanation.",
            },
            briefRationale: {
              type: Type.STRING,
              description: "One concise sentence explaining the classification.",
            },
          },
          required: [
            "matchedMisconceptionId",
            "isMasteredReasoning",
            "confidence",
            "evidenceQuote",
            "briefRationale",
          ],
        },
        abortSignal: controller.signal,
      },
    });

    const rawText = response.text?.trim();
    if (!rawText) {
      throw new Error("Empty response from Gemini");
    }

    const parsedJson: unknown = JSON.parse(rawText);
    const validated = ClassifyResultSchema.safeParse(parsedJson);
    if (!validated.success) {
      throw new Error("Gemini output failed Zod schema validation");
    }

    const result = validated.data;

    // Ontology membership guard: reject hallucinated misconception IDs
    if (result.matchedMisconceptionId !== null) {
      const validIds = new Set(node.misconceptions.map((m) => m.id));
      if (!validIds.has(result.matchedMisconceptionId)) {
        throw new Error(
          `Hallucinated misconception ID "${result.matchedMisconceptionId}" not in node "${node.id}"`
        );
      }
    }

    // Consistency guard: cannot simultaneously match a misconception and claim full mastery
    if (result.matchedMisconceptionId !== null && result.isMasteredReasoning) {
      result.isMasteredReasoning = false;
    }

    return { model, result };
  } finally {
    clearTimeout(timer);
  }
}
