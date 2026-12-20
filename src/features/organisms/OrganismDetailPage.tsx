import React, { useEffect, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  BookOpen,
  Clock,
  CloudSun,
  Compass,
  Database,
  Dna,
  ExternalLink,
  Flower2,
  GitBranch,
  Globe,
  Languages,
  Leaf,
  MapPin,
  Microscope,
  Ruler,
  Scale,
  ShieldAlert,
  Sparkles,
  Trees,
  Users,
  Utensils,
} from 'lucide-react';
import {
  fetchOrganismFullProfile,
  translateFullProfile,
  type OrganismFullProfile,
} from '../../services/organismDetailService';
import {
  LANGUAGE_OPTIONS,
  type SupportedLanguage,
} from '../../services/translationService';

interface OrganismDetailPageProps {
  slug: string;
  initialLang?: SupportedLanguage;
}

function getIucnBadgeClass(status?: string): string {
  switch (status) {
    case 'Least Concern':
      return 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300';
    case 'Near Threatened':
      return 'border-lime-500/40 bg-lime-500/15 text-lime-300';
    case 'Vulnerable':
      return 'border-amber-500/40 bg-amber-500/15 text-amber-300';
    case 'Endangered':
      return 'border-orange-500/40 bg-orange-500/15 text-orange-300';
    case 'Critically Endangered':
    case 'Extinct in the Wild':
    case 'Extinct':
      return 'border-rose-500/40 bg-rose-500/15 text-rose-300';
    default:
      return 'border-slate-600/50 bg-slate-800/70 text-slate-300';
  }
}

export const OrganismDetailPage: React.FC<OrganismDetailPageProps> = ({
  slug,
  initialLang = 'en',
}) => {
  const [baseState, setBaseState] = useState<{
    slug: string;
    profile: OrganismFullProfile | null;
  } | null>(null);
  const [language, setLanguage] = useState<SupportedLanguage>(initialLang);
  const [translatedState, setTranslatedState] = useState<{
    key: string;
    profile: OrganismFullProfile;
  } | null>(null);
  const [showAllGeo, setShowAllGeo] = useState(false);

  const loading = baseState?.slug !== slug;
  const baseProfile = baseState?.slug === slug ? baseState.profile : null;

  useEffect(() => {
    const controller = new AbortController();
    fetchOrganismFullProfile(slug, controller.signal).then((profile) => {
      if (!controller.signal.aborted) {
        setBaseState({ slug, profile });
        document.title = `${profile.englishName} (${profile.scientificName}) — Cladistics Explorer`;
      }
    });
    return () => controller.abort();
  }, [slug]);

  const transKey = baseProfile ? `${slug}:${language}` : '';
  const isTranslating =
    Boolean(baseProfile) &&
    language !== 'en' &&
    translatedState?.key !== transKey;

  useEffect(() => {
    if (!baseProfile || language === 'en') return;
    const controller = new AbortController();
    const key = `${slug}:${language}`;

    translateFullProfile(baseProfile, language, controller.signal)
      .then((profile) => {
        if (!controller.signal.aborted) {
          setTranslatedState({ key, profile });
        }
      })
      .catch(() => {
        // Fallback to English if translation service is unreachable
      });

    return () => controller.abort();
  }, [baseProfile, language, slug]);

  const profile =
    language !== 'en' && translatedState?.key === transKey
      ? translatedState.profile
      : baseProfile;

  // Compute Quick Stats
  const stats = profile
    ? [
        { icon: Scale, label: 'Weight', value: profile.weight, color: 'text-amber-400' },
        { icon: Ruler, label: 'Size / Length', value: profile.sizeLength, color: 'text-sky-400' },
        { icon: Clock, label: 'Lifespan', value: profile.lifespan, color: 'text-purple-400' },
        { icon: Compass, label: 'Ecological Role', value: profile.ecologicalRole, color: 'text-emerald-400' },
      ].filter((s): s is typeof s & { value: string } => Boolean(s.value))
    : [];

  const showInlineStats = stats.length > 0 && stats.length <= 2;
  const showStatRow = stats.length >= 3;

  // Compute Bento Sections
  const isPlantOrFungus =
    profile?.kingdom?.toLowerCase() === 'plantae' ||
    profile?.kingdom?.toLowerCase() === 'fungi';

  const hasHabitatSection = Boolean(
    profile?.habitatType ||
      profile?.climateConditions ||
      profile?.geographicDistribution ||
      (profile?.geographicList.length ?? 0) > 0
  );

  const hasDietOrEcologySection = isPlantOrFungus
    ? Boolean(profile?.usesEcology)
    : Boolean(profile?.dietClassification || profile?.dietDetails);

  const biologyItems = profile
    ? (isPlantOrFungus
        ? [
            { icon: Leaf, label: 'Growth Habit', value: profile.growthHabit },
            { icon: Flower2, label: 'Flowering & Fruiting', value: profile.floweringFruiting },
            { icon: Sparkles, label: 'Reproduction', value: profile.reproduction },
            { icon: Microscope, label: 'Notable Traits', value: profile.notableAdaptations },
          ]
        : [
            { icon: Activity, label: 'Activity Pattern', value: profile.activityPattern },
            { icon: Users, label: 'Social Structure', value: profile.socialStructure },
            { icon: Sparkles, label: 'Reproduction', value: profile.reproduction },
            { icon: Microscope, label: 'Notable Adaptations', value: profile.notableAdaptations },
          ]
      ).filter((i): i is typeof i & { value: string } => Boolean(i.value))
    : [];

  const hasMainCol = hasHabitatSection || hasDietOrEcologySection;
  const hasSidebarCol = biologyItems.length > 0;

  return (
    <div className="min-h-screen bg-[#050811] text-slate-100">
      {/* Ambient background */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(56,189,248,0.08),transparent_50%),radial-gradient(ellipse_at_bottom_left,rgba(245,158,11,0.06),transparent_50%)]"
      />

      {/* Sticky Top Bar */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#070b14]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:bg-white/10 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Atlas
            </a>
            <div className="flex items-center gap-2">
              <Dna className="h-4 w-4 text-amber-400" />
              <span className="text-xs font-bold tracking-[0.16em] text-slate-200">
                CLADISTICS EXPLORER
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <Languages className="mr-1 h-3.5 w-3.5 text-amber-400" />
            {LANGUAGE_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLanguage(opt.code)}
                className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors ${
                  language === opt.code
                    ? 'bg-amber-500 text-slate-950'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                {opt.nativeLabel}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="relative mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        {loading || !profile ? (
          /* Skeleton Loader */
          <div className="space-y-5">
            <div className="grid gap-6 rounded-3xl border border-white/10 bg-slate-900/60 p-6 md:grid-cols-12">
              <div className="aspect-[4/3] animate-pulse rounded-2xl bg-slate-800/80 md:col-span-5" />
              <div className="space-y-4 md:col-span-7">
                <div className="h-6 w-40 animate-pulse rounded bg-slate-800" />
                <div className="h-10 w-3/4 animate-pulse rounded bg-slate-800" />
                <div className="h-4 w-1/2 animate-pulse rounded bg-slate-800" />
                <div className="h-24 w-full animate-pulse rounded bg-slate-800/70" />
              </div>
            </div>
            <div className="grid gap-5 md:grid-cols-12">
              <div className="h-48 animate-pulse rounded-2xl border border-white/10 bg-slate-900/60 md:col-span-8" />
              <div className="h-48 animate-pulse rounded-2xl border border-white/10 bg-slate-900/60 md:col-span-4" />
            </div>
          </div>
        ) : (
          <div className="space-y-5">
            {isTranslating && (
              <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-2 text-xs text-amber-300">
                Translating profile...
              </div>
            )}

            {/* 1. ELEVATED HERO BANNER */}
            <section className="relative overflow-hidden rounded-3xl border border-white/10 bg-slate-900/60 p-5 shadow-2xl backdrop-blur-xl sm:p-8">
              {/* Ambient blurred backdrop glow from organism photo */}
              {profile.imageUrl && (
                <img
                  src={profile.imageUrl}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-10 -top-10 h-[130%] w-2/3 object-cover opacity-20 blur-3xl saturate-150"
                />
              )}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#050811]/90 via-[#050811]/70 to-transparent"
              />

              <div className="relative grid items-center gap-6 md:grid-cols-12 md:gap-8">
                <div className="md:col-span-5">
                  {profile.imageUrl ? (
                    <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-slate-950 ring-1 ring-white/10">
                      <img
                        src={profile.imageUrl}
                        alt={profile.scientificName}
                        className="h-full w-full object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex aspect-[4/3] w-full flex-col items-center justify-center rounded-2xl border border-dashed border-white/15 bg-slate-950/60 text-slate-400">
                      <Microscope className="h-10 w-10 text-amber-400/70" />
                      <span className="mt-2 text-xs">
                        No reference photograph available
                      </span>
                    </div>
                  )}
                </div>

                <div className="md:col-span-7">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full border border-sky-500/30 bg-sky-500/15 px-3 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-sky-300">
                      {profile.rank}
                    </span>
                    {profile.iucnStatus && (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-0.5 text-[11px] font-semibold ${getIucnBadgeClass(
                          profile.iucnStatus
                        )}`}
                      >
                        <ShieldAlert className="h-3 w-3" />
                        IUCN: {profile.iucnStatus}
                      </span>
                    )}
                  </div>

                  <h1
                    className="mt-3 text-4xl leading-tight text-white sm:text-5xl"
                    style={{ fontFamily: "'Instrument Serif', Georgia, serif" }}
                  >
                    {profile.englishName}
                  </h1>

                  <p className="mt-1 text-lg italic text-amber-300/90">
                    {profile.scientificName}
                  </p>

                  <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
                    {profile.summary}
                  </p>

                  {/* Compact inline pills when only 1-2 stats exist */}
                  {showInlineStats && (
                    <div className="mt-5 flex flex-wrap gap-2.5">
                      {stats.map((stat) => (
                        <div
                          key={stat.label}
                          className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-1.5 text-xs"
                        >
                          <stat.icon className={`h-3.5 w-3.5 ${stat.color}`} />
                          <span className="text-slate-400">{stat.label}:</span>
                          <span className="font-semibold text-slate-100">
                            {stat.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>

            {/* 2. QUICK STATS ROW (only when 3-4 stats exist) */}
            {showStatRow && (
              <section
                className={`grid gap-4 grid-cols-2 ${
                  stats.length === 3 ? 'sm:grid-cols-3' : 'sm:grid-cols-4'
                }`}
              >
                {stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-white/10 bg-slate-900/60 p-4 backdrop-blur-xl"
                  >
                    <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-slate-400">
                      <stat.icon className={`h-4 w-4 ${stat.color}`} />
                      {stat.label}
                    </div>
                    <div className="mt-2 text-sm font-semibold text-slate-100">
                      {stat.value}
                    </div>
                  </div>
                ))}
              </section>
            )}

            {/* 3. RESPONSIVE BENTO GRID (Main Content + Biology Sidebar) */}
            {(hasMainCol || hasSidebarCol) && (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
                {hasMainCol && (
                  <div
                    className={`space-y-5 ${
                      hasSidebarCol ? 'md:col-span-7 lg:col-span-8' : 'md:col-span-12'
                    }`}
                  >
                    {hasHabitatSection && (
                      <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-6 backdrop-blur-xl">
                        <div className="flex items-center gap-2 text-sm font-semibold text-white">
                          <Globe className="h-4 w-4 text-emerald-400" />
                          Habitat, Climate &amp; Distribution
                        </div>

                        <dl className="mt-4 space-y-4 text-sm">
                          {profile.habitatType && (
                            <div>
                              <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-slate-400">
                                <Trees className="h-3.5 w-3.5" />
                                {profile.climateConditions
                                  ? 'Habitat Type'
                                  : 'Habitat & Climate'}
                              </dt>
                              <dd className="mt-1 leading-relaxed text-slate-200">
                                {profile.habitatType}
                              </dd>
                            </div>
                          )}

                          {profile.climateConditions && (
                            <div>
                              <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-slate-400">
                                <CloudSun className="h-3.5 w-3.5" />
                                Suitable Climate Conditions
                              </dt>
                              <dd className="mt-1 leading-relaxed text-slate-200">
                                {profile.climateConditions}
                              </dd>
                            </div>
                          )}

                          {(profile.geographicList.length > 0 ||
                            profile.geographicDistribution) && (
                            <div>
                              <dt className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-slate-400">
                                <MapPin className="h-3.5 w-3.5" />
                                Geographic Distribution
                              </dt>
                              {profile.geographicList.length > 0 ? (
                                <dd className="mt-2 flex flex-wrap gap-1.5">
                                  {(showAllGeo
                                    ? profile.geographicList
                                    : profile.geographicList.slice(0, 8)
                                  ).map((loc) => (
                                    <span
                                      key={loc}
                                      className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs font-medium text-slate-200"
                                    >
                                      {loc}
                                    </span>
                                  ))}
                                  {profile.geographicList.length > 8 && (
                                    <button
                                      type="button"
                                      onClick={() => setShowAllGeo((v) => !v)}
                                      className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-300 transition-colors hover:bg-emerald-500/20"
                                    >
                                      {showAllGeo
                                        ? 'Show fewer'
                                        : `+${profile.geographicList.length - 8} more`}
                                    </button>
                                  )}
                                </dd>
                              ) : (
                                <dd className="mt-1 leading-relaxed text-slate-200">
                                  {profile.geographicDistribution}
                                </dd>
                              )}
                            </div>
                          )}
                        </dl>
                      </section>
                    )}

                    {hasDietOrEcologySection && (
                      <section className="rounded-2xl border border-white/10 bg-slate-900/60 p-6 backdrop-blur-xl">
                        <div className="flex items-center gap-2 text-sm font-semibold text-white">
                          {isPlantOrFungus ? (
                            <Leaf className="h-4 w-4 text-emerald-400" />
                          ) : (
                            <Utensils className="h-4 w-4 text-amber-400" />
                          )}
                          {isPlantOrFungus
                            ? 'Uses & Ecological Notes'
                            : 'Diet & Food Habits'}
                        </div>

                        {isPlantOrFungus ? (
                          <p className="mt-3 text-sm leading-relaxed text-slate-200">
                            {profile.usesEcology}
                          </p>
                        ) : (
                          <dl className="mt-4 space-y-3 text-sm">
                            {profile.dietClassification && (
                              <div>
                                <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">
                                  Dietary Classification
                                </dt>
                                <dd className="mt-1 font-semibold text-slate-100">
                                  {profile.dietClassification}
                                </dd>
                              </div>
                            )}
                            {profile.dietDetails && (
                              <div>
                                <dt className="text-xs font-medium uppercase tracking-wider text-slate-400">
                                  Food Sources &amp; Foraging
                                </dt>
                                <dd className="mt-1 leading-relaxed text-slate-200">
                                  {profile.dietDetails}
                                </dd>
                              </div>
                            )}
                          </dl>
                        )}
                      </section>
                    )}
                  </div>
                )}

                {hasSidebarCol && (
                  <aside
                    className={`rounded-2xl border border-white/10 bg-slate-900/60 p-6 backdrop-blur-xl ${
                      hasMainCol ? 'md:col-span-5 lg:col-span-4' : 'md:col-span-12'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-semibold text-white">
                      <Sparkles className="h-4 w-4 text-sky-400" />
                      Key Traits &amp; Biology
                    </div>
                    <div className="mt-4 space-y-4">
                      {biologyItems.map((item) => (
                        <div
                          key={item.label}
                          className="border-b border-white/5 pb-3 last:border-b-0 last:pb-0"
                        >
                          <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-slate-400">
                            <item.icon className="h-3.5 w-3.5" />
                            {item.label}
                          </div>
                          <p className="mt-1 text-sm leading-relaxed text-slate-100">
                            {item.value}
                          </p>
                        </div>
                      ))}
                    </div>
                  </aside>
                )}
              </div>
            )}

            {/* 4. TAXONOMY STEPPER & EXTERNAL DATABASES */}
            <section className="grid gap-5 rounded-2xl border border-white/10 bg-slate-900/60 p-6 backdrop-blur-xl lg:grid-cols-12">
              <div className="lg:col-span-7">
                <h2 className="text-sm font-semibold text-white">
                  Taxonomic Classification
                </h2>
                {profile.taxonomy.length > 0 ? (
                  <div className="mt-4 space-y-2">
                    {profile.taxonomy.map((row, idx) => (
                      <div
                        key={row.rank}
                        className="flex items-center gap-3"
                        style={{ paddingLeft: `${Math.min(idx * 10, 48)}px` }}
                      >
                        <span className="h-2 w-2 shrink-0 rounded-full bg-sky-400/80" />
                        <span className="w-20 shrink-0 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                          {row.rank}
                        </span>
                        <span
                          className={`text-sm font-medium text-slate-100 ${
                            row.rank === 'Species' ? 'italic text-amber-300' : ''
                          }`}
                        >
                          {row.name}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-slate-400">
                    Taxonomic hierarchy not available.
                  </p>
                )}
              </div>

              <div className="lg:col-span-5">
                <h2 className="text-sm font-semibold text-white">
                  External Scientific Databases
                </h2>
                <div className="mt-4 grid gap-2.5">
                  {profile.links.gbif && (
                    <a
                      href={profile.links.gbif}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-medium text-slate-200 transition-all hover:-translate-y-0.5 hover:border-emerald-500/40 hover:bg-emerald-500/10"
                    >
                      <span className="flex items-center gap-2.5">
                        <Database className="h-4 w-4 text-emerald-400" />
                        GBIF Backbone Taxonomy
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 text-slate-400 transition-colors group-hover:text-emerald-300" />
                    </a>
                  )}
                  {profile.links.wikipedia && (
                    <a
                      href={profile.links.wikipedia}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-medium text-slate-200 transition-all hover:-translate-y-0.5 hover:border-sky-500/40 hover:bg-sky-500/10"
                    >
                      <span className="flex items-center gap-2.5">
                        <BookOpen className="h-4 w-4 text-sky-400" />
                        Wikipedia Biological Article
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 text-slate-400 transition-colors group-hover:text-sky-300" />
                    </a>
                  )}
                  <a
                    href={profile.links.iucn}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-medium text-slate-200 transition-all hover:-translate-y-0.5 hover:border-amber-500/40 hover:bg-amber-500/10"
                  >
                    <span className="flex items-center gap-2.5">
                      <ShieldAlert className="h-4 w-4 text-amber-400" />
                      IUCN Red List of Threatened Species
                    </span>
                    <ExternalLink className="h-3.5 w-3.5 text-slate-400 transition-colors group-hover:text-amber-300" />
                  </a>
                  {profile.links.otol && (
                    <a
                      href={profile.links.otol}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs font-medium text-slate-200 transition-all hover:-translate-y-0.5 hover:border-purple-500/40 hover:bg-purple-500/10"
                    >
                      <span className="flex items-center gap-2.5">
                        <GitBranch className="h-4 w-4 text-purple-400" />
                        Open Tree of Life
                      </span>
                      <ExternalLink className="h-3.5 w-3.5 text-slate-400 transition-colors group-hover:text-purple-300" />
                    </a>
                  )}
                </div>
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
};
