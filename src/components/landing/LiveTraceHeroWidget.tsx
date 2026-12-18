"use client";

import React, { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import type { DomainId } from "@/engine/types";

interface BeatNode {
  title: string;
  status: "probing" | "root" | "mastered" | "unvisited";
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
          { title: "Competitive Inhibition", status: "probing", label: "Fragile", pct: 58 },
          { title: "Michaelis-Menten Curve", status: "unvisited", label: "Unvisited", pct: 50 },
          { title: "Active-Site Saturation", status: "unvisited", label: "Unvisited", pct: 50 },
        ],
      },
      {
        step: "2",
        title: "Bisect Upstream",
        telemetry: "Bayesian DAG bisect walks 2 hops upstream → isolates Active-Site Saturation",
        edgeMode: "tracing",
        nodes: [
          { title: "Competitive Inhibition", status: "probing", label: "Symptom", pct: 38 },
          { title: "Michaelis-Menten Curve", status: "probing", label: "Probing", pct: 42 },
          { title: "Active-Site Saturation", status: "root", label: "Root Cause", pct: 18 },
        ],
      },
      {
        step: "3",
        title: "Visual Repair",
        telemetry: "Enzyme Kinetics Lab breaks linear rule as 9/10 active sites saturate at [S]=68 mM",
        edgeMode: "tracing",
        nodes: [
          { title: "Competitive Inhibition", status: "probing", label: "Waiting", pct: 44 },
          { title: "Michaelis-Menten Curve", status: "probing", label: "Waiting", pct: 48 },
          { title: "Active-Site Saturation", status: "root", label: "Repairing Lab", pct: 64 },
        ],
      },
      {
        step: "4",
        title: "Mastery Ripple",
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
          { title: "Recursive Tracing", status: "probing", label: "Fragile", pct: 56 },
          { title: "Base Case & Unwinding", status: "unvisited", label: "Unvisited", pct: 50 },
          { title: "Per-Frame Stack Scope", status: "unvisited", label: "Unvisited", pct: 50 },
        ],
      },
      {
        step: "2",
        title: "Bisect Upstream",
        telemetry: "Bayesian DAG bisect walks 2 hops upstream → isolates Per-Frame Stack Scope",
        edgeMode: "tracing",
        nodes: [
          { title: "Recursive Tracing", status: "probing", label: "Symptom", pct: 36 },
          { title: "Base Case & Unwinding", status: "probing", label: "Probing", pct: 41 },
          { title: "Per-Frame Stack Scope", status: "root", label: "Root Cause", pct: 16 },
        ],
      },
      {
        step: "3",
        title: "Visual Repair",
        telemetry: "Call-Stack Lab contrasts isolated frames (3*2*1 = 6) vs shared n (1*1*1 = 1)",
        edgeMode: "tracing",
        nodes: [
          { title: "Recursive Tracing", status: "probing", label: "Waiting", pct: 42 },
          { title: "Base Case & Unwinding", status: "probing", label: "Waiting", pct: 46 },
          { title: "Per-Frame Stack Scope", status: "root", label: "Repairing Lab", pct: 66 },
        ],
      },
      {
        step: "4",
        title: "Mastery Ripple",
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

function nodeTone(status: BeatNode["status"]) {
  if (status === "mastered") return { fg: "var(--tb-mastered)", bg: "var(--tb-mastered-bg)" };
  if (status === "probing") return { fg: "var(--tb-probing)", bg: "var(--tb-probing-bg)" };
  if (status === "root") return { fg: "var(--tb-root)", bg: "var(--tb-root-bg)" };
  return { fg: "var(--tb-unvisited)", bg: "var(--tb-unvisited-bg)" };
}

export function LiveTraceHeroWidget() {
  const [domain, setDomain] = useState<DomainId>("biology");
  const [beatIdx, setBeatIdx] = useState<number>(1);
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [isHovered, setIsHovered] = useState<boolean>(false);

  useEffect(() => {
    if (!isPlaying || isHovered) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        setBeatIdx((prev) => (prev + 1) % 4);
      }
    }, 3100);

    return () => window.clearInterval(timer);
  }, [isPlaying, isHovered]);

  const activeTrace = PREVIEW_TRACES[domain];
  const beat = activeTrace.beats[beatIdx] ?? activeTrace.beats[0]!;
  const edgeStroke =
    beat.edgeMode === "repaired"
      ? "var(--tb-mastered)"
      : beat.edgeMode === "tracing"
        ? "var(--tb-root)"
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
                    ? "var(--tb-root)"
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
                  setBeatIdx(1);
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

      {/* Dotted Graph Preview Canvas */}
      <div className="tb-dots p-4 sm:p-5">
        <div className="max-w-[340px] mx-auto flex flex-col items-center">
          {beat.nodes.map((node, idx) => {
            const tone = nodeTone(node.status);
            const isFocal =
              (beat.edgeMode === "tracing" && idx === 2) ||
              (beat.edgeMode === "repaired" && idx === 2) ||
              (beat.edgeMode === "idle" && idx === 0);

            return (
              <React.Fragment key={`${domain}-${node.title}`}>
                <div
                  className={`w-full rounded-lg p-3 transition-all duration-300 ${
                    beat.edgeMode === "repaired" && idx === 2 ? "tb-mastery-ripple" : ""
                  }`}
                  style={{
                    backgroundColor: "var(--tb-surface)",
                    borderWidth: isFocal ? 2 : 1,
                    borderStyle: "solid",
                    borderColor: isFocal ? tone.fg : "var(--tb-border-strong)",
                    boxShadow: "var(--tb-shadow)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span
                      className="px-1.5 py-0.5 rounded font-medium inline-flex items-center gap-1.5"
                      style={{ backgroundColor: tone.bg, color: tone.fg }}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          node.status === "root" || node.status === "probing"
                            ? "tb-pulse-dot"
                            : ""
                        }`}
                        style={{ backgroundColor: tone.fg }}
                      />
                      <span>{node.label}</span>
                    </span>
                    <span className="tb-mono font-semibold" style={{ color: tone.fg }}>
                      {node.pct}%
                    </span>
                  </div>

                  <div
                    className="mt-1.5 text-sm font-semibold leading-tight"
                    style={{ color: "var(--tb-text)" }}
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
                        backgroundColor: tone.fg,
                        transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
                      }}
                    />
                  </div>
                </div>

                {idx < beat.nodes.length - 1 && (
                  <div className="flex items-center justify-center gap-2 py-0.5">
                    <svg width="24" height="26" viewBox="0 0 24 26" aria-hidden="true">
                      <line
                        x1="12"
                        y1="0"
                        x2="12"
                        y2="22"
                        stroke={edgeStroke}
                        strokeWidth={beat.edgeMode === "idle" ? 1.5 : 2.3}
                        className={beat.edgeMode === "tracing" ? "tb-edge-flow" : ""}
                      />
                      <polygon
                        points={
                          beat.edgeMode === "repaired"
                            ? "7,7 12,0 17,7"
                            : "7,18 12,25 17,18"
                        }
                        fill={edgeStroke}
                      />
                    </svg>
                    <span
                      className="tb-mono text-xs"
                      style={{
                        color:
                          beat.edgeMode === "idle" ? "var(--tb-text-muted)" : edgeStroke,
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
          className="tb-log-enter tb-mono leading-relaxed"
          style={{ color: "var(--tb-text-sec)" }}
        >
          <span style={{ color: "var(--tb-accent)" }}>[STEP {beat.step}]</span> {beat.telemetry}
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
