import type { EvolutionaryNodeData } from '../types/organism.types';
import { organismService } from './organismService';

export interface CommonAncestorResult {
  mrca: EvolutionaryNodeData;
  pathA: EvolutionaryNodeData[];
  pathB: EvolutionaryNodeData[];
  sharedAncestors: EvolutionaryNodeData[];
}

export const taxonomyService = {
  /**
   * Traces the primary evolutionary lineage from LUCA down to the target node.
   */
  traceAncestry(nodeId: string): EvolutionaryNodeData[] {
    const path: EvolutionaryNodeData[] = [];
    const visited = new Set<string>();
    let current = organismService.getNodeById(nodeId);

    while (current && !visited.has(current.id)) {
      visited.add(current.id);
      path.unshift(current);
      if (current.parentIds.length === 0) break;
      current = organismService.getNodeById(current.parentIds[0]);
    }

    return path;
  },

  /**
   * Returns all ancestor IDs (for expanding branches to reveal a node).
   */
  getAncestorIds(nodeId: string): string[] {
    return this.traceAncestry(nodeId)
      .slice(0, -1)
      .map((n) => n.id);
  },

  /**
   * Finds the Most Recent Common Ancestor (MRCA) of two nodes along their primary lineages.
   */
  findCommonAncestor(nodeAId: string, nodeBId: string): CommonAncestorResult | null {
    const lineageA = this.traceAncestry(nodeAId);
    const lineageB = this.traceAncestry(nodeBId);

    if (lineageA.length === 0 || lineageB.length === 0) return null;

    let mrcaIndex = -1;
    const minLen = Math.min(lineageA.length, lineageB.length);
    for (let i = 0; i < minLen; i++) {
      if (lineageA[i].id === lineageB[i].id) {
        mrcaIndex = i;
      } else {
        break;
      }
    }

    if (mrcaIndex === -1) return null;

    return {
      mrca: lineageA[mrcaIndex],
      sharedAncestors: lineageA.slice(0, mrcaIndex + 1),
      pathA: lineageA.slice(mrcaIndex),
      pathB: lineageB.slice(mrcaIndex),
    };
  },

  /**
   * Returns sister/sibling groups sharing the same parent(s), plus any symbiotic links.
   */
  getRelatedGroups(nodeId: string): {
    siblings: EvolutionaryNodeData[];
    symbioticLinks: EvolutionaryNodeData[];
  } {
    const node = organismService.getNodeById(nodeId);
    if (!node) return { siblings: [], symbioticLinks: [] };

    const siblingMap = new Map<string, EvolutionaryNodeData>();
    for (const parentId of node.parentIds) {
      for (const child of organismService.getChildren(parentId)) {
        if (child.id !== nodeId) {
          siblingMap.set(child.id, child);
        }
      }
    }

    const symbioticLinks = organismService.getSymbioticParents(nodeId);

    return {
      siblings: Array.from(siblingMap.values()),
      symbioticLinks,
    };
  },
};
