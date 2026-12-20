import type { Edge, Node } from '@xyflow/react';
import type { EvolutionaryNodeData } from '../../../types/organism.types';

export interface TreeFlowNodeData extends Record<string, unknown> {
  organism: EvolutionaryNodeData;
  isExpanded: boolean;
  isSelected: boolean;
  hasChildren: boolean;
  childCount: number;
  isHighlighted: boolean;
  isOnTracedPath: boolean;
  isDimmed: boolean;
}

export type EvolutionFlowNode = Node<TreeFlowNodeData, 'evolutionNode'>;

export interface TreeFlowEdgeData extends Record<string, unknown> {
  lineageGroup: EvolutionaryNodeData['lineageGroup'];
  isHighlighted: boolean;
  isOnTracedPath: boolean;
  isSymbiotic?: boolean;
  isSimplified?: boolean;
}

export type EvolutionFlowEdge = Edge<TreeFlowEdgeData>;
