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
    <div
      className="flex flex-col flex-1 min-w-0"
      style={{ backgroundColor: "var(--tb-canvas)" }}
    >
      {/* Map Header & Semantic Legend */}
      <div
        className="px-4 py-2.5 border-b flex flex-wrap items-center justify-between gap-2 text-xs"
        style={{
          backgroundColor: "var(--tb-surface)",
          borderColor: "var(--tb-border)",
        }}
      >
        <div className="flex items-center gap-2">
          <span className="font-semibold" style={{ color: "var(--tb-text)" }}>
            Prerequisite Knowledge Graph
          </span>
          <span
            className="tb-mono px-1.5 py-0.5 rounded"
            style={{
              backgroundColor: "var(--tb-subtle)",
              color: "var(--tb-text-muted)",
            }}
          >
            {ontology.nodes.length} nodes · Click node to inspect
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: "var(--tb-mastered)" }}
            />
            Mastered
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: "var(--tb-probing)" }}
            />
            Probing
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: "var(--tb-root)" }}
            />
            Root Cause
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-full"
              style={{ backgroundColor: "var(--tb-unvisited)" }}
            />
            Unvisited
          </span>
        </div>
      </div>

      {/* Interactive React Flow Canvas */}
      <div className="flex-1 min-h-[440px] w-full relative">
        <ReactFlow
          key={ontology.id}
          nodes={flowNodes}
          edges={flowEdges}
          nodeTypes={nodeTypes}
          onNodeClick={(_event, node) => onInspectNode(node.id)}
          fitView
          fitViewOptions={{ padding: 0.16, maxZoom: 1 }}
          minZoom={0.55}
          maxZoom={1.35}
          nodesConnectable={false}
          elementsSelectable
          proOptions={{ hideAttribution: true }}
        >
          <Background
            variant={BackgroundVariant.Dots}
            gap={18}
            size={1.25}
            color="var(--tb-dot)"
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
