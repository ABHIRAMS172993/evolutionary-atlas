import React from 'react';
import { useReactFlow, useViewport } from '@xyflow/react';
import {
  ArrowDownUp,
  ArrowLeftRight,
  Maximize2,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useTreeStore } from '../../../store/treeStore';

export const TreeControls: React.FC = () => {
  const { zoomIn, zoomOut, fitView } = useReactFlow();
  const { zoom } = useViewport();
  const resetTree = useTreeStore((s) => s.resetTree);
  const layoutDirection = useTreeStore((s) => s.layoutDirection);
  const setLayoutDirection = useTreeStore((s) => s.setLayoutDirection);

  const toggleDirection = () => {
    setLayoutDirection(layoutDirection === 'TB' ? 'LR' : 'TB');
    setTimeout(() => {
      fitView({ padding: 0.25, duration: 350 });
    }, 50);
  };

  return (
    <div className="flex flex-row items-center gap-1 rounded-full border border-slate-300/70 bg-white/90 px-2 py-1.5 shadow-xl backdrop-blur-2xl dark:border-white/15 dark:bg-[#0a0f1d]/85">
      <button
        type="button"
        onClick={() => zoomOut({ duration: 200 })}
        title="Zoom out"
        aria-label="Zoom out"
        className="flex h-8 w-8 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white"
      >
        <ZoomOut className="h-4 w-4" />
      </button>

      <span
        title="Current zoom level (or use mouse wheel / pinch)"
        className="min-w-[3rem] select-none text-center font-mono text-[11px] font-semibold tabular-nums text-slate-600 dark:text-slate-300"
      >
        {Math.round(zoom * 100)}%
      </span>

      <button
        type="button"
        onClick={() => zoomIn({ duration: 200 })}
        title="Zoom in"
        aria-label="Zoom in"
        className="flex h-8 w-8 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white"
      >
        <ZoomIn className="h-4 w-4" />
      </button>

      <div className="mx-0.5 h-4 w-px bg-slate-200 dark:bg-white/15" />

      <button
        type="button"
        onClick={() => fitView({ padding: 0.25, duration: 350 })}
        title="Fit to screen"
        aria-label="Fit to screen"
        className="flex h-8 w-8 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white"
      >
        <Maximize2 className="h-4 w-4" />
      </button>

      <button
        type="button"
        onClick={toggleDirection}
        title={
          layoutDirection === 'TB'
            ? 'Switch to horizontal tree'
            : 'Switch to vertical tree'
        }
        aria-label="Toggle tree orientation"
        className="flex h-8 w-8 items-center justify-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-white/10 dark:hover:text-white"
      >
        {layoutDirection === 'TB' ? (
          <ArrowLeftRight className="h-4 w-4" />
        ) : (
          <ArrowDownUp className="h-4 w-4" />
        )}
      </button>

      <button
        type="button"
        onClick={resetTree}
        title="Reset tree to LUCA"
        aria-label="Reset tree to LUCA"
        className="flex h-8 w-8 items-center justify-center rounded-full text-amber-600 transition-colors hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-500/15"
      >
        <RotateCcw className="h-4 w-4" />
      </button>
    </div>
  );
};
