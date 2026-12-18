"use client";

import React from "react";
import { Check, ChevronRight } from "lucide-react";
import type { SessionStage } from "@/engine/types";

interface StepperBarProps {
  currentStage: SessionStage;
  canNavigateTo: (stage: SessionStage) => boolean;
  onSelectStage: (stage: SessionStage) => void;
}

const STEPS: { stage: SessionStage; number: string; label: string }[] = [
  { stage: "STRESS_TEST", number: "1", label: "Stress Test" },
  { stage: "TRACING", number: "2", label: "Root-Cause Trace" },
  { stage: "REPAIR_LAB", number: "3", label: "Visual Repair Lab" },
  { stage: "TRANSFER_CHECK", number: "4", label: "Transfer Check" },
];

const STAGE_RANK: Record<SessionStage, number> = {
  STRESS_TEST: 0,
  TRACING: 1,
  REPAIR_LAB: 2,
  TRANSFER_CHECK: 3,
  COMPLETED: 4,
};

export function StepperBar({
  currentStage,
  canNavigateTo,
  onSelectStage,
}: StepperBarProps) {
  const currentRank = STAGE_RANK[currentStage];

  return (
    <nav aria-label="Diagnostic stages" className="overflow-x-auto pb-1">
      <ol className="flex items-center gap-1.5 min-w-max text-xs">
        {STEPS.map((step, idx) => {
          const isActive =
            currentStage === step.stage ||
            (currentStage === "COMPLETED" && step.stage === "TRANSFER_CHECK");
          const isCompleted = currentRank > idx;
          const clickable = canNavigateTo(step.stage);

          let bg = "var(--tb-surface)";
          let border = "var(--tb-border)";
          let color = "var(--tb-text-sec)";

          if (isActive) {
            bg = "var(--tb-accent-soft)";
            border = "var(--tb-accent)";
            color = "var(--tb-accent)";
          } else if (isCompleted) {
            bg = "var(--tb-mastered-bg)";
            border = "var(--tb-border)";
            color = "var(--tb-mastered)";
          }

          return (
            <React.Fragment key={step.stage}>
              <li>
                <button
                  type="button"
                  disabled={!clickable}
                  onClick={() => clickable && onSelectStage(step.stage)}
                  aria-current={isActive ? "step" : undefined}
                  className="px-2.5 py-1.5 rounded border font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:cursor-default disabled:opacity-65"
                  style={{
                    backgroundColor: bg,
                    borderColor: border,
                    color,
                  }}
                >
                  {isCompleted && !isActive ? (
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <span className="tb-mono font-semibold">{step.number}.</span>
                  )}
                  <span>{step.label}</span>
                </button>
              </li>
              {idx < STEPS.length - 1 && (
                <li aria-hidden="true" style={{ color: "var(--tb-text-muted)" }}>
                  <ChevronRight className="w-3.5 h-3.5" />
                </li>
              )}
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
