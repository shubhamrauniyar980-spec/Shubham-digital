import { useRef } from 'react';
import { Upload } from 'lucide-react';
import { LOGO_PATH, STUDIO_EMAIL } from '../data/studioData';

interface AboutSectionProps {
  userEmail?: string | null;
  onPreviewIntroFile?: (fileUrl: string) => void;
}

export function AboutSection({ userEmail, onPreviewIntroFile }: AboutSectionProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const isOwner = userEmail === STUDIO_EMAIL;

  return (
    <section id="about" className="py-16 sm:py-24 border-t border-[#1F4D3A]/12 bg-[#ECE3CE]/65">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Brand Logo Frame */}
          <div className="lg:col-span-5">
            <div className="bg-[#FCF9F1] border border-[#C9A44C]/35 rounded-3xl p-8 sm:p-10 flex flex-col items-center text-center shadow-[0_20px_50px_-24px_rgba(18,46,34,0.2)]">
              <img
                src={LOGO_PATH}
                alt="Shubham Digital Studio"
                className="w-56 h-56 sm:w-64 sm:h-64 object-contain"
                referrerPolicy="no-referrer"
              />
              <div className="mt-6 pt-5 border-t border-[#1F4D3A]/12 w-full flex items-center justify-between text-xs text-[#15201B]/68">
                <span>Sarlahi, Nepal</span>
                <span aria-hidden="true">·</span>
                <span>Idea to Delivery</span>
              </div>
            </div>
          </div>

          {/* Founder Statement & Process */}
          <div className="lg:col-span-7">
            <p className="text-xs font-mono font-semibold text-[#8C681B] mb-3">About Me</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#122E22] text-balance mb-6">
              Personal creative direction,{' '}
              <span className="gold-text-highlight">handled end to end.</span>
            </h2>

            <blockquote className="text-lg sm:text-xl text-[#122E22] leading-relaxed font-medium mb-8 bg-[#FCF9F1] border border-[#C9A44C]/45 rounded-2xl p-6 sm:p-7 shadow-[0_14px_34px_-22px_rgba(31,77,58,0.25)]">
              &ldquo;I&rsquo;m Shubham, founder of{' '}
              <span className="text-mark-gold font-bold">Shubham Digital Studio</span> in Sarlahi,
              Nepal. I create AI videos, designs and websites, and handle your project from{' '}
              <span className="text-mark-gold font-bold">idea to delivery</span>.&rdquo;
            </blockquote>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div className="bg-[#FCF9F1] border border-[#1F4D3A]/12 rounded-2xl p-5">
                <p className="font-mono text-xs font-semibold text-[#8C681B] mb-2">01. Idea</p>
                <p className="font-display text-base font-bold text-[#122E22] mb-1">
                  Brief &amp; Scope
                </p>
                <p className="text-xs sm:text-sm text-[#15201B]/72 leading-relaxed">
                  Share your goals, dimensions, and timeline via the order form and WhatsApp.
                </p>
              </div>

              <div className="bg-[#FCF9F1] border border-[#1F4D3A]/12 rounded-2xl p-5">
                <p className="font-mono text-xs font-semibold text-[#8C681B] mb-2">02. Craft</p>
                <p className="font-display text-base font-bold text-[#122E22] mb-1">
                  Production &amp; Review
                </p>
                <p className="text-xs sm:text-sm text-[#15201B]/72 leading-relaxed">
                  Your AI video, poster, logo, or website is crafted and refined directly with you.
                </p>
              </div>

              <div className="bg-[#FCF9F1] border border-[#1F4D3A]/12 rounded-2xl p-5">
                <p className="font-mono text-xs font-semibold text-[#8C681B] mb-2">03. Delivery</p>
                <p className="font-display text-base font-bold text-[#122E22] mb-1">
                  Ready to Launch
                </p>
                <p className="text-xs sm:text-sm text-[#15201B]/72 leading-relaxed">
                  Final print, social, or web-ready files delivered cleanly on schedule.
                </p>
              </div>
            </div>

            {isOwner && onPreviewIntroFile && (
              <div className="mt-6 pt-5 border-t border-[#1F4D3A]/12 flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs text-[#15201B]/70">
                  Studio Owner Tool: Preview how an uploaded intro video plays (muted, uncropped,
                  with Skip).
                </span>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="video/mp4,video/webm,video/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const url = URL.createObjectURL(file);
                      onPreviewIntroFile(url);
                    }
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-lg border border-[#1F4D3A]/20 bg-[#FCF9F1] text-xs font-semibold text-[#122E22] hover:border-[#C9A44C] transition-colors cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Test Intro Video</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
