import React, { useMemo } from 'react';
import { GitBranch, GitCompare, Route, X } from 'lucide-react';
import { organismService } from '../../services/organismService';
import { taxonomyService } from '../../services/taxonomyService';
import { useTreeStore } from '../../store/treeStore';
import { LINEAGE_COLORS } from '../evolutionary-tree/utils/treeHelpers';

export const TaxonomyDetails: React.FC = () => {
  const activeModal = useTreeStore((s) => s.activeModal);
  const setActiveModal = useTreeStore((s) => s.setActiveModal);
  const compareIds = useTreeStore((s) => s.compareIds);
  const setComparePair = useTreeStore((s) => s.setComparePair);
  const highlightCommonAncestor = useTreeStore((s) => s.highlightCommonAncestor);

  const allNodes = useMemo(
    () =>
      organismService
        .getAllNodes()
        .slice()
        .sort((a, b) => a.name.localeCompare(b.name)),
    []
  );

  if (activeModal !== 'compare') return null;

  const nodeAId = compareIds[0] ?? 'homo-sapiens';
  const nodeBId = compareIds[1] ?? 'octopus-vulgaris';
  const nodeA = organismService.getNodeById(nodeAId);
  const nodeB = organismService.getNodeById(nodeBId);
  const comparison = taxonomyService.findCommonAncestor(nodeAId, nodeBId);

  const handleVisualizeOnTree = () => {
    highlightCommonAncestor(nodeAId, nodeBId);
    setActiveModal('none');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
      onClick={() => setActiveModal('none')}
    >
      <div
        className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <GitCompare className="h-4 w-4 text-amber-500" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Compare Organisms & Find Common Ancestor
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setActiveModal('none')}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5">
          {/* Selectors */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Organism or Clade A
              </label>
              <select
                value={nodeAId}
                onChange={(e) => setComparePair(0, e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {allNodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.name} ({n.rank})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Organism or Clade B
              </label>
              <select
                value={nodeBId}
                onChange={(e) => setComparePair(1, e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 focus:border-amber-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                {allNodes.map((n) => (
                  <option key={n.id} value={n.id}>
                    {n.name} ({n.rank})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {comparison && nodeA && nodeB && (
            <>
              {/* MRCA Banner */}
              <div className="flex flex-col justify-between gap-3 rounded-xl border border-amber-500/35 bg-amber-50/70 p-4 dark:bg-amber-950/30 sm:flex-row sm:items-center">
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
                    Most Recent Common Ancestor (in dataset)
                  </div>
                  <div className="mt-0.5 text-lg font-bold text-slate-900 dark:text-slate-100">
                    {comparison.mrca.name}{' '}
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      ({comparison.mrca.rank})
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    {comparison.mrca.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleVisualizeOnTree}
                  className="flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-3.5 py-2 text-xs font-semibold text-slate-950 transition-colors hover:bg-amber-400"
                >
                  <Route className="h-3.5 w-3.5" />
                  Highlight on Tree
                </button>
              </div>

              {/* Shared Ancestry */}
              <div>
                <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Shared Ancestral Lineage (LUCA → {comparison.mrca.name})
                </h3>
                <div className="flex flex-wrap items-center gap-1.5">
                  {comparison.sharedAncestors.map((anc, idx) => (
                    <React.Fragment key={anc.id}>
                      {idx > 0 && (
                        <span className="text-xs text-slate-400">→</span>
                      )}
                      <span className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                        {anc.name}
                      </span>
                    </React.Fragment>
                  ))}
                </div>
              </div>

              {/* Diverging Branches */}
              <div className="grid gap-4 sm:grid-cols-2">
                {[
                  { node: nodeA, path: comparison.pathA },
                  { node: nodeB, path: comparison.pathB },
                ].map(({ node, path }) => {
                  const palette = LINEAGE_COLORS[node.lineageGroup];
                  return (
                    <div
                      key={node.id}
                      className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800"
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 rounded-full"
                          style={{ backgroundColor: palette.dot }}
                        />
                        <h4
                          className={`text-sm font-bold text-slate-900 dark:text-slate-100 ${
                            node.nodeType === 'species' ? 'italic' : ''
                          }`}
                        >
                          {node.name}
                        </h4>
                      </div>
                      <div className="mt-2 space-y-1">
                        {path.map((step, i) => (
                          <div
                            key={step.id}
                            className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300"
                            style={{ paddingLeft: `${Math.min(i * 8, 32)}px` }}
                          >
                            <GitBranch className="h-3 w-3 shrink-0 opacity-50" />
                            <span>{step.name}</span>
                            <span className="text-[10px] text-slate-400">
                              ({step.rank})
                            </span>
                          </div>
                        ))}
                      </div>
                      {node.characteristics.length > 0 && (
                        <div className="mt-3 border-t border-slate-100 pt-2.5 dark:border-slate-800">
                          <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                            Key Traits
                          </div>
                          <ul className="space-y-1 text-xs text-slate-600 dark:text-slate-300">
                            {node.characteristics.slice(0, 3).map((c, idx) => (
                              <li key={idx}>• {c}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
