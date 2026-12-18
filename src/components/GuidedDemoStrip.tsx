"use client";

import React from "react";
import { ArrowRight, X, Zap } from "lucide-react";
import { getPresetsForDomain } from "@/data/demoPresets";
import type { DemoPreset, DomainId } from "@/engine/types";

interface GuidedDemoStripProps {
  domainId: DomainId;
  isBusy: boolean;
  onSelectPreset: (preset: DemoPreset) => void;
  onDismiss: () => void;
}

export function GuidedDemoStrip({
  domainId,
  isBusy,
  onSelectPreset,
  onDismiss,
}: GuidedDemoStripProps) {
  const presets = getPresetsForDomain(domainId);

  return (
    <div
      className="border-b px-4 py-2 flex flex-wrap items-center justify-between gap-2 text-xs"
      style={{
        backgroundColor: "var(--tb-subtle)",
        borderColor: "var(--tb-border)",
      }}
    >
      <div className="flex flex-wrap items-center gap-2 min-w-0">
        <span
          className="inline-flex items-center gap-1.5 font-semibold shrink-0"
          style={{ color: "var(--tb-accent)" }}
        >
          <Zap className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Guided Trace:</span>
        </span>
        {presets.map((preset, index) => (
          <button
            key={preset.id}
            type="button"
            disabled={isBusy}
            onClick={() => onSelectPreset(preset)}
            className="px-2.5 py-1 rounded border font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
            style={{
              backgroundColor: "var(--tb-surface)",
              borderColor: index === 0 ? "var(--tb-border-strong)" : "var(--tb-border)",
              color: index === 0 ? "var(--tb-text)" : "var(--tb-text-sec)",
            }}
            title={preset.description}
          >
            <span className="truncate max-w-[270px] sm:max-w-none">{preset.shortLabel}</span>
            <ArrowRight className="w-3 h-3 shrink-0" style={{ color: "var(--tb-accent)" }} aria-hidden="true" />
          </button>
        ))}
      </div>

      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss guided trace bar"
        className="p-1 rounded transition-colors cursor-pointer"
        style={{ color: "var(--tb-text-muted)" }}
      >
        <X className="w-3.5 h-3.5" aria-hidden="true" />
      </button>
    </div>
  );
}
