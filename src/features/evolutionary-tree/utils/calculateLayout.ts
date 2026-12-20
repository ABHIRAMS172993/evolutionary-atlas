import dagre from '@dagrejs/dagre';
import { Position } from '@xyflow/react';
import type { LayoutDirection } from '../../../store/treeStore';
import type {
  EvolutionFlowEdge,
  EvolutionFlowNode,
} from '../types/tree.types';
import { getNodeDimensions } from './treeHelpers';

export function calculateLayout(
  nodes: EvolutionFlowNode[],
  edges: EvolutionFlowEdge[],
  direction: LayoutDirection = 'TB'
): {
  nodes: EvolutionFlowNode[];
  edges: EvolutionFlowEdge[];
} {
  if (nodes.length === 0) return { nodes, edges };

  const g = new dagre.graphlib.Graph().setDefaultEdgeLabel(() => ({}));
  const isHorizontal = direction === 'LR';

  g.setGraph({
    rankdir: direction,
    nodesep: isHorizontal ? 38 : 44,
    ranksep: isHorizontal ? 110 : 96,
    marginx: 40,
    marginy: 40,
  });

  for (const node of nodes) {
    const { width, height } = getNodeDimensions(node.data.organism.nodeType);
    g.setNode(node.id, { width, height });
  }

  // Only lay out using primary phylogenetic edges so symbiotic links don't distort hierarchy
  for (const edge of edges) {
    if (!edge.data?.isSymbiotic) {
      g.setEdge(edge.source, edge.target);
    }
  }

  dagre.layout(g);

  const layoutedNodes: EvolutionFlowNode[] = nodes.map((node) => {
    const pos = g.node(node.id);
    const { width, height } = getNodeDimensions(node.data.organism.nodeType);
    return {
      ...node,
      targetPosition: isHorizontal ? Position.Left : Position.Top,
      sourcePosition: isHorizontal ? Position.Right : Position.Bottom,
      position: {
        x: pos.x - width / 2,
        y: pos.y - height / 2,
      },
    };
  });

  return {
    nodes: layoutedNodes,
    edges,
  };
}
