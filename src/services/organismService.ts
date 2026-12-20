import domainsData from '../data/domains.json';
import treeData from '../data/evolutionary-tree.json';
import organismsData from '../data/organisms.json';
import type {
  EvolutionaryNodeData,
  SearchResultItem,
} from '../types/organism.types';

export interface DomainMeta {
  id: string;
  name: string;
  label: string;
  color: string;
  accent: string;
  summary: string;
}

const allNodesList: EvolutionaryNodeData[] = [
  ...(treeData as EvolutionaryNodeData[]),
  ...(organismsData as EvolutionaryNodeData[]),
];

const nodeMap = new Map<string, EvolutionaryNodeData>();
for (const node of allNodesList) {
  nodeMap.set(node.id, node);
}

export const organismService = {
  getAllNodes(): EvolutionaryNodeData[] {
    return allNodesList;
  },

  getNodeById(id: string): EvolutionaryNodeData | undefined {
    return nodeMap.get(id);
  },

  findNodeByName(name: string): EvolutionaryNodeData | undefined {
    const lower = name.trim().toLowerCase();
    for (const node of nodeMap.values()) {
      if (
        node.name.toLowerCase() === lower ||
        node.scientificName.toLowerCase() === lower
      ) {
        return node;
      }
    }
    return undefined;
  },

  registerDynamicNode(node: EvolutionaryNodeData): void {
    if (!nodeMap.has(node.id)) {
      nodeMap.set(node.id, node);
      allNodesList.push(node);
    }
    for (const parentId of node.parentIds) {
      const parent = nodeMap.get(parentId);
      if (parent && !parent.childIds.includes(node.id)) {
        parent.childIds.push(node.id);
      }
    }
  },

  getChildren(id: string): EvolutionaryNodeData[] {
    const node = nodeMap.get(id);
    if (!node) return [];
    return node.childIds
      .map((childId) => nodeMap.get(childId))
      .filter((n): n is EvolutionaryNodeData => Boolean(n));
  },

  getParents(id: string): EvolutionaryNodeData[] {
    const node = nodeMap.get(id);
    if (!node) return [];
    return node.parentIds
      .map((parentId) => nodeMap.get(parentId))
      .filter((n): n is EvolutionaryNodeData => Boolean(n));
  },

  getSymbioticParents(id: string): EvolutionaryNodeData[] {
    const node = nodeMap.get(id);
    if (!node?.symbioticParentIds) return [];
    return node.symbioticParentIds
      .map((parentId) => nodeMap.get(parentId))
      .filter((n): n is EvolutionaryNodeData => Boolean(n));
  },

  getDomains(): DomainMeta[] {
    return domainsData as DomainMeta[];
  },

  searchNodes(query: string, filterGroup?: string): SearchResultItem[] {
    const trimmed = query.trim().toLowerCase();
    const results: SearchResultItem[] = [];

    for (const node of allNodesList) {
      if (filterGroup && filterGroup !== 'all' && node.lineageGroup !== filterGroup) {
        continue;
      }

      if (!trimmed) {
        results.push({ node, matchedField: 'name', score: 1 });
        continue;
      }

      const name = node.name.toLowerCase();
      const sci = node.scientificName.toLowerCase();
      const common = (node.commonName ?? '').toLowerCase();
      const rank = node.rank.toLowerCase();
      const desc = node.description.toLowerCase();

      if (name === trimmed || sci === trimmed || common === trimmed) {
        results.push({ node, matchedField: 'name', score: 100 });
      } else if (name.startsWith(trimmed)) {
        results.push({ node, matchedField: 'name', score: 85 });
      } else if (sci.startsWith(trimmed)) {
        results.push({ node, matchedField: 'scientificName', score: 80 });
      } else if (common.startsWith(trimmed)) {
        results.push({ node, matchedField: 'commonName', score: 75 });
      } else if (name.includes(trimmed)) {
        results.push({ node, matchedField: 'name', score: 65 });
      } else if (sci.includes(trimmed)) {
        results.push({ node, matchedField: 'scientificName', score: 60 });
      } else if (common.includes(trimmed)) {
        results.push({ node, matchedField: 'commonName', score: 55 });
      } else if (rank.includes(trimmed)) {
        results.push({ node, matchedField: 'rank', score: 40 });
      } else if (desc.includes(trimmed)) {
        results.push({ node, matchedField: 'description', score: 20 });
      }
    }

    return results.sort((a, b) => b.score - a.score || a.node.name.localeCompare(b.node.name));
  },
};
