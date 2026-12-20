import React, { useEffect, useMemo, useRef } from 'react';
import {
  BookOpen,
  Dna,
  ExternalLink,
  GitBranch,
  Info,
  Network,
  X,
} from 'lucide-react';
import { organismService } from '../../services/organismService';
import { useTreeStore } from '../../store/treeStore';
import {
  CladeDiagram,
  EndosymbiosisDiagram,
  LucaDiagram,
} from './MethodologyDiagrams';

const METHODOLOGY_REFERENCES = [
  {
    authors: 'Weiss, M. C., Sousa, F. L., Mrnjavac, N., et al.',
    year: '2016',
    title: 'The physiology and habitat of the last universal common ancestor',
    source: 'Nature Microbiology',
    url: 'https://doi.org/10.1038/nmicrobiol.2016.116',
  },
  {
    authors: 'Moody, E. R. R., Álvarez-Carretero, S., Mahendrarajah, T. A., et al.',
    year: '2024',
    title:
      'The nature of the last universal common ancestor and its impact on the early Earth system',
    source: 'Nature Ecology & Evolution',
    url: 'https://doi.org/10.1038/s41559-024-02461-1',
  },
  {
    authors: 'Williams, T. A., Foster, P. G., Cox, C. J., & Embley, T. M.',
    year: '2013',
    title: 'An archaeal origin of eukaryotes supports only two primary domains of life',
    source: 'Nature',
    url: 'https://doi.org/10.1038/nature12779',
  },
  {
    authors: 'Eme, L., Spang, A., Lombard, J., Stairs, C. W., & Ettema, T. J. G.',
    year: '2017',
    title: 'The origin of eukaryotes',
    source: 'Nature Reviews Microbiology',
    url: 'https://doi.org/10.1038/nrmicro.2017.133',
  },
  {
    authors: 'Burki, F., Roger, A. J., Brown, M. W., & Simpson, A. G. B.',
    year: '2020',
    title: 'The New Tree of Eukaryotes',
    source: 'Trends in Ecology & Evolution',
    url: 'https://doi.org/10.1016/j.tree.2019.08.008',
  },
  {
    authors: 'Adl, S. M., Bass, D., Lane, C. E., et al.',
    year: '2019',
    title:
      'Revisions to the Classification, Nomenclature, and Diversity of Eukaryotes',
    source: 'Journal of Eukaryotic Microbiology',
    url: 'https://doi.org/10.1111/jeu.12691',
  },
];

export const OrganismGallery: React.FC = () => {
  const activeModal = useTreeStore((s) => s.activeModal);
  const setActiveModal = useTreeStore((s) => s.setActiveModal);

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const isOpen = activeModal === 'about' || activeModal === 'references';

  // Manage focus restoration, Escape key, and Tab focus trap
  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const focusTimer = setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 10);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setActiveModal('none');
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusable.length === 0) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];

        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen, setActiveModal]);

  const allReferences = useMemo(() => {
    const seen = new Set<string>();
    const list: Array<{
      nodeName: string;
      title: string;
      authors?: string;
      year?: string;
      source: string;
      url?: string;
    }> = [];

    for (const node of organismService.getAllNodes()) {
      for (const ref of node.references) {
        const key = `${ref.title}|${ref.source}`;
        if (!seen.has(key)) {
          seen.add(key);
          list.push({ nodeName: node.name, ...ref });
        }
      }
    }
    return list;
  }, []);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 backdrop-blur-sm sm:p-6"
      onClick={() => setActiveModal('none')}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        aria-describedby="modal-description"
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0b1120]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 dark:border-slate-800/90 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5">
            {activeModal === 'about' ? (
              <Info className="h-4 w-4 shrink-0 text-amber-500" />
            ) : (
              <BookOpen className="h-4 w-4 shrink-0 text-sky-500" />
            )}
            <div className="min-w-0">
              <h2
                id="modal-title"
                className="truncate text-base font-semibold text-slate-900 dark:text-slate-100"
              >
                {activeModal === 'about'
                  ? 'About Cladistics Explorer & Methodology'
                  : 'Scientific References & Sources'}
              </h2>
              <p
                id="modal-description"
                className="truncate text-xs text-slate-500 dark:text-slate-400"
              >
                {activeModal === 'about'
                  ? 'Phylogenetic principles, classification standards, and evolutionary visualization caveats'
                  : 'Peer-reviewed literature and taxonomic databases underlying the dataset'}
              </p>
            </div>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close modal"
            onClick={() => setActiveModal('none')}
            className="ml-3 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-amber-500/60 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5 text-sm leading-relaxed text-slate-700 dark:text-slate-300 sm:px-6">
          {activeModal === 'about' ? (
            <div className="space-y-7">
              {/* Section A: LUCA */}
              <section className="rounded-xl border border-amber-500/30 bg-amber-50/60 p-4 dark:bg-amber-950/20 sm:p-5">
                <div className="grid items-center gap-5 md:grid-cols-12">
                  <div className="md:col-span-7">
                    <div className="flex items-center gap-2">
                      <Dna className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        LUCA as a Reconstructed Ancestral Population
                      </h3>
                    </div>
                    <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                      <li>
                        <strong>Ancestral population:</strong> LUCA (<em>Last Universal Common Ancestor</em>) represents the ancestral population from which all currently living cellular organisms descend.
                      </li>
                      <li>
                        <strong>Not a single fossil or individual:</strong> LUCA is not a directly observed fossil or a single definitively identified organism, and its exact characteristics are not fully known.
                      </li>
                      <li>
                        <strong>Molecular reconstruction:</strong> Its traits are inferred comparatively from extant organisms and conserved molecular features such as the universal genetic code, ribosomes, and ATP synthesis.
                      </li>
                      <li>
                        <strong>Distinct from the origin of life:</strong> LUCA was not necessarily the first living organism; earlier pre-LUCA lineages and the origin of life itself preceded it.
                      </li>
                    </ul>
                  </div>

                  <div className="flex justify-center rounded-xl border border-amber-500/20 bg-white/80 p-3 dark:bg-[#080d1a]/80 md:col-span-5">
                    <LucaDiagram />
                  </div>
                </div>
              </section>

              <hr className="border-slate-200 dark:border-slate-800" />

              {/* Section B: Phylogenetics vs. Linnaean Ranks */}
              <section className="grid items-center gap-5 md:grid-cols-12">
                <div className="md:col-span-7">
                  <div className="flex items-center gap-2">
                    <GitBranch className="h-4 w-4 shrink-0 text-sky-500" />
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Phylogenetics vs. Traditional Linnaean Ranks
                    </h3>
                  </div>
                  <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    <li>
                      <strong>Phylogenetics &amp; Cladistics:</strong> Phylogenetics studies evolutionary relationships broadly; cladistics groups organisms by shared derived characteristics (synapomorphies) and common ancestry into <strong>clades</strong>—each comprising an ancestor and <em>all</em> of its descendants.
                    </li>
                    <li>
                      <strong>Linnaean Ranks:</strong> Traditional taxonomy assigns fixed hierarchical levels (kingdom, phylum, class, order, family, genus, species).
                    </li>
                    <li>
                      <strong>Ranks vs. Unranked Clades:</strong> Modern classification uses both formal ranks and unranked clades. Major evolutionary groupings such as <em>Opisthokonta</em>, <em>Bilateria</em>, <em>Tetrapoda</em>, and <em>Angiosperms</em> are displayed as unranked clades rather than forced into arbitrary ranks.
                    </li>
                  </ul>
                </div>

                <div className="flex justify-center rounded-xl border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-[#080d1a]/80 md:col-span-5">
                  <CladeDiagram />
                </div>
              </section>

              <hr className="border-slate-200 dark:border-slate-800" />

              {/* Section C: Endosymbiosis & Simplified Branches */}
              <section className="grid items-center gap-5 md:grid-cols-12">
                <div className="md:col-span-7">
                  <div className="flex items-center gap-2">
                    <Network className="h-4 w-4 shrink-0 text-emerald-500" />
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Endosymbiosis &amp; Simplified Branches
                    </h3>
                  </div>
                  <ul className="mt-3 space-y-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    <li>
                      <strong>Mitochondrial origin:</strong> An ancestral alphaproteobacterial lineage became an endosymbiont within an archaeal-related host lineage.
                    </li>
                    <li>
                      <strong>Plastid origin:</strong> An ancestral cyanobacterium became an endosymbiont, giving rise to primary plastids in the lineage ancestral to <em>Archaeplastida</em>.
                    </li>
                    <li>
                      <strong>Vertical vs. endosymbiotic inheritance:</strong> Unlike vertical parent-to-offspring inheritance, endosymbiosis merges distinct lineages—creating reticulate relationships that cannot always be represented by a strictly bifurcating tree (shown as dashed links).
                    </li>
                    <li>
                      <strong>Simplified branches:</strong> Branches labeled <em>Simplified</em> omit intermediate evolutionary lineages for visual clarity without implying direct ancestor-descendant jumps.
                    </li>
                  </ul>
                </div>

                <div className="flex justify-center rounded-xl border border-slate-200 bg-slate-50/80 p-3 dark:border-slate-800 dark:bg-[#080d1a]/80 md:col-span-5">
                  <EndosymbiosisDiagram />
                </div>
              </section>

              <hr className="border-slate-200 dark:border-slate-800" />

              {/* Scientific References */}
              <section>
                <div className="mb-3 flex items-center gap-2">
                  <BookOpen className="h-4 w-4 text-sky-500" />
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    Scientific References
                  </h3>
                </div>
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {METHODOLOGY_REFERENCES.map((ref) => (
                    <div
                      key={ref.url}
                      className="rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-800 dark:bg-[#080d1a]/60"
                    >
                      <p className="font-medium text-slate-900 dark:text-slate-100">
                        {ref.title}
                      </p>
                      <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                        {ref.authors} • <em>{ref.source}</em> ({ref.year})
                      </p>
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-medium text-sky-600 hover:underline dark:text-sky-400"
                      >
                        DOI Reference <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          ) : (
            <div className="space-y-2.5">
              {allReferences.map((ref, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-800 dark:bg-[#080d1a]/60"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900 dark:text-slate-100">
                      {ref.title}
                    </span>
                    <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                      {ref.nodeName}
                    </span>
                  </div>
                  <p className="mt-1 text-slate-500 dark:text-slate-400">
                    {[ref.authors, ref.source, ref.year].filter(Boolean).join(' • ')}
                  </p>
                  {ref.url && (
                    <a
                      href={ref.url}
                      target="_blank"
                      rel="noreferrer"
                      className="mt-1.5 inline-flex items-center gap-1 font-medium text-sky-600 hover:underline dark:text-sky-400"
                    >
                      Open DOI / Reference <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
