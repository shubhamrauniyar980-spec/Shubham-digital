import { useState } from 'react';
import { ChevronDown, Download, MessageCircle } from 'lucide-react';
import { LOGO_PATH, STUDIO_FAQS, WHATSAPP_NUMBER } from '../data/studioData';
import { UI_COPY, type AppLanguage } from '../i18n/translations';

export function FaqSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="py-16 sm:py-24 border-t border-[#1F4D3A]/12 bg-[#FCF9F1]">
      <div className="max-w-[960px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="mb-10">
          <p className="text-xs font-mono font-semibold text-[#8C681B] mb-2">FAQ</p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#122E22] text-balance">
            Common questions <span className="gold-text-highlight">before ordering.</span>
          </h2>
        </div>

        <div className="space-y-3">
          {STUDIO_FAQS.map((faq, idx) => {
            const isOpen = openIndex === idx;
            return (
              <div
                key={faq.question}
                className="bg-[#F6F0E1] border border-[#1F4D3A]/12 rounded-2xl overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full min-h-[56px] px-6 py-4 text-left flex items-center justify-between gap-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1F4D3A]"
                >
                  <span className="font-display text-base sm:text-lg font-semibold text-[#122E22]">
                    {faq.question}
                  </span>
                  <ChevronDown
                    className={`w-5 h-5 text-[#8C681B] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
                {isOpen && (
                  <div className="px-6 pb-5 pt-1 text-sm sm:text-base text-[#15201B]/78 leading-relaxed border-t border-[#1F4D3A]/10">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

interface FooterProps {
  language?: AppLanguage;
  canInstallApp?: boolean;
  onInstallAppClick?: () => void;
}

export function Footer({
  language = 'en',
  canInstallApp = false,
  onInstallAppClick,
}: FooterProps) {
  const whatsappDirectUrl = `https://wa.me/${WHATSAPP_NUMBER}`;
  const copy = UI_COPY[language];

  return (
    <footer className="border-t border-[#C9A44C]/30 bg-[#122E22] text-[#F6F0E1] py-14 sm:py-16">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-10 border-b border-[#F6F0E1]/12">
          <div className="flex items-center gap-4">
            <div className="bg-[#F6F0E1] rounded-xl p-1.5 shrink-0 border border-[#C9A44C]/45">
              <img
                src={LOGO_PATH}
                alt="Shubham Digital Studio"
                className="w-12 h-12 object-contain"
                referrerPolicy="no-referrer"
              />
            </div>
            <div>
              <p className="font-display text-lg font-bold tracking-tight text-[#F6F0E1]">
                SHUBHAM DIGITAL STUDIO
              </p>
              <p className="text-xs sm:text-sm text-[#F6F0E1]/72">
                Sarlahi, Nepal · AI Videos, Designs &amp; Websites
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm text-[#F6F0E1]/78">
            <a href="#poster-showcase" className="hover:text-[#E6CA7E] transition-colors">
              Posters
            </a>
            <a href="#services" className="hover:text-[#E6CA7E] transition-colors">
              {copy.navServices}
            </a>
            <a href="#website-designs" className="hover:text-[#E6CA7E] transition-colors">
              {copy.navWebDesigns}
            </a>
            <a href="#portfolio" className="hover:text-[#E6CA7E] transition-colors">
              {copy.navPortfolio}
            </a>
            <a href="#pricing" className="hover:text-[#E6CA7E] transition-colors">
              {copy.navPricing}
            </a>
            <a href="#order" className="hover:text-[#E6CA7E] transition-colors">
              Order Form
            </a>
            <a href="#track-order" className="hover:text-[#E6CA7E] transition-colors">
              {copy.navTrackOrder}
            </a>
            <a href="#reviews" className="hover:text-[#E6CA7E] transition-colors">
              {copy.navReviews}
            </a>
            <a href="#about" className="hover:text-[#E6CA7E] transition-colors">
              {copy.navAbout}
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {canInstallApp && onInstallAppClick && (
              <button
                type="button"
                onClick={onInstallAppClick}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-lg border border-[#C9A44C]/50 text-[#E6CA7E] text-xs sm:text-sm font-semibold hover:bg-[#C9A44C]/15 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-4 h-4" aria-hidden="true" />
                <span>{copy.installAppBtn}</span>
              </button>
            )}

            <a
              href={whatsappDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[#C9A44C] text-[#122E22] text-sm font-semibold hover:bg-[#E6CA7E] transition-colors whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Message on WhatsApp</span>
            </a>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs text-[#F6F0E1]/60">
          <p>© {new Date().getFullYear()} Shubham Digital Studio. Sarlahi, Nepal.</p>
          <p>WhatsApp messages only · Prices in NPR · Domain &amp; hosting extra for websites.</p>
        </div>
      </div>
    </footer>
  );
}
