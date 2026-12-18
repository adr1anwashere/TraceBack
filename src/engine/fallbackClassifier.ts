import type {
  ClassifyResult,
  ConceptNode,
  DomainOntology,
  MisconceptionEntry,
} from "@/engine/types";

const NEGATION_PREFIXES = [
  "not ",
  "never ",
  "don't ",
  "doesn't ",
  "does not ",
  "do not ",
  "isn't ",
  "is not ",
  "aren't ",
  "are not ",
  "cannot ",
  "can't ",
  "no longer ",
  "rather than ",
  "instead of ",
];

function normalize(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

function isNegatedAt(normalizedText: string, matchIndex: number): boolean {
  const windowStart = Math.max(0, matchIndex - 22);
  const prefixWindow = normalizedText.slice(windowStart, matchIndex);
  return NEGATION_PREFIXES.some((neg) => prefixWindow.endsWith(neg) || prefixWindow.includes(neg));
}

function extractEvidenceQuote(originalText: string, matchedPhrase: string): string {
  const trimmed = originalText.trim();
  if (trimmed.length <= 110) return `"${trimmed}"`;

  const idx = trimmed.toLowerCase().indexOf(matchedPhrase.toLowerCase());
  if (idx === -1) return `"${trimmed.slice(0, 100)}..."`;

  const start = Math.max(0, idx - 32);
  const end = Math.min(trimmed.length, idx + matchedPhrase.length + 42);
  const prefix = start > 0 ? "..." : "";
  const suffix = end < trimmed.length ? "..." : "";
  return `"${prefix}${trimmed.slice(start, end).trim()}${suffix}"`;
}

interface ScoredMisconception {
  entry: MisconceptionEntry;
  score: number;
  bestPhrase: string;
}

function scoreMisconception(
  normalizedText: string,
  entry: MisconceptionEntry
): ScoredMisconception {
  let score = 0;
  let bestPhrase = "";
  let bestPhraseWeight = 0;

  for (const kw of entry.diagnosticKeywords) {
    const normKw = normalize(kw);
    const idx = normalizedText.indexOf(normKw);
    if (idx === -1) continue;
    if (isNegatedAt(normalizedText, idx)) continue;

    const wordCount = normKw.split(" ").length;
    const weight = 1 + (wordCount - 1) * 0.55;
    score += weight;
    if (weight > bestPhraseWeight) {
      bestPhraseWeight = weight;
      bestPhrase = kw;
    }
  }

  // Penalize if explicit anti-keywords (correct-concept disambiguators) are present unnegated
  if (entry.antiKeywords && score > 0) {
    for (const anti of entry.antiKeywords) {
      const normAnti = normalize(anti);
      const idx = normalizedText.indexOf(normAnti);
      if (idx !== -1 && !isNegatedAt(normalizedText, idx)) {
        score = Math.max(0, score - 1.35);
      }
    }
  }

  return { entry, score, bestPhrase };
}

function scoreMastery(
  normalizedText: string,
  node: ConceptNode
): { score: number; bestPhrase: string } {
  let score = 0;
  let bestPhrase = "";
  let bestWeight = 0;

  for (const kw of node.masteryKeywords) {
    const normKw = normalize(kw);
    const idx = normalizedText.indexOf(normKw);
    if (idx === -1) continue;
    if (isNegatedAt(normalizedText, idx)) continue;

    const wordCount = normKw.split(" ").length;
    const weight = 1 + (wordCount - 1) * 0.45;
    score += weight;
    if (weight > bestWeight) {
      bestWeight = weight;
      bestPhrase = kw;
    }
  }

  return { score, bestPhrase };
}

/**
 * Pure deterministic reasoning classifier used as an offline/rate-limit fallback
 * and for fast reproducible unit tests. Always returns a valid ClassifyResult.
 */
export function classifyReasoningFallback(
  ontology: DomainOntology,
  nodeId: string,
  studentText: string
): ClassifyResult {
  const node = ontology.nodes.find((n) => n.id === nodeId) ?? ontology.nodes[0]!;
  const normalized = normalize(studentText);

  const scored = node.misconceptions
    .map((entry) => scoreMisconception(normalized, entry))
    .sort((a, b) => b.score - a.score);

  const topTrap = scored[0];
  const mastery = scoreMastery(normalized, node);

  // Strong misconception signal beats mastery keywords
  if (topTrap && topTrap.score >= 1.0 && topTrap.score >= mastery.score * 0.85) {
    const confidence = Number(Math.min(0.95, 0.66 + topTrap.score * 0.09).toFixed(2));
    return {
      matchedMisconceptionId: topTrap.entry.id,
      isMasteredReasoning: false,
      confidence,
      evidenceQuote: extractEvidenceQuote(studentText, topTrap.bestPhrase),
      briefRationale: `Matched "${topTrap.entry.title}" based on student's stated reasoning pattern.`,
    };
  }

  // Clear mastery signal with no strong misconception match
  if (mastery.score >= 1.5) {
    const confidence = Number(Math.min(0.94, 0.68 + mastery.score * 0.08).toFixed(2));
    return {
      matchedMisconceptionId: null,
      isMasteredReasoning: true,
      confidence,
      evidenceQuote: extractEvidenceQuote(studentText, mastery.bestPhrase),
      briefRationale: `Student articulated the core causal mechanism for ${node.title}.`,
    };
  }

  // Ambiguous / vague explanation: treat as fragile mental model requiring upstream verification
  const defaultTrap = node.misconceptions[0] ?? null;
  return {
    matchedMisconceptionId: defaultTrap?.id ?? null,
    isMasteredReasoning: false,
    confidence: 0.56,
    evidenceQuote: extractEvidenceQuote(studentText, studentText.slice(0, 40)),
    briefRationale: `Explanation did not explicitly ground the mechanism of ${node.title}; probing upstream prerequisites to confirm mental model.`,
  };
}
