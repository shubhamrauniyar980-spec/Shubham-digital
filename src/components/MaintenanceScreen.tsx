import { Lock, MessageCircle, Sparkles } from 'lucide-react';
import { OWNER_WHATSAPP } from '../config/studioConfig';
import { LOGO_PATH } from '../data/studioData';

interface MaintenanceScreenProps {
  onOpenAdminLogin: () => void;
}

export function MaintenanceScreen({ onOpenAdminLogin }: MaintenanceScreenProps) {
  const whatsappUrl = `https://wa.me/${OWNER_WHATSAPP}?text=${encodeURIComponent(
    'Hello Shubham Digital Studio, I saw the website upgrade notice and would like to connect regarding a project.'
  )}`;

  return (
    <div className="min-h-screen bg-[#122E22] text-[#F6F0E1] flex flex-col justify-between relative overflow-hidden">
      {/* Subtle Champagne Architectural Hairline Background */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(201,164,76,0.16),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(31,77,58,0.8),transparent_60%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#C9A44C]/65 to-transparent"
      />

      {/* Minimal Brand Top Row */}
      <header className="relative z-10 max-w-[1440px] w-full mx-auto px-6 sm:px-10 py-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-[#F6F0E1] p-1 shrink-0 border border-[#C9A44C]/50">
            <img
              src={LOGO_PATH}
              alt="Shubham Digital Studio"
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
            />
          </div>
          <span className="font-display text-base sm:text-lg font-semibold tracking-tight text-[#F6F0E1] truncate">
            Shubham Digital Studio
          </span>
        </div>

        <button
          type="button"
          onClick={onOpenAdminLogin}
          className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-lg border border-[#C9A44C]/45 text-xs sm:text-sm font-medium text-[#E6CA7E] hover:bg-[#C9A44C]/15 hover:border-[#E6CA7E] transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Lock className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Owner Login</span>
        </button>
      </header>

      {/* Main Centered Maintenance Statement */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-6 sm:px-10 py-12">
        <div className="w-full max-w-2xl text-center space-y-8">
          <div className="mx-auto w-24 h-24 sm:w-28 sm:h-28 rounded-2xl bg-[#F6F0E1] p-2.5 border border-[#C9A44C]/60 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.55)]">
            <img
              src={LOGO_PATH}
              alt="Shubham Digital Studio emblem"
              className="w-full h-full object-contain"
              referrerPolicy="no-referrer"
            />
          </div>

          <div className="space-y-4">
            <p className="inline-flex items-center gap-2 text-xs font-medium tracking-wider uppercase text-[#E6CA7E]">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Temporary Maintenance</span>
            </p>

            <h1 className="font-display text-3xl sm:text-5xl lg:text-[3.5rem] font-bold tracking-tight leading-[1.12] text-[#F6F0E1] text-balance">
              We&rsquo;re Upgrading Our Experience.{' '}
              <span className="gold-text-on-dark italic font-semibold">We&rsquo;ll Be Back Soon.</span>
            </h1>

            <p className="text-sm sm:text-base text-[#F6F0E1]/78 leading-relaxed max-w-lg mx-auto">
              Shubham Digital Studio is refreshing its visual portfolio and client experience. All
              existing projects, inquiries, and studio records remain safe.
            </p>
          </div>

          <div className="w-24 h-px mx-auto bg-gradient-to-r from-transparent via-[#C9A44C]/70 to-transparent" />

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 min-h-[48px] px-7 py-3 rounded-lg bg-[#C9A44C] text-[#122E22] text-sm font-semibold hover:bg-[#E6CA7E] transition-colors whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Contact on WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={onOpenAdminLogin}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-3 rounded-lg border border-[#F6F0E1]/25 text-[#F6F0E1] text-sm font-medium hover:border-[#C9A44C] hover:text-[#E6CA7E] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Lock className="w-4 h-4" aria-hidden="true" />
              <span>Owner / Admin Login</span>
            </button>
          </div>
        </div>
      </main>

      {/* Quiet Footer */}
      <footer className="relative z-10 max-w-[1440px] w-full mx-auto px-6 sm:px-10 py-6 border-t border-[#F6F0E1]/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#F6F0E1]/58">
        <span>© {new Date().getFullYear()} Shubham Digital Studio · Sarlahi, Nepal</span>
        <span>Private owner preview active · Public launch pending authorization</span>
      </footer>
    </div>
  );
}
