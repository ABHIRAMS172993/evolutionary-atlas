import { useMemo } from 'react';
import { useTreeStore } from '../../../store/treeStore';
import { buildVisibleTree } from '../utils/buildTree';
import { calculateLayout } from '../utils/calculateLayout';

export function useTreeLayout() {
  const expandedIds = useTreeStore((s) => s.expandedIds);
  const selectedNodeId = useTreeStore((s) => s.selectedNodeId);
  const tracedPathIds = useTreeStore((s) => s.tracedPathIds);
  const layoutDirection = useTreeStore((s) => s.layoutDirection);
  const dataVersion = useTreeStore((s) => s.dataVersion);

  return useMemo(() => {
    void dataVersion;
    const { nodes, edges } = buildVisibleTree({
      expandedIds,
      selectedNodeId,
      tracedPathIds,
    });
    return calculateLayout(nodes, edges, layoutDirection);
  }, [expandedIds, selectedNodeId, tracedPathIds, layoutDirection, dataVersion]);
}
