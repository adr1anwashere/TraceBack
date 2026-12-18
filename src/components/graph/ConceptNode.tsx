"use client";

import React, { memo } from "react";
import { Handle, Position, type Node, type NodeProps } from "@xyflow/react";
import { CheckCircle2, Circle, CircleDashed, OctagonAlert } from "lucide-react";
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

function getStatusVisual(status: NodeStatus): {
  label: string;
  fg: string;
  bg: string;
  borderStyle: "solid" | "dashed";
} {
  switch (status) {
    case "mastered":
      return {
        label: "Mastered",
        fg: "var(--tb-mastered)",
        bg: "var(--tb-mastered-bg)",
        borderStyle: "solid",
      };
    case "repaired":
      return {
        label: "Repaired",
        fg: "var(--tb-mastered)",
        bg: "var(--tb-mastered-bg)",
        borderStyle: "solid",
      };
    case "probing":
      return {
        label: "Probing",
        fg: "var(--tb-probing)",
        bg: "var(--tb-probing-bg)",
        borderStyle: "dashed",
      };
    case "root_cause":
      return {
        label: "Root Cause",
        fg: "var(--tb-root)",
        bg: "var(--tb-root-bg)",
        borderStyle: "solid",
      };
    default:
      return {
        label: "Unvisited",
        fg: "var(--tb-unvisited)",
        bg: "var(--tb-unvisited-bg)",
        borderStyle: "solid",
      };
  }
}

function StatusShapeIcon({ status }: { status: NodeStatus }) {
  switch (status) {
    case "mastered":
    case "repaired":
      return <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    case "probing":
      return <CircleDashed className="w-3.5 h-3.5 shrink-0 tb-pulse-dot" aria-hidden="true" />;
    case "root_cause":
      return <OctagonAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />;
    default:
      return <Circle className="w-3 h-3 shrink-0" aria-hidden="true" />;
  }
}

export const ConceptNode = memo(function ConceptNode({
  data,
}: NodeProps<ConceptFlowNode>) {
  const pct = Math.round(data.masteryProb * 100);
  const visual = getStatusVisual(data.status);
  const isEmphasized =
    data.isInspected ||
    data.isActive ||
    data.status === "root_cause" ||
    data.status === "probing";
  const isRepairedRipple = data.status === "repaired";

  return (
    <div
      className={`w-[244px] rounded-lg px-3 py-2.5 text-left transition-all duration-300 select-none ${
        isRepairedRipple ? "tb-mastery-ripple" : ""
      }`}
      title={`${data.title} — ${data.subtitle}`}
      style={{
        backgroundColor: "var(--tb-surface)",
        borderWidth: isEmphasized ? 2 : 1,
        borderStyle: visual.borderStyle,
        borderColor: isEmphasized ? visual.fg : "var(--tb-border-strong)",
        boxShadow: isEmphasized ? "var(--tb-shadow-elevated)" : "var(--tb-shadow)",
      }}
    >
      <Handle
        type="target"
        position={Position.Top}
        style={{
          width: 7,
          height: 7,
          backgroundColor: visual.fg,
          border: "1.5px solid var(--tb-surface)",
        }}
      />

      <div className="flex items-center justify-between gap-2 text-xs">
        <span
          className="px-2 py-0.5 rounded font-semibold inline-flex items-center gap-1.5 transition-colors duration-200"
          style={{ backgroundColor: visual.bg, color: visual.fg }}
        >
          <StatusShapeIcon status={data.status} />
          <span>{visual.label}</span>
        </span>
        <span className="tb-mono font-semibold" style={{ color: visual.fg }}>
          {pct}%
        </span>
      </div>

      <div
        className="mt-1.5 font-semibold text-sm leading-tight"
        style={{ color: "var(--tb-text)" }}
      >
        {data.title}
      </div>
      {/* Wrapped full description — no truncation ellipses */}
      <div
        className="mt-1 text-xs leading-snug break-words"
        style={{ color: "var(--tb-text-sec)" }}
      >
        {data.subtitle}
      </div>

      <div
        className="mt-2.5 h-1.5 w-full rounded-sm overflow-hidden"
        style={{ backgroundColor: "var(--tb-subtle)" }}
      >
        <div
          className="h-full origin-left transition-transform duration-500"
          style={{
            transform: `scaleX(${Math.max(0.02, data.masteryProb)})`,
            backgroundColor: visual.fg,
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
          backgroundColor: visual.fg,
          border: "1.5px solid var(--tb-surface)",
        }}
      />
    </div>
  );
});
