import { describe, expect, it } from "vitest";
import { DEMO_PRESETS } from "@/data/demoPresets";
import { BIOLOGY_ONTOLOGY } from "@/data/ontologies/biology";
import { CS_ONTOLOGY } from "@/data/ontologies/cs";
import { getOntology } from "@/data/ontologies";
import {
  applyClassificationEvidence,
  applyProbeAnswer,
  bayesUpdate,
  initDomainBeliefs,
  initPreviewBeliefs,
  markRootCauseIsolated,
  MASTERY_THRESHOLD,
  propagateMasteryRipple,
  REPAIRED_POSTERIOR,
} from "@/engine/beliefEngine";
import {
  getAllDependents,
  getAllPrerequisites,
  getShortestTracePath,
  isFoundationNode,
  topologicalSort,
} from "@/engine/dagUtils";
import { classifyReasoningFallback } from "@/engine/fallbackClassifier";
import {
  binaryEntropy,
  evaluateBisectionStep,
  MAX_DIAGNOSTIC_PROBES,
} from "@/engine/probeSelector";
import { ClassifyResultSchema } from "@/engine/types";

describe("DAG Traversal Utilities (dagUtils)", () => {
  it("computes valid topological sorts and foundation nodes for both ontologies", () => {
    const bioOrder = topologicalSort(BIOLOGY_ONTOLOGY);
    expect(bioOrder).toHaveLength(BIOLOGY_ONTOLOGY.nodes.length);
    expect(bioOrder[0]).toBe("competitive_inhibition");
    expect(isFoundationNode(BIOLOGY_ONTOLOGY, "catalyst_conservation")).toBe(true);
    expect(isFoundationNode(BIOLOGY_ONTOLOGY, "active_site_saturation")).toBe(false);

    const csOrder = topologicalSort(CS_ONTOLOGY);
    expect(csOrder).toHaveLength(CS_ONTOLOGY.nodes.length);
    expect(csOrder[0]).toBe("recursive_tracing");
    expect(isFoundationNode(CS_ONTOLOGY, "function_invocation")).toBe(true);
  });

  it("extracts shortest upstream trace paths accurately", () => {
    const bioPath = getShortestTracePath(
      BIOLOGY_ONTOLOGY,
      "competitive_inhibition",
      "active_site_saturation"
    );
    expect(bioPath).toHaveLength(3);
    expect(bioPath[0]).toBe("competitive_inhibition");
    expect(bioPath[2]).toBe("active_site_saturation");

    const csPath = getShortestTracePath(
      CS_ONTOLOGY,
      "recursive_tracing",
      "per_frame_stack_scope"
    );
    expect(csPath).toHaveLength(3);
    expect(csPath[0]).toBe("recursive_tracing");
    expect(csPath[2]).toBe("per_frame_stack_scope");

    expect(getAllPrerequisites(BIOLOGY_ONTOLOGY, "competitive_inhibition")).toHaveLength(5);
    expect(getAllDependents(CS_ONTOLOGY, "function_invocation")).toHaveLength(5);
  });
});

describe("Bayesian Belief Engine & Mastery Ripple", () => {
  it("performs monotonic, bounded Bayesian posterior updates", () => {
    expect(bayesUpdate(0.5, 4.0)).toBeGreaterThan(0.75);
    expect(bayesUpdate(0.5, 0.2)).toBeLessThan(0.25);
    expect(bayesUpdate(0.95, 50)).toBeLessThanOrEqual(0.98);
    expect(bayesUpdate(0.05, 0.01)).toBeGreaterThanOrEqual(0.04);
  });

  it("cascades mastery ripple upward from repaired root cause to surface target", () => {
    const initial = initDomainBeliefs(BIOLOGY_ONTOLOGY);
    const tracePath = getShortestTracePath(
      BIOLOGY_ONTOLOGY,
      "competitive_inhibition",
      "active_site_saturation"
    );
    const isolated = markRootCauseIsolated(
      initial,
      BIOLOGY_ONTOLOGY,
      "active_site_saturation",
      "bio_m_sat_multi_bind"
    );
    expect(isolated["active_site_saturation"]?.status).toBe("root_cause");

    const rippled = propagateMasteryRipple(
      isolated,
      BIOLOGY_ONTOLOGY,
      "active_site_saturation",
      tracePath
    );
    expect(rippled["active_site_saturation"]?.status).toBe("repaired");
    expect(rippled["active_site_saturation"]?.masteryProb).toBe(REPAIRED_POSTERIOR);
    expect(rippled["michaelis_menten_curve"]?.status).toBe("mastered");
    expect(rippled["competitive_inhibition"]?.status).toBe("mastered");
  });

  it("pre-seeds illustrative first-load graph states (probing, mastered, root_cause, unvisited)", () => {
    for (const ontology of [BIOLOGY_ONTOLOGY, CS_ONTOLOGY]) {
      const preview = initPreviewBeliefs(ontology);
      const statuses = Object.values(preview.beliefs).map((b) => b.status);
      expect(preview.beliefs[ontology.targetNodeId]?.status).toBe("probing");
      expect(statuses).toContain("mastered");
      expect(statuses).toContain("root_cause");
      expect(statuses).toContain("unvisited");
      expect(preview.previewTracePath.length).toBeGreaterThanOrEqual(2);
    }
  });
});

describe("Deterministic Fallback Classifier", () => {
  it("classifies all 4 judge demo presets accurately and satisfies Zod contract", () => {
    for (const preset of DEMO_PRESETS) {
      const ontology = getOntology(preset.domainId);
      const res = classifyReasoningFallback(
        ontology,
        ontology.targetNodeId,
        preset.studentReasoningText
      );
      expect(ClassifyResultSchema.safeParse(res).success).toBe(true);
      expect(res.isMasteredReasoning).toBe(false);
      expect(res.matchedMisconceptionId).toBe(preset.expectedMisconceptionId);
      expect(res.evidenceQuote.length).toBeGreaterThan(4);
    }
  });

  it("respects negations and avoids false positives on true conceptual mastery", () => {
    const bioMastery = classifyReasoningFallback(
      BIOLOGY_ONTOLOGY,
      "competitive_inhibition",
      "The rate does not increase linearly — it plateaus at Vmax because every enzyme active site is already occupied and extra substrate must wait."
    );
    expect(bioMastery.isMasteredReasoning).toBe(true);
    expect(bioMastery.matchedMisconceptionId).toBeNull();

    const csMastery = classifyReasoningFallback(
      CS_ONTOLOGY,
      "recursive_tracing",
      "n is not overwritten in place; each call pushes a separate stack frame with an isolated local copy of n that pauses until unwinding."
    );
    expect(csMastery.isMasteredReasoning).toBe(true);
    expect(csMastery.matchedMisconceptionId).toBeNull();
  });
});

describe("Backward DAG Bisection (probeSelector)", () => {
  it("peaks binary entropy at 0.50 and drops near extremes", () => {
    expect(binaryEntropy(0.5)).toBeCloseTo(1.0, 4);
    expect(binaryEntropy(0.9)).toBeLessThan(0.5);
    expect(binaryEntropy(0.1)).toBeLessThan(0.5);
  });

  it("isolates every 1-click judge demo preset's true root cause in <= 3 probes", () => {
    for (const preset of DEMO_PRESETS) {
      const ontology = getOntology(preset.domainId);
      let beliefs = initDomainBeliefs(ontology);

      // Step 1: Classify surface stress-test explanation
      const surfaceClass = classifyReasoningFallback(
        ontology,
        ontology.targetNodeId,
        preset.studentReasoningText
      );
      const step1 = applyClassificationEvidence(
        beliefs,
        ontology,
        ontology.targetNodeId,
        surfaceClass
      );
      beliefs = step1.beliefs;

      let decision = evaluateBisectionStep(
        ontology,
        beliefs,
        ontology.targetNodeId,
        step1.impliedUpstreamNodeId
      );
      expect(decision.kind).toBe("next_probe");
      if (decision.kind !== "next_probe") continue;
      expect(decision.targetNodeId).toBe(preset.expectedRootNodeId);

      // Simulate student failing the expected root node and passing any deeper foundation check
      let probesTaken = 1; // counting surface classification
      while (decision.kind === "next_probe" && probesTaken <= MAX_DIAGNOSTIC_PROBES) {
        const targetId = decision.targetNodeId;
        const probeNode = ontology.nodes.find((n) => n.id === targetId)!;
        const shouldFail = probeNode.id === preset.expectedRootNodeId;
        const chosenOption = probeNode.upstreamProbe.options.find(
          (o) => o.indicatesMastery === !shouldFail
        )!;
        const nextStep = applyProbeAnswer(beliefs, ontology, probeNode.id, chosenOption);
        beliefs = nextStep.beliefs;
        probesTaken += 1;
        decision = evaluateBisectionStep(
          ontology,
          beliefs,
          probeNode.id,
          nextStep.impliedUpstreamNodeId
        );
      }

      expect(decision.kind).toBe("root_isolated");
      if (decision.kind !== "root_isolated") continue;
      expect(decision.rootNodeId).toBe(preset.expectedRootNodeId);
      expect(decision.hopsUpstream).toBeGreaterThanOrEqual(1);
      expect(probesTaken).toBeLessThanOrEqual(MAX_DIAGNOSTIC_PROBES);
    }
  });

  it("recognizes solid mastery immediately without triggering spurious upstream probes", () => {
    const bioBeliefs = initDomainBeliefs(BIOLOGY_ONTOLOGY);
    const bioRes = classifyReasoningFallback(
      BIOLOGY_ONTOLOGY,
      "competitive_inhibition",
      "The rate plateaus at Vmax because all active sites are already occupied and saturated, so extra substrate waits."
    );
    const updated = applyClassificationEvidence(
      bioBeliefs,
      BIOLOGY_ONTOLOGY,
      "competitive_inhibition",
      bioRes
    );
    expect(updated.beliefs["competitive_inhibition"]?.masteryProb).toBeGreaterThanOrEqual(
      MASTERY_THRESHOLD
    );
    const decision = evaluateBisectionStep(
      BIOLOGY_ONTOLOGY,
      updated.beliefs,
      "competitive_inhibition"
    );
    expect(decision.kind).toBe("mastered");
  });

  it("pivots cleanly across branches when an upstream probe passes and respects max probe budget", () => {
    let beliefs = initDomainBeliefs(CS_ONTOLOGY);
    // Generic fragile surface explanation
    const surfaceRes = classifyReasoningFallback(
      CS_ONTOLOGY,
      "recursive_tracing",
      "It just works out to 6 somehow when you call it."
    );
    const s1 = applyClassificationEvidence(beliefs, CS_ONTOLOGY, "recursive_tracing", surfaceRes);
    beliefs = s1.beliefs;

    let probesRun = 0;
    let lastNode = "recursive_tracing";
    let hint = s1.impliedUpstreamNodeId;

    while (probesRun <= MAX_DIAGNOSTIC_PROBES + 1) {
      const dec = evaluateBisectionStep(CS_ONTOLOGY, beliefs, lastNode, hint);
      if (dec.kind !== "next_probe") {
        expect(probesRun).toBeLessThanOrEqual(MAX_DIAGNOSTIC_PROBES);
        break;
      }
      // Student passes every upstream probe -> engine should keep pivoting and finish within budget
      const node = CS_ONTOLOGY.nodes.find((n) => n.id === dec.targetNodeId)!;
      const rightOpt = node.upstreamProbe.options.find((o) => o.indicatesMastery)!;
      const nextStep = applyProbeAnswer(beliefs, CS_ONTOLOGY, node.id, rightOpt);
      beliefs = nextStep.beliefs;
      lastNode = node.id;
      hint = nextStep.impliedUpstreamNodeId;
      probesRun += 1;
    }

    expect(probesRun).toBeLessThanOrEqual(MAX_DIAGNOSTIC_PROBES);
  });
});
