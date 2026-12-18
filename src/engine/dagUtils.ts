import type { DomainOntology } from "@/engine/types";

/**
 * Pure DAG traversal utilities for Prerequisite Knowledge Graphs.
 * Edge direction: `source` (dependent concept) -> `target` (prerequisite concept).
 */

export function getDirectPrerequisites(ontology: DomainOntology, nodeId: string): string[] {
  return ontology.edges.filter((edge) => edge.source === nodeId).map((edge) => edge.target);
}

export function getDirectDependents(ontology: DomainOntology, nodeId: string): string[] {
  return ontology.edges.filter((edge) => edge.target === nodeId).map((edge) => edge.source);
}

export function isFoundationNode(ontology: DomainOntology, nodeId: string): boolean {
  return getDirectPrerequisites(ontology, nodeId).length === 0;
}

/**
 * Returns all upstream prerequisite ancestors of `nodeId`, ordered by BFS hop distance.
 */
export function getAllPrerequisites(ontology: DomainOntology, nodeId: string): string[] {
  const visited = new Set<string>([nodeId]);
  const result: string[] = [];
  const queue: string[] = [nodeId];

  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) continue;
    for (const prereq of getDirectPrerequisites(ontology, current)) {
      if (!visited.has(prereq)) {
        visited.add(prereq);
        result.push(prereq);
        queue.push(prereq);
      }
    }
  }
  return result;
}

/**
 * Returns all downstream dependent concepts that rely (directly or transitively) on `nodeId`.
 */
export function getAllDependents(ontology: DomainOntology, nodeId: string): string[] {
  const visited = new Set<string>([nodeId]);
  const result: string[] = [];
  const queue: string[] = [nodeId];

  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) continue;
    for (const dep of getDirectDependents(ontology, current)) {
      if (!visited.has(dep)) {
        visited.add(dep);
        result.push(dep);
        queue.push(dep);
      }
    }
  }
  return result;
}

/**
 * Finds the shortest prerequisite trace path from `fromNodeId` (surface/higher concept)
 * down to `toNodeId` (upstream prerequisite). Returns `[fromNodeId, ..., toNodeId]` or `[]`.
 */
export function getShortestTracePath(
  ontology: DomainOntology,
  fromNodeId: string,
  toNodeId: string
): string[] {
  if (fromNodeId === toNodeId) return [fromNodeId];

  const visited = new Set<string>([fromNodeId]);
  const parent = new Map<string, string>();
  const queue: string[] = [fromNodeId];

  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) continue;
    for (const prereq of getDirectPrerequisites(ontology, current)) {
      if (visited.has(prereq)) continue;
      visited.add(prereq);
      parent.set(prereq, current);
      if (prereq === toNodeId) {
        const path: string[] = [toNodeId];
        let step = current;
        while (step !== fromNodeId) {
          path.push(step);
          const prev = parent.get(step);
          if (!prev) break;
          step = prev;
        }
        path.push(fromNodeId);
        return path.reverse();
      }
      queue.push(prereq);
    }
  }

  return [];
}

/**
 * Kahn's topological sort from surface target concepts (in-degree 0) down to foundations.
 */
export function topologicalSort(ontology: DomainOntology): string[] {
  const inDegree = new Map<string, number>();
  const adjacency = new Map<string, string[]>();

  for (const node of ontology.nodes) {
    inDegree.set(node.id, 0);
    adjacency.set(node.id, []);
  }
  for (const edge of ontology.edges) {
    adjacency.get(edge.source)?.push(edge.target);
    inDegree.set(edge.target, (inDegree.get(edge.target) ?? 0) + 1);
  }

  const queue: string[] = [];
  for (const [id, deg] of inDegree.entries()) {
    if (deg === 0) queue.push(id);
  }

  const order: string[] = [];
  while (queue.length > 0) {
    const current = queue.shift();
    if (!current) continue;
    order.push(current);
    for (const next of adjacency.get(current) ?? []) {
      const nextDeg = (inDegree.get(next) ?? 0) - 1;
      inDegree.set(next, nextDeg);
      if (nextDeg === 0) queue.push(next);
    }
  }

  if (order.length !== ontology.nodes.length) {
    throw new Error(`Cycle detected in ontology "${ontology.id}"`);
  }
  return order;
}
