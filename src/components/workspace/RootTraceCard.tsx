"use client";

import React from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FlaskConical,
  GitBranch,
  RotateCcw,
} from "lucide-react";
import { getConceptNode, getMisconceptionById } from "@/data/ontologies";
import type { BisectionDecision } from "@/engine/probeSelector";
import type {
  DomainOntology,
  DomainSessionState,
  ProbeOption,
} from "@/engine/types";

interface RootTraceCardProps {
  ontology: DomainOntology;
  session: DomainSessionState;
  decision: BisectionDecision;
  lastProbeFeedback: string | null;
  onSelectProbeOption: (nodeId: string, option: ProbeOption) => void;
  onOpenRepairLab: () => void;
  onResetSession: () => void;
}

export function RootTraceCard({
  ontology,
  session,
  decision,
  lastProbeFeedback,
  onSelectProbeOption,
  onOpenRepairLab,
  onResetSession,
}: RootTraceCardProps) {
  const classification = session.lastClassification;
  const matchedTrap =
    classification?.result.matchedMisconceptionId
      ? getMisconceptionById(ontology.id, classification.result.matchedMisconceptionId)
      : undefined;

  return (
    <div className="space-y-4">
      {/* Structured Reasoning Classification Readout */}
      {classification && (
        <section
          className="rounded-lg border overflow-hidden"
          style={{
            backgroundColor: "var(--tb-surface)",
            borderColor: "var(--tb-border)",
            boxShadow: "var(--tb-shadow)",
          }}
        >
          <div
            className="px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2 text-xs"
            style={{
              backgroundColor: "var(--tb-subtle)",
              borderColor: "var(--tb-border)",
            }}
          >
            <span className="font-semibold inline-flex items-center gap-1.5">
              <GitBranch className="w-3.5 h-3.5" style={{ color: "var(--tb-accent)" }} aria-hidden="true" />
              <span>Structured Reasoning Classification</span>
            </span>
            <div className="flex items-center gap-2">
              <span
                className="tb-mono px-2 py-0.5 rounded font-medium"
                style={{
                  backgroundColor: classification.result.isMasteredReasoning
                    ? "var(--tb-mastered-bg)"
                    : "var(--tb-probing-bg)",
                  color: classification.result.isMasteredReasoning
                    ? "var(--tb-mastered)"
                    : "var(--tb-probing)",
                }}
              >
                Confidence: {Math.round(classification.result.confidence * 100)}%
              </span>
              <span className="tb-mono" style={{ color: "var(--tb-text-muted)" }}>
                {classification.mode === "live" ? "Gemini Flash" : "Fallback"} · {classification.latencyMs}ms
              </span>
            </div>
          </div>

          <div className="p-4 space-y-2.5 text-xs">
            <p
              className="p-2.5 rounded border italic leading-relaxed"
              style={{
                backgroundColor: "var(--tb-canvas)",
                borderColor: "var(--tb-border)",
                color: "var(--tb-text-sec)",
              }}
            >
              Evidence span: {classification.result.evidenceQuote}
            </p>

            {matchedTrap ? (
              <p className="leading-relaxed" style={{ color: "var(--tb-text)" }}>
                Suspected mental trap:{" "}
                <strong style={{ color: "var(--tb-root)" }}>{matchedTrap.misconception.title}</strong>
                {" — "}
                <span style={{ color: "var(--tb-text-sec)" }}>{classification.result.briefRationale}</span>
              </p>
            ) : (
              <p className="leading-relaxed" style={{ color: "var(--tb-text-sec)" }}>
                {classification.result.briefRationale}
              </p>
            )}

            <div
              className="px-2.5 py-2 rounded border tb-mono"
              style={{
                backgroundColor: "var(--tb-canvas)",
                borderColor: "var(--tb-border)",
                color: "var(--tb-accent)",
              }}
            >
              {decision.kind === "next_probe"
                ? decision.rationale
                : decision.kind === "root_isolated"
                  ? decision.rationale
                  : decision.summary}
            </div>
          </div>
        </section>
      )}

      {lastProbeFeedback && (
        <div
          className="px-4 py-2.5 rounded-lg border text-xs leading-relaxed"
          style={{
            backgroundColor: "var(--tb-probing-bg)",
            borderColor: "var(--tb-border)",
            color: "var(--tb-text)",
          }}
        >
          <span className="font-semibold" style={{ color: "var(--tb-probing)" }}>
            Previous check:{" "}
          </span>
          {lastProbeFeedback}
        </div>
      )}

      {/* Branch A: Solid Mastery Verified */}
      {decision.kind === "mastered" && (
        <section
          className="p-5 rounded-lg border-2 space-y-3"
          style={{
            backgroundColor: "var(--tb-mastered-bg)",
            borderColor: "var(--tb-mastered)",
          }}
        >
          <div
            className="inline-flex items-center gap-1.5 text-xs font-semibold"
            style={{ color: "var(--tb-mastered)" }}
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>Mental Model Verified</span>
          </div>
          <h2 className="tb-display text-lg font-bold" style={{ color: "var(--tb-text)" }}>
            Your reasoning holds up beyond the right answer
          </h2>
          <p className="text-sm leading-relaxed max-w-[65ch]" style={{ color: "var(--tb-text-sec)" }}>
            {decision.summary} No upstream prerequisite gaps were triggered. Want to see TraceBack
            bisect a broken mental model? Try one of the Guided Trace presets above.
          </p>
          <div className="pt-1">
            <button
              type="button"
              onClick={onResetSession}
              className="px-3.5 py-2 rounded text-xs font-semibold border inline-flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: "var(--tb-surface)",
                borderColor: "var(--tb-border-strong)",
                color: "var(--tb-text)",
              }}
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Test Another Explanation</span>
            </button>
          </div>
        </section>
      )}

      {/* Branch B: Next Upstream Prerequisite Probe */}
      {decision.kind === "next_probe" && (() => {
        const probeNode = getConceptNode(ontology.id, decision.targetNodeId);
        if (!probeNode) return null;
        return (
          <section
            className="p-4 sm:p-5 rounded-lg border space-y-4"
            style={{
              backgroundColor: "var(--tb-surface)",
              borderColor: "var(--tb-border-strong)",
              boxShadow: "var(--tb-shadow)",
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span
                className="px-2 py-0.5 rounded font-semibold"
                style={{
                  backgroundColor: "var(--tb-probing-bg)",
                  color: "var(--tb-probing)",
                }}
              >
                Upstream Prerequisite Check
              </span>
              <span className="text-xs font-medium" style={{ color: "var(--tb-text-sec)" }}>
                Target: {probeNode.title} · Info-Gain{" "}
                <span className="tb-mono">{decision.infoGainScore.toFixed(2)}</span>
              </span>
            </div>

            <div className="space-y-1.5 max-w-[68ch]">
              <h2 className="tb-display text-lg font-bold leading-snug">
                Checking foundation: {probeNode.title}
              </h2>
              <p className="text-sm leading-relaxed" style={{ color: "var(--tb-text-sec)" }}>
                {probeNode.upstreamProbe.prompt}
              </p>
            </div>

            <div className="space-y-2">
              {probeNode.upstreamProbe.options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSelectProbeOption(probeNode.id, opt)}
                  className="w-full text-left p-3 rounded border text-sm leading-snug flex items-center justify-between gap-3 cursor-pointer tb-interactive-row"
                >
                  <span>{opt.label}</span>
                  <ArrowRight
                    className="w-4 h-4 shrink-0 tb-arrow-nudge"
                    style={{ color: "var(--tb-text-muted)" }}
                    aria-hidden="true"
                  />
                </button>
              ))}
            </div>
          </section>
        );
      })()}

      {/* Branch C: Root Misconception Isolated */}
      {decision.kind === "root_isolated" && (() => {
        const rootNode = getConceptNode(ontology.id, decision.rootNodeId);
        const surfaceNode = getConceptNode(ontology.id, ontology.targetNodeId);
        const rootMisconception =
          decision.misconceptionId
            ? getMisconceptionById(ontology.id, decision.misconceptionId)?.misconception
            : rootNode?.misconceptions[0];
        if (!rootNode) return null;

        return (
          <section
            className="tb-stage-enter p-4 sm:p-5 rounded-lg border-2 space-y-4"
            style={{
              backgroundColor: "var(--tb-surface)",
              borderColor: "var(--tb-root)",
              boxShadow: "var(--tb-shadow-elevated)",
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <span
                className="px-2 py-0.5 rounded font-semibold inline-flex items-center gap-1.5"
                style={{
                  backgroundColor: "var(--tb-root-bg)",
                  color: "var(--tb-root)",
                }}
              >
                <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Root Misconception Isolated</span>
              </span>
              <span className="text-xs font-medium" style={{ color: "var(--tb-text-sec)" }}>
                {decision.hopsUpstream}{" "}
                {decision.hopsUpstream === 1 ? "hop" : "hops"} upstream
              </span>
            </div>

            <div className="space-y-2 max-w-[68ch]">
              <h2 className="tb-display text-lg font-bold leading-snug">
                {decision.hopsUpstream > 0
                  ? `You don't struggle with ${surfaceNode?.title ?? "this topic"} — your mental model broke ${decision.hopsUpstream} ${decision.hopsUpstream === 1 ? "prerequisite" : "prerequisites"} upstream at ${rootNode.title}.`
                  : `Your gap is localized directly at ${rootNode.title}.`}
              </h2>
              {rootMisconception && (
                <p className="text-sm leading-relaxed" style={{ color: "var(--tb-text-sec)" }}>
                  <strong style={{ color: "var(--tb-root)" }}>Faulty rule detected:</strong>{" "}
                  {rootMisconception.faultyMentalRule}
                </p>
              )}
              <p className="text-xs leading-relaxed" style={{ color: "var(--tb-text-muted)" }}>
                {rootNode.formalDefinition}
              </p>
            </div>

            <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs" style={{ color: "var(--tb-text-muted)" }}>
                Next: Interactive counterexample for {rootNode.title}
              </span>
              <button
                type="button"
                onClick={onOpenRepairLab}
                className="px-4 py-2 rounded text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer tb-btn-primary"
              >
                <FlaskConical className="w-4 h-4" aria-hidden="true" />
                <span>Open Visual Repair Lab</span>
                <ArrowRight className="w-4 h-4 tb-arrow-nudge" aria-hidden="true" />
              </button>
            </div>
          </section>
        );
      })()}
    </div>
  );
}
