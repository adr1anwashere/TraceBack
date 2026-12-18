"use client";

import React from "react";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  CircleDashed,
  Compass,
  Layers,
  Target,
} from "lucide-react";
import type { DomainOntology } from "@/engine/types";

interface StressTestCardProps {
  ontology: DomainOntology;
  reasoning: string;
  isClassifying: boolean;
  validationError: string | null;
  onReasoningChange: (value: string) => void;
  onSubmit: () => void;
}

/**
 * Subject-specific Biology visual preview: compact Michaelis-Menten saturation curve sketch.
 */
function BiologyCurveSketch() {
  return (
    <div
      className="rounded border p-3 flex flex-col justify-between gap-2"
      style={{
        backgroundColor: "var(--tb-canvas)",
        borderColor: "var(--tb-border)",
      }}
    >
      <div className="flex items-center justify-between gap-1 text-xs">
        <span className="font-semibold" style={{ color: "var(--tb-text)" }}>
          Saturation Preview
        </span>
        <span className="tb-mono" style={{ color: "var(--tb-mastered)" }}>
          Vmax
        </span>
      </div>

      <svg
        viewBox="0 0 180 96"
        className="w-full h-auto"
        role="img"
        aria-label="Sketch of hyperbolic Michaelis-Menten curve flattening toward Vmax versus a dashed linear rate line"
      >
        <line x1="22" y1="10" x2="22" y2="76" stroke="var(--tb-border-strong)" strokeWidth="1.25" />
        <line x1="22" y1="76" x2="170" y2="76" stroke="var(--tb-border-strong)" strokeWidth="1.25" />
        <line
          x1="22"
          y1="24"
          x2="168"
          y2="24"
          stroke="var(--tb-text-muted)"
          strokeDasharray="3 3"
          strokeWidth="1"
        />
        {/* Dashed linear myth line */}
        <line
          x1="22"
          y1="76"
          x2="128"
          y2="12"
          stroke="var(--tb-root)"
          strokeDasharray="4 3"
          strokeWidth="1.6"
        />
        {/* Hyperbolic saturation curve */}
        <path
          d="M22,76 Q44,30 168,26"
          fill="none"
          stroke="var(--tb-mastered)"
          strokeWidth="2.4"
        />
        <text x="78" y="92" fill="var(--tb-text-sec)" fontSize="12">
          [S]
        </text>
        <text x="2" y="18" fill="var(--tb-text-sec)" fontSize="12">
          V
        </text>
      </svg>

      <div className="flex items-center justify-between gap-2 text-xs">
        <span style={{ color: "var(--tb-mastered)" }}>Plateau</span>
        <span style={{ color: "var(--tb-root)" }}>Linear myth</span>
      </div>
    </div>
  );
}

/**
 * Subject-specific CS visual preview: dark syntax-colored code block + stacked call-frames sketch.
 */
function CsCodeAndStackPreview() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
      {/* Proper dark syntax-colored code block with line numbers and line 3 highlighted */}
      <div
        className="md:col-span-7 rounded border overflow-hidden tb-mono text-xs"
        style={{
          backgroundColor: "#11151C",
          borderColor: "#28303E",
          color: "#E6EDF3",
        }}
      >
        <div
          className="px-3 py-1.5 border-b flex items-center justify-between"
          style={{
            backgroundColor: "#171C26",
            borderColor: "#28303E",
            color: "#9AA5B4",
          }}
        >
          <span>factorial.js</span>
          <span>factorial(3) → 6</span>
        </div>
        <div className="p-2.5 space-y-1 leading-relaxed overflow-x-auto">
          <div className="flex items-center gap-3 px-1.5 py-0.5">
            <span className="w-3 text-right select-none" style={{ color: "#6E7B8B" }}>
              1
            </span>
            <span className="whitespace-pre">
              <span style={{ color: "#FF7B8C" }}>function</span>{" "}
              <span style={{ color: "#79C0FF" }}>factorial</span>(
              <span style={{ color: "#FFA657" }}>n</span>) {"{"}
            </span>
          </div>
          <div className="flex items-center gap-3 px-1.5 py-0.5">
            <span className="w-3 text-right select-none" style={{ color: "#6E7B8B" }}>
              2
            </span>
            <span className="whitespace-pre">
              {"  "}
              <span style={{ color: "#FF7B8C" }}>if</span> (
              <span style={{ color: "#FFA657" }}>n</span> &lt;= {" "}
              <span style={{ color: "#7EE787" }}>1</span>){" "}
              <span style={{ color: "#FF7B8C" }}>return</span>{" "}
              <span style={{ color: "#7EE787" }}>1</span>;
            </span>
          </div>
          <div
            className="flex items-center gap-3 px-1.5 py-0.5 rounded"
            style={{
              backgroundColor: "rgba(235, 76, 96, 0.2)",
              boxShadow: "inset 0 0 0 1px rgba(235, 76, 96, 0.45)",
            }}
          >
            <span className="w-3 text-right select-none font-semibold" style={{ color: "#FF8A99" }}>
              3
            </span>
            <span className="whitespace-pre">
              {"  "}
              <span style={{ color: "#FF7B8C" }}>return</span>{" "}
              <span style={{ color: "#FFA657" }}>n</span> *{" "}
              <span style={{ color: "#79C0FF" }}>factorial</span>(
              <span style={{ color: "#FFA657" }}>n</span> -{" "}
              <span style={{ color: "#7EE787" }}>1</span>);
            </span>
          </div>
          <div className="flex items-center gap-3 px-1.5 py-0.5">
            <span className="w-3 text-right select-none" style={{ color: "#6E7B8B" }}>
              4
            </span>
            <span>{"}"}</span>
          </div>
        </div>
      </div>

      {/* Stacked call-frames preview sketch (n=3, n=2, n=1) */}
      <div
        className="md:col-span-5 rounded border p-3 flex flex-col justify-between gap-2"
        style={{
          backgroundColor: "var(--tb-canvas)",
          borderColor: "var(--tb-border)",
        }}
      >
        <div className="flex items-center justify-between gap-1 text-xs">
          <span
            className="font-semibold inline-flex items-center gap-1"
            style={{ color: "var(--tb-text)" }}
          >
            <Layers className="w-3.5 h-3.5" style={{ color: "var(--tb-accent)" }} aria-hidden="true" />
            <span>Call Stack Preview</span>
          </span>
        </div>

        <div className="flex flex-col gap-1.5 tb-mono text-xs">
          {[
            { label: "factorial(1)", n: 1, tone: "mastered" },
            { label: "factorial(2)", n: 2, tone: "probing" },
            { label: "factorial(3)", n: 3, tone: "accent" },
          ].map((frame) => (
            <div
              key={frame.label}
              className="px-2.5 py-1.5 rounded border flex items-center justify-between gap-2"
              style={{
                backgroundColor: "var(--tb-surface)",
                borderColor:
                  frame.tone === "mastered"
                    ? "var(--tb-mastered)"
                    : frame.tone === "probing"
                      ? "var(--tb-probing)"
                      : "var(--tb-border-strong)",
              }}
            >
              <span className="font-medium" style={{ color: "var(--tb-text)" }}>
                {frame.label}
              </span>
              <span
                className="px-1.5 py-0.5 rounded font-semibold"
                style={{
                  backgroundColor: "var(--tb-accent-soft)",
                  color: "var(--tb-accent)",
                }}
              >
                n={frame.n}
              </span>
            </div>
          ))}
        </div>

        <span className="text-xs" style={{ color: "var(--tb-text-sec)" }}>
          Separate frames or one shared n?
        </span>
      </div>
    </div>
  );
}

export function StressTestCard({
  ontology,
  reasoning,
  isClassifying,
  validationError,
  onReasoningChange,
  onSubmit,
}: StressTestCardProps) {
  const { surfaceProblem } = ontology;
  const targetNode =
    ontology.nodes.find((n) => n.id === ontology.targetNodeId) ?? ontology.nodes[0]!;
  const canSubmit = reasoning.trim().length >= 3 && !isClassifying;

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && canSubmit) {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <div className="space-y-4">
      {/* Surface Problem Panel — shared structure with subject-specific visual preview */}
      <article
        className="rounded-lg border overflow-hidden"
        style={{
          backgroundColor: "var(--tb-surface)",
          borderColor: "var(--tb-border)",
          boxShadow: "var(--tb-shadow)",
        }}
      >
        <div
          className="px-4 sm:px-5 py-3 border-b flex flex-wrap items-center justify-between gap-2 text-xs"
          style={{
            backgroundColor: "var(--tb-subtle)",
            borderColor: "var(--tb-border)",
          }}
        >
          <span className="font-semibold" style={{ color: "var(--tb-text)" }}>
            {surfaceProblem.badge}
          </span>
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className="px-2 py-0.5 rounded font-semibold inline-flex items-center gap-1"
              style={{
                backgroundColor: "var(--tb-mastered-bg)",
                color: "var(--tb-mastered)",
              }}
            >
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              Final Answer: Correct
            </span>
            <span
              className="px-2 py-0.5 rounded font-semibold inline-flex items-center gap-1"
              style={{
                backgroundColor: "var(--tb-probing-bg)",
                color: "var(--tb-probing)",
              }}
            >
              <CircleDashed className="w-3.5 h-3.5" aria-hidden="true" />
              Mental Model: Unverified
            </span>
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          {ontology.id === "biology" ? (
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
              <div className="md:col-span-7 space-y-2">
                <h1 className="tb-display text-xl font-semibold leading-snug">
                  Test the reasoning behind the right answer
                </h1>
                <p className="text-sm leading-relaxed" style={{ color: "var(--tb-text-sec)" }}>
                  {surfaceProblem.originalPrompt}
                </p>
                <p className="text-sm leading-relaxed" style={{ color: "var(--tb-text)" }}>
                  <span className="font-semibold" style={{ color: "var(--tb-mastered)" }}>
                    Student answered:{" "}
                  </span>
                  {surfaceProblem.studentRightAnswer}
                </p>
              </div>
              <div className="md:col-span-5">
                <BiologyCurveSketch />
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="space-y-1.5">
                <h1 className="tb-display text-xl font-semibold leading-snug">
                  Test the reasoning behind the right answer
                </h1>
                <p className="text-sm leading-relaxed" style={{ color: "var(--tb-text)" }}>
                  <span className="font-semibold" style={{ color: "var(--tb-mastered)" }}>
                    Student evaluated factorial(3) and answered:{" "}
                  </span>
                  {surfaceProblem.studentRightAnswer}
                </p>
              </div>
              <CsCodeAndStackPreview />
            </div>
          )}

          <div
            className="pt-3.5 border-t space-y-1.5 max-w-[68ch]"
            style={{ borderColor: "var(--tb-border)" }}
          >
            <div
              className="inline-flex items-center gap-1.5 text-xs font-semibold"
              style={{ color: "var(--tb-accent)" }}
            >
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Counterfactual Follow-Up</span>
            </div>
            <p className="text-sm font-medium leading-relaxed" style={{ color: "var(--tb-text)" }}>
              {surfaceProblem.counterfactualTwist}
            </p>
          </div>
        </div>
      </article>

      {/* Reasoning Input Panel */}
      <section
        className="p-4 sm:p-5 rounded-lg border space-y-3"
        style={{
          backgroundColor: "var(--tb-surface)",
          borderColor: "var(--tb-border)",
          boxShadow: "var(--tb-shadow)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label
            htmlFor="student-reasoning-input"
            className="text-xs font-semibold"
            style={{ color: "var(--tb-text)" }}
          >
            Explain your reasoning in 1–2 sentences
          </label>
          <span className="text-xs" style={{ color: "var(--tb-text-muted)" }}>
            Cmd/Ctrl + Enter to submit
          </span>
        </div>

        <textarea
          id="student-reasoning-input"
          rows={3}
          value={reasoning}
          disabled={isClassifying}
          onChange={(e) => onReasoningChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Describe why you expect that outcome in your own words..."
          className="w-full rounded border p-3 text-sm leading-relaxed resize-y min-h-[88px] disabled:opacity-60"
          style={{
            backgroundColor: "var(--tb-canvas)",
            borderColor: validationError ? "var(--tb-root)" : "var(--tb-border-strong)",
            color: "var(--tb-text)",
          }}
        />

        {validationError && (
          <p
            role="alert"
            className="text-xs font-medium inline-flex items-center gap-1.5"
            style={{ color: "var(--tb-root)" }}
          >
            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{validationError}</span>
          </p>
        )}

        {/* Quick Sample Student Reasoning Chips (sans-serif labels) */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="font-medium" style={{ color: "var(--tb-text-sec)" }}>
            Try sample response:
          </span>
          {surfaceProblem.sampleReasoningChips.map((chip) => (
            <button
              key={chip.id}
              type="button"
              disabled={isClassifying}
              onClick={() => onReasoningChange(chip.text)}
              className="px-2.5 py-1 rounded border font-medium transition-colors cursor-pointer disabled:opacity-50 tb-interactive-row"
            >
              {chip.label}
            </button>
          ))}
        </div>

        {isClassifying ? (
          <div
            className="p-3 rounded border space-y-2"
            aria-live="polite"
            style={{
              backgroundColor: "var(--tb-canvas)",
              borderColor: "var(--tb-border)",
            }}
          >
            <div className="text-xs font-medium" style={{ color: "var(--tb-text-sec)" }}>
              Evaluating reasoning against {targetNode.misconceptions.length} misconception
              hypotheses...
            </div>
            <div className="h-2.5 w-4/5 rounded tb-shimmer" />
            <div className="h-2.5 w-3/5 rounded tb-shimmer" />
          </div>
        ) : (
          <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs" style={{ color: "var(--tb-text-muted)" }}>
              {canSubmit
                ? "Ready to trace upstream prerequisites"
                : "Enter at least 3 characters or pick a sample above"}
            </span>
            <button
              type="button"
              disabled={!canSubmit}
              onClick={onSubmit}
              className="px-4 py-2 rounded text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer tb-btn-primary"
            >
              <span>Analyze Reasoning</span>
              <ArrowRight className="w-4 h-4 tb-arrow-nudge" aria-hidden="true" />
            </button>
          </div>
        )}
      </section>

      {/* Left-Column Balance Card: "What we're checking" */}
      <section
        className="p-4 sm:p-5 rounded-lg border space-y-3"
        style={{
          backgroundColor: "var(--tb-surface)",
          borderColor: "var(--tb-border)",
          boxShadow: "var(--tb-shadow)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="tb-display text-base font-semibold inline-flex items-center gap-1.5">
            <Target className="w-4 h-4" style={{ color: "var(--tb-accent)" }} aria-hidden="true" />
            <span>What we&apos;re checking</span>
          </h2>
          <span className="text-xs" style={{ color: "var(--tb-text-muted)" }}>
            {ontology.nodes.length} prerequisites mapped
          </span>
        </div>

        <p className="text-xs leading-relaxed" style={{ color: "var(--tb-text-sec)" }}>
          Testing <strong style={{ color: "var(--tb-text)" }}>{targetNode.title}</strong> against{" "}
          {targetNode.misconceptions.length} common mental traps. When a gap appears, TraceBack
          walks backward along the Prerequisite Knowledge Graph on the right to isolate the root
          cause before opening a Visual Repair Lab.
        </p>

        <ul className="space-y-1.5 text-xs">
          {targetNode.misconceptions.map((trap, idx) => (
            <li
              key={trap.id}
              className="px-3 py-2 rounded border flex flex-wrap items-baseline justify-between gap-2"
              style={{
                backgroundColor: "var(--tb-canvas)",
                borderColor: "var(--tb-border)",
              }}
            >
              <span className="font-medium" style={{ color: "var(--tb-text)" }}>
                <span className="tb-mono font-semibold mr-1.5" style={{ color: "var(--tb-accent)" }}>
                  M{idx + 1}
                </span>
                {trap.title}
              </span>
              {trap.impliedUpstreamNodeId && (
                <span className="tb-mono" style={{ color: "var(--tb-text-muted)" }}>
                  → {trap.impliedUpstreamNodeId}
                </span>
              )}
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
