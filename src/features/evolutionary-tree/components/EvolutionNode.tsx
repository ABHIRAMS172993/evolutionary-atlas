import React, { memo, useState } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ChevronDown,
  ChevronRight,
  Dna,
  GitBranch,
  Layers,
  Microscope,
  Sparkles,
} from 'lucide-react';
import type { EvolutionFlowNode } from '../types/tree.types';
import { LINEAGE_COLORS } from '../utils/treeHelpers';

const CategoryIcon: React.FC<{
  nodeType: EvolutionFlowNode['data']['organism']['nodeType'];
  className?: string;
}> = ({ nodeType, className }) => {
  switch (nodeType) {
    case 'ancestral':
      return <Dna className={className} />;
    case 'domain':
      return <Layers className={className} />;
    case 'clade':
      return <GitBranch className={className} />;
    case 'species':
      return <Microscope className={className} />;
    case 'taxonomic':
    default:
      return <Sparkles className={className} />;
  }
};

const EvolutionNodeComponent: React.FC<NodeProps<EvolutionFlowNode>> = ({
  data,
  sourcePosition = Position.Bottom,
  targetPosition = Position.Top,
}) => {
  const {
    organism,
    isExpanded,
    isSelected,
    hasChildren,
    childCount,
    isOnTracedPath,
    isDimmed,
  } = data;

  const [isHovered, setIsHovered] = useState(false);
  const palette = LINEAGE_COLORS[organism.lineageGroup];

  const isAncestral = organism.nodeType === 'ancestral';
  const isDomain = organism.nodeType === 'domain';
  const isSpecies = organism.nodeType === 'species';

  const containerSize = isAncestral
    ? 'w-[276px]'
    : isDomain
      ? 'w-[236px]'
      : isSpecies
        ? 'w-[248px]'
        : 'w-[244px]';

  const ringClass = isSelected
    ? `ring-2 ring-offset-2 ring-offset-slate-100 dark:ring-offset-[#050811] ${palette.borderSelected} shadow-xl ${palette.glow}`
    : isOnTracedPath
      ? `ring-2 ring-amber-400/90 ${palette.borderSelected} shadow-lg shadow-amber-500/20`
      : `${palette.border} hover:border-slate-400 dark:hover:border-white/25 shadow-md dark:shadow-lg`;

  return (
    <div
      className="relative"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {organism.parentIds.length > 0 && (
        <Handle
          type="target"
          position={targetPosition}
          className="!h-2 !w-2 !border-2 !border-white !bg-slate-400 dark:!border-[#050811] dark:!bg-slate-400"
        />
      )}

      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 6 }}
        animate={{ opacity: isDimmed ? 0.3 : 1, scale: 1, y: 0 }}
        whileHover={{ y: -2, scale: 1.015 }}
        whileTap={{ scale: 0.985 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className={`${containerSize} ${ringClass} ${
          isAncestral ? 'luca-glow rounded-full px-4 py-3' : 'rounded-2xl px-3.5 py-2.5'
        } group relative cursor-pointer select-none overflow-hidden border bg-white/90 backdrop-blur-2xl transition-colors dark:bg-gradient-to-b dark:from-[#121a2e]/90 dark:to-[#0a0f1d]/90`}
      >
        {/* Subtle inner sheen */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] shadow-[inset_0_1px_0_rgba(255,255,255,0.45)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]"
        />

        {/* Ambient radial glow */}
        <div
          className="pointer-events-none absolute -right-5 -top-5 h-16 w-16 rounded-full opacity-20 blur-xl transition-opacity group-hover:opacity-35"
          style={{ backgroundColor: palette.dot }}
        />

        <div className="relative flex items-center justify-between gap-2.5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div
              className={`flex h-9 w-9 shrink-0 items-center justify-center ${
                isAncestral ? 'rounded-full' : 'rounded-xl'
              } ${palette.badgeBg} ${palette.badgeText} ring-1 ring-inset ring-black/5 dark:ring-white/10`}
            >
              <CategoryIcon nodeType={organism.nodeType} className="h-4 w-4" />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <span
                  className={`truncate font-mono text-[9.5px] font-semibold uppercase tracking-wider ${palette.badgeText}`}
                >
                  {isAncestral ? 'Ancestral Root' : organism.rank}
                </span>
                {organism.isExtinct && (
                  <span className="rounded bg-rose-500/15 px-1.5 py-0.2 text-[9px] font-semibold text-rose-600 dark:text-rose-400">
                    Extinct
                  </span>
                )}
                {organism.isLiveApiNode && (
                  <span
                    title="Fetched live from GBIF Backbone Taxonomy"
                    className="rounded bg-emerald-500/15 px-1.5 py-0.2 text-[9px] font-semibold text-emerald-600 dark:text-emerald-400"
                  >
                    Live
                  </span>
                )}
                {organism.isSimplifiedBranch && (
                  <span className="rounded bg-slate-100 px-1 py-0.2 text-[9px] font-medium text-slate-500 dark:bg-white/10 dark:text-slate-400">
                    Simplified
                  </span>
                )}
              </div>

              <h3
                className={`truncate font-semibold leading-tight text-slate-900 dark:text-white ${
                  isAncestral
                    ? 'text-lg tracking-wide'
                    : isSpecies
                      ? 'text-sm italic'
                      : 'text-sm'
                }`}
                style={
                  isAncestral
                    ? { fontFamily: "'Instrument Serif', Georgia, serif" }
                    : undefined
                }
              >
                {organism.name}
              </h3>

              {isSpecies && organism.commonName && (
                <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                  {organism.commonName}
                </p>
              )}

              {isAncestral && !isExpanded && (
                <p className="truncate text-[10.5px] text-amber-700/85 dark:text-amber-300/80">
                  Click to reveal 3 Domains
                </p>
              )}
            </div>
          </div>

          {hasChildren && (
            <div
              className={`flex h-7 shrink-0 items-center gap-0.5 rounded-full border px-2 text-[11px] font-semibold transition-all ${
                isExpanded
                  ? 'border-slate-300/80 bg-slate-100 text-slate-800 dark:border-white/20 dark:bg-white/15 dark:text-white'
                  : 'border-slate-200/80 bg-slate-50/80 text-slate-500 group-hover:border-slate-300 group-hover:text-slate-900 dark:border-white/10 dark:bg-white/5 dark:text-slate-300 dark:group-hover:border-white/25 dark:group-hover:text-white'
              }`}
            >
              {isExpanded ? (
                <ChevronDown className="h-3 w-3" />
              ) : (
                <ChevronRight className="h-3 w-3" />
              )}
              <span>{childCount}</span>
            </div>
          )}
        </div>
      </motion.div>

      {/* Animated Hover Tooltip */}
      <AnimatePresence>
        {isHovered && (
          <motion.div
            initial={{ opacity: 0, y: 4, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={{ duration: 0.14 }}
            className="pointer-events-none absolute left-1/2 top-full z-50 mt-2.5 w-64 -translate-x-1/2 rounded-xl border border-slate-200/90 bg-white/95 p-3 text-xs shadow-2xl backdrop-blur-xl dark:border-white/15 dark:bg-[#0c1222]/95"
          >
            <div className="font-semibold text-slate-900 dark:text-slate-100">
              {organism.scientificName}
            </div>
            <p className="mt-1 line-clamp-3 leading-relaxed text-slate-600 dark:text-slate-300">
              {organism.description}
            </p>
            <div className="mt-2 flex items-center gap-1.5 text-[10px] font-medium text-slate-400 dark:text-slate-500">
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: palette.dot }}
              />
              <span>
                {hasChildren
                  ? isExpanded
                    ? 'Click to collapse descendants'
                    : `Click to expand ${childCount} ${childCount === 1 ? 'branch' : 'branches'}`
                  : 'Click to inspect organism details'}
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {hasChildren && (
        <Handle
          type="source"
          position={sourcePosition}
          className="!h-2 !w-2 !border-2 !border-white !bg-slate-400 dark:!border-[#050811] dark:!bg-slate-400"
        />
      )}
    </div>
  );
};

export const EvolutionNode = memo(EvolutionNodeComponent);
