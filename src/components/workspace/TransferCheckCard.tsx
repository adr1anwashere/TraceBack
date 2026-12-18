"use client";

import React, { useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import type { ConceptNode, DomainId, TransferOption } from "@/engine/types";

interface TransferCheckCardProps {
  domainId: DomainId;
  rootNode: ConceptNode;
  transferPassed: boolean;
  onPassTransfer: () => void;
  onSwitchDomain: (nextDomain: DomainId) => void;
  onOpenEval: () => void;
  onResetSession: () => void;
}

export function TransferCheckCard({
  domainId,
  rootNode,
  transferPassed,
  onPassTransfer,
  onSwitchDomain,
  onOpenEval,
  onResetSession,
}: TransferCheckCardProps) {
  const [selectedWrong, setSelectedWrong] = useState<TransferOption | null>(null);

  const handleChoose = (option: TransferOption) => {
    if (option.isCorrect) {
      setSelectedWrong(null);
      onPassTransfer();
    } else {
      setSelectedWrong(option);
    }
  };

  const otherDomain: DomainId = domainId === "biology" ? "cs" : "biology";

  return (
    <div className="space-y-4">
      <section
        className="p-4 sm:p-5 rounded-lg border space-y-4"
        style={{
          backgroundColor: "var(--tb-surface)",
          borderColor: "var(--tb-border)",
          boxShadow: "var(--tb-shadow)",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span
            className="px-2 py-0.5 rounded font-semibold"
            style={{
              backgroundColor: "var(--tb-accent-soft)",
              color: "var(--tb-accent)",
            }}
          >
            Transfer Verification
          </span>
          <span className="text-xs" style={{ color: "var(--tb-text-muted)" }}>
            Novel scenario · {rootNode.title}
          </span>
        </div>

        <h2 className="tb-display text-lg font-bold leading-snug max-w-[68ch]">
          {rootNode.transferChallenge.prompt}
        </h2>

        <div className="space-y-2">
          {rootNode.transferChallenge.options.map((opt) => {
            const isVerifiedCorrect = transferPassed && opt.isCorrect;
            const isWrongSelected = selectedWrong?.id === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                disabled={transferPassed}
                onClick={() => handleChoose(opt)}
                className="w-full text-left p-3 rounded border text-sm leading-snug flex items-center justify-between gap-3 transition-colors cursor-pointer disabled:cursor-default"
                style={{
                  backgroundColor: isVerifiedCorrect
                    ? "var(--tb-mastered-bg)"
                    : isWrongSelected
                      ? "var(--tb-root-bg)"
                      : "var(--tb-subtle)",
                  borderColor: isVerifiedCorrect
                    ? "var(--tb-mastered)"
                    : isWrongSelected
                      ? "var(--tb-root)"
                      : "var(--tb-border)",
                  color: "var(--tb-text)",
                }}
              >
                <span>{opt.label}</span>
                {isVerifiedCorrect && (
                  <CheckCircle2
                    className="w-4 h-4 shrink-0"
                    style={{ color: "var(--tb-mastered)" }}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        {selectedWrong && !transferPassed && (
          <div
            role="status"
            className="p-3 rounded border text-xs leading-relaxed flex items-start gap-2"
            style={{
              backgroundColor: "var(--tb-root-bg)",
              borderColor: "var(--tb-root)",
              color: "var(--tb-text)",
            }}
          >
            <AlertCircle
              className="w-4 h-4 shrink-0 mt-0.5"
              style={{ color: "var(--tb-root)" }}
              aria-hidden="true"
            />
            <span>{selectedWrong.explanation}</span>
          </div>
        )}
      </section>

      {transferPassed && (
        <section
          className="tb-stage-enter tb-mastery-ripple p-4 sm:p-5 rounded-lg border-2 space-y-3.5"
          style={{
            backgroundColor: "var(--tb-mastered-bg)",
            borderColor: "var(--tb-mastered)",
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span
              className="font-semibold inline-flex items-center gap-1.5"
              style={{ color: "var(--tb-mastered)" }}
            >
              <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              <span>Mental Model Repaired &amp; Mastery Propagated</span>
            </span>
            <span className="tb-mono font-semibold" style={{ color: "var(--tb-mastered)" }}>
              Root Confidence: 94%
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-xs font-medium">
            <span
              className="px-2 py-1 rounded border"
              style={{ backgroundColor: "var(--tb-surface)", borderColor: "var(--tb-border)" }}
            >
              Surface Symptom
            </span>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            <span
              className="px-2 py-1 rounded border"
              style={{ backgroundColor: "var(--tb-surface)", borderColor: "var(--tb-border)" }}
            >
              {rootNode.title}
            </span>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            <span
              className="px-2 py-1 rounded border"
              style={{ backgroundColor: "var(--tb-surface)", borderColor: "var(--tb-border)" }}
            >
              Visual Repair
            </span>
            <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
            <span
              className="px-2 py-1 rounded font-semibold"
              style={{ backgroundColor: "var(--tb-mastered)", color: "#FFFFFF" }}
            >
              Verified
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
            <button
              type="button"
              onClick={() => onSwitchDomain(otherDomain)}
              className="px-3.5 py-2 rounded font-semibold inline-flex items-center gap-1.5 cursor-pointer tb-btn-primary"
            >
              <span>
                Try {otherDomain === "cs" ? "CS · Recursion" : "Biology · Enzymes"}
              </span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onOpenEval}
              className="px-3.5 py-2 rounded border font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: "var(--tb-surface)",
                borderColor: "var(--tb-border-strong)",
                color: "var(--tb-text)",
              }}
            >
              <BarChart3 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Evaluation Benchmark</span>
            </button>
            <button
              type="button"
              onClick={onResetSession}
              className="px-3 py-2 rounded border font-medium inline-flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: "var(--tb-surface)",
                borderColor: "var(--tb-border)",
                color: "var(--tb-text-sec)",
              }}
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
          </div>
        </section>
      )}
    </div>
  );
}
