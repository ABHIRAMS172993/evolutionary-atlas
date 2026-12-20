import React from 'react';

export const LucaDiagram: React.FC = () => (
  <svg
    viewBox="0 0 280 128"
    className="h-auto w-full max-w-[280px]"
    role="img"
    aria-label="Diagram showing pre-LUCA origin of life leading to the LUCA ancestral population, which branches into Bacteria, Archaea, and Eukarya"
  >
    {/* Pre-LUCA origin of life */}
    <line
      x1="140"
      y1="8"
      x2="140"
      y2="34"
      stroke="#64748b"
      strokeWidth="1.5"
      strokeDasharray="3 3"
    />
    <text
      x="140"
      y="14"
      dx="8"
      className="fill-slate-400 text-[9px] font-medium"
    >
      Earlier life (pre-LUCA)
    </text>

    {/* Branches to 3 domains */}
    <path
      d="M140,56 C105,66 68,78 48,96"
      fill="none"
      stroke="#38bdf8"
      strokeWidth="1.6"
    />
    <line
      x1="140"
      y1="56"
      x2="140"
      y2="96"
      stroke="#c084fc"
      strokeWidth="1.6"
    />
    <path
      d="M140,56 C175,66 212,78 232,96"
      fill="none"
      stroke="#34d399"
      strokeWidth="1.6"
    />

    {/* LUCA ancestral population */}
    <ellipse
      cx="140"
      cy="46"
      rx="38"
      ry="12"
      className="fill-amber-500/15 stroke-amber-400"
      strokeWidth="1.5"
    />
    <text
      x="140"
      y="49"
      textAnchor="middle"
      className="fill-amber-700 text-[10px] font-semibold dark:fill-amber-300"
    >
      LUCA (Population)
    </text>

    {/* Domain nodes */}
    <circle cx="48" cy="100" r="5" fill="#38bdf8" />
    <text
      x="48"
      y="118"
      textAnchor="middle"
      className="fill-slate-700 text-[10px] font-medium dark:fill-slate-300"
    >
      Bacteria
    </text>

    <circle cx="140" cy="100" r="5" fill="#c084fc" />
    <text
      x="140"
      y="118"
      textAnchor="middle"
      className="fill-slate-700 text-[10px] font-medium dark:fill-slate-300"
    >
      Archaea
    </text>

    <circle cx="232" cy="100" r="5" fill="#34d399" />
    <text
      x="232"
      y="118"
      textAnchor="middle"
      className="fill-slate-700 text-[10px] font-medium dark:fill-slate-300"
    >
      Eukarya
    </text>
  </svg>
);

export const CladeDiagram: React.FC = () => (
  <svg
    viewBox="0 0 280 128"
    className="h-auto w-full max-w-[280px]"
    role="img"
    aria-label="Diagram illustrating a monophyletic clade containing a common ancestor and all of its descendants"
  >
    {/* Clade highlight enclosure */}
    <rect
      x="118"
      y="14"
      width="148"
      height="102"
      rx="10"
      className="fill-sky-500/10 stroke-sky-400/50"
      strokeWidth="1.2"
      strokeDasharray="4 3"
    />
    <text
      x="192"
      y="28"
      textAnchor="middle"
      className="fill-sky-700 text-[9.5px] font-semibold dark:fill-sky-300"
    >
      Monophyletic Clade
    </text>

    {/* Tree edges */}
    <path d="M36,104 L82,68 L138,48" fill="none" stroke="#64748b" strokeWidth="1.6" />
    <path d="M82,68 L62,104" fill="none" stroke="#64748b" strokeWidth="1.6" />
    <path d="M138,48 L158,100" fill="none" stroke="#38bdf8" strokeWidth="1.8" />
    <path d="M138,48 L196,70 L196,100" fill="none" stroke="#38bdf8" strokeWidth="1.8" />
    <path d="M196,70 L238,100" fill="none" stroke="#38bdf8" strokeWidth="1.8" />

    {/* Outgroup */}
    <circle cx="62" cy="104" r="4" fill="#64748b" />
    <text x="62" y="119" textAnchor="middle" className="fill-slate-400 text-[9px]">
      Outgroup
    </text>

    {/* Common ancestor */}
    <circle cx="138" cy="48" r="5" fill="#f59e0b" />
    <text
      x="138"
      y="39"
      textAnchor="middle"
      className="fill-amber-700 text-[9px] font-semibold dark:fill-amber-300"
    >
      Ancestor
    </text>

    {/* Descendants */}
    {[
      { x: 158, label: 'Taxon A' },
      { x: 196, label: 'Taxon B' },
      { x: 238, label: 'Taxon C' },
    ].map((t) => (
      <g key={t.label}>
        <circle cx={t.x} cy="100" r="4.5" fill="#38bdf8" />
        <text
          x={t.x}
          y="112"
          textAnchor="middle"
          className="fill-slate-700 text-[8.5px] font-medium dark:fill-slate-300"
        >
          {t.label}
        </text>
      </g>
    ))}
  </svg>
);

export const EndosymbiosisDiagram: React.FC = () => (
  <svg
    viewBox="0 0 280 132"
    className="h-auto w-full max-w-[280px]"
    role="img"
    aria-label="Diagram illustrating vertical inheritance alongside endosymbiotic acquisition of mitochondria from Alphaproteobacteria and plastids from Cyanobacteria"
  >
    {/* Vertical archaeal host line */}
    <line x1="68" y1="26" x2="68" y2="108" stroke="#c084fc" strokeWidth="2" />
    <text x="68" y="18" textAnchor="middle" className="fill-purple-600 text-[9px] font-semibold dark:fill-purple-300">
      Archaeal-related Host
    </text>

    {/* Alphaproteobacteria -> Mitochondria */}
    <path
      d="M172,38 C138,44 106,56 74,66"
      fill="none"
      stroke="#38bdf8"
      strokeWidth="1.6"
      strokeDasharray="4 3"
    />
    <circle cx="172" cy="38" r="4.5" fill="#38bdf8" />
    <text x="182" y="41" className="fill-sky-700 text-[9px] font-medium dark:fill-sky-300">
      Alphaproteobacteria
    </text>
    <text x="122" y="45" className="fill-slate-400 text-[8px]">
      Mitochondria
    </text>

    {/* Cyanobacteria -> Plastids */}
    <path
      d="M172,82 C138,86 106,92 74,98"
      fill="none"
      stroke="#34d399"
      strokeWidth="1.6"
      strokeDasharray="4 3"
    />
    <circle cx="172" cy="82" r="4.5" fill="#34d399" />
    <text x="182" y="85" className="fill-emerald-700 text-[9px] font-medium dark:fill-emerald-300">
      Cyanobacteria
    </text>
    <text x="122" y="81" className="fill-slate-400 text-[8px]">
      Primary Plastids
    </text>

    {/* Resulting Eukaryote & Archaeplastida nodes */}
    <circle cx="68" cy="68" r="5" fill="#34d399" />
    <text x="58" y="71" textAnchor="end" className="fill-slate-700 text-[9px] font-semibold dark:fill-slate-200">
      Eukarya
    </text>

    <circle cx="68" cy="108" r="5" fill="#10b981" />
    <text x="58" y="111" textAnchor="end" className="fill-slate-700 text-[9px] font-semibold dark:fill-slate-200">
      Archaeplastida
    </text>

    {/* Legend */}
    <line x1="14" y1="124" x2="32" y2="124" stroke="#c084fc" strokeWidth="1.8" />
    <text x="36" y="127" className="fill-slate-400 text-[8.5px]">Vertical</text>
    <line x1="88" y1="124" x2="106" y2="124" stroke="#38bdf8" strokeWidth="1.6" strokeDasharray="3 2" />
    <text x="110" y="127" className="fill-slate-400 text-[8.5px]">Endosymbiosis</text>
  </svg>
);
