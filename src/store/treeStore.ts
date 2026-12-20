import { create } from 'zustand';
import { organismService } from '../services/organismService';
import { taxonomyService } from '../services/taxonomyService';

export type ActiveModal = 'none' | 'about' | 'references' | 'compare';
export type AppView = 'home' | 'explore';
export type LayoutDirection = 'TB' | 'LR';
export type ThemeMode = 'light' | 'dark';

interface TreeState {
  currentView: AppView;
  dataVersion: number;
  expandedIds: Set<string>;
  selectedNodeId: string | null;
  tracedPathIds: Set<string>;
  tracedLabel: string | null;
  compareIds: [string | null, string | null];
  focusRequest: { nodeId: string; ts: number } | null;
  fitViewTs: number;
  isSidebarOpen: boolean;
  isSearchOpen: boolean;
  activeModal: ActiveModal;
  theme: ThemeMode;
  layoutDirection: LayoutDirection;

  toggleExpand: (nodeId: string) => void;
  expandNode: (nodeId: string) => void;
  collapseNode: (nodeId: string) => void;
  expandPathToNode: (nodeId: string, selectAndFocus?: boolean) => void;
  selectNode: (nodeId: string | null) => void;
  requestFocus: (nodeId: string) => void;
  resetTree: () => void;

  traceAncestryFor: (nodeId: string) => void;
  highlightCommonAncestor: (nodeAId: string, nodeBId: string) => void;
  clearTrace: () => void;
  setComparePair: (slot: 0 | 1, nodeId: string | null) => void;
  openCompareWith: (nodeId: string) => void;

  toggleSidebar: () => void;
  setSidebarOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setActiveModal: (modal: ActiveModal) => void;
  setView: (view: AppView) => void;
  enterTreeAt: (nodeId?: string) => void;
  bumpDataVersion: () => void;
  toggleTheme: () => void;
  setLayoutDirection: (dir: LayoutDirection) => void;
}

function collectDescendantIds(nodeId: string, acc: Set<string>): void {
  const children = organismService.getChildren(nodeId);
  for (const child of children) {
    if (!acc.has(child.id)) {
      acc.add(child.id);
      collectDescendantIds(child.id, acc);
    }
  }
}

export const useTreeStore = create<TreeState>((set, get) => ({
  currentView: 'home',
  dataVersion: 0,
  expandedIds: new Set<string>(),
  selectedNodeId: null,
  tracedPathIds: new Set<string>(),
  tracedLabel: null,
  compareIds: ['homo-sapiens', 'octopus-vulgaris'],
  focusRequest: null,
  fitViewTs: 0,
  isSidebarOpen: true,
  isSearchOpen: false,
  activeModal: 'none',
  theme: 'dark',
  layoutDirection: 'TB',

  toggleExpand: (nodeId) => {
    const { expandedIds } = get();
    const node = organismService.getNodeById(nodeId);
    if (!node || node.childIds.length === 0) return;

    const next = new Set(expandedIds);
    if (next.has(nodeId)) {
      next.delete(nodeId);
      const descendants = new Set<string>();
      collectDescendantIds(nodeId, descendants);
      for (const d of descendants) {
        next.delete(d);
      }
    } else {
      next.add(nodeId);
    }
    set({ expandedIds: next });
  },

  expandNode: (nodeId) => {
    const node = organismService.getNodeById(nodeId);
    if (!node || node.childIds.length === 0) return;
    const next = new Set(get().expandedIds);
    next.add(nodeId);
    set({ expandedIds: next });
  },

  collapseNode: (nodeId) => {
    const next = new Set(get().expandedIds);
    next.delete(nodeId);
    const descendants = new Set<string>();
    collectDescendantIds(nodeId, descendants);
    for (const d of descendants) {
      next.delete(d);
    }
    set({ expandedIds: next });
  },

  expandPathToNode: (nodeId, selectAndFocus = true) => {
    const ancestors = taxonomyService.getAncestorIds(nodeId);
    const next = new Set(get().expandedIds);
    for (const ancId of ancestors) {
      next.add(ancId);
    }
    set({
      expandedIds: next,
      ...(selectAndFocus
        ? {
            selectedNodeId: nodeId,
            focusRequest: { nodeId, ts: Date.now() },
          }
        : {}),
    });
  },

  selectNode: (nodeId) => {
    set({ selectedNodeId: nodeId });
  },

  requestFocus: (nodeId) => {
    set({ focusRequest: { nodeId, ts: Date.now() } });
  },

  resetTree: () => {
    set({
      expandedIds: new Set<string>(),
      selectedNodeId: null,
      tracedPathIds: new Set<string>(),
      tracedLabel: null,
      focusRequest: { nodeId: 'luca', ts: Date.now() },
      fitViewTs: Date.now(),
    });
  },

  traceAncestryFor: (nodeId) => {
    const lineage = taxonomyService.traceAncestry(nodeId);
    const nextExpanded = new Set(get().expandedIds);
    const pathSet = new Set<string>();

    for (let i = 0; i < lineage.length; i++) {
      pathSet.add(lineage[i].id);
      if (i < lineage.length - 1) {
        nextExpanded.add(lineage[i].id);
      }
    }

    const target = organismService.getNodeById(nodeId);
    set({
      expandedIds: nextExpanded,
      tracedPathIds: pathSet,
      tracedLabel: target ? `Ancestry: LUCA → ${target.name}` : null,
      selectedNodeId: nodeId,
      focusRequest: { nodeId, ts: Date.now() },
    });
  },

  highlightCommonAncestor: (nodeAId, nodeBId) => {
    const result = taxonomyService.findCommonAncestor(nodeAId, nodeBId);
    if (!result) return;

    const nextExpanded = new Set(get().expandedIds);
    const pathSet = new Set<string>();

    for (const id of [
      ...taxonomyService.getAncestorIds(nodeAId),
      ...taxonomyService.getAncestorIds(nodeBId),
    ]) {
      nextExpanded.add(id);
    }

    for (const n of result.pathA) pathSet.add(n.id);
    for (const n of result.pathB) pathSet.add(n.id);

    set({
      expandedIds: nextExpanded,
      tracedPathIds: pathSet,
      tracedLabel: `MRCA: ${result.mrca.name}`,
      selectedNodeId: result.mrca.id,
      focusRequest: { nodeId: result.mrca.id, ts: Date.now() },
    });
  },

  clearTrace: () => {
    set({ tracedPathIds: new Set<string>(), tracedLabel: null });
  },

  setComparePair: (slot, nodeId) => {
    const pair: [string | null, string | null] = [...get().compareIds] as [
      string | null,
      string | null,
    ];
    pair[slot] = nodeId;
    set({ compareIds: pair });
  },

  openCompareWith: (nodeId) => {
    const current = get().compareIds;
    const second = current[0] === nodeId ? current[1] : current[0];
    set({
      compareIds: [nodeId, second ?? 'homo-sapiens'],
      activeModal: 'compare',
    });
  },

  toggleSidebar: () => set((s) => ({ isSidebarOpen: !s.isSidebarOpen })),
  setSidebarOpen: (open) => set({ isSidebarOpen: open }),
  setSearchOpen: (open) => set({ isSearchOpen: open }),
  setActiveModal: (modal) => set({ activeModal: modal }),
  setView: (view) => set({ currentView: view }),
  enterTreeAt: (nodeId) => {
    if (nodeId) {
      get().expandPathToNode(nodeId, true);
    }
    set({ currentView: 'explore', activeModal: 'none' });
  },
  bumpDataVersion: () => set((s) => ({ dataVersion: s.dataVersion + 1 })),
  toggleTheme: () => set((s) => ({ theme: s.theme === 'dark' ? 'light' : 'dark' })),
  setLayoutDirection: (dir) => set({ layoutDirection: dir }),
}));
