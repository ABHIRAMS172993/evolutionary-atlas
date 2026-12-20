import { useCallback } from 'react';
import { useTreeStore } from '../../../store/treeStore';

export function useTreeExpansion() {
  const expandedIds = useTreeStore((s) => s.expandedIds);
  const toggleExpand = useTreeStore((s) => s.toggleExpand);
  const selectNode = useTreeStore((s) => s.selectNode);
  const expandPathToNode = useTreeStore((s) => s.expandPathToNode);
  const resetTree = useTreeStore((s) => s.resetTree);

  const handleNodeActivate = useCallback(
    (nodeId: string, hasChildren: boolean) => {
      selectNode(nodeId);
      if (hasChildren) {
        toggleExpand(nodeId);
      }
    },
    [selectNode, toggleExpand]
  );

  return {
    expandedIds,
    handleNodeActivate,
    toggleExpand,
    selectNode,
    expandPathToNode,
    resetTree,
  };
}
