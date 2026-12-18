import {
  getAllDependents,
  getDirectPrerequisites,
  getShortestTracePath,
} from "@/engine/dagUtils";
import type {
  ClassifyResult,
  DomainOntology,
  NodeBelief,
  NodeStatus,
  ProbeOption,
} from "@/engine/types";

export const PRIOR_MASTERY = 0.5;
export const MASTERY_THRESHOLD = 0.72;
export const ROOT_FAILURE_THRESHOLD = 0.34;
export const REPAIRED_POSTERIOR = 0.94;

const MIN_PROB = 0.04;
const MAX_PROB = 0.98;

function clampProb(p: number): number {
  return Math.max(MIN_PROB, Math.min(MAX_PROB, Number(p.toFixed(4))));
}

/**
 * Exact single-step Bayesian update in odds form:
 * odds_post = (p / (1 - p)) * likelihoodRatio
 */
export function bayesUpdate(prior: number, likelihoodRatio: number): number {
  const safePrior = clampProb(prior);
  const priorOdds = safePrior / (1 - safePrior);
  const postOdds = priorOdds * Math.max(0.01, likelihoodRatio);
  return clampProb(postOdds / (1 + postOdds));
}

export function deriveNodeStatus(
  masteryProb: number,
  probesAttempted: number,
  options?: { isRootCause?: boolean; isRepaired?: boolean }
): NodeStatus {
  if (options?.isRepaired) return "repaired";
  if (options?.isRootCause) return "root_cause";
  if (masteryProb >= MASTERY_THRESHOLD) return "mastered";
  if (probesAttempted === 0 && Math.abs(masteryProb - PRIOR_MASTERY) < 0.02) {
    return "unvisited";
  }
  return "probing";
}

export function initDomainBeliefs(ontology: DomainOntology): Record<string, NodeBelief> {
  const beliefs: Record<string, NodeBelief> = {};
  for (const node of ontology.nodes) {
    beliefs[node.id] = {
      nodeId: node.id,
      masteryProb: PRIOR_MASTERY,
      status: "unvisited",
      suspectedMisconceptionId: null,
      probesAttempted: 0,
    };
  }
  return beliefs;
}

/**
 * Pre-seeds the Knowledge Graph on first load in an illustrative diagnostic story state:
 * top topic probing (amber), one foundational prerequisite mastered (green),
 * one upstream concept flagged as root cause (red), and remaining nodes unvisited (gray).
 * Once the student submits an explanation, live Bayesian updates start fresh from priors.
 */
export function initPreviewBeliefs(ontology: DomainOntology): {
  beliefs: Record<string, NodeBelief>;
  previewRootId: string;
  previewTracePath: string[];
} {
  const beliefs = initDomainBeliefs(ontology);
  const targetId = ontology.targetNodeId;
  const previewRootId =
    ontology.id === "biology" ? "active_site_saturation" : "per_frame_stack_scope";
  const foundationId =
    ontology.id === "biology" ? "catalyst_conservation" : "function_invocation";

  const targetBelief = beliefs[targetId];
  if (targetBelief) {
    targetBelief.masteryProb = 0.58;
    targetBelief.status = "probing";
  }

  const rootBelief = beliefs[previewRootId];
  if (rootBelief) {
    rootBelief.masteryProb = 0.22;
    rootBelief.status = "root_cause";
    rootBelief.suspectedMisconceptionId =
      ontology.nodes.find((n) => n.id === previewRootId)?.misconceptions[0]?.id ?? null;
  }

  const foundationBelief = beliefs[foundationId];
  if (foundationBelief) {
    foundationBelief.masteryProb = 0.88;
    foundationBelief.status = "mastered";
  }

  const previewTracePath = getShortestTracePath(ontology, targetId, previewRootId);
  return {
    beliefs,
    previewRootId,
    previewTracePath: previewTracePath.length > 0 ? previewTracePath : [targetId, previewRootId],
  };
}

function cloneBeliefs(beliefs: Record<string, NodeBelief>): Record<string, NodeBelief> {
  const next: Record<string, NodeBelief> = {};
  for (const [id, b] of Object.entries(beliefs)) {
    next[id] = { ...b };
  }
  return next;
}

export interface EvidenceUpdateOutcome {
  beliefs: Record<string, NodeBelief>;
  impliedUpstreamNodeId: string | null;
}

/**
 * Applies Stage 01 free-text classification evidence to the Prerequisite DAG.
 * Propagates diagnostic suspicion upstream along prerequisite paths when a
 * misconception is detected, or reinforces mastery when reasoning is sound.
 */
export function applyClassificationEvidence(
  beliefs: Record<string, NodeBelief>,
  ontology: DomainOntology,
  nodeId: string,
  classification: ClassifyResult
): EvidenceUpdateOutcome {
  const next = cloneBeliefs(beliefs);
  const target = next[nodeId];
  if (!target) return { beliefs: next, impliedUpstreamNodeId: null };

  target.probesAttempted += 1;

  if (classification.isMasteredReasoning && !classification.matchedMisconceptionId) {
    const lr = 1.5 + 5.5 * classification.confidence;
    target.masteryProb = bayesUpdate(target.masteryProb, lr);
    target.status = deriveNodeStatus(target.masteryProb, target.probesAttempted);
    target.suspectedMisconceptionId = null;

    // Demonstrating solid reasoning at a dependent concept lifts confidence in its direct prerequisites
    for (const prereqId of getDirectPrerequisites(ontology, nodeId)) {
      const prereq = next[prereqId];
      if (!prereq) continue;
      prereq.masteryProb = bayesUpdate(prereq.masteryProb, 1.85);
      prereq.status = deriveNodeStatus(prereq.masteryProb, prereq.probesAttempted);
    }

    return { beliefs: next, impliedUpstreamNodeId: null };
  }

  // Misconception or fragile reasoning detected at `nodeId`
  const negativeLr = Math.max(0.14, 0.55 - 0.38 * classification.confidence);
  target.masteryProb = bayesUpdate(target.masteryProb, negativeLr);
  target.suspectedMisconceptionId = classification.matchedMisconceptionId;
  target.status = "probing";

  const concept = ontology.nodes.find((n) => n.id === nodeId);
  const matchedEntry = concept?.misconceptions.find(
    (m) => m.id === classification.matchedMisconceptionId
  );
  const impliedUpstreamNodeId = matchedEntry?.impliedUpstreamNodeId ?? null;

  if (impliedUpstreamNodeId && next[impliedUpstreamNodeId]) {
    const path = getShortestTracePath(ontology, nodeId, impliedUpstreamNodeId);
    for (const stepId of path) {
      if (stepId === nodeId) continue;
      const stepBelief = next[stepId];
      if (!stepBelief) continue;
      const lr = stepId === impliedUpstreamNodeId ? 0.52 : 0.68;
      stepBelief.masteryProb = bayesUpdate(stepBelief.masteryProb, lr);
      stepBelief.status = "probing";
    }
  } else {
    // No explicit upstream hint: apply mild suspicion to direct prerequisites
    for (const prereqId of getDirectPrerequisites(ontology, nodeId)) {
      const prereq = next[prereqId];
      if (!prereq || prereq.status === "mastered") continue;
      prereq.masteryProb = bayesUpdate(prereq.masteryProb, 0.72);
      prereq.status = "probing";
    }
  }

  return { beliefs: next, impliedUpstreamNodeId };
}

/**
 * Applies a structured Stage 02 upstream probe answer to the DAG belief state.
 */
export function applyProbeAnswer(
  beliefs: Record<string, NodeBelief>,
  ontology: DomainOntology,
  nodeId: string,
  option: ProbeOption
): EvidenceUpdateOutcome {
  const next = cloneBeliefs(beliefs);
  const target = next[nodeId];
  if (!target) return { beliefs: next, impliedUpstreamNodeId: null };

  target.probesAttempted += 1;

  if (option.indicatesMastery) {
    target.masteryProb = bayesUpdate(target.masteryProb, 6.0);
    target.suspectedMisconceptionId = null;
    target.status = deriveNodeStatus(target.masteryProb, target.probesAttempted);

    // Passing a node reinforces its direct prerequisites
    for (const prereqId of getDirectPrerequisites(ontology, nodeId)) {
      const prereq = next[prereqId];
      if (!prereq) continue;
      prereq.masteryProb = bayesUpdate(prereq.masteryProb, 1.65);
      prereq.status = deriveNodeStatus(prereq.masteryProb, prereq.probesAttempted);
    }

    return { beliefs: next, impliedUpstreamNodeId: null };
  }

  // Probe revealed a misconception at `nodeId`
  target.masteryProb = bayesUpdate(target.masteryProb, 0.16);
  target.suspectedMisconceptionId = option.misconceptionId;
  target.status = "probing";

  const concept = ontology.nodes.find((n) => n.id === nodeId);
  const matchedEntry = concept?.misconceptions.find((m) => m.id === option.misconceptionId);
  const impliedUpstreamNodeId = matchedEntry?.impliedUpstreamNodeId ?? null;

  if (impliedUpstreamNodeId && next[impliedUpstreamNodeId]) {
    const upstream = next[impliedUpstreamNodeId];
    upstream.masteryProb = bayesUpdate(upstream.masteryProb, 0.56);
    upstream.status = "probing";
  }

  return { beliefs: next, impliedUpstreamNodeId };
}

/**
 * Marks a node as the isolated root-cause misconception and ensures verified
 * foundations beneath it reflect clean status for the Concept Map.
 */
export function markRootCauseIsolated(
  beliefs: Record<string, NodeBelief>,
  ontology: DomainOntology,
  rootNodeId: string,
  misconceptionId: string | null
): Record<string, NodeBelief> {
  const next = cloneBeliefs(beliefs);
  const root = next[rootNodeId];
  if (!root) return next;

  root.status = "root_cause";
  root.masteryProb = Math.min(root.masteryProb, 0.24);
  if (misconceptionId) {
    root.suspectedMisconceptionId = misconceptionId;
  }

  // If the isolated root sits above an untouched foundation, mark foundations as solid baseline
  for (const prereqId of getDirectPrerequisites(ontology, rootNodeId)) {
    const prereq = next[prereqId];
    if (prereq && prereq.status === "unvisited") {
      prereq.masteryProb = Math.max(prereq.masteryProb, 0.84);
      prereq.status = "mastered";
    }
  }

  return next;
}

/**
 * Stage 04 Transfer Success: marks the root cause repaired and cascades
 * mastery recovery upward along the traced path and dependent concepts.
 */
export function propagateMasteryRipple(
  beliefs: Record<string, NodeBelief>,
  ontology: DomainOntology,
  rootNodeId: string,
  tracedPath: string[]
): Record<string, NodeBelief> {
  const next = cloneBeliefs(beliefs);
  const root = next[rootNodeId];
  if (root) {
    root.masteryProb = REPAIRED_POSTERIOR;
    root.status = "repaired";
    root.suspectedMisconceptionId = null;
  }

  const affectedDependents = new Set<string>([
    ...tracedPath,
    ...getAllDependents(ontology, rootNodeId),
  ]);
  affectedDependents.delete(rootNodeId);

  for (const depId of affectedDependents) {
    const dep = next[depId];
    if (!dep) continue;
    dep.masteryProb = Math.max(dep.masteryProb, 0.89);
    dep.status = "mastered";
    dep.suspectedMisconceptionId = null;
  }

  return next;
}
