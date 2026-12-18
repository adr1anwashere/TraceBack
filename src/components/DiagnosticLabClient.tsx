"use client";

import React, { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { GuidedDemoStrip } from "@/components/GuidedDemoStrip";
import { Header, type ActiveView } from "@/components/Header";
import { EvalDashboard } from "@/components/evaluation/EvalDashboard";
import { ConceptMapPane } from "@/components/graph/ConceptMapPane";
import { RootTraceCard } from "@/components/workspace/RootTraceCard";
import { StepperBar } from "@/components/workspace/StepperBar";
import { StressTestCard } from "@/components/workspace/StressTestCard";
import { TransferCheckCard } from "@/components/workspace/TransferCheckCard";
import { CallStackLab } from "@/components/workspace/labs/CallStackLab";
import { EnzymeKineticsLab } from "@/components/workspace/labs/EnzymeKineticsLab";
import { DEMO_PRESETS } from "@/data/demoPresets";
import { getConceptNode, getMisconceptionById, getOntology } from "@/data/ontologies";
import {
  applyClassificationEvidence,
  applyProbeAnswer,
  markRootCauseIsolated,
  propagateMasteryRipple,
} from "@/engine/beliefEngine";
import { evaluateBisectionStep, type BisectionDecision } from "@/engine/probeSelector";
import {
  ClassifyResponseSchema,
  type DemoPreset,
  type DomainId,
  type DomainSessionState,
  type ProbeOption,
  type SessionStage,
} from "@/engine/types";
import {
  createInitialDomainSession,
  createLogEntry,
  getServerSessionsSnapshot,
  getSessionsSnapshot,
  saveAllSessions,
  subscribeSessions,
  type AllDomainSessions,
} from "@/lib/storage";
import {
  applyTheme,
  getInitialTheme,
  getServerTheme,
  subscribeTheme,
  type ThemeMode,
} from "@/lib/theme";

interface DiagnosticLabClientProps {
  initialDomain?: DomainId;
  initialView?: ActiveView;
  initialPresetId?: string;
}

export function DiagnosticLabClient({
  initialDomain = "biology",
  initialView = "lab",
  initialPresetId,
}: DiagnosticLabClientProps) {
  const theme = useSyncExternalStore(subscribeTheme, getInitialTheme, getServerTheme);
  const [domain, setDomain] = useState<DomainId>(initialDomain);
  const [activeView, setActiveView] = useState<ActiveView>(initialView);
  const [mobilePane, setMobilePane] = useState<"workspace" | "map">("workspace");
  const [showGuidedStrip, setShowGuidedStrip] = useState(true);

  const sessions = useSyncExternalStore(
    subscribeSessions,
    getSessionsSnapshot,
    getServerSessionsSnapshot
  );
  const [inspectedNodeByDomain, setInspectedNodeByDomain] = useState<Record<DomainId, string>>({
    biology: "active_site_saturation",
    cs: "per_frame_stack_scope",
  });
  const [isClassifying, setIsClassifying] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [lastProbeFeedback, setLastProbeFeedback] = useState<string | null>(null);
  const autoPresetRanRef = useRef(false);

  const ontology = getOntology(domain);
  const session = sessions[domain];
  const inspectedNodeId = inspectedNodeByDomain[domain] ?? ontology.targetNodeId;

  const updateDomainSession = (
    targetDomain: DomainId,
    updater: (prev: DomainSessionState) => DomainSessionState
  ) => {
    const latest = getSessionsSnapshot();
    const updated: AllDomainSessions = {
      ...latest,
      [targetDomain]: updater(latest[targetDomain]),
    };
    saveAllSessions(updated);
  };

  const handleToggleTheme = () => {
    const next: ThemeMode = theme === "light" ? "dark" : "light";
    applyTheme(next);
  };

  const handleDomainChange = (nextDomain: DomainId) => {
    setDomain(nextDomain);
    setValidationError(null);
    setLastProbeFeedback(null);
  };

  const handleResetSession = () => {
    const fresh = createInitialDomainSession(domain);
    updateDomainSession(domain, () => fresh);
    setInspectedNodeByDomain((prev) => ({
      ...prev,
      [domain]: ontology.targetNodeId,
    }));
    setValidationError(null);
    setLastProbeFeedback(null);
  };

  const currentDecision: BisectionDecision = useMemo(() => {
    if (session.rootCauseNodeId) {
      return {
        kind: "root_isolated",
        rootNodeId: session.rootCauseNodeId,
        misconceptionId: session.rootMisconceptionId,
        tracePath: session.tracedPath,
        hopsUpstream: Math.max(0, session.tracedPath.length - 1),
        rationale: `Isolated upstream root misconception at "${
          getConceptNode(domain, session.rootCauseNodeId)?.title ?? session.rootCauseNodeId
        }" (${Math.max(0, session.tracedPath.length - 1)} hops upstream).`,
      };
    }

    const matchedId = session.lastClassification?.result.matchedMisconceptionId ?? null;
    const matchedEntry = matchedId ? getMisconceptionById(domain, matchedId)?.misconception : null;

    return evaluateBisectionStep(
      ontology,
      session.beliefs,
      session.activeNodeId,
      matchedEntry?.impliedUpstreamNodeId ?? null
    );
  }, [domain, ontology, session]);

  const runReasoningClassification = async (targetDomain: DomainId, reasoningText: string) => {
    const trimmed = reasoningText.trim();
    if (trimmed.length < 3) {
      setValidationError("Write at least a brief sentence so TraceBack can evaluate your reasoning.");
      return;
    }

    const targetOntology = getOntology(targetDomain);
    setValidationError(null);
    setLastProbeFeedback(null);
    setIsClassifying(true);

    try {
      const response = await fetch("/api/classify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          domainId: targetDomain,
          nodeId: targetOntology.targetNodeId,
          studentText: trimmed,
        }),
      });

      if (!response.ok) {
        setValidationError("Could not classify reasoning right now. Please try again.");
        return;
      }

      const json: unknown = await response.json();
      const parsed = ClassifyResponseSchema.safeParse(json);
      if (!parsed.success) {
        setValidationError("Unexpected classifier response format. Please retry.");
        return;
      }

      const classifyData = parsed.data;
      const freshSession = createInitialDomainSession(targetDomain, { freshPriors: true });
      const evidenceOutcome = applyClassificationEvidence(
        freshSession.beliefs,
        targetOntology,
        targetOntology.targetNodeId,
        classifyData.result
      );

      const bisection = evaluateBisectionStep(
        targetOntology,
        evidenceOutcome.beliefs,
        targetOntology.targetNodeId,
        evidenceOutcome.impliedUpstreamNodeId
      );

      let nextBeliefs = evidenceOutcome.beliefs;
      let nextActiveNode = targetOntology.targetNodeId;
      let nextTracedPath = [targetOntology.targetNodeId];
      let nextRootNodeId: string | null = null;
      let nextRootMisconceptionId: string | null = null;

      const logs = [
        ...freshSession.traceLog,
        createLogEntry(
          "AI",
          `Classified via ${
            classifyData.mode === "live" ? classifyData.model : "Deterministic Fallback"
          } (${classifyData.latencyMs}ms) · confidence ${Math.round(
            classifyData.result.confidence * 100
          )}%`,
          classifyData.result.isMasteredReasoning ? "mastered" : "probing"
        ),
      ];

      if (bisection.kind === "next_probe") {
        nextActiveNode = bisection.targetNodeId;
        nextTracedPath = bisection.tracePath;
        logs.push(createLogEntry("ENG", bisection.rationale, "accent"));
      } else if (bisection.kind === "root_isolated") {
        nextActiveNode = bisection.rootNodeId;
        nextRootNodeId = bisection.rootNodeId;
        nextRootMisconceptionId = bisection.misconceptionId;
        nextTracedPath = bisection.tracePath;
        nextBeliefs = markRootCauseIsolated(
          nextBeliefs,
          targetOntology,
          bisection.rootNodeId,
          bisection.misconceptionId
        );
        logs.push(createLogEntry("ENG", bisection.rationale, "root"));
      } else {
        logs.push(createLogEntry("ENG", bisection.summary, "mastered"));
      }

      updateDomainSession(targetDomain, () => ({
        ...freshSession,
        stage: "TRACING",
        studentReasoning: trimmed,
        activeNodeId: nextActiveNode,
        rootCauseNodeId: nextRootNodeId,
        rootMisconceptionId: nextRootMisconceptionId,
        tracedPath: nextTracedPath,
        beliefs: nextBeliefs,
        lastClassification: classifyData,
        traceLog: logs,
      }));

      setInspectedNodeByDomain((prev) => ({
        ...prev,
        [targetDomain]: nextActiveNode,
      }));
    } catch {
      setValidationError("Network error while reaching /api/classify. Please try again.");
    } finally {
      setIsClassifying(false);
    }
  };

  // Auto-launch guided preset when arriving from Landing Page CTA (?preset=...)
  useEffect(() => {
    if (!initialPresetId || autoPresetRanRef.current) return;
    const match = DEMO_PRESETS.find((p) => p.id === initialPresetId);
    if (!match) return;
    autoPresetRanRef.current = true;
    const timer = window.setTimeout(() => {
      void runReasoningClassification(match.domainId, match.studentReasoningText);
    }, 40);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPresetId]);

  const handleSelectProbeOption = (nodeId: string, option: ProbeOption) => {
    const outcome = applyProbeAnswer(session.beliefs, ontology, nodeId, option);
    const bisection = evaluateBisectionStep(
      ontology,
      outcome.beliefs,
      nodeId,
      outcome.impliedUpstreamNodeId
    );

    let nextBeliefs = outcome.beliefs;
    let nextActiveNode = nodeId;
    let nextTracedPath = session.tracedPath;
    let nextRootNodeId = session.rootCauseNodeId;
    let nextRootMisconceptionId = session.rootMisconceptionId;

    const newLogs = [
      ...session.traceLog,
      createLogEntry(
        "USER",
        `Probed ${getConceptNode(domain, nodeId)?.title ?? nodeId} → ${
          option.indicatesMastery ? "verified" : "misconception detected"
        }`,
        option.indicatesMastery ? "mastered" : "probing"
      ),
    ];

    if (bisection.kind === "next_probe") {
      nextActiveNode = bisection.targetNodeId;
      nextTracedPath = bisection.tracePath;
      newLogs.push(createLogEntry("ENG", bisection.rationale, "accent"));
    } else if (bisection.kind === "root_isolated") {
      nextActiveNode = bisection.rootNodeId;
      nextRootNodeId = bisection.rootNodeId;
      nextRootMisconceptionId = bisection.misconceptionId;
      nextTracedPath = bisection.tracePath;
      nextBeliefs = markRootCauseIsolated(
        nextBeliefs,
        ontology,
        bisection.rootNodeId,
        bisection.misconceptionId
      );
      newLogs.push(createLogEntry("ENG", bisection.rationale, "root"));
    } else {
      newLogs.push(createLogEntry("ENG", bisection.summary, "mastered"));
    }

    setLastProbeFeedback(option.feedback);
    updateDomainSession(domain, (prev) => ({
      ...prev,
      activeNodeId: nextActiveNode,
      rootCauseNodeId: nextRootNodeId,
      rootMisconceptionId: nextRootMisconceptionId,
      tracedPath: nextTracedPath,
      beliefs: nextBeliefs,
      traceLog: newLogs,
    }));

    setInspectedNodeByDomain((prev) => ({
      ...prev,
      [domain]: nextActiveNode,
    }));
  };

  const handleSelectPreset = async (preset: DemoPreset) => {
    setActiveView("lab");
    setDomain(preset.domainId);
    setMobilePane("workspace");
    updateDomainSession(preset.domainId, (prev) => ({
      ...prev,
      studentReasoning: preset.studentReasoningText,
    }));
    await runReasoningClassification(preset.domainId, preset.studentReasoningText);
  };

  const handleOpenRepairLab = () => {
    updateDomainSession(domain, (prev) => ({
      ...prev,
      stage: "REPAIR_LAB",
      traceLog: [
        ...prev.traceLog,
        createLogEntry(
          "LAB",
          `Opened Visual Repair Lab for ${
            getConceptNode(domain, prev.rootCauseNodeId ?? prev.activeNodeId)?.title ??
            prev.activeNodeId
          }`,
          "accent"
        ),
      ],
    }));
  };

  const handleMarkLabInteracted = () => {
    if (session.labInteracted) return;
    updateDomainSession(domain, (prev) => ({
      ...prev,
      labInteracted: true,
      traceLog: [
        ...prev.traceLog,
        createLogEntry("LAB", "Cognitive conflict counterexample observed", "probing"),
      ],
    }));
  };

  const handleProceedToTransfer = () => {
    updateDomainSession(domain, (prev) => ({
      ...prev,
      labInteracted: true,
      stage: "TRANSFER_CHECK",
      traceLog: [
        ...prev.traceLog,
        createLogEntry("ENG", "Transitioned to Stage 4 Transfer Verification", "accent"),
      ],
    }));
  };

  const handlePassTransfer = () => {
    const rootId = session.rootCauseNodeId ?? session.activeNodeId;
    const rippled = propagateMasteryRipple(session.beliefs, ontology, rootId, session.tracedPath);
    updateDomainSession(domain, (prev) => ({
      ...prev,
      stage: "COMPLETED",
      transferPassed: true,
      beliefs: rippled,
      traceLog: [
        ...prev.traceLog,
        createLogEntry(
          "ENG",
          `Transfer check passed → Repaired ${
            getConceptNode(domain, rootId)?.title ?? rootId
          } (P=0.94) & rippled mastery upward`,
          "mastered"
        ),
      ],
    }));
  };

  const canNavigateToStage = (target: SessionStage): boolean => {
    if (target === "STRESS_TEST") return true;
    if (target === "TRACING") return session.lastClassification !== null;
    if (target === "REPAIR_LAB") return session.rootCauseNodeId !== null;
    if (target === "TRANSFER_CHECK") return session.rootCauseNodeId !== null;
    return false;
  };

  const handleSelectStage = (target: SessionStage) => {
    if (!canNavigateToStage(target)) return;
    updateDomainSession(domain, (prev) => ({
      ...prev,
      stage: target === "TRANSFER_CHECK" && prev.transferPassed ? "COMPLETED" : target,
    }));
  };

  const activeRootNode =
    getConceptNode(domain, session.rootCauseNodeId ?? session.activeNodeId) ?? ontology.nodes[0]!;

  return (
    <div
      className="min-h-screen flex flex-col transition-colors duration-200"
      style={{ backgroundColor: "var(--tb-canvas)", color: "var(--tb-text)" }}
    >
      <Header
        domain={domain}
        onDomainChange={handleDomainChange}
        activeView={activeView}
        onViewChange={setActiveView}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onResetSession={handleResetSession}
      />

      {activeView === "lab" && showGuidedStrip && (
        <GuidedDemoStrip
          domainId={domain}
          isBusy={isClassifying}
          onSelectPreset={handleSelectPreset}
          onDismiss={() => setShowGuidedStrip(false)}
        />
      )}

      {activeView === "lab" ? (
        <main className="flex-1 flex flex-col min-w-0">
          {/* Mobile Pane Switcher (< lg) */}
          <div
            className="lg:hidden border-b px-4 py-2 text-xs"
            style={{
              backgroundColor: "var(--tb-surface)",
              borderColor: "var(--tb-border)",
            }}
          >
            <div
              className="flex rounded p-0.5 border w-full"
              role="tablist"
              aria-label="Mobile view switcher"
              style={{
                backgroundColor: "var(--tb-subtle)",
                borderColor: "var(--tb-border)",
              }}
            >
              <button
                type="button"
                role="tab"
                aria-selected={mobilePane === "workspace"}
                onClick={() => setMobilePane("workspace")}
                className="flex-1 py-1.5 rounded font-medium cursor-pointer"
                style={{
                  backgroundColor:
                    mobilePane === "workspace" ? "var(--tb-surface)" : "transparent",
                  color:
                    mobilePane === "workspace" ? "var(--tb-text)" : "var(--tb-text-sec)",
                }}
              >
                Reasoning Workspace
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mobilePane === "map"}
                onClick={() => setMobilePane("map")}
                className="flex-1 py-1.5 rounded font-medium cursor-pointer"
                style={{
                  backgroundColor:
                    mobilePane === "map" ? "var(--tb-surface)" : "transparent",
                  color: mobilePane === "map" ? "var(--tb-text)" : "var(--tb-text-sec)",
                }}
              >
                Live Concept Map
              </button>
            </div>
          </div>

          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-w-0">
            {/* LEFT PANE: 4-Stage Reasoning Workspace */}
            <section
              className={`${
                mobilePane === "workspace" ? "flex" : "hidden"
              } lg:flex lg:col-span-6 p-4 sm:p-6 border-b lg:border-b-0 lg:border-r flex-col gap-5 min-w-0`}
              style={{ borderColor: "var(--tb-border)" }}
            >
              <StepperBar
                currentStage={session.stage}
                canNavigateTo={canNavigateToStage}
                onSelectStage={handleSelectStage}
              />

              <div key={`${domain}-${session.stage}`} className="tb-stage-enter min-w-0">
                {session.stage === "STRESS_TEST" && (
                  <StressTestCard
                    ontology={ontology}
                    reasoning={session.studentReasoning}
                    isClassifying={isClassifying}
                    validationError={validationError}
                    onReasoningChange={(val) => {
                      setValidationError(null);
                      updateDomainSession(domain, (prev) => ({
                        ...prev,
                        studentReasoning: val,
                      }));
                    }}
                    onSubmit={() => runReasoningClassification(domain, session.studentReasoning)}
                  />
                )}

                {session.stage === "TRACING" && (
                  <RootTraceCard
                    ontology={ontology}
                    session={session}
                    decision={currentDecision}
                    lastProbeFeedback={lastProbeFeedback}
                    onSelectProbeOption={handleSelectProbeOption}
                    onOpenRepairLab={handleOpenRepairLab}
                    onResetSession={handleResetSession}
                  />
                )}

                {session.stage === "REPAIR_LAB" &&
                  (activeRootNode.microLabId === "enzyme_kinetics" ? (
                    <EnzymeKineticsLab
                      key={`${domain}-${activeRootNode.id}`}
                      rootNode={activeRootNode}
                      labInteracted={session.labInteracted}
                      onMarkInteracted={handleMarkLabInteracted}
                      onProceedToTransfer={handleProceedToTransfer}
                    />
                  ) : (
                    <CallStackLab
                      key={`${domain}-${activeRootNode.id}`}
                      rootNode={activeRootNode}
                      labInteracted={session.labInteracted}
                      onMarkInteracted={handleMarkLabInteracted}
                      onProceedToTransfer={handleProceedToTransfer}
                    />
                  ))}

                {(session.stage === "TRANSFER_CHECK" || session.stage === "COMPLETED") && (
                  <TransferCheckCard
                    key={`${domain}-${activeRootNode.id}-${session.transferPassed ? "done" : "open"}`}
                    domainId={domain}
                    rootNode={activeRootNode}
                    transferPassed={session.transferPassed}
                    onPassTransfer={handlePassTransfer}
                    onSwitchDomain={handleDomainChange}
                    onOpenEval={() => setActiveView("eval")}
                    onResetSession={handleResetSession}
                  />
                )}
              </div>
            </section>

            {/* RIGHT PANE: Live Prerequisite Knowledge Graph */}
            <section
              className={`${
                mobilePane === "map" ? "flex" : "hidden"
              } lg:flex lg:col-span-6 flex-col min-w-0`}
            >
              <ConceptMapPane
                ontology={ontology}
                session={session}
                inspectedNodeId={inspectedNodeId}
                onInspectNode={(nodeId) =>
                  setInspectedNodeByDomain((prev) => ({ ...prev, [domain]: nodeId }))
                }
              />
            </section>
          </div>
        </main>
      ) : (
        <div className="tb-stage-enter flex-1 flex flex-col min-w-0">
          <EvalDashboard />
        </div>
      )}
    </div>
  );
}
