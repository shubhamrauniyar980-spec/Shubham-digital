import { Check, Plus } from 'lucide-react';
import { STUDIO_SERVICES, type ServiceId } from '../data/studioData';

interface PricingSectionProps {
  selectedIds: ServiceId[];
  onToggleOrAddService: (serviceId: ServiceId) => void;
}

export function PricingSection({
  selectedIds,
  onToggleOrAddService,
}: PricingSectionProps) {
  return (
    <section id="pricing" className="py-16 sm:py-24 border-t border-[#1F4D3A]/12 bg-[#F6F0E1]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-mono font-semibold text-[#8C681B] mb-2">Price List (NPR)</p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#122E22] text-balance">
              Transparent rates in <span className="gold-text-highlight">Nepalese Rupees.</span>
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#15201B]/78 max-w-md leading-relaxed">
            <span className="text-mark-gold font-medium text-[#122E22]">
              Final price depends on project details.
            </span>{' '}
            Domain and hosting for websites are extra.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {STUDIO_SERVICES.map((service) => {
            const isSelected = selectedIds.includes(service.id);

            return (
              <div
                key={service.id}
                className={`rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-6 border transition-all ${
                  isSelected
                    ? 'bg-[#FCF9F1] border-[#C9A44C] shadow-[0_16px_40px_-20px_rgba(31,77,58,0.28)]'
                    : 'bg-[#FCF9F1] border-[#1F4D3A]/12 hover:border-[#C9A44C]/70'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <span className="font-mono text-xs text-[#8C681B] font-bold">
                      {service.index}
                    </span>
                    {service.extraNote && (
                      <span className="text-xs text-[#15201B]/65">{service.extraNote}</span>
                    )}
                  </div>

                  <h3 className="font-display text-xl font-bold text-[#122E22] mb-1">
                    {service.shortName}
                  </h3>
                  <p className="font-mono text-2xl sm:text-[26px] font-bold gold-text-highlight tabular-nums tracking-tight mb-4">
                    {service.priceLabel}
                  </p>

                  <p className="text-sm text-[#15201B]/75 leading-relaxed mb-5">
                    {service.tagline}
                  </p>

                  <div className="pt-4 border-t border-[#1F4D3A]/10">
                    <p className="text-xs font-semibold text-[#122E22]/85 mb-2.5">
                      Includes:
                    </p>
                    <ul className="space-y-2 text-xs sm:text-sm text-[#15201B]/78">
                      {service.includes.map((inc) => (
                        <li key={inc} className="flex items-start gap-2">
                          <Check
                            className="w-4 h-4 text-[#8C681B] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{inc}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleOrAddService(service.id)}
                  className={`w-full min-h-[44px] px-4 py-2.5 rounded-lg text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap ${
                    isSelected
                      ? 'bg-[#C9A44C] text-[#122E22] font-bold hover:bg-[#E6CA7E]'
                      : 'bg-[#1F4D3A] text-[#F6F0E1] hover:bg-[#122E22]'
                  }`}
                >
                  {isSelected ? (
                    <>
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>Selected in Order Form</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" aria-hidden="true" />
                      <span>Add to Order</span>
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>

        <div className="mt-8 bg-[#FCF9F1] border border-[#1F4D3A]/12 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <p className="text-sm text-[#15201B]/82 leading-relaxed">
            <strong className="font-semibold text-[#122E22]">Pricing Note:</strong> Final price
            depends on project details, complexity, and custom assets. For Business Websites and
            Hotel Websites, domain registration and hosting are billed separately.
          </p>
          <a
            href="#order"
            className="inline-flex items-center justify-center min-h-[42px] px-5 py-2 rounded-lg bg-[#F6F0E1] border border-[#1F4D3A]/20 text-sm font-semibold text-[#122E22] hover:border-[#C9A44C] hover:text-[#1F4D3A] transition-colors whitespace-nowrap shrink-0"
          >
            Estimate Your Order
          </a>
        </div>
      </div>
    </section>
  );
}
