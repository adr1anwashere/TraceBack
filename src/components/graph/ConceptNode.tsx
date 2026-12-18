"use client";

import React, { memo } from "react";
import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import type { NodeStatus } from "@/engine/types";

export interface ConceptNodeData extends Record<string, unknown> {
  title: string;
  subtitle: string;
  masteryProb: number;
  status: NodeStatus;
  isActive: boolean;
  isInspected: boolean;
}

export type ConceptFlowNode = Node<ConceptNodeData, "concept">;

function getStatusPalette(status: NodeStatus): {
  label: string;
  fg: string;
  bg: string;
} {
  switch (status) {
    case "mastered":
      return { label: "Mastered", fg: "var(--tb-mastered)", bg: "var(--tb-mastered-bg)" };
    case "repaired":
      return { label: "Repaired", fg: "var(--tb-mastered)", bg: "var(--tb-mastered-bg)" };
    case "probing":
      return { label: "Probing", fg: "var(--tb-probing)", bg: "var(--tb-probing-bg)" };
    case "root_cause":
      return { label: "Root Cause", fg: "var(--tb-root)", bg: "var(--tb-root-bg)" };
    default:
      return { label: "Unvisited", fg: "var(--tb-unvisited)", bg: "var(--tb-unvisited-bg)" };
  }
}

export const ConceptNode = memo(function ConceptNode({
  data,
}: NodeProps<ConceptFlowNode>) {
  const pct = Math.round(data.masteryProb * 100);
  const palette = getStatusPalette(data.status);
  const highlighted = data.isInspected || data.isActive || data.status === "root_cause";

  const isLiveDiagnostic = data.status === "probing" || data.status === "root_cause";
  const isRepairedRipple = data.status === "repaired";

  return (
    <div
      className={`w-[232px] rounded-lg px-3 py-2.5 text-left transition-all duration-200 select-none ${
        isRepairedRipple ? "tb-mastery-ripple" : ""
      }`}
      style={{
        backgroundColor: "var(--tb-surface)",
        borderWidth: highlighted ? 2 : 1,
        borderStyle: "solid",
        borderColor: highlighted ? palette.fg : "var(--tb-border-strong)",
        boxShadow: highlighted ? "var(--tb-shadow-elevated)" : "var(--tb-shadow)",
      }}
    >
      <Handle
        type="target"
        position={Position.Top}
        style={{
          width: 7,
          height: 7,
          backgroundColor: palette.fg,
          border: "1.5px solid var(--tb-surface)",
        }}
      />

      <div className="flex items-center justify-between gap-2 text-xs">
        <span
          className="px-1.5 py-0.5 rounded font-medium inline-flex items-center gap-1.5 transition-colors duration-200"
          style={{ backgroundColor: palette.bg, color: palette.fg }}
        >
          <span
            className={`w-1.5 h-1.5 rounded-full ${isLiveDiagnostic ? "tb-pulse-dot" : ""}`}
            style={{ backgroundColor: palette.fg }}
          />
          <span>{palette.label}</span>
        </span>
        <span className="tb-mono font-semibold" style={{ color: palette.fg }}>
          {pct}%
        </span>
      </div>

      <div
        className="mt-1.5 font-semibold text-sm leading-tight"
        style={{ color: "var(--tb-text)" }}
      >
        {data.title}
      </div>
      <div
        className="mt-0.5 text-xs leading-snug truncate"
        style={{ color: "var(--tb-text-sec)" }}
      >
        {data.subtitle}
      </div>

      <div
        className="mt-2 h-1.5 w-full rounded-sm overflow-hidden"
        style={{ backgroundColor: "var(--tb-subtle)" }}
      >
        <div
          className="h-full origin-left transition-transform duration-500"
          style={{
            transform: `scaleX(${Math.max(0.02, data.masteryProb)})`,
            backgroundColor: palette.fg,
            transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        />
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        style={{
          width: 7,
          height: 7,
          backgroundColor: palette.fg,
          border: "1.5px solid var(--tb-surface)",
        }}
      />
    </div>
  );
});
