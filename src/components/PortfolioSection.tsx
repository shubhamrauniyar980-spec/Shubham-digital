import { useState } from 'react';
import { motion } from 'motion/react';
import { Film, Play, Shield } from 'lucide-react';
import { PORTFOLIO_PLAYLIST } from '../data/studioData';

export function PortfolioSection() {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeVideo = PORTFOLIO_PLAYLIST[activeIndex];

  return (
    <section id="portfolio" className="py-16 sm:py-24 border-t border-[#1F4D3A]/12 bg-[#F6F0E1]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#8C681B] mb-2.5">
              Video Showreel Playlist
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#15201B] text-balance leading-[1.1]">
              Watch selected studio{' '}
              <span className="gold-text-highlight italic font-semibold">motion reels.</span>
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#15201B]/75 max-w-md leading-relaxed">
            Tap any numbered video in the playlist to play it{' '}
            <span className="text-mark-gold font-medium text-[#15201B]">directly inside</span> the
            studio player.
          </p>
        </div>

        {/* Wide side-by-side on laptop/desktop, stacked player + list below on phone */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Main Single Player */}
          <div className="lg:col-span-7 xl:col-span-8 flex flex-col">
            <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-[#122E22] border border-[#C9A44C]/40 shadow-[0_22px_56px_-20px_rgba(18,46,34,0.34)]">
              <iframe
                key={activeVideo.previewUrl}
                src={activeVideo.previewUrl}
                title={`${activeVideo.number}. ${activeVideo.title}`}
                allow="autoplay; fullscreen"
                allowFullScreen
                className="w-full h-full border-0"
              />

              {/* Non-clickable-through overlay covering Google Drive's top-right pop-out button */}
              <div
                aria-hidden="true"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onMouseDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onPointerDown={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                }}
                onTouchStart={(e) => {
                  e.stopPropagation();
                }}
                className="absolute top-0 right-0 z-20 w-24 h-16 pointer-events-auto cursor-default select-none bg-gradient-to-bl from-[#122E22] via-[#122E22]/95 to-transparent flex items-start justify-end p-2.5"
              >
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#1F4D3A] border border-[#C9A44C]/40 text-[10px] font-mono text-[#E6CA7E] tracking-wide">
                  <Shield className="w-3 h-3" />
                  <span>SDS</span>
                </span>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 px-1">
              <div className="flex items-center gap-3">
                <span className="font-mono text-sm font-semibold text-[#8C681B] tabular-nums">
                  {activeVideo.number}
                </span>
                <span aria-hidden="true" className="text-[#15201B]/25">
                  /
                </span>
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#15201B]">
                  {activeVideo.title}
                </h3>
              </div>
              <span className="text-xs sm:text-sm text-[#15201B]/65 flex items-center gap-1.5">
                <Film className="w-4 h-4 text-[#8C681B]" aria-hidden="true" />
                <span>{activeVideo.category}</span>
              </span>
            </div>
          </div>

          {/* Numbered Playlist of 5 Videos */}
          <div className="lg:col-span-5 xl:col-span-4 bg-[#FCF9F1] border border-[#1F4D3A]/14 rounded-xl p-4 sm:p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#1F4D3A]/12">
                <span className="font-display text-base font-bold text-[#15201B]">
                  Studio Playlist
                </span>
                <span className="font-mono text-xs text-[#15201B]/60 tabular-nums">
                  5 Videos
                </span>
              </div>

              <ol className="space-y-2.5">
                {PORTFOLIO_PLAYLIST.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <li key={item.previewUrl}>
                      <motion.button
                        type="button"
                        onClick={() => setActiveIndex(idx)}
                        whileTap={{ scale: 0.99 }}
                        aria-current={isActive ? 'true' : undefined}
                        className={`w-full text-left min-h-[56px] p-3.5 rounded-lg border transition-colors flex items-center justify-between gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4D3A] ${
                          isActive
                            ? 'bg-[#1F4D3A] text-[#F6F0E1] border-[#1F4D3A]'
                            : 'bg-[#F6F0E1] text-[#15201B] border-[#1F4D3A]/12 hover:border-[#C9A44C]'
                        }`}
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <span
                            className={`font-mono text-sm font-semibold tabular-nums shrink-0 ${
                              isActive ? 'text-[#E6CA7E]' : 'text-[#8C681B]'
                            }`}
                          >
                            {item.number}
                          </span>
                          <div className="min-w-0">
                            <p className="font-display text-sm sm:text-base font-semibold truncate">
                              {item.title}
                            </p>
                            <p
                              className={`text-xs truncate ${
                                isActive ? 'text-[#F6F0E1]/75' : 'text-[#15201B]/60'
                              }`}
                            >
                              {item.category}
                            </p>
                          </div>
                        </div>

                        <span
                          className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                            isActive
                              ? 'bg-[#C9A44C] text-[#122E22]'
                              : 'bg-[#1F4D3A]/8 text-[#1F4D3A]'
                          }`}
                        >
                          <Play className="w-4 h-4 fill-current ml-0.5" aria-hidden="true" />
                        </span>
                      </motion.button>
                    </li>
                  );
                })}
              </ol>
            </div>

            <p className="mt-4 pt-3 border-t border-[#1F4D3A]/10 text-xs text-[#15201B]/62 leading-relaxed">
              Playing inside Shubham Digital Studio. Select any reel to switch immediately.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
