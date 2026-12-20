import React, { memo } from 'react';
import { BaseEdge, getBezierPath, type EdgeProps } from '@xyflow/react';
import type { EvolutionFlowEdge } from '../types/tree.types';
import { LINEAGE_COLORS } from '../utils/treeHelpers';

const EvolutionEdgeComponent: React.FC<EdgeProps<EvolutionFlowEdge>> = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
}) => {
  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const lineage = data?.lineageGroup ?? 'luca';
  const color = LINEAGE_COLORS[lineage].edge;
  const isSymbiotic = data?.isSymbiotic;
  const isTraced = data?.isOnTracedPath;
  const isHighlighted = data?.isHighlighted;
  const activeColor = isTraced ? '#f59e0b' : color;

  return (
    <g>
      {/* Soft ambient under-glow */}
      <path
        d={edgePath}
        fill="none"
        stroke={activeColor}
        strokeWidth={isTraced ? 7 : isHighlighted ? 5.5 : 4}
        strokeOpacity={isTraced ? 0.28 : isHighlighted ? 0.22 : 0.1}
        style={{ filter: 'blur(2.5px)' }}
      />

      <BaseEdge
        id={id}
        path={edgePath}
        style={{
          stroke: activeColor,
          strokeWidth: isTraced ? 2.8 : isHighlighted ? 2.3 : isSymbiotic ? 1.5 : 1.8,
          strokeDasharray: isSymbiotic ? '6 4' : undefined,
          opacity: isSymbiotic ? 0.7 : isTraced || isHighlighted ? 0.98 : 0.62,
          transition: 'stroke-width 0.25s ease, opacity 0.25s ease',
        }}
      />

      {/* Animated pulse along traced or highlighted paths */}
      {(isTraced || isHighlighted) && !isSymbiotic && (
        <path
          d={edgePath}
          fill="none"
          stroke={isTraced ? '#fde68a' : '#ffffff'}
          strokeWidth={1.6}
          strokeOpacity={isTraced ? 0.85 : 0.45}
          className="evolution-edge-flow"
        />
      )}
    </g>
  );
};

export const EvolutionEdge = memo(EvolutionEdgeComponent);
