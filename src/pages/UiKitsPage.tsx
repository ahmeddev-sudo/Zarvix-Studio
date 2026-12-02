import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ExternalLink, Layers, Search, X } from 'lucide-react';
import { usePublicUiKits, useSiteSettings, useStudio } from '../context/StudioContext';
import type { UiKitItem } from '../types/studio';
import { filterUiKits, safeUrl } from '../utils/studioLogic';
import { SafeImage } from '../components/SafeImage';

export const UiKitsPage: React.FC = () => {
  const { navigate } = useStudio();
  const settings = useSiteSettings();
  const uiKits = usePublicUiKits();

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [inspecting, setInspecting] = useState<UiKitItem | null>(null);

  useEffect(() => {
    document.title = `UI Kit Library | ${settings?.agencyName || 'ZARVIX STUDIO'}`;
  }, [settings?.agencyName]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(uiKits.map((k) => k.category)));
    return ['All', ...unique];
  }, [uiKits]);

  const filtered = useMemo(
    () => filterUiKits(uiKits, selectedCategory, searchQuery),
    [uiKits, selectedCategory, searchQuery]
  );

  return (
    <main className="relative z-10">
      {/* Dark Header Band */}
      <section className="border-b border-white/10 bg-[#020305]/85 py-14 text-white backdrop-blur-sm sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-3">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#009DFF]">DESIGN SYSTEMS</p>
            <h1 className="text-balance font-display text-3xl font-semibold tracking-tight text-white sm:text-5xl">
              ZARVIX UI Kit & Component Systems
            </h1>
            <p className="text-sm leading-relaxed text-[#DCE5EF]/80 sm:text-base">
              Modular Figma & production React UI kits crafted with crisp Light + Dark tokens and electric-blue accessibility.
            </p>
          </div>
        </div>
      </section>

      {/* Light Band: Filter + 2-Column Mobile UI Kit Cards */}
      <section className="bg-[#F4F8FC] py-12 text-[#0A1322] sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter UI Kits">
              {categories.map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`min-h-[36px] rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-[#008CFF] text-white'
                        : 'border border-slate-200 bg-white text-slate-700 hover:border-[#008CFF]'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search UI kits..."
                aria-label="Search UI kits"
                className="min-h-[40px] w-full rounded-lg border border-slate-300 bg-white pl-10 pr-4 text-sm text-[#0A1322] placeholder-slate-400 focus:border-[#008CFF] focus:outline-none"
              />
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="mt-10 rounded-2xl border border-slate-200 bg-white px-6 py-14 text-center">
              <Layers className="mx-auto h-8 w-8 text-[#008CFF]" />
              <p className="mt-3 font-display text-lg font-semibold text-[#0A1322]">No matching UI kits</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('All');
                  setSearchQuery('');
                }}
                className="mt-4 inline-flex min-h-[38px] items-center rounded-lg bg-[#0A1322] px-4 py-2 text-xs font-semibold text-white hover:bg-[#008CFF]"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-2 gap-2.5 sm:gap-6 lg:grid-cols-3">
              {filtered.map((kit) => (
                <article
                  key={kit.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all duration-200 hover:border-[#008CFF]/70 hover:shadow-md"
                >
                  <button
                    type="button"
                    onClick={() => setInspecting(kit)}
                    className="block aspect-[16/10] w-full overflow-hidden bg-slate-100 text-left sm:aspect-[4/3]"
                  >
                    <SafeImage
                      src={kit.previewImageUrl}
                      alt={kit.title}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                    />
                  </button>

                  <div className="flex flex-1 flex-col justify-between p-2.5 sm:p-5">
                    <div className="space-y-1.5 sm:space-y-2">
                      <div className="flex items-center justify-between gap-1 text-[10px] sm:text-xs">
                        <span className="truncate font-semibold text-[#008CFF]">{kit.category}</span>
                        <span className="shrink-0 font-mono font-semibold text-[#0A1322]">
                          {kit.priceLabel}
                        </span>
                      </div>

                      <h2 className="line-clamp-1 font-display text-xs font-semibold text-[#0A1322] sm:text-lg">
                        {kit.title}
                      </h2>

                      <p className="line-clamp-2 text-[11px] leading-snug text-slate-600 sm:text-sm">
                        {kit.description}
                      </p>

                      <p className="text-[10px] text-slate-500 tabular-nums sm:text-xs">
                        {kit.componentsCount} components · {kit.formatLabel}
                      </p>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 sm:mt-4 sm:pt-3">
                      <button
                        type="button"
                        onClick={() => setInspecting(kit)}
                        className="text-[11px] font-semibold text-[#0A1322] hover:text-[#008CFF] sm:text-xs"
                      >
                        Preview
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          navigate(`/contact?service=${encodeURIComponent(`UI Kit: ${kit.title}`)}`)
                        }
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#008CFF] hover:text-[#0A1322] sm:text-xs"
                      >
                        <span>Request Kit</span>
                        <ArrowRight className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Preview Modal */}
      {inspecting && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={inspecting.title}
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
        >
          <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-white/15 bg-[#05080D] text-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
              <div>
                <p className="text-xs font-semibold text-[#009DFF]">{inspecting.category}</p>
                <h2 className="font-display text-xl font-semibold text-white">{inspecting.title}</h2>
              </div>
              <button
                type="button"
                onClick={() => setInspecting(null)}
                aria-label="Close UI kit preview"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-white hover:border-[#008CFF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="aspect-[16/9] w-full bg-[#020305]">
              <SafeImage
                src={inspecting.previewImageUrl}
                alt={inspecting.title}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="space-y-4 p-5 sm:p-6">
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#BFEAFF]">
                <span className="font-mono font-semibold text-white">{inspecting.priceLabel}</span>
                <span className="text-white/30">·</span>
                <span>{inspecting.componentsCount} Components</span>
                <span className="text-white/30">·</span>
                <span>{inspecting.formatLabel}</span>
              </div>
              <p className="text-sm leading-relaxed text-[#DCE5EF]/85">{inspecting.description}</p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    const targetTitle = inspecting.title;
                    setInspecting(null);
                    navigate(`/contact?service=${encodeURIComponent(`UI Kit: ${targetTitle}`)}`);
                  }}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#008CFF] px-5 py-2 text-sm font-semibold text-white hover:bg-[#009DFF]"
                >
                  <span>Request / Customize This UI Kit</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                {inspecting.demoUrl && safeUrl(inspecting.demoUrl) !== '#' && (
                  <a
                    href={safeUrl(inspecting.demoUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-white/20 px-4 py-2 text-sm font-medium text-white hover:border-[#008CFF]"
                  >
                    <span>Live Demo</span>
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </main>
  );
};
