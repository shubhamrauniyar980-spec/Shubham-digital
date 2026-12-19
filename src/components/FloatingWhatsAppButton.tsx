import { MessageCircle } from 'lucide-react';
import { UI_COPY, type AppLanguage } from '../i18n/translations';
import { buildWhatsAppUrl } from '../lib/orderHelpers';

interface FloatingWhatsAppButtonProps {
  whatsappNumber: string;
  language: AppLanguage;
  message?: string;
}

export function FloatingWhatsAppButton({
  whatsappNumber,
  language,
  message,
}: FloatingWhatsAppButtonProps) {
  const copy = UI_COPY[language];
  const href = buildWhatsAppUrl(whatsappNumber, message || copy.whatsappDefaultGreeting);

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={copy.whatsappFloatLabel}
      className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 group inline-flex items-center gap-2.5 min-h-[52px] px-4 sm:px-5 rounded-full bg-[#102F25] text-[#F6F0E1] border-2 border-[#D4AF37] shadow-[0_14px_34px_-10px_rgba(16,47,37,0.65)] hover:bg-[#1F4D3A] hover:scale-[1.03] transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF37]"
    >
      <span className="relative flex items-center justify-center">
        <MessageCircle className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />
        <span
          aria-hidden="true"
          className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#82DD13] ring-2 ring-[#102F25]"
        />
      </span>
      <span className="text-xs sm:text-sm font-bold tracking-wide text-[#F6F0E1] whitespace-nowrap">
        {copy.whatsappFloatTooltip}
      </span>
    </a>
  );
}
