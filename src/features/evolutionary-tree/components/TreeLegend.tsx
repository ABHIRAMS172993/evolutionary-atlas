import React from 'react';

const LEGEND_ITEMS = [
  { label: 'LUCA (Ancestral)', color: '#f59e0b' },
  { label: 'Bacteria', color: '#38bdf8' },
  { label: 'Archaea', color: '#c084fc' },
  { label: 'Eukarya', color: '#34d399' },
];

export const TreeLegend: React.FC = () => {
  return (
    <div className="hidden items-center gap-3 rounded-xl border border-slate-200/90 bg-white/90 px-3 py-1.5 text-xs shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90 sm:flex">
      {LEGEND_ITEMS.map((item) => (
        <div key={item.label} className="flex items-center gap-1.5">
          <span
            className="h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: item.color }}
          />
          <span className="font-medium text-slate-600 dark:text-slate-300">
            {item.label}
          </span>
        </div>
      ))}
      <div className="h-3 w-px bg-slate-200 dark:bg-slate-700" />
      <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
        <span className="inline-block w-4 border-t-2 border-dashed border-slate-400" />
        <span>Endosymbiosis</span>
      </div>
    </div>
  );
};
