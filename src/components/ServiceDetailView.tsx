import { ArrowLeft, ArrowUpRight, CheckCircle2, MessageCircle, ShieldCheck } from 'lucide-react';
import {
  getCategoryById,
  getLocalizedCategoryLabel,
  getLocalizedServiceShortDesc,
  getLocalizedServiceSuitable,
  getLocalizedServiceTitle,
  type CatalogServiceItem,
} from '../data/catalogData';
import { UI_COPY, type AppLanguage } from '../i18n/translations';
import { buildWhatsAppUrl } from '../lib/orderHelpers';

interface ServiceDetailViewProps {
  service: CatalogServiceItem;
  language: AppLanguage;
  whatsappNumber: string;
  onBack: () => void;
  onOrderNow: (service: CatalogServiceItem) => void;
}

export function ServiceDetailView({
  service,
  language,
  whatsappNumber,
  onBack,
  onOrderNow,
}: ServiceDetailViewProps) {
  const copy = UI_COPY[language];
  const category = getCategoryById(service.category);
  const title = getLocalizedServiceTitle(service, language);
  const shortDesc = getLocalizedServiceShortDesc(service, language);
  const suitable = getLocalizedServiceSuitable(service, language);

  const isPosterRatio = service.aspectHint === '4:5';
  const waMessage = `Hello Shubham Digital Studio, I would like to inquire about "${title}" (${service.priceLabel || copy.servicePriceOnRequest}).`;
  const waUrl = buildWhatsAppUrl(whatsappNumber, waMessage);

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-xl bg-[#FCF9F1] border border-[#1F4D3A]/15 text-xs sm:text-sm font-semibold text-[#102F25] hover:border-[#D4AF37] transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4 text-[#1F4D3A]" aria-hidden="true" />
        <span>{copy.serviceDetailBack}</span>
      </button>

      <div className="rounded-3xl bg-[#FCF9F1] border border-[#1F4D3A]/15 overflow-hidden shadow-[0_20px_50px_-24px_rgba(16,47,37,0.2)] grid grid-cols-1 lg:grid-cols-12">
        {/* Sharp Uncropped Visual Panel */}
        <div
          className={`lg:col-span-5 bg-[#102F25] flex items-center justify-center p-5 sm:p-7 ${
            isPosterRatio ? '' : 'lg:p-6'
          }`}
        >
          <div
            className={`w-full overflow-hidden rounded-2xl border border-[#D4AF37]/35 bg-[#0A2019] shadow-xl ${
              isPosterRatio ? 'max-w-[380px] aspect-[4/5]' : 'aspect-[16/10]'
            }`}
          >
            <img
              src={service.imageUrl}
              alt={title}
              className={`w-full h-full ${isPosterRatio ? 'object-contain' : 'object-cover'}`}
              referrerPolicy="no-referrer"
            />
          </div>
        </div>

        {/* Service Details Column */}
        <div className="lg:col-span-7 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-7">
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              {category && (
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#8A6A12]">
                  {category.code}. {getLocalizedCategoryLabel(category, language)}
                </span>
              )}
              <span className="inline-flex items-center px-3 py-1 rounded-lg bg-[#1F4D3A]/10 border border-[#D4AF37]/40 font-mono text-sm font-bold text-[#102F25] tabular-nums">
                {service.priceLabel || copy.servicePriceOnRequest}
              </span>
            </div>

            <div>
              <h1 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold text-[#102F25] tracking-tight">
                {title}
              </h1>
              <p className="mt-2.5 text-sm sm:text-base text-[#1F4D3A]/85 leading-relaxed">
                {shortDesc}
              </p>
            </div>

            {service.fullDescription && service.fullDescription !== shortDesc && (
              <p className="text-sm text-[#102F25]/80 leading-relaxed bg-[#F6F0E1] border border-[#1F4D3A]/10 rounded-2xl p-4 sm:p-5">
                {service.fullDescription}
              </p>
            )}

            {/* Deliverables Checklist */}
            {service.features.length > 0 && (
              <div className="space-y-3">
                <h2 className="font-display text-base font-bold text-[#102F25]">
                  {copy.serviceFeaturesTitle}
                </h2>
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {service.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2.5 text-xs sm:text-sm text-[#102F25]/85"
                    >
                      <CheckCircle2
                        className="w-4 h-4 text-[#1F4D3A] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {suitable && (
              <div className="pt-3 border-t border-[#1F4D3A]/12">
                <p className="text-xs font-mono font-bold uppercase tracking-wider text-[#8A6A12] mb-1">
                  {copy.serviceSuitableForTitle}
                </p>
                <p className="text-sm text-[#102F25]/80">{suitable}</p>
              </div>
            )}
          </div>

          <div className="space-y-4 pt-5 border-t border-[#1F4D3A]/12">
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={!service.enabled}
                onClick={() => onOrderNow(service)}
                className="flex-1 sm:flex-none min-h-[48px] px-7 py-3 rounded-xl bg-[#1F4D3A] text-[#F6F0E1] text-sm font-bold hover:bg-[#102F25] border border-[#D4AF37]/50 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <span>{copy.orderNowBtn}</span>
                <ArrowUpRight className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
              </button>

              <a
                href={waUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 sm:flex-none min-h-[48px] px-6 py-3 rounded-xl bg-[#F6F0E1] text-[#102F25] border border-[#1F4D3A]/25 hover:border-[#D4AF37] text-sm font-bold transition-colors inline-flex items-center justify-center gap-2"
              >
                <MessageCircle className="w-4 h-4 text-[#1F4D3A]" aria-hidden="true" />
                <span>{copy.askOnWhatsappBtn}</span>
              </a>
            </div>

            {!service.enabled ? (
              <p className="text-xs font-semibold text-[#991B1B]">{copy.serviceDisabledNotice}</p>
            ) : (
              <p className="text-xs text-[#1F4D3A]/72 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                <span>{copy.serviceDeliveryNote}</span>
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
