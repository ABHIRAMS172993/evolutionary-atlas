import React from 'react';
import { ChevronRight } from 'lucide-react';
import { taxonomyService } from '../../services/taxonomyService';
import { useTreeStore } from '../../store/treeStore';

interface BreadcrumbsProps {
  nodeId: string;
}

export const Breadcrumbs: React.FC<BreadcrumbsProps> = ({ nodeId }) => {
  const expandPathToNode = useTreeStore((s) => s.expandPathToNode);
  const lineage = taxonomyService.traceAncestry(nodeId);

  if (lineage.length === 0) return null;

  return (
    <nav
      aria-label="Evolutionary lineage"
      className="flex flex-wrap items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400"
    >
      {lineage.map((item, idx) => {
        const isLast = idx === lineage.length - 1;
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
    </nav>
  );
};
