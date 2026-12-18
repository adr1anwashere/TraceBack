import { describe, expect, it } from "vitest";
import { DEMO_PRESETS } from "@/data/demoPresets";
import { getConceptNode, getMisconceptionById, ONTOLOGIES } from "@/data/ontologies";
import { DemoPresetSchema, DomainOntologySchema, type DomainOntology } from "@/engine/types";

function hasCycle(ontology: DomainOntology): boolean {
  const adjacency = new Map<string, string[]>();
  for (const node of ontology.nodes) {
    adjacency.set(node.id, []);
  }
  for (const edge of ontology.edges) {
    adjacency.get(edge.source)?.push(edge.target);
  }

  // 0 = unvisited, 1 = visiting, 2 = visited
  const color = new Map<string, number>();

  const dfs = (nodeId: string): boolean => {
    color.set(nodeId, 1);
    for (const next of adjacency.get(nodeId) ?? []) {
      const state = color.get(next) ?? 0;
      if (state === 1) return true;
      if (state === 0 && dfs(next)) return true;
    }
    color.set(nodeId, 2);
    return false;
  };

  for (const node of ontology.nodes) {
    if ((color.get(node.id) ?? 0) === 0) {
      if (dfs(node.id)) return true;
    }
  }
  return false;
}

describe("Curated Prerequisite Knowledge Graph Ontologies", () => {
  const ontologyEntries = Object.values(ONTOLOGIES);

  it.each(ontologyEntries)("$id passes strict DomainOntologySchema validation", (ontology) => {
    const parsed = DomainOntologySchema.safeParse(ontology);
    expect(parsed.success).toBe(true);
  });

  it.each(ontologyEntries)("$id is a strictly acyclic branching DAG with valid edges", (ontology) => {
    const nodeIds = new Set(ontology.nodes.map((n) => n.id));
    expect(nodeIds.size).toBe(ontology.nodes.length);
    expect(nodeIds.size).toBeGreaterThanOrEqual(6);
    expect(nodeIds.has(ontology.targetNodeId)).toBe(true);

    const edgeKeys = new Set<string>();
    for (const edge of ontology.edges) {
      expect(nodeIds.has(edge.source)).toBe(true);
      expect(nodeIds.has(edge.target)).toBe(true);
      expect(edge.source).not.toBe(edge.target);
      const key = `${edge.source}->${edge.target}`;
      expect(edgeKeys.has(key)).toBe(false);
      edgeKeys.add(key);
    }

    // Target surface node must have no incoming edges from higher concepts
    const incomingToTarget = ontology.edges.filter((e) => e.target === ontology.targetNodeId);
    expect(incomingToTarget).toHaveLength(0);

    // Must be acyclic
    expect(hasCycle(ontology)).toBe(false);

    // Must be genuinely branching (at least one node has >= 2 outgoing prerequisite edges)
    const outDegree = new Map<string, number>();
    for (const edge of ontology.edges) {
      outDegree.set(edge.source, (outDegree.get(edge.source) ?? 0) + 1);
    }
    expect(Math.max(...outDegree.values())).toBeGreaterThanOrEqual(2);
  });

  it.each(ontologyEntries)("$id has unique misconception IDs and consistent probe/transfer mappings", (ontology) => {
    const nodeIds = new Set(ontology.nodes.map((n) => n.id));
    const misconceptionIds = new Set<string>();

    for (const node of ontology.nodes) {
      const localMisconceptionIds = new Set<string>();
      for (const m of node.misconceptions) {
        expect(misconceptionIds.has(m.id)).toBe(false);
        misconceptionIds.add(m.id);
        localMisconceptionIds.add(m.id);
        if (m.impliedUpstreamNodeId) {
          expect(nodeIds.has(m.impliedUpstreamNodeId)).toBe(true);
          expect(m.impliedUpstreamNodeId).not.toBe(node.id);
        }
      }

      // Probe must contain at least one mastery option and one diagnostic misconception option
      const masteryOptions = node.upstreamProbe.options.filter((o) => o.indicatesMastery);
      const bugOptions = node.upstreamProbe.options.filter((o) => !o.indicatesMastery);
      expect(masteryOptions.length).toBeGreaterThanOrEqual(1);
      expect(bugOptions.length).toBeGreaterThanOrEqual(1);

      for (const opt of node.upstreamProbe.options) {
        if (opt.misconceptionId !== null) {
          expect(localMisconceptionIds.has(opt.misconceptionId)).toBe(true);
        }
      }

      // Transfer challenge must have exactly 1 correct answer and >= 1 distractor
      const correctTransfers = node.transferChallenge.options.filter((o) => o.isCorrect);
      const wrongTransfers = node.transferChallenge.options.filter((o) => !o.isCorrect);
      expect(correctTransfers.length).toBe(1);
      expect(wrongTransfers.length).toBeGreaterThanOrEqual(1);
    }
  });

  it("all 1-click judge demo presets validate cleanly and point to real nodes & misconceptions", () => {
    expect(DEMO_PRESETS.length).toBeGreaterThanOrEqual(4);
    for (const preset of DEMO_PRESETS) {
      expect(DemoPresetSchema.safeParse(preset).success).toBe(true);
      expect(getConceptNode(preset.domainId, preset.expectedRootNodeId)).toBeDefined();
      expect(getMisconceptionById(preset.domainId, preset.expectedMisconceptionId)).toBeDefined();
    }
  });
});
