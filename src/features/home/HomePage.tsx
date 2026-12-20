import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { useTreeStore } from '../../store/treeStore';

export const HomePage: React.FC = () => {
  const enterTreeAt = useTreeStore((s) => s.enterTreeAt);

  return (
    <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-[#050811] text-white">
      {/* Full-bleed background artwork */}
      <img
        src="/hero-tree-of-life.jpg"
        alt="Bioluminescent Tree of Life"
        className="absolute inset-0 h-full w-full scale-[1.02] object-cover object-center"
      />

      {/* Cinematic vignette for legibility */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#050811]/90 via-[#050811]/45 to-[#050811]/60"
      />

      {/* Minimalist Hero Content */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 mx-auto max-w-2xl px-6 text-center"
      >
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.28em] text-amber-400">
          Cladistics Explorer
        </p>

        <h1
          className="mt-4 text-5xl leading-[1.05] tracking-tight text-white drop-shadow-lg sm:text-7xl"
          style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
        >
          The Tree of Life
        </h1>

        <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-slate-200/90 sm:text-base">
          Begin at LUCA and explore the evolutionary branching of Bacteria,
          Archaea, and Eukarya.
        </p>

        <div className="mt-8 flex justify-center">
          <button
            type="button"
            onClick={() => enterTreeAt('luca')}
            className="group inline-flex items-center gap-2.5 rounded-full bg-amber-500 px-7 py-3.5 text-sm font-semibold text-slate-950 shadow-[0_0_30px_rgba(245,158,11,0.45)] transition-all hover:-translate-y-0.5 hover:bg-amber-400 hover:shadow-[0_0_40px_rgba(245,158,11,0.65)]"
          >
            <span>Explore the Tree</span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </motion.div>
    </div>
  );
};
