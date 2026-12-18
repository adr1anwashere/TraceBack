import { BIOLOGY_ONTOLOGY } from "@/data/ontologies/biology";
import { CS_ONTOLOGY } from "@/data/ontologies/cs";
import type { ConceptNode, DomainId, DomainOntology, MisconceptionEntry } from "@/engine/types";

export const ONTOLOGIES: Record<DomainId, DomainOntology> = {
  biology: BIOLOGY_ONTOLOGY,
  cs: CS_ONTOLOGY,
};

export function getOntology(domainId: DomainId): DomainOntology {
  return ONTOLOGIES[domainId];
}

export function getConceptNode(domainId: DomainId, nodeId: string): ConceptNode | undefined {
  return ONTOLOGIES[domainId].nodes.find((n) => n.id === nodeId);
}

export function getMisconceptionById(
  domainId: DomainId,
  misconceptionId: string
): { node: ConceptNode; misconception: MisconceptionEntry } | undefined {
  for (const node of ONTOLOGIES[domainId].nodes) {
    const found = node.misconceptions.find((m) => m.id === misconceptionId);
    if (found) return { node, misconception: found };
  }
  return undefined;
}
