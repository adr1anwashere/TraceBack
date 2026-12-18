"use client";

import React, { useMemo } from "react";
import {
  Background,
  BackgroundVariant,
  Controls,
  MarkerType,
  ReactFlow,
  type Edge,
} from "@xyflow/react";
import { CheckCircle2, Circle, CircleDashed, OctagonAlert } from "lucide-react";
import {
  ConceptNode,
  type ConceptFlowNode,
} from "@/components/graph/ConceptNode";
import { InspectorDrawer } from "@/components/graph/InspectorDrawer";
import type { DomainOntology, DomainSessionState } from "@/engine/types";

interface ConceptMapPaneProps {
  ontology: DomainOntology;
  session: DomainSessionState;
  inspectedNodeId: string;
  onInspectNode: (nodeId: string) => void;
}

const nodeTypes = {
  concept: ConceptNode,
};

export function ConceptMapPane({
  ontology,
  session,
  inspectedNodeId,
  onInspectNode,
}: ConceptMapPaneProps) {
  const isCompleted = session.stage === "COMPLETED" || session.transferPassed;

  // Build ordered edge pairs along the active backward trace path
  const tracedEdgePairs = useMemo(() => {
    const pairs = new Set<string>();
    for (let i = 0; i < session.tracedPath.length - 1; i++) {
      const from = session.tracedPath[i];
      const to = session.tracedPath[i + 1];
      if (from && to) pairs.add(`${from}->${to}`);
    }
    return pairs;
  }, [session.tracedPath]);

  const flowNodes: ConceptFlowNode[] = useMemo(
    () =>
      ontology.nodes.map((node) => {
        const belief = session.beliefs[node.id];
        return {
          id: node.id,
          type: "concept",
          position: node.position,
          draggable: false,
          selectable: true,
          data: {
            title: node.title,
            subtitle: node.shortSubtitle,
            masteryProb: belief?.masteryProb ?? 0.5,
            status: belief?.status ?? "unvisited",
            isActive: session.activeNodeId === node.id,
            isInspected: inspectedNodeId === node.id,
          },
        };
      }),
    [ontology.nodes, session.beliefs, session.activeNodeId, inspectedNodeId]
  );

  const flowEdges: Edge[] = useMemo(
    () =>
      ontology.edges.map((edge) => {
        const isTraced = tracedEdgePairs.has(`${edge.source}->${edge.target}`);
        const stroke = isTraced
          ? isCompleted
            ? "var(--tb-mastered)"
            : "var(--tb-root)"
          : "var(--tb-border-strong)";

        return {
          id: edge.id,
          source: edge.source,
          target: edge.target,
          type: "smoothstep",
          animated: isTraced && !isCompleted,
          style: {
            stroke,
            strokeWidth: isTraced ? 2.4 : 1.5,
          },
          markerEnd: {
            type: MarkerType.ArrowClosed,
            width: 14,
            height: 14,
            color: stroke,
          },
        };
      }),
    [ontology.edges, tracedEdgePairs, isCompleted]
  );

  const inspectedNode =
    ontology.nodes.find((n) => n.id === inspectedNodeId) ?? ontology.nodes[0]!;

  return (
    <div className="flex flex-col flex-1 min-w-0">
      {/* Map Header & High-Clarity Shape + Label Legend */}
      <div
        className="px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2.5 text-xs"
        style={{
          backgroundColor: "var(--tb-surface)",
          borderColor: "var(--tb-border)",
        }}
      >
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="tb-display text-sm font-semibold" style={{ color: "var(--tb-text)" }}>
            Prerequisite Knowledge Graph
          </h2>
          <span
            className="px-2 py-0.5 rounded font-medium"
            style={{
              backgroundColor: "var(--tb-subtle)",
              color: "var(--tb-text-sec)",
            }}
          >
            {ontology.nodes.length} concepts · Click any node to inspect
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3 font-medium">
          <span
            className="inline-flex items-center gap-1.5"
            style={{ color: "var(--tb-mastered)" }}
          >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Mastered</span>
          </span>
          <span
            className="inline-flex items-center gap-1.5"
            style={{ color: "var(--tb-probing)" }}
          >
            <CircleDashed className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Probing</span>
          </span>
          <span
            className="inline-flex items-center gap-1.5"
            style={{ color: "var(--tb-root)" }}
          >
            <OctagonAlert className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Root Cause</span>
          </span>
          <span
            className="inline-flex items-center gap-1.5"
            style={{ color: "var(--tb-unvisited)" }}
          >
            <Circle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>Unvisited</span>
          </span>
        </div>
      </div>

      {/* Interactive React Flow Canvas */}
      <div className="flex-1 min-h-[480px] w-full relative">
        <ReactFlow
          key={ontology.id}
          nodes={flowNodes}
          edges={flowEdges}
          nodeTypes={nodeTypes}
          onNodeClick={(_event, node) => onInspectNode(node.id)}
          fitView
          fitViewOptions={{ padding: 0.14, maxZoom: 0.98 }}
          minZoom={0.5}
          maxZoom={1.35}
          nodesConnectable={false}
          elementsSelectable
          proOptions={{ hideAttribution: true }}
        >
          <Background
            variant={BackgroundVariant.Lines}
            gap={32}
            lineWidth={1}
            color="var(--tb-grid-line)"
          />
          <Controls showInteractive={false} position="bottom-left" />
        </ReactFlow>
      </div>

      {/* Bottom Node Ontology & Engine Trace Log Drawer */}
      <InspectorDrawer
        selectedNode={inspectedNode}
        selectedBelief={session.beliefs[inspectedNode.id]}
        traceLog={session.traceLog}
        lastClassification={session.lastClassification}
      />
    </div>
  );
}
