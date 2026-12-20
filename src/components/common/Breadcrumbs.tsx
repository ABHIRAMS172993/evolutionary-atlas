import React, { useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { taxonomyService } from '../../services/taxonomyService';
import { useTreeStore } from '../../store/treeStore';

interface BreadcrumbsProps {
  nodeId: string;
}

const VISIBLE_TAIL_COUNT = 4;

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ nodeId }) => {
  const expandPathToNode = useTreeStore((s) => s.expandPathToNode);
  const [expanded, setExpanded] = useState(false);

  const lineage = taxonomyService.traceAncestry(nodeId);
  if (lineage.length === 0) return null;

  const isTruncated = !expanded && lineage.length > VISIBLE_TAIL_COUNT;
  const visibleLineage = isTruncated
    ? lineage.slice(lineage.length - VISIBLE_TAIL_COUNT)
    : lineage;

  return (
    <nav
      aria-label="Evolutionary lineage"
      className="flex flex-wrap items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400"
    >
      {isTruncated && (
        <>
          <button
            type="button"
            onClick={() => setExpanded(true)}
            title="Show full lineage from LUCA"
            className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600 transition-colors hover:bg-slate-200 hover:text-slate-900 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            ...
          </button>
          <ChevronRight className="h-3 w-3 shrink-0 opacity-50" />
        </>
      )}

      {visibleLineage.map((item, idx) => {
        const isLast = idx === visibleLineage.length - 1;
        return (
          <React.Fragment key={item.id}>
            {idx > 0 && <ChevronRight className="h-3 w-3 shrink-0 opacity-50" />}
            <button
              type="button"
              onClick={() => expandPathToNode(item.id)}
              className={`rounded px-1 py-0.5 transition-colors ${
                isLast
                  ? 'font-semibold text-slate-900 dark:text-slate-100'
                  : 'hover:bg-slate-100 hover:text-slate-800 dark:hover:bg-slate-800 dark:hover:text-slate-200'
              }`}
            >
              {item.name}
            </button>
          </React.Fragment>
        );
      })}

      {expanded && lineage.length > VISIBLE_TAIL_COUNT && (
        <button
          type="button"
          onClick={() => setExpanded(false)}
          className="ml-1 rounded px-1.5 py-0.5 text-[10px] font-medium text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          Collapse
        </button>
      )}
    </nav>
  );
};
