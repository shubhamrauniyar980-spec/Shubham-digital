import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Expand,
  X,
} from 'lucide-react';
import {
  CATEGORY_THEME_META,
  POSTER_CATEGORIES,
  POSTER_SHOWCASE_ITEMS,
  type PosterCategoryId,
  type PosterShowcaseItem,
} from '../data/posterShowcase';
import type { ServiceId } from '../data/studioData';

interface PosterShowcaseSectionProps {
  onSelectService: (serviceId: ServiceId) => void;
}

export function PosterShowcaseSection({ onSelectService }: PosterShowcaseSectionProps) {
  const [activeCategory, setActiveCategory] = useState<PosterCategoryId>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const visiblePosters = useMemo(() => {
    if (activeCategory === 'All') return POSTER_SHOWCASE_ITEMS;
    return POSTER_SHOWCASE_ITEMS.filter((item) => item.category === activeCategory);
  }, [activeCategory]);

  const activeLightboxItem: PosterShowcaseItem | null =
    lightboxIndex !== null && visiblePosters[lightboxIndex]
      ? visiblePosters[lightboxIndex]
      : null;

  // Reset lightbox if filter changes
  useEffect(() => {
    setLightboxIndex(null);
  }, [activeCategory]);

  // Keyboard navigation for lightbox modal
  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight' && visiblePosters.length > 1) {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % visiblePosters.length
        );
      } else if (e.key === 'ArrowLeft' && visiblePosters.length > 1) {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + visiblePosters.length) % visiblePosters.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, visiblePosters.length]);

  const handleOrderSimilar = (item: PosterShowcaseItem) => {
    setLightboxIndex(null);
    if (item.category === 'Hotel') {
      onSelectService('poster');
      return;
    }
    onSelectService('poster');
  };

  const renderPosterCard = (item: PosterShowcaseItem, idx: number, large = false) => {
    const imgFailed = Boolean(failedImages[item.id]);

    return (
      <motion.article
        key={item.id}
        layout
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 10 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="group flex flex-col justify-between bg-[#FCF9F1] border border-[#1F4D3A]/14 hover:border-[#C9A44C]/70 rounded-xl overflow-hidden transition-all duration-300 shadow-[0_14px_40px_-24px_rgba(18,46,34,0.22)] hover:-translate-y-1"
      >
        {/* Sharp Uncropped 4:5 Poster Frame matching source 1229x1536 ratio */}
        <button
          type="button"
          onClick={() => setLightboxIndex(idx)}
          aria-label={`Preview ${item.title} poster design`}
          style={{ backgroundColor: item.accentBg }}
          className="relative w-full aspect-[4/5] overflow-hidden text-left cursor-zoom-in focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#C9A44C]"
        >
          {!imgFailed ? (
            <img
              src={item.image}
              alt={item.alt}
              loading="lazy"
              referrerPolicy="no-referrer"
              onError={() =>
                setFailedImages((prev) => ({ ...prev, [item.id]: true }))
              }
              className="w-full h-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.02]"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center text-[#F6F0E1]">
              <p className="font-mono text-xs text-[#E6CA7E] mb-2">{item.category}</p>
              <p className="font-display text-2xl font-bold">{item.title}</p>
            </div>
          )}

          {/* Subtle Hover Preview Affordance */}
          <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/75 via-black/25 to-transparent opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 flex items-center justify-between text-[#F6F0E1]">
            <span className="text-xs font-medium tracking-wide">Click to view full resolution</span>
            <span className="w-8 h-8 rounded-lg bg-[#F6F0E1]/95 text-[#122E22] flex items-center justify-center shrink-0">
              <Expand className="w-4 h-4" aria-hidden="true" />
            </span>
          </div>
        </button>

        {/* Clean Unboxed Editorial Card Metadata */}
        <div className={`${large ? 'p-6 sm:p-7' : 'p-5 sm:p-6'} flex flex-col flex-1 justify-between gap-4`}>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-3 text-xs text-[#15201B]/65">
              <span className="font-medium text-[#1F4D3A] flex items-center gap-2">
                <span
                  aria-hidden="true"
                  className="inline-block w-2 h-2 rounded-sm shrink-0"
                  style={{ backgroundColor: CATEGORY_THEME_META[item.category].swatch }}
                />
                <span>
                  {item.index}. {item.category}
                </span>
              </span>
              <span className="truncate">{item.paletteLabel.split(' · ')[0]}</span>
            </div>

            <h3
              className={`font-display font-bold text-[#15201B] tracking-tight ${
                large ? 'text-2xl sm:text-[1.7rem]' : 'text-xl sm:text-2xl'
              }`}
            >
              {item.title}
            </h3>

            <p className="text-sm text-[#15201B]/72 leading-relaxed">{item.description}</p>
          </div>

          <div className="pt-4 border-t border-[#1F4D3A]/10 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setLightboxIndex(idx)}
              className="text-xs font-semibold text-[#1F4D3A] hover:text-[#8C681B] transition-colors cursor-pointer whitespace-nowrap"
            >
              Inspect Poster
            </button>

            <button
              type="button"
              onClick={() => handleOrderSimilar(item)}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-4 py-2 rounded-lg bg-[#1F4D3A] text-[#F6F0E1] text-xs font-semibold hover:bg-[#122E22] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Order Similar</span>
              <ArrowUpRight className="w-3.5 h-3.5 text-[#E6CA7E]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </motion.article>
    );
  };

  return (
    <section
      id="poster-showcase"
      className="py-16 sm:py-24 border-t border-[#1F4D3A]/12 bg-[#ECE3CE]/55"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        {/* Header & Editorial Intro */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#8C681B] mb-2.5">
              Poster Design Portfolio
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#15201B] text-balance leading-[1.1]">
              Signature commercial{' '}
              <span className="gold-text-highlight italic font-semibold">campaign posters.</span>
            </h2>
          </div>

          <p className="text-sm sm:text-base text-[#15201B]/75 max-w-md leading-relaxed">
            Five distinct industries presented in their true{' '}
            <span className="text-mark-gold font-medium text-[#15201B]">4:5 poster proportions</span>
            —preserving every sharp detail across desktop, tablet, and mobile.
          </p>
        </div>

        {/* Category-Adaptive Identity Tiles (Quick Filter Strip) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-8">
          {(Object.keys(CATEGORY_THEME_META) as Exclude<PosterCategoryId, 'All'>[]).map(
            (cat) => {
              const meta = CATEGORY_THEME_META[cat];
              const isSelected = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveCategory(isSelected ? 'All' : cat)}
                  className={`text-left rounded-xl p-4 border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#122E22] text-[#F6F0E1] border-[#C9A44C]'
                      : 'bg-[#FCF9F1] text-[#15201B] border-[#1F4D3A]/12 hover:border-[#C9A44C]/65'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span
                      className="w-4 h-4 rounded-sm border border-black/15 shrink-0"
                      style={{ backgroundColor: meta.swatch }}
                      aria-hidden="true"
                    />
                    <span
                      className={`text-[11px] font-medium ${
                        isSelected ? 'text-[#E6CA7E]' : 'text-[#8C681B]'
                      }`}
                    >
                      {isSelected ? 'Active' : 'Explore'}
                    </span>
                  </div>
                  <p className="font-display text-base font-bold leading-snug">{meta.label}</p>
                  <p
                    className={`text-xs mt-1 leading-snug line-clamp-2 ${
                      isSelected ? 'text-[#F6F0E1]/75' : 'text-[#15201B]/65'
                    }`}
                  >
                    {meta.tagline}
                  </p>
                </button>
              );
            }
          )}
        </div>

        {/* Interactive Filter Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-4 mb-10 pb-5 border-b border-[#1F4D3A]/12">
          <div
            role="tablist"
            aria-label="Filter poster showcase by category"
            className="flex flex-wrap items-center gap-1.5 bg-[#FCF9F1] border border-[#1F4D3A]/12 p-1 rounded-xl"
          >
            {POSTER_CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveCategory(category)}
                  className={`min-h-[38px] px-4 py-1.5 rounded-lg text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-[#1F4D3A] text-[#F6F0E1]'
                      : 'text-[#15201B]/72 hover:text-[#1F4D3A] hover:bg-[#F6F0E1]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          <p className="text-xs font-mono text-[#15201B]/60 tabular-nums">
            Showing {visiblePosters.length}{' '}
            {visiblePosters.length === 1 ? 'poster' : 'posters'} · 4:5 original ratio
          </p>
        </div>

        {/* Responsive Gallery Layouts (No Orphan Gaps & Zero Distortion) */}
        <AnimatePresence mode="wait">
          {activeCategory === 'All' ? (
            <motion.div
              key="all-grid"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="space-y-8"
            >
              {/* Row 1: Two Flagship Large Posters (Hotel + Perfume) */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8">
                {visiblePosters
                  .slice(0, 2)
                  .map((item, idx) => renderPosterCard(item, idx, true))}
              </div>

              {/* Row 2: Three Large Sharp Posters (Jewellery + Electronics + Footwear) */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {visiblePosters
                  .slice(2, 5)
                  .map((item, idx) => renderPosterCard(item, idx + 2, false))}
              </div>
            </motion.div>
          ) : (
            /* Single Category Editorial Spotlight */
            <motion.div
              key={activeCategory}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch rounded-2xl overflow-hidden border"
              style={{
                backgroundColor: visiblePosters[0].accentBg,
                borderColor: visiblePosters[0].accentBorder,
              }}
            >
              <div className="lg:col-span-6 p-6 sm:p-8 flex items-center justify-center">
                <button
                  type="button"
                  onClick={() => setLightboxIndex(0)}
                  aria-label={`Open full preview of ${visiblePosters[0].title}`}
                  className="w-full max-w-[520px] aspect-[4/5] rounded-xl overflow-hidden shadow-2xl border border-white/15 cursor-zoom-in focus-visible:outline-2 focus-visible:outline-[#E6CA7E]"
                >
                  <img
                    src={visiblePosters[0].image}
                    alt={visiblePosters[0].alt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain"
                  />
                </button>
              </div>

              <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-center gap-6 text-[#F6F0E1]">
                <div className="space-y-3">
                  <p
                    className="text-xs font-semibold uppercase tracking-wider"
                    style={{ color: visiblePosters[0].accentText }}
                  >
                    {visiblePosters[0].index}. {visiblePosters[0].category} Showcase
                  </p>
                  <h3 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold leading-[1.1] text-balance">
                    {visiblePosters[0].title}
                  </h3>
                  <p className="text-sm sm:text-base text-[#F6F0E1]/78 leading-relaxed">
                    {visiblePosters[0].campaignLabel} · {visiblePosters[0].paletteLabel}
                  </p>
                </div>

                <p className="text-sm sm:text-base text-[#F6F0E1]/85 leading-relaxed max-w-xl">
                  {visiblePosters[0].description}
                </p>

                <ul className="space-y-2.5 text-sm text-[#F6F0E1]/82">
                  {visiblePosters[0].highlights.map((hl) => (
                    <li key={hl} className="flex items-start gap-2.5">
                      <span
                        className="font-bold shrink-0"
                        style={{ color: visiblePosters[0].accentText }}
                        aria-hidden="true"
                      >
                        —
                      </span>
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-4 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={() => handleOrderSimilar(visiblePosters[0])}
                    className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 rounded-lg bg-[#C9A44C] text-[#122E22] text-sm font-bold hover:bg-[#E6CA7E] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>Order {visiblePosters[0].category} Poster</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setLightboxIndex(0)}
                    className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-lg border border-white/25 text-sm font-medium text-[#F6F0E1] hover:border-[#E6CA7E] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Expand className="w-4 h-4" aria-hidden="true" />
                    <span>Fullscreen Preview</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Transparent Portfolio Disclaimer */}
        <p className="mt-8 text-xs text-[#15201B]/60 text-center">
          Sample commercial poster concepts created for portfolio showcase presentation and are not
          official advertisements or partnerships with third-party brands pictured.
        </p>
      </div>

      {/* Fullscreen Lightbox Preview Modal */}
      <AnimatePresence>
        {activeLightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-label={`${activeLightboxItem.title} poster preview`}
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-50 bg-[#09150F]/92 backdrop-blur-md p-4 sm:p-8 flex items-center justify-center"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl max-h-[92vh] rounded-2xl overflow-hidden border border-[#C9A44C]/40 bg-[#122E22] grid grid-cols-1 lg:grid-cols-12 shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close poster preview"
                className="absolute top-3.5 right-3.5 z-20 w-10 h-10 rounded-full bg-[#122E22]/90 border border-[#C9A44C]/45 text-[#F6F0E1] hover:bg-[#C9A44C] hover:text-[#122E22] flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Full Uncropped Image Stage */}
              <div
                className="lg:col-span-7 relative flex items-center justify-center p-4 sm:p-6 max-h-[60vh] lg:max-h-[92vh]"
                style={{ backgroundColor: activeLightboxItem.accentBg }}
              >
                <img
                  src={activeLightboxItem.image}
                  alt={activeLightboxItem.alt}
                  referrerPolicy="no-referrer"
                  className="max-h-[54vh] lg:max-h-[84vh] w-auto max-w-full object-contain rounded-lg shadow-2xl"
                />

                {visiblePosters.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex((prev) =>
                          prev === null
                            ? null
                            : (prev - 1 + visiblePosters.length) % visiblePosters.length
                        )
                      }
                      aria-label="Previous poster"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/65 border border-white/20 text-[#F6F0E1] hover:border-[#C9A44C] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setLightboxIndex((prev) =>
                          prev === null ? null : (prev + 1) % visiblePosters.length
                        )
                      }
                      aria-label="Next poster"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/65 border border-white/20 text-[#F6F0E1] hover:border-[#C9A44C] flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              {/* Project Brief Column */}
              <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6 text-[#F6F0E1] overflow-y-auto max-h-[34vh] lg:max-h-[92vh]">
                <div className="space-y-4">
                  <div className="text-xs text-[#E6CA7E] font-medium flex items-center gap-2">
                    <span>{activeLightboxItem.index}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeLightboxItem.category}</span>
                  </div>

                  <h3 className="font-display text-2xl sm:text-3xl font-bold leading-tight">
                    {activeLightboxItem.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#E6CA7E]/90">
                    {activeLightboxItem.campaignLabel}
                  </p>

                  <p className="text-sm text-[#F6F0E1]/82 leading-relaxed">
                    {activeLightboxItem.description}
                  </p>

                  <div className="pt-3 border-t border-white/12 space-y-2">
                    <p className="text-xs font-semibold text-[#E6CA7E]">Design Highlights</p>
                    <ul className="space-y-1.5 text-xs sm:text-sm text-[#F6F0E1]/80">
                      {activeLightboxItem.highlights.map((hl) => (
                        <li key={hl} className="flex items-start gap-2">
                          <span className="text-[#C9A44C]" aria-hidden="true">
                            ·
                          </span>
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <p className="text-xs text-[#F6F0E1]/60">
                    Palette: {activeLightboxItem.paletteLabel}
                  </p>
                </div>

                <div className="pt-4 border-t border-white/12 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleOrderSimilar(activeLightboxItem)}
                    className="w-full min-h-[46px] px-5 py-2.5 rounded-lg bg-[#C9A44C] text-[#122E22] text-sm font-bold hover:bg-[#E6CA7E] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <span>Order Similar Poster</span>
                    <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <p className="text-[11px] text-center text-[#F6F0E1]/55">
                    Press Esc to close · Arrow keys to browse
                  </p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
