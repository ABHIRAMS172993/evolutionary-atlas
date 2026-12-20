import React from 'react';
import {
  ChevronRight,
  Compass,
  GitBranch,
  PanelLeftClose,
  RotateCcw,
} from 'lucide-react';
import { organismService } from '../../services/organismService';
import { useTreeStore } from '../../store/treeStore';
import { LINEAGE_COLORS } from '../../features/evolutionary-tree/utils/treeHelpers';

const QUICK_GROUPS = [
  { id: 'luca', label: 'LUCA (Root)' },
  { id: 'bacteria', label: 'Bacteria' },
  { id: 'archaea', label: 'Archaea' },
  { id: 'eukarya', label: 'Eukarya' },
  { id: 'opisthokonta', label: 'Opisthokonta' },
  { id: 'animalia', label: 'Animalia' },
  { id: 'plantae', label: 'Plantae' },
  { id: 'fungi', label: 'Fungi' },
  { id: 'chordata', label: 'Chordata' },
  { id: 'mammalia', label: 'Mammalia' },
  { id: 'homo-sapiens', label: 'Homo sapiens' },
];

export const Sidebar: React.FC = () => {
  const isSidebarOpen = useTreeStore((s) => s.isSidebarOpen);
  const setSidebarOpen = useTreeStore((s) => s.setSidebarOpen);
  const expandedIds = useTreeStore((s) => s.expandedIds);
  const selectedNodeId = useTreeStore((s) => s.selectedNodeId);
  const expandPathToNode = useTreeStore((s) => s.expandPathToNode);
  const resetTree = useTreeStore((s) => s.resetTree);

  if (!isSidebarOpen) return null;

  const expandedNodes = Array.from(expandedIds)
    .map((id) => organismService.getNodeById(id))
    .filter((n): n is NonNullable<typeof n> => Boolean(n));

  return (
    <aside className="absolute bottom-20 left-4 top-16 z-20 flex w-64 flex-col overflow-hidden rounded-2xl border border-slate-300/70 bg-white/85 shadow-2xl backdrop-blur-2xl dark:border-white/10 dark:bg-[#0a0f1d]/80">
      <div className="flex items-center justify-between border-b border-slate-200 px-3.5 py-2.5 dark:border-slate-800">
        <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <Compass className="h-3.5 w-3.5" />
          <span>Navigator</span>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          title="Collapse sidebar"
          className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          <PanelLeftClose className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 space-y-5 overflow-y-auto p-3.5">
        {/* Quick Navigation */}
        <div>
          <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
            Major Groups & Clades
          </h3>
          <div className="space-y-0.5">
            {QUICK_GROUPS.map((item) => {
              const node = organismService.getNodeById(item.id);
              if (!node) return null;
              const palette = LINEAGE_COLORS[node.lineageGroup];
              const active = selectedNodeId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => expandPathToNode(item.id, true)}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left text-xs transition-colors ${
                    active
                      ? 'bg-slate-100 font-semibold text-slate-900 dark:bg-slate-800 dark:text-white'
                      : 'text-slate-600 hover:bg-slate-100/70 dark:text-slate-300 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <span className="flex items-center gap-2 truncate">
                    <span
                      className="h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: palette.dot }}
                    />
                    <span
                      className={`truncate ${
                        node.nodeType === 'species' ? 'italic' : ''
                      }`}
                    >
                      {item.label}
                    </span>
                  </span>
                  <ChevronRight className="h-3 w-3 shrink-0 opacity-40" />
                </button>
              );
            })}
          </div>
        </div>

        {/* Expanded Branches */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Expanded Branches ({expandedNodes.length})
            </h3>
            {expandedNodes.length > 0 && (
              <button
                type="button"
                onClick={resetTree}
                className="flex items-center gap-1 text-[10px] font-medium text-amber-600 hover:underline dark:text-amber-400"
              >
                <RotateCcw className="h-2.5 w-2.5" />
                Reset
              </button>
            )}
          </div>

          {expandedNodes.length === 0 ? (
            <p className="rounded-lg border border-dashed border-slate-200 p-2.5 text-xs text-slate-500 dark:border-slate-800 dark:text-slate-400">
              Only LUCA is visible. Click LUCA on the canvas or choose a group above to expand.
            </p>
          ) : (
            <div className="space-y-1">
              {expandedNodes.map((node) => {
                const palette = LINEAGE_COLORS[node.lineageGroup];
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => expandPathToNode(node.id, true)}
                    className="flex w-full items-center gap-2 rounded-lg px-2 py-1 text-left text-xs text-slate-600 transition-colors hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <GitBranch
                      className={`h-3 w-3 shrink-0 ${palette.badgeText}`}
                    />
                    <span className="truncate">{node.name}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
