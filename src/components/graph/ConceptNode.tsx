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

  return (
    <div
      className="w-[232px] rounded-lg px-3 py-2.5 text-left transition-colors duration-150 select-none"
      style={{
        backgroundColor: "var(--tb-surface)",
        borderWidth: highlighted ? 2 : 1,
        borderStyle: "solid",
        borderColor: highlighted ? palette.fg : "var(--tb-border-strong)",
        boxShadow: "var(--tb-shadow)",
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
          className="px-1.5 py-0.5 rounded font-medium inline-flex items-center gap-1.5"
          style={{ backgroundColor: palette.bg, color: palette.fg }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full"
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
          className="h-full transition-all duration-300"
          style={{ width: `${pct}%`, backgroundColor: palette.fg }}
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
