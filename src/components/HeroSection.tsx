import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Play } from 'lucide-react';
import { LOGO_PATH } from '../data/studioData';

export function HeroSection() {
  const [imgError, setImgError] = useState(false);

  return (
    <section
      id="hero"
      className="relative overflow-hidden pt-10 pb-16 sm:pt-14 sm:pb-24 lg:pt-16 lg:pb-28 bg-[#F6F0E1]"
    >
      {/* Subtle Champagne Gold Architectural Horizon Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-32 right-0 w-[680px] h-[680px] rounded-full bg-[radial-gradient(circle,rgba(201,164,76,0.16)_0%,transparent_65%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-24 -left-24 w-[520px] h-[520px] rounded-full bg-[radial-gradient(circle,rgba(31,77,58,0.09)_0%,transparent_65%)]"
      />

      <div className="relative max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Typographic Column */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="flex items-center gap-2.5 text-xs sm:text-sm font-medium text-[#15201B]/72">
              <span className="text-[#1F4D3A] font-semibold tracking-wide">
                Shubham Digital Studio
              </span>
              <span aria-hidden="true" className="text-[#C9A44C]">
                ·
              </span>
              <span>Sarlahi, Nepal</span>
            </div>

            <h1 className="font-display font-bold tracking-tight text-[#15201B] leading-[1.03] text-[clamp(2.75rem,5.4vw,4.75rem)] text-balance">
              Commercial design that makes brands{' '}
              <span className="gold-text-highlight italic font-semibold">unforgettable.</span>
            </h1>

            <p className="text-base sm:text-lg text-[#15201B]/78 leading-relaxed max-w-xl">
              Luxury <span className="text-mark-gold font-medium text-[#15201B]">campaign posters</span>,{' '}
              <span className="text-mark-gold font-medium text-[#15201B]">AI commercial videos</span>,{' '}
              distinctive brand identities, and bespoke{' '}
              <span className="text-mark-gold font-medium text-[#15201B]">business &amp; hotel websites</span>{' '}
              crafted personally from concept to final delivery.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <a
                href="#poster-showcase"
                className="inline-flex items-center justify-center gap-2.5 min-h-[50px] px-7 py-3 rounded-lg bg-[#1F4D3A] text-[#F6F0E1] text-sm sm:text-base font-semibold hover:bg-[#122E22] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4D3A]"
              >
                <span>Explore Poster Gallery</span>
                <ArrowRight className="w-4 h-4 text-[#E6CA7E]" aria-hidden="true" />
              </a>

              <a
                href="#portfolio"
                className="inline-flex items-center justify-center gap-2.5 min-h-[50px] px-6 py-3 rounded-lg border border-[#1F4D3A]/25 bg-[#FCF9F1] text-[#15201B] text-sm sm:text-base font-semibold hover:border-[#C9A44C] hover:bg-[#ECE3CE]/60 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C681B]"
              >
                <Play className="w-4 h-4 fill-current text-[#8C681B]" aria-hidden="true" />
                <span>Watch Reels</span>
              </a>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm font-medium text-[#15201B]/70">
              <a
                href="#website-designs"
                className="hover:text-[#1F4D3A] underline decoration-[#C9A44C]/65 underline-offset-4 transition-colors"
              >
                Business vs. Hotel Websites
              </a>
              <span aria-hidden="true" className="text-[#C9A44C]">
                ·
              </span>
              <a
                href="#order"
                className="hover:text-[#1F4D3A] underline decoration-[#C9A44C]/65 underline-offset-4 transition-colors"
              >
                Start an Order
              </a>
              <span aria-hidden="true" className="text-[#C9A44C]">
                ·
              </span>
              <a
                href="#track-order"
                className="hover:text-[#1F4D3A] underline decoration-[#C9A44C]/65 underline-offset-4 transition-colors"
              >
                Track Order
              </a>
              <span aria-hidden="true" className="text-[#C9A44C]">
                ·
              </span>
              <a
                href="#reviews"
                className="hover:text-[#1F4D3A] underline decoration-[#C9A44C]/65 underline-offset-4 transition-colors"
              >
                Reviews
              </a>
            </div>
          </motion.div>

          {/* Right Focal Visual Column: Flagship Supplied Poster Composition */}
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6"
          >
            <div className="relative rounded-2xl bg-[#122E22] border border-[#C9A44C]/40 p-4 sm:p-6 shadow-[0_28px_70px_-24px_rgba(18,46,34,0.38)]">
              <div className="grid grid-cols-12 gap-3.5 sm:gap-5 items-center">
                {/* Primary Hero Poster: The Himalayan Grand (4:5 uncropped) */}
                <a
                  href="#poster-showcase"
                  className="col-span-7 block aspect-[4/5] rounded-xl overflow-hidden border border-[#C9A44C]/35 bg-[#0D2118] group"
                >
                  {!imgError ? (
                    <img
                      src="/assets/posters/poster_hotel_himalayan_grand.jpg"
                      alt="The Himalayan Grand luxury resort poster design by Shubham Digital Studio"
                      className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.02]"
                      referrerPolicy="no-referrer"
                      onError={() => setImgError(true)}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center p-6 text-center text-[#F6F0E1]">
                      <span className="font-display text-xl font-bold">The Himalayan Grand</span>
                    </div>
                  )}
                </a>

                {/* Paired Secondary Posters Stack (Uncropped 4:5) */}
                <div className="col-span-5 flex flex-col gap-3.5 sm:gap-5">
                  <a
                    href="#poster-showcase"
                    className="block aspect-[4/5] rounded-xl overflow-hidden border border-[#C9A44C]/30 bg-[#161411] group"
                  >
                    <img
                      src="/assets/posters/poster_perfume_prestige.jpg"
                      alt="Prestige Eau De Parfum commercial poster"
                      className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
                      referrerPolicy="no-referrer"
                    />
                  </a>
                  <a
                    href="#poster-showcase"
                    className="block aspect-[4/5] rounded-xl overflow-hidden border border-[#C9A44C]/30 bg-[#3B0B15] group"
                  >
                    <img
                      src="/assets/posters/poster_jewellery_gold.jpg"
                      alt="Timeless 22K gold jewellery editorial poster"
                      className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-[1.03]"
                      referrerPolicy="no-referrer"
                    />
                  </a>
                </div>
              </div>

              {/* Quiet Editorial Caption Row */}
              <div className="mt-4 pt-3.5 border-t border-[#F6F0E1]/12 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3 min-w-0">
                  <img
                    src={LOGO_PATH}
                    alt="Shubham Digital Studio"
                    className="w-8 h-8 rounded bg-[#F6F0E1] p-0.5 object-contain shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <p className="text-xs sm:text-sm text-[#F6F0E1]/88 font-medium truncate">
                    Featured Poster Showcase · 5 Industries
                  </p>
                </div>
                <a
                  href="#poster-showcase"
                  className="text-xs font-semibold text-[#E6CA7E] hover:underline whitespace-nowrap shrink-0"
                >
                  View All 5
                </a>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Clean Horizontal Discipline Strip (full-width below 2-col split) */}
        <div className="mt-14 pt-8 border-t border-[#1F4D3A]/14 grid grid-cols-2 lg:grid-cols-4 gap-6">
          <div>
            <p className="text-xs font-medium text-[#8C681B] mb-1">01. Campaign Posters</p>
            <p className="font-display text-lg font-bold text-[#15201B]">Hotel, Luxury &amp; Retail</p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#8C681B] mb-1">02. AI Motion</p>
            <p className="font-display text-lg font-bold text-[#15201B]">10s &amp; 30s Commercial Reels</p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#8C681B] mb-1">03. Digital Flagships</p>
            <p className="font-display text-lg font-bold text-[#15201B]">Business &amp; Hotel Websites</p>
          </div>
          <div>
            <p className="text-xs font-medium text-[#8C681B] mb-1">04. Brand Identity</p>
            <p className="font-display text-lg font-bold text-[#15201B]">Custom Logos &amp; Marks</p>
          </div>
        </div>
      </div>
    </section>
  );
}
