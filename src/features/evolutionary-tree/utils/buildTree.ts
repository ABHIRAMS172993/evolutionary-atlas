import { organismService } from '../../../services/organismService';
import type {
  EvolutionFlowEdge,
  EvolutionFlowNode,
} from '../types/tree.types';

interface BuildTreeOptions {
  expandedIds: Set<string>;
  selectedNodeId: string | null;
  tracedPathIds: Set<string>;
}

export function buildVisibleTree({
  expandedIds,
  selectedNodeId,
  tracedPathIds,
}: BuildTreeOptions): {
  nodes: EvolutionFlowNode[];
  edges: EvolutionFlowEdge[];
} {
  const root = organismService.getNodeById('luca');
  if (!root) return { nodes: [], edges: [] };

  const visibleIds = new Set<string>();
  const queue: string[] = ['luca'];

  while (queue.length > 0) {
    const currentId = queue.shift()!;
    if (visibleIds.has(currentId)) continue;
    visibleIds.add(currentId);

    if (expandedIds.has(currentId)) {
      const children = organismService.getChildren(currentId);
      for (const child of children) {
        if (!visibleIds.has(child.id)) {
          queue.push(child.id);
        }
      }
    }
  }

  const hasTrace = tracedPathIds.size > 0;
  const nodes: EvolutionFlowNode[] = [];
  const edges: EvolutionFlowEdge[] = [];
  const edgeKeys = new Set<string>();

  for (const id of visibleIds) {
    const organism = organismService.getNodeById(id);
    if (!organism) continue;

    const isOnTracedPath = tracedPathIds.has(id);
    const isSelected = selectedNodeId === id;

    nodes.push({
      id: organism.id,
      type: 'evolutionNode',
      position: { x: 0, y: 0 },
      data: {
        organism,
        isExpanded: expandedIds.has(id),
        isSelected,
        hasChildren: organism.childIds.length > 0,
        childCount: organism.childIds.length,
        isHighlighted: isSelected || isOnTracedPath,
        isOnTracedPath,
        isDimmed: hasTrace && !isOnTracedPath,
      },
    });

    if (expandedIds.has(id)) {
      for (const childId of organism.childIds) {
        if (!visibleIds.has(childId)) continue;
        const childOrg = organismService.getNodeById(childId);
        if (!childOrg) continue;

        const edgeId = `${id}->${childId}`;
        if (!edgeKeys.has(edgeId)) {
          edgeKeys.add(edgeId);
          const edgeOnTrace = tracedPathIds.has(id) && tracedPathIds.has(childId);
          edges.push({
            id: edgeId,
            source: id,
            target: childId,
            type: 'evolutionEdge',
            animated: edgeOnTrace,
            data: {
              lineageGroup: childOrg.lineageGroup,
              isHighlighted: selectedNodeId === childId || selectedNodeId === id,
              isOnTracedPath: edgeOnTrace,
              isSimplified: childOrg.isSimplifiedBranch,
            },
          });
        }
      }
    }
  }

  // Add endosymbiotic / reticulate edges when both endpoints are visible
  for (const id of visibleIds) {
    const organism = organismService.getNodeById(id);
    if (!organism?.symbioticParentIds) continue;
    for (const symParentId of organism.symbioticParentIds) {
      if (!visibleIds.has(symParentId)) continue;
      const edgeId = `sym:${symParentId}->${id}`;
      if (edgeKeys.has(edgeId)) continue;
      edgeKeys.add(edgeId);
      edges.push({
        id: edgeId,
        source: symParentId,
        target: id,
        type: 'evolutionEdge',
        animated: false,
        data: {
          lineageGroup: organism.lineageGroup,
          isHighlighted: selectedNodeId === id || selectedNodeId === symParentId,
          isOnTracedPath: false,
          isSymbiotic: true,
        },
      });
    }
  }

  return { nodes, edges };
}
