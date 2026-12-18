"use client";

import React, { useState } from "react";
import { BookOpen, Terminal } from "lucide-react";
import type {
  ClassifyResponse,
  ConceptNode as ConceptNodeType,
  NodeBelief,
  TraceLogEntry,
} from "@/engine/types";

interface InspectorDrawerProps {
  selectedNode: ConceptNodeType;
  selectedBelief: NodeBelief | undefined;
  traceLog: TraceLogEntry[];
  lastClassification: ClassifyResponse | null;
}

export function InspectorDrawer({
  selectedNode,
  selectedBelief,
  traceLog,
  lastClassification,
}: InspectorDrawerProps) {
  const [activeTab, setActiveTab] = useState<"ontology" | "log">("ontology");

  const prob = selectedBelief?.masteryProb ?? 0.5;
  const suspectedId = selectedBelief?.suspectedMisconceptionId ?? null;

  const modeBadge =
    lastClassification?.mode === "live"
      ? {
          label: `Live · ${lastClassification.model}`,
          fg: "var(--tb-mastered)",
          bg: "var(--tb-mastered-bg)",
        }
      : lastClassification?.mode === "fallback"
        ? {
            label: "Offline · Deterministic Fallback",
            fg: "var(--tb-probing)",
            bg: "var(--tb-probing-bg)",
          }
        : {
            label: "Engine Ready · Gemini + Fallback",
            fg: "var(--tb-text-sec)",
            bg: "var(--tb-subtle)",
          };

  return (
    <div
      className="border-t"
      style={{
        backgroundColor: "var(--tb-surface)",
        borderColor: "var(--tb-border)",
      }}
    >
      {/* Inspector Tab Header */}
      <div
        className="px-4 py-2 border-b flex flex-wrap items-center justify-between gap-2 text-xs"
        style={{ borderColor: "var(--tb-border)" }}
      >
        <div className="flex items-center gap-1" role="tablist" aria-label="Graph inspector">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "ontology"}
            onClick={() => setActiveTab("ontology")}
            className="px-2.5 py-1 rounded font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            style={{
              backgroundColor:
                activeTab === "ontology" ? "var(--tb-accent-soft)" : "transparent",
              color:
                activeTab === "ontology" ? "var(--tb-accent)" : "var(--tb-text-sec)",
            }}
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Node Ontology</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "log"}
            onClick={() => setActiveTab("log")}
            className="px-2.5 py-1 rounded font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            style={{
              backgroundColor: activeTab === "log" ? "var(--tb-accent-soft)" : "transparent",
              color: activeTab === "log" ? "var(--tb-accent)" : "var(--tb-text-sec)",
            }}
          >
            <Terminal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Engine Trace Log ({traceLog.length})</span>
          </button>
        </div>

        <span
          className="px-2 py-0.5 rounded inline-flex items-center gap-1.5 font-medium"
          style={{ backgroundColor: modeBadge.bg, color: modeBadge.fg }}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
              lastClassification?.mode === "live" ? "tb-pulse-dot" : ""
            }`}
            style={{ backgroundColor: modeBadge.fg }}
          />
          <span>{modeBadge.label}</span>
        </span>
      </div>

      {/* Inspector Content Body — wrap cleanly, never clip node ID or badges */}
      <div className="p-4 text-xs min-h-[140px] max-h-[240px] overflow-y-auto">
        {activeTab === "ontology" ? (
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <span className="font-semibold text-sm" style={{ color: "var(--tb-text)" }}>
                {selectedNode.title}
              </span>
              <div
                className="flex flex-wrap items-center gap-x-2 gap-y-0.5 tb-mono text-xs break-words max-w-full"
                style={{ color: "var(--tb-text-muted)" }}
              >
                <span>node:{selectedNode.id}</span>
                <span aria-hidden="true">·</span>
                <span>P(mastery) = {prob.toFixed(2)}</span>
              </div>
            </div>

            <p className="leading-relaxed" style={{ color: "var(--tb-text-sec)" }}>
              {selectedNode.formalDefinition}
            </p>

            <div className="flex flex-wrap items-center gap-1.5 pt-1">
              <span className="font-semibold" style={{ color: "var(--tb-text-sec)" }}>
                Tracked Misconceptions:
              </span>
              {selectedNode.misconceptions.map((m, idx) => {
                const isSuspected = suspectedId === m.id;
                return (
                  <span
                    key={m.id}
                    className="px-2 py-0.5 rounded border inline-flex items-center gap-1.5 max-w-full"
                    style={{
                      backgroundColor: isSuspected ? "var(--tb-root-bg)" : "var(--tb-subtle)",
                      borderColor: isSuspected ? "var(--tb-root)" : "var(--tb-border)",
                      color: isSuspected ? "var(--tb-root)" : "var(--tb-text-sec)",
                    }}
                    title={m.faultyMentalRule}
                  >
                    <span className="tb-mono font-semibold shrink-0">M{idx + 1}</span>
                    <span className="break-words">{m.title}</span>
                  </span>
                );
              })}
            </div>
          </div>
        ) : (
          <div className="tb-mono space-y-1.5 leading-relaxed">
            {traceLog.map((entry) => {
              const toneColor =
                entry.tone === "root"
                  ? "var(--tb-root)"
                  : entry.tone === "mastered"
                    ? "var(--tb-mastered)"
                    : entry.tone === "probing"
                      ? "var(--tb-probing)"
                      : entry.tone === "accent"
                        ? "var(--tb-accent)"
                        : "var(--tb-text-sec)";
              return (
                <div key={entry.id} className="tb-log-enter flex items-start gap-2">
                  <span className="shrink-0" style={{ color: "var(--tb-text-muted)" }}>
                    [{entry.timestamp}] [{entry.source}]
                  </span>
                  <span className="break-words" style={{ color: toneColor }}>
                    {entry.message}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
