import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowUpRight } from 'lucide-react';
import { STUDIO_SERVICES, type ServiceId } from '../data/studioData';

interface ServicesSectionProps {
  onSelectService: (serviceId: ServiceId) => void;
}

export function ServicesSection({ onSelectService }: ServicesSectionProps) {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  return (
    <section id="services" className="py-16 sm:py-24 border-t border-[#1F4D3A]/12 bg-[#F6F0E1]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider uppercase text-[#8C681B] mb-2.5">
              Studio Capabilities
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#15201B] text-balance leading-[1.1]">
              From concept to{' '}
              <span className="gold-text-highlight italic font-semibold">creative delivery.</span>
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#15201B]/75 max-w-md leading-relaxed">
            Every project is handled personally—combining{' '}
            <span className="text-mark-gold font-medium text-[#15201B]">modern AI video workflows</span>,
            luxury graphic design, and responsive web engineering.
          </p>
        </div>

        {/* Clean 2/3 Responsive Editorial Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7">
          {STUDIO_SERVICES.map((service, idx) => {
            const imgFailed = service.image ? failedImages[service.id] : true;
            const isPosterVisual = Boolean(service.image?.includes('/assets/posters/'));

            return (
              <motion.article
                key={service.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{ duration: 0.4, delay: idx * 0.04, ease: [0.16, 1, 0.3, 1] }}
                className="group bg-[#FCF9F1] border border-[#1F4D3A]/14 hover:border-[#C9A44C]/70 rounded-xl overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 shadow-[0_14px_36px_-22px_rgba(18,46,34,0.18)]"
              >
                {service.image && (
                  <div
                    className={`relative aspect-[4/3] w-full overflow-hidden border-b border-[#C9A44C]/25 ${
                      isPosterVisual ? 'bg-[#122E22] p-3' : 'bg-[#122E22]'
                    }`}
                  >
                    {!imgFailed ? (
                      <img
                        src={service.image}
                        alt={service.name}
                        loading="lazy"
                        className={`w-full h-full transition-transform duration-500 group-hover:scale-[1.03] ${
                          isPosterVisual ? 'object-contain rounded' : 'object-cover'
                        }`}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setFailedImages((prev) => ({ ...prev, [service.id]: true }))
                        }
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#1F4D3A] to-[#122E22] flex items-center justify-center p-6">
                        <span className="font-display text-lg font-bold text-[#F6F0E1]/85">
                          {service.name}
                        </span>
                      </div>
                    )}
                  </div>
                )}

                <div className="p-6 flex-1 flex flex-col justify-between gap-5">
                  <div>
                    <div className="flex items-center justify-between gap-3 mb-2.5">
                      <span className="text-xs font-semibold text-[#1F4D3A]">
                        {service.index}. {service.shortName}
                      </span>
                      <span className="font-mono text-xs font-semibold text-[#8C681B] tabular-nums">
                        {service.priceLabel}
                      </span>
                    </div>

                    <h3 className="font-display text-2xl font-bold text-[#15201B] mb-2 group-hover:text-[#1F4D3A] transition-colors">
                      {service.name}
                    </h3>
                    <p className="text-sm text-[#15201B]/74 leading-relaxed mb-4">
                      {service.tagline}
                    </p>

                    <ul className="space-y-1.5 text-xs sm:text-sm text-[#15201B]/75">
                      {service.includes.slice(0, 3).map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="text-[#8C681B] font-bold" aria-hidden="true">
                            —
                          </span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-[#1F4D3A]/10 flex items-center justify-between gap-4">
                    <span className="text-xs text-[#15201B]/60">
                      {service.extraNote ?? 'Tailored to your brief'}
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectService(service.id)}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-lg bg-[#1F4D3A] text-[#F6F0E1] text-xs sm:text-sm font-semibold hover:bg-[#122E22] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <span>Select Service</span>
                      <ArrowUpRight className="w-4 h-4 text-[#E6CA7E]" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
