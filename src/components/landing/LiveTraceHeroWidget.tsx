"use client";

import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  Circle,
  CircleDashed,
  OctagonAlert,
  Pause,
  Play,
} from "lucide-react";
import type { DomainId } from "@/engine/types";

type PreviewStatus = "probing" | "waiting" | "root" | "mastered" | "unvisited";

interface BeatNode {
  title: string;
  status: PreviewStatus;
  label: string;
  pct: number;
}

interface TraceBeat {
  step: string;
  title: string;
  telemetry: string;
  nodes: [BeatNode, BeatNode, BeatNode];
  edgeMode: "idle" | "tracing" | "repaired";
}

const PREVIEW_TRACES: Record<DomainId, { label: string; beats: TraceBeat[] }> = {
  biology: {
    label: "Biology · Enzymes",
    beats: [
      {
        step: "1",
        title: "Stress Test",
        telemetry: "Final answer correct (Vmax unchanged) — counterfactual exposes linear-rate myth",
        edgeMode: "idle",
        nodes: [
          { title: "Competitive Inhibition", status: "probing", label: "Probing", pct: 58 },
          { title: "Michaelis-Menten Curve", status: "unvisited", label: "Unvisited", pct: 50 },
          { title: "Active-Site Saturation", status: "unvisited", label: "Unvisited", pct: 50 },
        ],
      },
      {
        step: "2",
        title: "Bisect",
        telemetry: "Bayesian DAG bisect walks 2 hops upstream → isolates Active-Site Saturation",
        edgeMode: "tracing",
        nodes: [
          { title: "Competitive Inhibition", status: "waiting", label: "Symptom", pct: 38 },
          { title: "Michaelis-Menten Curve", status: "probing", label: "Probing", pct: 42 },
          { title: "Active-Site Saturation", status: "root", label: "Root Cause", pct: 18 },
        ],
      },
      {
        step: "3",
        title: "Repair Lab",
        telemetry: "Enzyme Kinetics Lab breaks linear rule as 9/10 active sites saturate at [S]=68 mM",
        edgeMode: "tracing",
        nodes: [
          { title: "Competitive Inhibition", status: "waiting", label: "Waiting", pct: 44 },
          { title: "Michaelis-Menten Curve", status: "waiting", label: "Waiting", pct: 48 },
          { title: "Active-Site Saturation", status: "root", label: "Repairing Lab", pct: 24 },
        ],
      },
      {
        step: "4",
        title: "Ripple",
        telemetry: "Transfer verified → Active-Site Saturation repaired (94%), mastery ripples upward",
        edgeMode: "repaired",
        nodes: [
          { title: "Competitive Inhibition", status: "mastered", label: "Mastered", pct: 91 },
          { title: "Michaelis-Menten Curve", status: "mastered", label: "Mastered", pct: 90 },
          { title: "Active-Site Saturation", status: "mastered", label: "Repaired", pct: 94 },
        ],
      },
    ],
  },
  cs: {
    label: "CS · Recursion",
    beats: [
      {
        step: "1",
        title: "Stress Test",
        telemetry: "Output factorial(3) = 6 correct — twist exposes shared-variable overwrite myth",
        edgeMode: "idle",
        nodes: [
          { title: "Recursive Tracing", status: "probing", label: "Probing", pct: 56 },
          { title: "Base Case & Unwinding", status: "unvisited", label: "Unvisited", pct: 50 },
          { title: "Per-Frame Stack Scope", status: "unvisited", label: "Unvisited", pct: 50 },
        ],
      },
      {
        step: "2",
        title: "Bisect",
        telemetry: "Bayesian DAG bisect walks 2 hops upstream → isolates Per-Frame Stack Scope",
        edgeMode: "tracing",
        nodes: [
          { title: "Recursive Tracing", status: "waiting", label: "Symptom", pct: 36 },
          { title: "Base Case & Unwinding", status: "probing", label: "Probing", pct: 41 },
          { title: "Per-Frame Stack Scope", status: "root", label: "Root Cause", pct: 16 },
        ],
      },
      {
        step: "3",
        title: "Repair Lab",
        telemetry: "Call-Stack Lab contrasts isolated frames (3*2*1 = 6) vs shared n (1*1*1 = 1)",
        edgeMode: "tracing",
        nodes: [
          { title: "Recursive Tracing", status: "waiting", label: "Waiting", pct: 42 },
          { title: "Base Case & Unwinding", status: "waiting", label: "Waiting", pct: 46 },
          { title: "Per-Frame Stack Scope", status: "root", label: "Repairing Lab", pct: 22 },
        ],
      },
      {
        step: "4",
        title: "Ripple",
        telemetry: "Transfer verified → Per-Frame Stack Scope repaired (94%), mastery ripples upward",
        edgeMode: "repaired",
        nodes: [
          { title: "Recursive Tracing", status: "mastered", label: "Mastered", pct: 92 },
          { title: "Base Case & Unwinding", status: "mastered", label: "Mastered", pct: 90 },
          { title: "Per-Frame Stack Scope", status: "mastered", label: "Repaired", pct: 94 },
        ],
      },
    ],
  },
};

function previewVisual(status: PreviewStatus) {
  switch (status) {
    case "mastered":
      return {
        fg: "var(--tb-mastered)",
        bg: "var(--tb-mastered-bg)",
        cardBg: "var(--tb-surface)",
        borderColor: "var(--tb-mastered)",
        borderStyle: "solid" as const,
        borderWidth: 2,
        calm: false,
      };
    case "root":
      return {
        fg: "var(--tb-accent)",
        bg: "var(--tb-accent-soft)",
        cardBg: "var(--tb-surface)",
        borderColor: "var(--tb-accent)",
        borderStyle: "solid" as const,
        borderWidth: 2,
        calm: false,
      };
    case "probing":
      return {
        fg: "var(--tb-probing)",
        bg: "var(--tb-probing-bg)",
        cardBg: "var(--tb-surface)",
        borderColor: "var(--tb-probing)",
        borderStyle: "dashed" as const,
        borderWidth: 2,
        calm: false,
      };
    case "waiting":
      return {
        fg: "var(--tb-text-sec)",
        bg: "var(--tb-subtle)",
        cardBg: "var(--tb-surface)",
        borderColor: "var(--tb-border)",
        borderStyle: "solid" as const,
        borderWidth: 1,
        calm: true,
      };
    default:
      return {
        fg: "var(--tb-unvisited)",
        bg: "var(--tb-unvisited-bg)",
        cardBg: "var(--tb-surface)",
        borderColor: "var(--tb-border)",
        borderStyle: "solid" as const,
        borderWidth: 1,
        calm: true,
      };
  }
}

function PreviewStatusIcon({ status }: { status: PreviewStatus }) {
  switch (status) {
    case "mastered":
      return <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    case "root":
      return <OctagonAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    case "probing":
      return <CircleDashed className="w-3.5 h-3.5 shrink-0 tb-pulse-dot" aria-hidden="true" />;
    case "waiting":
      return <CircleDashed className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    default:
      return <Circle className="w-3 h-3 shrink-0" aria-hidden="true" />;
  }
}

export function LiveTraceHeroWidget() {
  const [domain, setDomain] = useState<DomainId>("biology");
  const [beatIdx, setBeatIdx] = useState<number>(2);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isHovered, setIsHovered] = useState<boolean>(false);

  useEffect(() => {
    if (!isPlaying || isHovered) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        setBeatIdx((prev) => (prev + 1) % 4);
      }
    }, 3400);

    return () => window.clearInterval(timer);
  }, [isPlaying, isHovered]);

  const activeTrace = PREVIEW_TRACES[domain];
  const beat = activeTrace.beats[beatIdx] ?? activeTrace.beats[0]!;
  const edgeStroke =
    beat.edgeMode === "repaired"
      ? "var(--tb-mastered)"
      : beat.edgeMode === "tracing"
        ? "var(--tb-accent)"
        : "var(--tb-border-strong)";

  return (
    <div
      className="rounded-lg border overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      style={{
        backgroundColor: "var(--tb-surface)",
        borderColor: "var(--tb-border-strong)",
        boxShadow: "var(--tb-shadow-elevated)",
      }}
    >
      {/* Top Instrument Bar */}
      <div
        className="px-3.5 py-2.5 border-b flex flex-wrap items-center justify-between gap-2 text-xs"
        style={{
          backgroundColor: "var(--tb-subtle)",
          borderColor: "var(--tb-border)",
        }}
      >
        <div className="flex items-center gap-2">
          <span
            className="w-2 h-2 rounded-full tb-pulse-dot"
            style={{
              backgroundColor:
                beat.edgeMode === "repaired"
                  ? "var(--tb-mastered)"
                  : beat.edgeMode === "tracing"
                    ? "var(--tb-accent)"
                    : "var(--tb-probing)",
            }}
          />
          <span className="font-semibold" style={{ color: "var(--tb-text)" }}>
            Live Trace Preview
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <div
            className="flex rounded p-0.5 border"
            role="group"
            aria-label="Preview domain"
            style={{ backgroundColor: "var(--tb-surface)", borderColor: "var(--tb-border)" }}
          >
            {(["biology", "cs"] as const).map((d) => (
              <button
                key={d}
                type="button"
                aria-pressed={domain === d}
                onClick={() => {
                  setDomain(d);
                  setBeatIdx(2);
                }}
                className="px-2 py-0.5 rounded font-medium cursor-pointer transition-colors"
                style={{
                  backgroundColor: domain === d ? "var(--tb-accent-soft)" : "transparent",
                  color: domain === d ? "var(--tb-accent)" : "var(--tb-text-sec)",
                }}
              >
                {d === "biology" ? "Biology" : "CS"}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            aria-label={isPlaying ? "Pause trace animation" : "Play trace animation"}
            className="p-1.5 rounded border cursor-pointer tb-interactive-row"
          >
            {isPlaying ? (
              <Pause className="w-3 h-3" aria-hidden="true" />
            ) : (
              <Play className="w-3 h-3" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Preview Canvas */}
      <div className="tb-grid-bg p-4 sm:p-5">
        <div className="max-w-[350px] mx-auto flex flex-col items-center">
          {beat.nodes.map((node, idx) => {
            const visual = previewVisual(node.status);
            const isRootHero = node.status === "root";

            return (
              <React.Fragment key={`${domain}-${node.title}`}>
                <div
                  className={`w-full rounded-lg p-3 transition-all duration-300 ${
                    beat.edgeMode === "repaired" && idx === 2 ? "tb-mastery-ripple" : ""
                  }`}
                  style={{
                    backgroundColor: visual.cardBg,
                    borderWidth: visual.borderWidth,
                    borderStyle: visual.borderStyle,
                    borderColor: visual.borderColor,
                    boxShadow: isRootHero ? "var(--tb-shadow-elevated)" : "var(--tb-shadow)",
                    opacity: visual.calm ? 0.88 : 1,
                  }}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className="px-2 py-0.5 rounded font-semibold inline-flex items-center gap-1.5"
                      style={{
                        backgroundColor: isRootHero ? "var(--tb-accent)" : visual.bg,
                        color: isRootHero ? "var(--tb-accent-fg)" : visual.fg,
                      }}
                    >
                      <PreviewStatusIcon status={node.status} />
                      <span>{node.label}</span>
                    </span>
                    <span className="tb-mono font-semibold" style={{ color: visual.fg }}>
                      {node.pct}%
                    </span>
                  </div>

                  <div
                    className="mt-1.5 text-sm font-semibold leading-tight"
                    style={{ color: visual.calm ? "var(--tb-text-sec)" : "var(--tb-text)" }}
                  >
                    {node.title}
                  </div>

                  <div
                    className="mt-2 h-1.5 w-full rounded-sm overflow-hidden"
                    style={{ backgroundColor: "var(--tb-subtle)" }}
                  >
                    <div
                      className="h-full origin-left transition-transform duration-500"
                      style={{
                        transform: `scaleX(${node.pct / 100})`,
                        backgroundColor: visual.fg,
                        transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
                      }}
                    />
                  </div>
                </div>

                {idx < beat.nodes.length - 1 && (
                  <div className="flex items-center justify-center gap-2 py-1">
                    <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                      <line
                        x1="12"
                        y1="0"
                        x2="12"
                        y2="20"
                        stroke={edgeStroke}
                        strokeWidth={beat.edgeMode === "idle" ? 1.5 : 2.3}
                        className={beat.edgeMode === "tracing" ? "tb-edge-flow" : ""}
                      />
                      <polygon
                        points={
                          beat.edgeMode === "repaired"
                            ? "7,7 12,0 17,7"
                            : "7,16 12,23 17,16"
                        }
                        fill={edgeStroke}
                      />
                    </svg>
                    <span
                      className="px-2 py-0.5 rounded border text-xs font-medium"
                      style={{
                        backgroundColor: "var(--tb-surface)",
                        borderColor: "var(--tb-border)",
                        color:
                          beat.edgeMode === "repaired"
                            ? "var(--tb-mastered)"
                            : beat.edgeMode === "tracing"
                              ? "var(--tb-accent)"
                              : "var(--tb-text-sec)",
                      }}
                    >
                      {beat.edgeMode === "repaired"
                        ? "mastery rippled"
                        : beat.edgeMode === "tracing"
                          ? "bisecting upstream"
                          : "prerequisite"}
                    </span>
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Live Telemetry & Beat Selector */}
      <div
        className="px-3.5 py-3 border-t space-y-2.5 text-xs"
        style={{
          backgroundColor: "var(--tb-surface)",
          borderColor: "var(--tb-border)",
        }}
      >
        <div
          key={`${domain}-${beatIdx}`}
          className="tb-log-enter leading-relaxed"
          style={{ color: "var(--tb-text-sec)" }}
        >
          <span className="tb-mono font-semibold mr-1" style={{ color: "var(--tb-accent)" }}>
            [STEP {beat.step}]
          </span>
          <span>{beat.telemetry}</span>
        </div>

        <div className="grid grid-cols-4 gap-1" role="tablist" aria-label="Trace preview beats">
          {activeTrace.beats.map((b, i) => {
            const active = i === beatIdx;
            return (
              <button
                key={b.step}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setBeatIdx(i);
                  setIsPlaying(false);
                }}
                className="py-1 px-1.5 rounded border font-medium transition-colors cursor-pointer truncate"
                style={{
                  backgroundColor: active ? "var(--tb-accent-soft)" : "var(--tb-subtle)",
                  borderColor: active ? "var(--tb-accent)" : "var(--tb-border)",
                  color: active ? "var(--tb-accent)" : "var(--tb-text-sec)",
                }}
              >
                {b.step}. {b.title}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
