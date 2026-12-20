import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  BookOpen,
  ExternalLink,
  GitBranch,
  GitCompare,
  Globe,
  Languages,
  Loader2,
  Network,
  Route,
  X,
} from 'lucide-react';
import { Breadcrumbs } from '../../components/common/Breadcrumbs';
import { fetchWikipediaSummary } from '../../services/imageService';
import { fetchLiveChildren } from '../../services/liveTaxonomyService';
import { organismService } from '../../services/organismService';
import { taxonomyService } from '../../services/taxonomyService';
import {
  LANGUAGE_OPTIONS,
  translateOrganism,
  UI_LABELS,
  type SupportedLanguage,
  type TranslatedOrganismContent,
} from '../../services/translationService';
import { useTreeStore } from '../../store/treeStore';
import { LINEAGE_COLORS } from '../evolutionary-tree/utils/treeHelpers';
import { OrganismCard } from './OrganismCard';
import { OrganismImage } from './OrganismImage';

export const OrganismDetails: React.FC = () => {
  const selectedNodeId = useTreeStore((s) => s.selectedNodeId);
  const selectNode = useTreeStore((s) => s.selectNode);
  const expandPathToNode = useTreeStore((s) => s.expandPathToNode);
  const traceAncestryFor = useTreeStore((s) => s.traceAncestryFor);
  const openCompareWith = useTreeStore((s) => s.openCompareWith);
  const expandNode = useTreeStore((s) => s.expandNode);
  const bumpDataVersion = useTreeStore((s) => s.bumpDataVersion);

  const [loadingLiveChildren, setLoadingLiveChildren] = useState(false);
  const [liveStatusMsg, setLiveStatusMsg] = useState<string | null>(null);
  const [wikiSummary, setWikiSummary] = useState<{
    organismId: string;
    extract: string | null;
  } | null>(null);
  const [language, setLanguage] = useState<SupportedLanguage>('en');
  const [translationState, setTranslationState] = useState<{
    key: string;
    content: TranslatedOrganismContent | null;
    error: boolean;
  } | null>(null);

  const organism = selectedNodeId
    ? organismService.getNodeById(selectedNodeId)
    : undefined;

  const needsWikiSummary = Boolean(organism && !organism.description.trim());
  const wikiLoading =
    needsWikiSummary && wikiSummary?.organismId !== organism?.id;
  const resolvedDescription =
    organism?.description.trim() ||
    (wikiSummary?.organismId === organism?.id ? wikiSummary?.extract : null) ||
    '';

  useEffect(() => {
    if (!organism || organism.description.trim()) return;
    const controller = new AbortController();

    fetchWikipediaSummary(organism, controller.signal).then((extract) => {
      if (!controller.signal.aborted) {
        setWikiSummary({ organismId: organism.id, extract });
      }
    });

    return () => controller.abort();
  }, [organism]);

  const activeKey = organism ? `${organism.id}:${language}:${resolvedDescription.length}` : '';
  const isTranslating =
    Boolean(organism) &&
    language !== 'en' &&
    translationState?.key !== activeKey;

  useEffect(() => {
    if (!organism || language === 'en') return;
    const controller = new AbortController();
    const key = `${organism.id}:${language}:${resolvedDescription.length}`;

    translateOrganism(
      { ...organism, description: resolvedDescription },
      language,
      controller.signal
    )
      .then((content) => {
        if (!controller.signal.aborted) {
          setTranslationState({ key, content, error: false });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setTranslationState({ key, content: null, error: true });
        }
      });

    return () => controller.abort();
  }, [organism, language, resolvedDescription]);

  if (!organism) return null;

  const translated =
    language !== 'en' && translationState?.key === activeKey
      ? translationState.content
      : null;
  const translationFailed =
    language !== 'en' &&
    translationState?.key === activeKey &&
    translationState.error;

  const labels = UI_LABELS[language];
  const displayOrganism = translated
    ? {
        ...organism,
        commonName: translated.commonName ?? organism.commonName,
        rank: translated.rank,
        description: translated.description,
        evolutionarySignificance: translated.evolutionarySignificance,
        characteristics: translated.characteristics,
        ancestralNote: translated.ancestralNote ?? organism.ancestralNote,
      }
    : {
        ...organism,
        description: resolvedDescription,
      };

  const parents = organismService.getParents(organism.id);
  const children = organismService.getChildren(organism.id);
  const { siblings, symbioticLinks } = taxonomyService.getRelatedGroups(
    organism.id
  );
  const palette = LINEAGE_COLORS[organism.lineageGroup];

  return (
    <AnimatePresence>
      <motion.aside
        key={organism.id}
        initial={{ opacity: 0, x: 24 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 24 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className="absolute bottom-4 right-4 top-4 z-20 flex w-[calc(100%-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-slate-300/70 bg-white/90 shadow-2xl backdrop-blur-2xl dark:border-white/10 dark:bg-[#0a0f1d]/85 sm:w-96"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5 dark:border-slate-800">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            {labels.profileTitle}
          </span>
          <button
            type="button"
            onClick={() => selectNode(null)}
            title="Close panel"
            className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Language Translation Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/70 bg-slate-50/70 px-4 py-2 dark:border-slate-800/80 dark:bg-slate-900/50">
          <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            <Languages className="h-3.5 w-3.5 text-amber-500" />
            <span>Translate</span>
          </div>
          <div className="flex flex-wrap gap-1">
            {LANGUAGE_OPTIONS.map((opt) => {
              const active = language === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => setLanguage(opt.code)}
                  title={opt.label}
                  className={`rounded-md px-2 py-0.5 text-[11px] font-medium transition-colors ${
                    active
                      ? 'bg-amber-500 text-slate-950 shadow-sm'
                      : 'bg-white text-slate-600 hover:bg-slate-200/70 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                  }`}
                >
                  {opt.nativeLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-5 overflow-y-auto p-4">
          <Breadcrumbs nodeId={organism.id} />

          {isTranslating && (
            <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 px-3 py-1.5 text-xs text-amber-700 dark:text-amber-300">
              Translating to {LANGUAGE_OPTIONS.find((l) => l.code === language)?.label}...
            </div>
          )}

          {translationFailed && (
            <div className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs text-rose-700 dark:text-rose-300">
              Unable to reach translation service. Showing original English text.
            </div>
          )}

          <OrganismCard organism={displayOrganism} />

          {/* Action Buttons: Trace Ancestry & Compare */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => traceAncestryFor(organism.id)}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-xs font-semibold text-amber-700 transition-colors hover:bg-amber-500/20 dark:text-amber-300"
            >
              <Route className="h-3.5 w-3.5" />
              {labels.traceAncestry}
            </button>

            <button
              type="button"
              onClick={() => openCompareWith(organism.id)}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <GitCompare className="h-3.5 w-3.5" />
              {labels.compare}
            </button>
          </div>

          <a
            href={`/organism/${encodeURIComponent(
              organism.isLiveApiNode ? organism.scientificName : organism.id
            )}${language !== 'en' ? `?lang=${language}` : ''}`}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-sky-500/35 bg-sky-500/10 px-3 py-2 text-xs font-semibold text-sky-700 transition-colors hover:bg-sky-500/20 dark:text-sky-300"
          >
            <span>Learn More</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>

          {organism.nodeType !== 'species' && organism.id !== 'luca' && (
            <div>
              <button
                type="button"
                disabled={loadingLiveChildren}
                onClick={async () => {
                  setLoadingLiveChildren(true);
                  setLiveStatusMsg(null);
                  try {
                    const count = await fetchLiveChildren(organism.id, 15);
                    bumpDataVersion();
                    expandNode(organism.id);
                    setLiveStatusMsg(
                      count > 0
                        ? `Loaded ${count} live descendants from GBIF`
                        : 'No additional live descendants found'
                    );
                  } catch {
                    setLiveStatusMsg('Unable to reach GBIF API');
                  } finally {
                    setLoadingLiveChildren(false);
                  }
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-700 transition-colors hover:bg-emerald-500/20 disabled:opacity-60 dark:text-emerald-300"
              >
                {loadingLiveChildren ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Globe className="h-3.5 w-3.5" />
                )}
                <span>
                  {loadingLiveChildren
                    ? 'Fetching from GBIF...'
                    : 'Load Live Descendants (GBIF)'}
                </span>
              </button>
              {liveStatusMsg && (
                <p className="mt-1 text-center text-[11px] text-slate-500 dark:text-slate-400">
                  {liveStatusMsg}
                </p>
              )}
            </div>
          )}

          <OrganismImage organism={organism} />

          {/* Ancestral / Scientific Caveat Note */}
          {displayOrganism.ancestralNote && (
            <div className="flex gap-2.5 rounded-xl border border-amber-500/30 bg-amber-50/70 p-3 text-xs leading-relaxed text-amber-900 dark:bg-amber-950/30 dark:text-amber-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <p>{displayOrganism.ancestralNote}</p>
            </div>
          )}

          {/* Description */}
          {(wikiLoading || displayOrganism.description.trim().length > 0) && (
            <section>
              <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {labels.overview}
              </h3>
              {wikiLoading ? (
                <div className="space-y-2">
                  <div className="h-3.5 w-full animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-3.5 w-5/6 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                  <div className="h-3.5 w-2/3 animate-pulse rounded bg-slate-200 dark:bg-slate-800" />
                </div>
              ) : (
                <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                  {displayOrganism.description}
                </p>
              )}
            </section>
          )}

          {/* Evolutionary Significance */}
          {displayOrganism.evolutionarySignificance.trim().length > 0 && (
            <section>
              <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {labels.significance}
              </h3>
              <p className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-300">
                {displayOrganism.evolutionarySignificance}
              </p>
            </section>
          )}

          {/* Known Characteristics */}
          {displayOrganism.characteristics.length > 0 && (
            <section>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {labels.characteristics}
              </h3>
              <ul className="space-y-1.5">
                {displayOrganism.characteristics.map((trait, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300"
                  >
                    <span
                      className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: palette.dot }}
                    />
                    <span>{trait}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Parent Lineage & Descendants */}
          {(parents.length > 0 || children.length > 0) && (
            <section className="space-y-3">
              {parents.length > 0 && (
                <div>
                  <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    {labels.parentLineage}
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {parents.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => expandPathToNode(p.id, true)}
                        className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <GitBranch className="h-3 w-3 opacity-60" />
                        {p.name}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {children.length > 0 && (
                <div>
                  <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                    {labels.descendants} ({children.length})
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {children.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => expandPathToNode(c.id, true)}
                        className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        <span className={c.nodeType === 'species' ? 'italic' : ''}>
                          {c.name}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>
          )}

          {/* Symbiotic Origins */}
          {symbioticLinks.length > 0 && (
            <section>
              <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {labels.symbiotic}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {symbioticLinks.map((link) => (
                  <button
                    key={link.id}
                    type="button"
                    onClick={() => expandPathToNode(link.id, true)}
                    className="flex items-center gap-1.5 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <Network className="h-3 w-3 opacity-70" />
                    {link.name}
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Related / Sister Groups */}
          {siblings.length > 0 && (
            <section>
              <h3 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                {labels.relatedGroups}
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {siblings.map((sib) => (
                  <button
                    key={sib.id}
                    type="button"
                    onClick={() => expandPathToNode(sib.id, true)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs text-slate-600 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    <span className={sib.nodeType === 'species' ? 'italic' : ''}>
                      {sib.name}
                    </span>
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Scientific References */}
          {organism.references.length > 0 && (
            <section>
              <h3 className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                <BookOpen className="h-3.5 w-3.5" />
                {labels.references}
              </h3>
              <div className="space-y-2">
                {organism.references.map((ref, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-slate-200/80 p-2.5 text-xs dark:border-slate-800"
                  >
                    <p className="font-medium text-slate-800 dark:text-slate-200">
                      {ref.title}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {[ref.authors, ref.source, ref.year].filter(Boolean).join(' • ')}
                    </p>
                    {ref.url && (
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-sky-600 hover:underline dark:text-sky-400"
                      >
                        {ref.url.includes('gbif.org')
                          ? 'Open in GBIF'
                          : ref.url.includes('opentreeoflife.org')
                            ? 'Open in Open Tree of Life'
                            : ref.year
                              ? 'View publication'
                              : 'View record'}{' '}
                        <ExternalLink className="h-2.5 w-2.5" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </section>
          )}
        </div>
      </motion.aside>
    </AnimatePresence>
  );
};
