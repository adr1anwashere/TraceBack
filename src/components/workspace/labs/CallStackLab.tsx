"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Layers,
  RotateCcw,
} from "lucide-react";
import type { ConceptNode } from "@/engine/types";

interface CallStackLabProps {
  rootNode: ConceptNode;
  labInteracted: boolean;
  onMarkInteracted: () => void;
  onProceedToTransfer: () => void;
}

interface StackFrameView {
  id: string;
  callLabel: string;
  localN: number;
  statusText: string;
  phase: "waiting" | "active" | "returning";
}

interface ExecutionStep {
  line: number;
  phaseBadge: "Winding Down" | "Base Case" | "Unwinding";
  explanation: string;
  buggySharedN: number;
  buggyUnwindNote: string;
  frames: StackFrameView[];
}

const CODE_LINES = [
  "function factorial(n) {",
  "  if (n <= 1) return 1;",
  "  const sub = factorial(n - 1);",
  "  return n * sub;",
  "}",
];

const EXECUTION_STEPS: ExecutionStep[] = [
  {
    line: 1,
    phaseBadge: "Winding Down",
    explanation: "Start: factorial(3) pushes Frame #1 with its own private local n = 3.",
    buggySharedN: 3,
    buggyUnwindNote: "Shared variable model writes global n = 3.",
    frames: [
      { id: "f3", callLabel: "factorial(3)", localN: 3, statusText: "evaluating n <= 1 (false)", phase: "active" },
    ],
  },
  {
    line: 3,
    phaseBadge: "Winding Down",
    explanation: "Frame #1 suspends at line 3 and pushes Frame #2 with its own private local n = 2.",
    buggySharedN: 2,
    buggyUnwindNote: "Shared variable model overwrites global n from 3 → 2 (3 is now lost!).",
    frames: [
      { id: "f3", callLabel: "factorial(3)", localN: 3, statusText: "paused: 3 * ?", phase: "waiting" },
      { id: "f2", callLabel: "factorial(2)", localN: 2, statusText: "evaluating n <= 1 (false)", phase: "active" },
    ],
  },
  {
    line: 2,
    phaseBadge: "Base Case",
    explanation: "Frame #2 suspends and pushes Frame #3 (n = 1). Notice all 3 stack frames coexist simultaneously with distinct local n boxes.",
    buggySharedN: 1,
    buggyUnwindNote: "Shared variable model overwrites global n from 2 → 1. Only one slot exists: n = 1.",
    frames: [
      { id: "f3", callLabel: "factorial(3)", localN: 3, statusText: "paused: 3 * ?", phase: "waiting" },
      { id: "f2", callLabel: "factorial(2)", localN: 2, statusText: "paused: 2 * ?", phase: "waiting" },
      { id: "f1", callLabel: "factorial(1)", localN: 1, statusText: "base case → returns 1", phase: "returning" },
    ],
  },
  {
    line: 4,
    phaseBadge: "Unwinding",
    explanation: "Frame #3 pops and hands 1 back ONLY to its immediate caller Frame #2 (not global exit!). Frame #2 reads its preserved local n = 2 → returns 2 * 1 = 2.",
    buggySharedN: 1,
    buggyUnwindNote: "Shared variable model tries n * 1, but global n was overwritten to 1 → computes 1 * 1 = 1!",
    frames: [
      { id: "f3", callLabel: "factorial(3)", localN: 3, statusText: "paused: 3 * ?", phase: "waiting" },
      { id: "f2", callLabel: "factorial(2)", localN: 2, statusText: "sub = 1 → returns 2 * 1 = 2", phase: "returning" },
    ],
  },
  {
    line: 4,
    phaseBadge: "Unwinding",
    explanation: "Frame #2 pops and hands 2 back to Frame #1. Frame #1 reads its untouched local n = 3 → computes 3 * 2 = 6.",
    buggySharedN: 1,
    buggyUnwindNote: "Shared variable model reads global n = 1 again → computes 1 * 1 = 1 instead of 6 (BROKEN!).",
    frames: [
      { id: "f3", callLabel: "factorial(3)", localN: 3, statusText: "sub = 2 → returns 3 * 2 = 6", phase: "returning" },
    ],
  },
];

export function CallStackLab({
  rootNode,
  labInteracted,
  onMarkInteracted,
  onProceedToTransfer,
}: CallStackLabProps) {
  const [stepIdx, setStepIdx] = useState<number>(2);
  const [compareBuggyMyth, setCompareBuggyMyth] = useState<boolean>(false);

  const currentStep = EXECUTION_STEPS[stepIdx] ?? EXECUTION_STEPS[0]!;

  const handleStep = (delta: number) => {
    setStepIdx((prev) => Math.max(0, Math.min(EXECUTION_STEPS.length - 1, prev + delta)));
    onMarkInteracted();
  };

  const handleReset = () => {
    setStepIdx(0);
    onMarkInteracted();
  };

  const handleToggleModel = (buggy: boolean) => {
    setCompareBuggyMyth(buggy);
    onMarkInteracted();
  };

  return (
    <section
      className="rounded-lg border overflow-hidden"
      style={{
        backgroundColor: "var(--tb-surface)",
        borderColor: "var(--tb-border)",
        boxShadow: "var(--tb-shadow)",
      }}
    >
      {/* Top Bar */}
      <div
        className="px-4 sm:px-5 py-3 border-b flex flex-wrap items-center justify-between gap-2 text-xs"
        style={{
          backgroundColor: "var(--tb-subtle)",
          borderColor: "var(--tb-border)",
        }}
      >
        <span
          className="font-semibold inline-flex items-center gap-1.5"
          style={{ color: "var(--tb-accent)" }}
        >
          <Layers className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Visual Repair Lab · {rootNode.title}</span>
        </span>
        <span className="tb-mono font-semibold" style={{ color: "var(--tb-text-sec)" }}>
          Step {stepIdx + 1} / {EXECUTION_STEPS.length} · {currentStep.phaseBadge}
        </span>
      </div>

      <div className="p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 max-w-[54ch]">
            <h2 className="tb-display text-lg font-bold leading-snug">
              Step through factorial(3): Isolated Frames vs. Shared Variable Myth
            </h2>
            <p className="text-xs leading-relaxed" style={{ color: "var(--tb-text-sec)" }}>
              Toggle between real per-frame stack memory and a single overwritten variable to see why
              unwinding fails without isolated stack frames.
            </p>
          </div>

          {/* Model Comparison Toggle */}
          <div
            className="flex rounded p-0.5 border text-xs shrink-0"
            role="group"
            aria-label="Memory model comparison"
            style={{
              backgroundColor: "var(--tb-subtle)",
              borderColor: "var(--tb-border)",
            }}
          >
            <button
              type="button"
              aria-pressed={!compareBuggyMyth}
              onClick={() => handleToggleModel(false)}
              className="px-2.5 py-1 rounded font-medium transition-colors cursor-pointer"
              style={{
                backgroundColor: !compareBuggyMyth ? "var(--tb-mastered-bg)" : "transparent",
                color: !compareBuggyMyth ? "var(--tb-mastered)" : "var(--tb-text-sec)",
              }}
            >
              Actual Frames
            </button>
            <button
              type="button"
              aria-pressed={compareBuggyMyth}
              onClick={() => handleToggleModel(true)}
              className="px-2.5 py-1 rounded font-medium transition-colors cursor-pointer"
              style={{
                backgroundColor: compareBuggyMyth ? "var(--tb-root-bg)" : "transparent",
                color: compareBuggyMyth ? "var(--tb-root)" : "var(--tb-text-sec)",
              }}
            >
              Buggy Shared n
            </button>
          </div>
        </div>

        {/* Stepper Control Strip */}
        <div
          className="px-3 py-2 rounded border flex flex-wrap items-center justify-between gap-2 text-xs"
          style={{
            backgroundColor: "var(--tb-canvas)",
            borderColor: "var(--tb-border)",
          }}
        >
          <span className="font-medium" style={{ color: "var(--tb-text-sec)" }}>
            Execution trace controls
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleReset}
              className="px-2.5 py-1 rounded border font-medium inline-flex items-center gap-1 cursor-pointer tb-interactive-row"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              disabled={stepIdx === 0}
              onClick={() => handleStep(-1)}
              className="px-2.5 py-1 rounded border font-medium inline-flex items-center gap-1 cursor-pointer disabled:opacity-45 tb-interactive-row"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back</span>
            </button>
            <button
              type="button"
              disabled={stepIdx === EXECUTION_STEPS.length - 1}
              onClick={() => handleStep(1)}
              className="px-3 py-1 rounded font-semibold inline-flex items-center gap-1 cursor-pointer tb-btn-primary"
            >
              <span>Step Forward</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Split Code Trace + Memory Visualizer */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {/* Code Listing */}
          <div
            className="sm:col-span-5 rounded border p-3 tb-mono text-xs overflow-x-auto"
            style={{
              backgroundColor: "var(--tb-canvas)",
              borderColor: "var(--tb-border)",
            }}
          >
            <div className="mb-2 font-semibold" style={{ color: "var(--tb-text-muted)" }}>
              factorial.ts
            </div>
            <div className="space-y-1">
              {CODE_LINES.map((code, idx) => {
                const lineNum = idx + 1;
                const isActive = currentStep.line === lineNum;
                return (
                  <div
                    key={lineNum}
                    className="px-2 py-1 rounded flex items-center gap-2 transition-colors"
                    style={{
                      backgroundColor: isActive ? "var(--tb-accent-soft)" : "transparent",
                      color: isActive ? "var(--tb-accent)" : "var(--tb-text-sec)",
                      fontWeight: isActive ? 600 : 400,
                    }}
                  >
                    <span className="w-3 text-right shrink-0" style={{ color: "var(--tb-text-muted)" }}>
                      {lineNum}
                    </span>
                    <span className="whitespace-pre">{code}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Call Stack Memory State */}
          <div
            className="sm:col-span-7 rounded border p-3 space-y-2.5"
            style={{
              backgroundColor: "var(--tb-canvas)",
              borderColor: compareBuggyMyth ? "var(--tb-root)" : "var(--tb-border)",
            }}
          >
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold" style={{ color: "var(--tb-text)" }}>
                {compareBuggyMyth
                  ? "Faulty Mental Model (Single Shared Slot)"
                  : "Live Call Stack (Top Frame Active)"}
              </span>
              <span className="tb-mono" style={{ color: "var(--tb-text-muted)" }}>
                {compareBuggyMyth ? "1 global var" : `${currentStep.frames.length} active ${currentStep.frames.length === 1 ? "frame" : "frames"}`}
              </span>
            </div>

            {compareBuggyMyth ? (
              <div
                key={`buggy-${stepIdx}`}
                className="tb-stage-enter p-3.5 rounded border space-y-2.5 text-xs tb-mono"
                style={{
                  backgroundColor: "var(--tb-root-bg)",
                  borderColor: "var(--tb-root)",
                  color: "var(--tb-text)",
                }}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold" style={{ color: "var(--tb-root)" }}>
                    shared memory slot:
                  </span>
                  <span
                    className="px-2 py-0.5 rounded font-bold"
                    style={{ backgroundColor: "var(--tb-surface)", color: "var(--tb-root)" }}
                  >
                    n = {currentStep.buggySharedN}
                  </span>
                </div>
                <p className="font-sans leading-relaxed" style={{ color: "var(--tb-text)" }}>
                  {currentStep.buggyUnwindNote}
                </p>
                {stepIdx >= 3 && (
                  <div
                    className="p-2 rounded font-semibold"
                    style={{ backgroundColor: "var(--tb-surface)", color: "var(--tb-root)" }}
                  >
                    Computed result: 1 * 1 * 1 = 1 (Contradiction! Expected 6)
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col-reverse gap-2">
                {currentStep.frames.map((frame, i) => {
                  const isTop = i === currentStep.frames.length - 1;
                  const borderColor =
                    frame.phase === "returning"
                      ? "var(--tb-mastered)"
                      : isTop
                        ? "var(--tb-accent)"
                        : "var(--tb-border-strong)";

                  return (
                    <div
                      key={frame.id}
                      className="tb-frame-push p-2.5 rounded border tb-mono text-xs flex flex-wrap items-center justify-between gap-2 transition-colors duration-200"
                      style={{
                        backgroundColor: "var(--tb-surface)",
                        borderColor,
                      }}
                    >
                      <span className="font-semibold" style={{ color: "var(--tb-text)" }}>
                        #{i + 1} {frame.callLabel}
                      </span>
                      <span
                        className="px-2 py-0.5 rounded font-semibold"
                        style={{
                          backgroundColor: "var(--tb-accent-soft)",
                          color: "var(--tb-accent)",
                        }}
                      >
                        local n = {frame.localN}
                      </span>
                      <span
                        style={{
                          color:
                            frame.phase === "returning"
                              ? "var(--tb-mastered)"
                              : "var(--tb-text-sec)",
                        }}
                      >
                        {frame.statusText}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Dynamic Step Insight Callout */}
        <div
          className="p-3 rounded border text-xs leading-relaxed flex items-start gap-2.5"
          style={{
            backgroundColor: compareBuggyMyth ? "var(--tb-root-bg)" : "var(--tb-probing-bg)",
            borderColor: compareBuggyMyth ? "var(--tb-root)" : "var(--tb-border)",
            color: "var(--tb-text)",
          }}
        >
          <AlertTriangle
            className="w-4 h-4 shrink-0 mt-0.5"
            style={{ color: compareBuggyMyth ? "var(--tb-root)" : "var(--tb-probing)" }}
            aria-hidden="true"
          />
          <span>
            {compareBuggyMyth ? (
              <>
                <strong>Why the shared-variable myth breaks:</strong> Step to Step 4–5 in this mode —
                without isolated frames, overwriting <code className="tb-mono">n</code> to{" "}
                <code className="tb-mono">1</code> erases <code className="tb-mono">3</code> and{" "}
                <code className="tb-mono">2</code> forever.
              </>
            ) : (
              <>
                <strong>Step {stepIdx + 1} trace:</strong> {currentStep.explanation}
              </>
            )}
          </span>
        </div>

        {/* Footer CTA */}
        <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
          {labInteracted ? (
            <span
              className="text-xs font-medium inline-flex items-center gap-1.5"
              style={{ color: "var(--tb-mastered)" }}
            >
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Call-stack frames verified — ready for transfer check</span>
            </span>
          ) : (
            <span className="text-xs" style={{ color: "var(--tb-text-muted)" }}>
              Step forward or toggle &ldquo;Buggy Shared n&rdquo; to inspect the contrast.
            </span>
          )}
          <button
            type="button"
            onClick={onProceedToTransfer}
            className="px-4 py-2 rounded text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer tb-btn-primary"
          >
            <span>I See Why — Test My Fix</span>
            <ArrowRight className="w-4 h-4 tb-arrow-nudge" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
