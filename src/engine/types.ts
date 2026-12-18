import { z } from "zod";

/* ==========================================================================
   Core Domain & Diagnostic Schemas (Pure TypeScript + Zod — Zero UI/LLM I/O)
   ========================================================================== */

export const DomainIdSchema = z.enum(["biology", "cs"]);
export type DomainId = z.infer<typeof DomainIdSchema>;

export const MicroLabIdSchema = z.enum(["enzyme_kinetics", "call_stack"]);
export type MicroLabId = z.infer<typeof MicroLabIdSchema>;

export const NodeStatusSchema = z.enum([
  "unvisited",
  "probing",
  "root_cause",
  "repaired",
  "mastered",
]);
export type NodeStatus = z.infer<typeof NodeStatusSchema>;

export const SessionStageSchema = z.enum([
  "STRESS_TEST",
  "TRACING",
  "REPAIR_LAB",
  "TRANSFER_CHECK",
  "COMPLETED",
]);
export type SessionStage = z.infer<typeof SessionStageSchema>;

export const MisconceptionEntrySchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  faultyMentalRule: z.string().min(1),
  diagnosticKeywords: z.array(z.string().min(1)).min(1),
  antiKeywords: z.array(z.string().min(1)).optional(),
  counterfactualHint: z.string().min(1),
  impliedUpstreamNodeId: z.string().min(1).optional(),
});
export type MisconceptionEntry = z.infer<typeof MisconceptionEntrySchema>;

export const ProbeOptionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  indicatesMastery: z.boolean(),
  misconceptionId: z.string().min(1).nullable(),
  feedback: z.string().min(1),
});
export type ProbeOption = z.infer<typeof ProbeOptionSchema>;

export const DiagnosticProbeSchema = z.object({
  prompt: z.string().min(1),
  options: z.array(ProbeOptionSchema).min(2),
});
export type DiagnosticProbe = z.infer<typeof DiagnosticProbeSchema>;

export const TransferOptionSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  isCorrect: z.boolean(),
  explanation: z.string().min(1),
});
export type TransferOption = z.infer<typeof TransferOptionSchema>;

export const TransferChallengeSchema = z.object({
  prompt: z.string().min(1),
  options: z.array(TransferOptionSchema).min(2),
});
export type TransferChallenge = z.infer<typeof TransferChallengeSchema>;

export const ConceptNodeSchema = z.object({
  id: z.string().min(1),
  domainId: DomainIdSchema,
  title: z.string().min(1),
  shortSubtitle: z.string().min(1),
  formalDefinition: z.string().min(1),
  tier: z.number().int().min(0).max(5),
  position: z.object({
    x: z.number(),
    y: z.number(),
  }),
  masteryKeywords: z.array(z.string().min(1)).min(1),
  misconceptions: z.array(MisconceptionEntrySchema).min(1),
  upstreamProbe: DiagnosticProbeSchema,
  transferChallenge: TransferChallengeSchema,
  microLabId: MicroLabIdSchema,
});
export type ConceptNode = z.infer<typeof ConceptNodeSchema>;

/**
 * Edge orientation: `source` (dependent concept) -> `target` (prerequisite it builds upon).
 * Example: competitive_inhibition -> michaelis_menten_curve ("requires").
 */
export const PrerequisiteEdgeSchema = z.object({
  id: z.string().min(1),
  source: z.string().min(1),
  target: z.string().min(1),
  relationship: z.string().min(1),
});
export type PrerequisiteEdge = z.infer<typeof PrerequisiteEdgeSchema>;

export const SampleReasoningChipSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  text: z.string().min(1),
  expectedKind: z.enum(["misconception", "mastery"]),
});
export type SampleReasoningChip = z.infer<typeof SampleReasoningChipSchema>;

export const SurfaceProblemSchema = z.object({
  badge: z.string().min(1),
  originalPrompt: z.string().min(1),
  studentRightAnswer: z.string().min(1),
  counterfactualTwist: z.string().min(1),
  sampleReasoningChips: z.array(SampleReasoningChipSchema).min(2),
});
export type SurfaceProblem = z.infer<typeof SurfaceProblemSchema>;

export const DomainOntologySchema = z.object({
  id: DomainIdSchema,
  name: z.string().min(1),
  shortName: z.string().min(1),
  tagline: z.string().min(1),
  targetNodeId: z.string().min(1),
  surfaceProblem: SurfaceProblemSchema,
  nodes: z.array(ConceptNodeSchema).min(3),
  edges: z.array(PrerequisiteEdgeSchema).min(2),
});
export type DomainOntology = z.infer<typeof DomainOntologySchema>;

/* ==========================================================================
   Classifier API Contracts (POST /api/classify)
   ========================================================================== */

export const ClassifyRequestSchema = z.object({
  domainId: DomainIdSchema,
  nodeId: z.string().min(1),
  studentText: z.string().trim().min(3).max(1200),
});
export type ClassifyRequest = z.infer<typeof ClassifyRequestSchema>;

export const ClassifyResultSchema = z.object({
  matchedMisconceptionId: z.string().min(1).nullable(),
  isMasteredReasoning: z.boolean(),
  confidence: z.number().min(0).max(1),
  evidenceQuote: z.string(),
  briefRationale: z.string(),
});
export type ClassifyResult = z.infer<typeof ClassifyResultSchema>;

export const ClassifyResponseSchema = z.object({
  mode: z.enum(["live", "fallback"]),
  model: z.string().min(1),
  latencyMs: z.number().nonnegative(),
  result: ClassifyResultSchema,
});
export type ClassifyResponse = z.infer<typeof ClassifyResponseSchema>;

/* ==========================================================================
   Diagnostic Session State & Demo Presets
   ========================================================================== */

export const NodeBeliefSchema = z.object({
  nodeId: z.string().min(1),
  masteryProb: z.number().min(0).max(1),
  status: NodeStatusSchema,
  suspectedMisconceptionId: z.string().min(1).nullable(),
  probesAttempted: z.number().int().min(0),
});
export type NodeBelief = z.infer<typeof NodeBeliefSchema>;

export const TraceLogEntrySchema = z.object({
  id: z.string().min(1),
  timestamp: z.string().min(1),
  source: z.enum(["ENG", "AI", "LAB", "USER"]),
  message: z.string().min(1),
  tone: z.enum(["neutral", "accent", "probing", "root", "mastered"]).default("neutral"),
});
export type TraceLogEntry = z.infer<typeof TraceLogEntrySchema>;

export const DomainSessionStateSchema = z.object({
  domainId: DomainIdSchema,
  stage: SessionStageSchema,
  studentReasoning: z.string(),
  activeNodeId: z.string().min(1),
  rootCauseNodeId: z.string().min(1).nullable(),
  rootMisconceptionId: z.string().min(1).nullable(),
  tracedPath: z.array(z.string().min(1)),
  beliefs: z.record(z.string(), NodeBeliefSchema),
  lastClassification: ClassifyResponseSchema.nullable(),
  labInteracted: z.boolean(),
  transferPassed: z.boolean(),
  traceLog: z.array(TraceLogEntrySchema),
});
export type DomainSessionState = z.infer<typeof DomainSessionStateSchema>;

export const DemoPresetSchema = z.object({
  id: z.string().min(1),
  domainId: DomainIdSchema,
  shortLabel: z.string().min(1),
  highlightBadge: z.string().min(1),
  description: z.string().min(1),
  studentReasoningText: z.string().min(1),
  expectedRootNodeId: z.string().min(1),
  expectedMisconceptionId: z.string().min(1),
});
export type DemoPreset = z.infer<typeof DemoPresetSchema>;
