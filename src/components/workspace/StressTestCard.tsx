"use client";

import React from "react";
import { AlertCircle, ArrowRight, CheckCircle2, Compass } from "lucide-react";
import type { DomainOntology } from "@/engine/types";

interface StressTestCardProps {
  ontology: DomainOntology;
  reasoning: string;
  isClassifying: boolean;
  validationError: string | null;
  onReasoningChange: (value: string) => void;
  onSubmit: () => void;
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

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter" && !isClassifying) {
      e.preventDefault();
      onSubmit();
    }
  };

  return (
    <div className="space-y-4">
      {/* Surface Problem Panel — flat hierarchy, full hairline border, no nested cards */}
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
              className="px-2 py-0.5 rounded font-medium inline-flex items-center gap-1"
              style={{
                backgroundColor: "var(--tb-mastered-bg)",
                color: "var(--tb-mastered)",
              }}
            >
              <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
              Final Answer: Correct
            </span>
            <span
              className="px-2 py-0.5 rounded font-medium inline-flex items-center gap-1"
              style={{
                backgroundColor: "var(--tb-probing-bg)",
                color: "var(--tb-probing)",
              }}
            >
              <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
              Mental Model: Unverified
            </span>
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          <div className="space-y-1.5 max-w-[68ch]">
            <h1 className="tb-display text-lg font-bold leading-snug">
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
          <span className="text-xs tb-mono" style={{ color: "var(--tb-text-muted)" }}>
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

        {/* Quick Sample Student Reasoning Chips */}
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span style={{ color: "var(--tb-text-muted)" }}>Try sample response:</span>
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

        {/* Inline Shimmer Loading Feedback (Operate mode: no blocking spinner) */}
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
              Evaluating reasoning against {ontology.nodes[0]?.misconceptions.length ?? 3} misconception hypotheses...
            </div>
            <div className="h-2.5 w-4/5 rounded tb-shimmer" />
            <div className="h-2.5 w-3/5 rounded tb-shimmer" />
          </div>
        ) : (
          <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs tb-mono" style={{ color: "var(--tb-text-muted)" }}>
              DAG size: {ontology.nodes.length} nodes · {ontology.edges.length} edges
            </span>
            <button
              type="button"
              disabled={reasoning.trim().length < 3}
              onClick={onSubmit}
              className="px-4 py-2 rounded text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer tb-btn-primary"
            >
              <span>Analyze Reasoning</span>
              <ArrowRight className="w-4 h-4 tb-arrow-nudge" aria-hidden="true" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
