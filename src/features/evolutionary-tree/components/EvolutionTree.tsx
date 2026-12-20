import React, { useCallback, useEffect, useRef } from 'react';
import {
  Background,
  BackgroundVariant,
  MiniMap,
  ReactFlow,
  useReactFlow,
  type NodeMouseHandler,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { X } from 'lucide-react';
import { organismService } from '../../../services/organismService';
import { useTreeStore } from '../../../store/treeStore';
import { useTreeExpansion } from '../hooks/useTreeExpansion';
import { useTreeLayout } from '../hooks/useTreeLayout';
import type { EvolutionFlowNode } from '../types/tree.types';
import { LINEAGE_COLORS } from '../utils/treeHelpers';
import { EvolutionEdge } from './EvolutionEdge';
import { EvolutionNode } from './EvolutionNode';
import { TreeControls } from './TreeControls';
import { TreeLegend } from './TreeLegend';

const nodeTypes = {
  evolutionNode: EvolutionNode,
};

const edgeTypes = {
  evolutionEdge: EvolutionEdge,
};

export const EvolutionTree: React.FC = () => {
  const { nodes, edges } = useTreeLayout();
  const { handleNodeActivate, selectNode } = useTreeExpansion();
  const { fitView, setCenter } = useReactFlow();

  const theme = useTreeStore((s) => s.theme);
  const focusRequest = useTreeStore((s) => s.focusRequest);
  const fitViewTs = useTreeStore((s) => s.fitViewTs);
  const tracedLabel = useTreeStore((s) => s.tracedLabel);
  const clearTrace = useTreeStore((s) => s.clearTrace);
  const expandedCount = useTreeStore((s) => s.expandedIds.size);
  const selectedNodeId = useTreeStore((s) => s.selectedNodeId);

  const prevNodeCountRef = useRef<number>(nodes.length);

  // Smoothly fit view when tree expands/collapses or resets
  useEffect(() => {
    if (prevNodeCountRef.current !== nodes.length) {
      prevNodeCountRef.current = nodes.length;
      const timer = setTimeout(() => {
        fitView({ padding: 0.25, duration: 400, maxZoom: 1.15 });
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [nodes.length, fitView]);

  useEffect(() => {
    if (fitViewTs > 0) {
      const timer = setTimeout(() => {
        fitView({ padding: 0.35, duration: 400, maxZoom: 1.1 });
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [fitViewTs, fitView]);

  // Center on a specific node when requested (e.g. from Search or Sidebar)
  useEffect(() => {
    if (!focusRequest) return;
    const target = nodes.find((n) => n.id === focusRequest.nodeId);
    if (!target) return;

    const timer = setTimeout(() => {
      setCenter(target.position.x + 115, target.position.y + 45, {
        zoom: 1.0,
        duration: 450,
      });
    }, 90);
    return () => clearTimeout(timer);
  }, [focusRequest, nodes, setCenter]);

  const onNodeClick: NodeMouseHandler<EvolutionFlowNode> = useCallback(
    (_event, node) => {
      handleNodeActivate(node.id, node.data.hasChildren);
    },
    [handleNodeActivate]
  );

  const onPaneClick = useCallback(() => {
    selectNode(null);
  }, [selectNode]);

  const totalTaxa = organismService.getAllNodes().length;

  return (
    <div className="relative h-full w-full overflow-hidden bg-transparent">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        fitView
        fitViewOptions={{ padding: 0.35, maxZoom: 1.05 }}
        minZoom={0.18}
        maxZoom={2.2}
        zoomOnScroll={true}
        zoomOnPinch={true}
        zoomOnDoubleClick={false}
        panOnDrag={true}
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={true}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={24}
          size={1.2}
          color={theme === 'dark' ? '#1e293b' : '#cbd5e1'}
        />

        <MiniMap
          pannable
          zoomable
          nodeStrokeWidth={2}
          nodeColor={(node) => {
            const flowNode = node as EvolutionFlowNode;
            const group = flowNode.data?.organism?.lineageGroup ?? 'luca';
            return LINEAGE_COLORS[group].dot;
          }}
          className={`!bottom-4 !h-24 !w-40 !rounded-2xl !border !border-slate-300/70 !bg-white/85 !shadow-xl !backdrop-blur-xl transition-all dark:!border-white/10 dark:!bg-[#0a0f1d]/85 ${
            selectedNodeId ? '!right-4 sm:!right-[25.5rem]' : '!right-4'
          }`}
        />
      </ReactFlow>

      {/* Top-left HUD: Legend & Active Trace Banner */}
      <div className="pointer-events-none absolute left-4 top-4 z-10 flex flex-col items-start gap-2">
        <TreeLegend />

        {tracedLabel && (
          <div className="pointer-events-auto flex items-center gap-2 rounded-xl border border-amber-400/50 bg-amber-50/95 px-3 py-1.5 text-xs font-medium text-amber-900 shadow-md backdrop-blur-md dark:border-amber-500/40 dark:bg-amber-950/90 dark:text-amber-200">
            <span className="h-2 w-2 rounded-full bg-amber-500" />
            <span>{tracedLabel}</span>
            <button
              type="button"
              onClick={clearTrace}
              className="ml-1 rounded p-0.5 hover:bg-amber-200/60 dark:hover:bg-amber-900"
              title="Clear trace highlight"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Bottom-left HUD: Floating Horizontal Dock & Live Taxa Counter */}
      <div className="absolute bottom-4 left-4 z-10 flex flex-wrap items-center gap-2.5">
        <TreeControls />
        <div className="hidden items-center gap-2 rounded-full border border-slate-300/70 bg-white/90 px-3.5 py-2 font-mono text-[11px] text-slate-600 shadow-lg backdrop-blur-2xl dark:border-white/10 dark:bg-[#0a0f1d]/85 dark:text-slate-300 sm:flex">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <span>
            <strong className="text-slate-900 dark:text-white">{nodes.length}</strong> / {totalTaxa} taxa
          </span>
        </div>
        {expandedCount === 0 && (
          <div className="hidden rounded-full border border-amber-500/30 bg-white/90 px-3.5 py-2 text-xs text-slate-700 shadow-lg backdrop-blur-2xl dark:bg-[#0a0f1d]/85 dark:text-slate-200 lg:block">
            Click <strong className="font-semibold text-amber-600 dark:text-amber-400">LUCA</strong> to branch
          </div>
        )}
      </div>
    </div>
  );
};
