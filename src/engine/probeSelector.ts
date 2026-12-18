import {
  MASTERY_THRESHOLD,
  ROOT_FAILURE_THRESHOLD,
} from "@/engine/beliefEngine";
import {
  getAllDependents,
  getAllPrerequisites,
  getDirectPrerequisites,
  getShortestTracePath,
  isFoundationNode,
} from "@/engine/dagUtils";
import type { DomainOntology, NodeBelief } from "@/engine/types";

export const MAX_DIAGNOSTIC_PROBES = 3;

/**
 * Shannon binary entropy H(p) in bits (0..1). Peaks at p = 0.50.
 */
export function binaryEntropy(p: number): number {
  const clamped = Math.max(1e-6, Math.min(1 - 1e-6, p));
  return -(clamped * Math.log2(clamped) + (1 - clamped) * Math.log2(1 - clamped));
}

/**
 * Computes expected diagnostic value for probing `nodeId`:
 * combines Shannon entropy (uncertainty), structural centrality in the DAG
 * (downstream concepts explained by this prerequisite), and evidence hints.
 */
export function scoreProbeCandidate(
  ontology: DomainOntology,
  beliefs: Record<string, NodeBelief>,
  nodeId: string,
  hintedUpstreamNodeId?: string | null
): number {
  const belief = beliefs[nodeId];
  if (!belief) return 0;

  // Avoid re-probing already probed or firmly mastered nodes
  if (belief.probesAttempted > 0) return 0;
  if (belief.masteryProb >= MASTERY_THRESHOLD) return 0;

  const entropy = binaryEntropy(belief.masteryProb);
  const totalNodes = Math.max(1, ontology.nodes.length - 1);
  const downstreamRatio = getAllDependents(ontology, nodeId).length / totalNodes;

  // True DAG bisection favors balanced mid-graph splitters (ratio near 0.5) over extreme leaves
  const bisectionBalance = 1.0 + 0.65 * (1 - Math.abs(downstreamRatio - 0.5) * 1.4);
  const suspicionBoost = belief.masteryProb < 0.48 ? 1.25 : 1.0;
  const hintBonus = hintedUpstreamNodeId && nodeId === hintedUpstreamNodeId ? 1.65 : 0;

  return Number((entropy * bisectionBalance * suspicionBoost + hintBonus).toFixed(3));
}

export type BisectionDecision =
  | {
      kind: "mastered";
      summary: string;
    }
  | {
      kind: "root_isolated";
      rootNodeId: string;
      misconceptionId: string | null;
      tracePath: string[];
      hopsUpstream: number;
      rationale: string;
    }
  | {
      kind: "next_probe";
      targetNodeId: string;
      infoGainScore: number;
      tracePath: string[];
      rationale: string;
    };

/**
 * Core Backward DAG Bisection algorithm ("git bisect for mental models").
 * Inspects current belief state across the Prerequisite DAG and decides whether:
 *  1. The learner demonstrated solid mastery,
 *  2. The root-cause misconception has been isolated, or
 *  3. Another targeted upstream prerequisite probe maximizes information gain.
 */
export function evaluateBisectionStep(
  ontology: DomainOntology,
  beliefs: Record<string, NodeBelief>,
  lastProbedNodeId: string,
  hintedUpstreamNodeId?: string | null
): BisectionDecision {
  const surfaceNodeId = ontology.targetNodeId;
  const surfaceBelief = beliefs[surfaceNodeId];

  // 1. Check if surface concept is solidly mastered and no upstream node is failing
  const anyFailing = Object.values(beliefs).some(
    (b) => b.probesAttempted > 0 && b.masteryProb < ROOT_FAILURE_THRESHOLD
  );
  if (surfaceBelief && surfaceBelief.masteryProb >= MASTERY_THRESHOLD && !anyFailing) {
    return {
      kind: "mastered",
      summary: `Verified solid mental model on ${ontology.name} (P = ${Math.round(
        surfaceBelief.masteryProb * 100
      )}%). No upstream prerequisite gaps detected.`,
    };
  }

  // Count total upstream probes already executed (excluding the initial surface stress test)
  const upstreamProbesDone = Object.values(beliefs).reduce(
    (sum, b) => sum + (b.nodeId === surfaceNodeId ? 0 : b.probesAttempted),
    0
  );

  // 2. Check if any probed upstream node has now isolated the root cause
  // (true git-bisect boundary: node is BAD while its deeper prerequisite/hint is GOOD or leaf)
  const failingUpstreamNodes = Object.values(beliefs)
    .filter(
      (b) =>
        b.nodeId !== surfaceNodeId &&
        b.probesAttempted > 0 &&
        b.masteryProb < ROOT_FAILURE_THRESHOLD
    )
    .sort((a, b) => {
      const tierA = ontology.nodes.find((n) => n.id === a.nodeId)?.tier ?? 0;
      const tierB = ontology.nodes.find((n) => n.id === b.nodeId)?.tier ?? 0;
      return tierB - tierA; // deepest failing upstream node first
    });

  for (const failing of failingUpstreamNodes) {
    const prereqs = getDirectPrerequisites(ontology, failing.nodeId);
    const concept = ontology.nodes.find((n) => n.id === failing.nodeId);
    const matchedMisconception = concept?.misconceptions.find(
      (m) => m.id === failing.suspectedMisconceptionId
    );
    const deeperHintId =
      failing.nodeId === lastProbedNodeId
        ? hintedUpstreamNodeId ?? matchedMisconception?.impliedUpstreamNodeId ?? null
        : matchedMisconception?.impliedUpstreamNodeId ?? null;

    const deeperHintUnprobed =
      Boolean(deeperHintId) &&
      deeperHintId !== failing.nodeId &&
      (beliefs[deeperHintId!]?.probesAttempted ?? 1) === 0;

    const allPrereqsClearOrLeaf =
      isFoundationNode(ontology, failing.nodeId) ||
      prereqs.every((id) => (beliefs[id]?.masteryProb ?? 0.5) >= MASTERY_THRESHOLD);

    if (allPrereqsClearOrLeaf || !deeperHintUnprobed || upstreamProbesDone >= MAX_DIAGNOSTIC_PROBES) {
      const tracePath = getShortestTracePath(ontology, surfaceNodeId, failing.nodeId);
      const hopsUpstream = Math.max(0, tracePath.length - 1);
      return {
        kind: "root_isolated",
        rootNodeId: failing.nodeId,
        misconceptionId: failing.suspectedMisconceptionId,
        tracePath: tracePath.length > 0 ? tracePath : [surfaceNodeId, failing.nodeId],
        hopsUpstream,
        rationale: `Isolated upstream root misconception at "${
          concept?.title ?? failing.nodeId
        }" (${hopsUpstream} ${hopsUpstream === 1 ? "hop" : "hops"} upstream from ${
          ontology.nodes.find((n) => n.id === surfaceNodeId)?.title ?? surfaceNodeId
        }).`,
      };
    }
  }

  // 3. Enforce max probe budget: isolate the deepest failing node if budget is exhausted
  if (upstreamProbesDone >= MAX_DIAGNOSTIC_PROBES) {
    const failingNodes = Object.values(beliefs)
      .filter((b) => b.masteryProb < MASTERY_THRESHOLD)
      .sort((a, b) => {
        const tierA = ontology.nodes.find((n) => n.id === a.nodeId)?.tier ?? 0;
        const tierB = ontology.nodes.find((n) => n.id === b.nodeId)?.tier ?? 0;
        if (tierB !== tierA) return tierB - tierA;
        return a.masteryProb - b.masteryProb;
      });

    const deepest = failingNodes[0] ?? surfaceBelief;
    const rootNodeId = deepest?.nodeId ?? surfaceNodeId;
    const tracePath = getShortestTracePath(ontology, surfaceNodeId, rootNodeId);
    return {
      kind: "root_isolated",
      rootNodeId,
      misconceptionId: deepest?.suspectedMisconceptionId ?? null,
      tracePath: tracePath.length > 0 ? tracePath : [surfaceNodeId],
      hopsUpstream: Math.max(0, tracePath.length - 1),
      rationale: `Diagnostic probe budget (${MAX_DIAGNOSTIC_PROBES}) reached — localized deepest gap at "${
        ontology.nodes.find((n) => n.id === rootNodeId)?.title ?? rootNodeId
      }".`,
    };
  }

  // 4. Select highest information-gain unprobed upstream prerequisite node
  const candidates = getAllPrerequisites(ontology, surfaceNodeId);
  let bestNodeId: string | null = null;
  let bestScore = -1;

  for (const candidateId of candidates) {
    const score = scoreProbeCandidate(ontology, beliefs, candidateId, hintedUpstreamNodeId);
    if (score > bestScore) {
      bestScore = score;
      bestNodeId = candidateId;
    }
  }

  if (bestNodeId && bestScore > 0) {
    const tracePath = getShortestTracePath(ontology, surfaceNodeId, bestNodeId);
    const targetNode = ontology.nodes.find((n) => n.id === bestNodeId);
    return {
      kind: "next_probe",
      targetNodeId: bestNodeId,
      infoGainScore: Number(Math.min(0.99, bestScore / 2.2).toFixed(2)),
      tracePath: tracePath.length > 0 ? tracePath : [surfaceNodeId, bestNodeId],
      rationale: `Walking upstream → Testing prerequisite: ${
        targetNode?.title ?? bestNodeId
      } (info-gain: ${Math.min(0.99, bestScore / 2.2).toFixed(2)})`,
    };
  }

  // 5. Fallback: if all prerequisites passed, the gap lives at the surface node itself
  return {
    kind: "root_isolated",
    rootNodeId: surfaceNodeId,
    misconceptionId: surfaceBelief?.suspectedMisconceptionId ?? null,
    tracePath: [surfaceNodeId],
    hopsUpstream: 0,
    rationale: `All upstream prerequisites verified — misconception is localized directly at "${
      ontology.nodes.find((n) => n.id === surfaceNodeId)?.title ?? surfaceNodeId
    }".`,
  };
}
