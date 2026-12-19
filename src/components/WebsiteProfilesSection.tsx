import { useState } from 'react';
import {
  ArrowUpRight,
  BedDouble,
  Briefcase,
  Calendar,
  Car,
  Check,
  Coffee,
  Images,
  MapPin,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Utensils,
  Wifi,
} from 'lucide-react';
import type { ServiceId } from '../data/studioData';
import businessWebImg from '../assets/images/service_web_design_1797305928509.jpg';
import hotelWebImg from '../assets/images/hotel_web_showcase_1797427910254.jpg';

interface WebsiteProfilesSectionProps {
  onSelectService: (serviceId: ServiceId) => void;
}

type BusinessPreviewTab = 'overview' | 'services' | 'lead';
type HotelPreviewTab = 'rooms' | 'gallery' | 'facilities' | 'booking';

const HOTEL_ROOMS_SAMPLE = [
  {
    name: 'Deluxe Heritage King',
    specs: 'King Bed · Balcony · City View',
    rate: 'NPR 4,500 / night',
  },
  {
    name: 'Executive Courtyard Suite',
    specs: 'Living Lounge · Bathtub · Breakfast',
    rate: 'NPR 7,800 / night',
  },
  {
    name: 'Family Terrace Villa',
    specs: '2 Bedrooms · Private Patio · 4 Guests',
    rate: 'NPR 11,500 / night',
  },
];

export function WebsiteProfilesSection({ onSelectService }: WebsiteProfilesSectionProps) {
  const [bizTab, setBizTab] = useState<BusinessPreviewTab>('overview');
  const [hotelTab, setHotelTab] = useState<HotelPreviewTab>('rooms');

  return (
    <section
      id="website-designs"
      className="py-16 sm:py-24 border-t border-[#1F4D3A]/12 bg-[#FCF9F1]"
    >
      <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="text-xs font-mono font-semibold text-[#8C681B] mb-2">
              Distinct Web Architectures
            </p>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight text-[#122E22] text-balance">
              Built differently for{' '}
              <span className="gold-text-highlight">Business vs. Hotel brands.</span>
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#15201B]/78 max-w-md leading-relaxed">
            Every industry needs a tailored flow—explore how our{' '}
            <span className="text-mark-gold font-medium text-[#122E22]">
              corporate &amp; storefront layout
            </span>{' '}
            differs completely from our{' '}
            <span className="text-mark-gold font-medium text-[#122E22]">
              hospitality &amp; room-booking showcase
            </span>
            .
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* PROFILE 1: BUSINESS WEBSITE (Clean Executive Light Corporate Theme) */}
          <article className="rounded-3xl border border-[#1F4D3A]/15 bg-[#F6F0E1] p-6 sm:p-8 flex flex-col justify-between gap-6 shadow-[0_18px_48px_-24px_rgba(18,46,34,0.18)]">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#8C681B]">
                  <Briefcase className="w-4 h-4" aria-hidden="true" />
                  <span>01. CORPORATE &amp; COMMERCE PROFILE</span>
                </div>
                <span className="font-mono text-sm font-bold text-[#122E22] text-mark-gold tabular-nums">
                  NPR 10,000 – 20,000
                </span>
              </div>

              <div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#122E22] mb-2">
                  Business Website Layout
                </h3>
                <p className="text-sm text-[#15201B]/75 leading-relaxed">
                  Clean, crisp editorial interface crafted for agencies, retail showrooms, clinics,
                  and local enterprises to convert visitors into direct WhatsApp inquiries.
                </p>
              </div>

              {/* Interactive Live Wireframe Preview: Business */}
              <div className="rounded-2xl border border-[#111111]/15 bg-[#FFFFFF] overflow-hidden shadow-sm">
                {/* Browser Top Bar */}
                <div className="px-4 py-2.5 bg-[#F4EFE2] border-b border-[#111111]/10 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#111111]/25" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#111111]/25" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#D4A13E]" />
                  </div>
                  <span className="font-mono text-[11px] text-[#111111]/60 truncate">
                    yourcompany.com.np · Modern Business UI
                  </span>
                </div>

                {/* Business Sub-Tabs */}
                <div className="px-4 pt-3 pb-2 border-b border-[#111111]/8 flex flex-wrap gap-1.5 bg-[#FFFDF8]">
                  {(
                    [
                      { id: 'overview', label: 'Executive Hero' },
                      { id: 'services', label: 'Services Grid' },
                      { id: 'lead', label: 'Lead Capture' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setBizTab(tab.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        bizTab === tab.id
                          ? 'bg-[#111111] text-[#F2C96B]'
                          : 'bg-[#FAF6EC] text-[#111111]/70 hover:text-[#111111]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="p-4 sm:p-5 min-h-[215px] flex flex-col justify-between">
                  {bizTab === 'overview' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-12 gap-3 items-center">
                        <div className="col-span-7 space-y-2">
                          <p className="text-[11px] font-mono font-bold text-[#9A6B16]">
                            TRUSTED ENTERPRISE PARTNER
                          </p>
                          <p className="font-display text-base sm:text-lg font-bold text-[#111111] leading-snug">
                            Solutions built for clarity, growth &amp; fast quotes.
                          </p>
                          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#111111] text-[#FAF6EC] text-[11px] font-semibold">
                            <span>Request Quote</span>
                            <ArrowUpRight className="w-3 h-3 text-[#F2C96B]" />
                          </div>
                        </div>
                        <div className="col-span-5 rounded-xl overflow-hidden border border-[#111111]/10 aspect-[4/3] bg-[#FAF6EC]">
                          <img
                            src={businessWebImg}
                            alt="Modern business website showcase"
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-2 pt-3 border-t border-[#111111]/10 text-center">
                        <div className="rounded-lg bg-[#FAF6EC] p-2">
                          <TrendingUp className="w-3.5 h-3.5 text-[#9A6B16] mx-auto mb-1" />
                          <p className="text-[11px] font-bold text-[#111111]">Growth Focus</p>
                        </div>
                        <div className="rounded-lg bg-[#FAF6EC] p-2">
                          <ShieldCheck className="w-3.5 h-3.5 text-[#9A6B16] mx-auto mb-1" />
                          <p className="text-[11px] font-bold text-[#111111]">Verified Brand</p>
                        </div>
                        <div className="rounded-lg bg-[#FAF6EC] p-2">
                          <MapPin className="w-3.5 h-3.5 text-[#9A6B16] mx-auto mb-1" />
                          <p className="text-[11px] font-bold text-[#111111]">Office Map Pin</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {bizTab === 'services' && (
                    <div className="space-y-3">
                      <p className="text-xs font-mono font-bold text-[#9A6B16]">
                        CATALOG &amp; PRICE LIST STRUCTURE
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {[
                          { title: 'Core Services Grid', desc: 'Clear package tiers & NPR rates' },
                          { title: 'Company Profile', desc: 'Team story & business credentials' },
                          { title: 'Client Testimonials', desc: 'Verified buyer feedback cards' },
                          { title: 'Mobile Fast Load', desc: 'Optimized for 4G & WhatsApp links' },
                        ].map((item) => (
                          <div
                            key={item.title}
                            className="rounded-xl border border-[#111111]/10 bg-[#FAF6EC] p-3"
                          >
                            <p className="font-display text-xs font-bold text-[#111111]">
                              {item.title}
                            </p>
                            <p className="text-[11px] text-[#111111]/65 mt-0.5">{item.desc}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {bizTab === 'lead' && (
                    <div className="space-y-3">
                      <p className="text-xs font-mono font-bold text-[#9A6B16]">
                        INSTANT BUSINESS INQUIRY FLOW
                      </p>
                      <div className="rounded-xl border border-[#D4A13E]/35 bg-[#FAF6EC] p-3.5 space-y-2.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#111111]">
                            Customer Consultation Form
                          </span>
                          <span className="font-mono text-[10px] text-[#9A6B16]">
                            WhatsApp Sync
                          </span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="h-7 rounded-lg bg-white border border-[#111111]/12 px-2.5 flex items-center text-[11px] text-[#111111]/55">
                            Name / Company
                          </div>
                          <div className="h-7 rounded-lg bg-white border border-[#111111]/12 px-2.5 flex items-center text-[11px] text-[#111111]/55">
                            Service Needed
                          </div>
                        </div>
                        <div className="h-8 rounded-lg bg-[#111111] text-[#F2C96B] text-xs font-bold flex items-center justify-center gap-1.5">
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Send Business Inquiry on WhatsApp</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#111111]/80">
                {[
                  'Modern corporate navigation & clean hierarchy',
                  'Product / Service catalog & NPR rate cards',
                  'Company trust strip & Google Maps branch pin',
                  'Lead-capture form connected to WhatsApp',
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#9A6B16] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-[#1F4D3A]/12 flex items-center justify-between gap-4">
              <span className="text-xs text-[#15201B]/62">Domain &amp; hosting extra</span>
              <button
                type="button"
                onClick={() => onSelectService('website_business')}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[#1F4D3A] text-[#F6F0E1] text-xs sm:text-sm font-bold hover:bg-[#122E22] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Order Business Website</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </article>

          {/* PROFILE 2: HOTEL & RESORT WEBSITE (Luxury Forest Green & Champagne Gold Showcase) */}
          <article className="rounded-3xl border border-[#C9A44C]/45 bg-[#122E22] text-[#F6F0E1] p-6 sm:p-8 flex flex-col justify-between gap-6 shadow-[0_22px_54px_-22px_rgba(18,46,34,0.45)]">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="inline-flex items-center gap-2 text-xs font-mono font-bold text-[#E6CA7E]">
                  <BedDouble className="w-4 h-4" aria-hidden="true" />
                  <span>02. LUXURY HOSPITALITY PROFILE</span>
                </div>
                <span className="font-mono text-sm font-bold text-[#E6CA7E] tabular-nums">
                  NPR 20,000 – 25,000
                </span>
              </div>

              <div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-[#F6F0E1] mb-2">
                  Hotel &amp; Resort Website Layout
                </h3>
                <p className="text-sm text-[#F6F0E1]/78 leading-relaxed">
                  Atmosphere-driven hospitality design built around suites, photo galleries, dining
                  &amp; resort facilities, and instant check-in/guest booking inquiries.
                </p>
              </div>

              {/* Interactive Live Wireframe Preview: Hotel */}
              <div className="rounded-2xl border border-[#C9A44C]/38 bg-[#0D2219] overflow-hidden shadow-md">
                {/* Browser Top Bar */}
                <div className="px-4 py-2.5 bg-[#081710] border-b border-[#F6F0E1]/10 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5" aria-hidden="true">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#C9A44C]" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#E6CA7E]/55" />
                    <span className="w-2.5 h-2.5 rounded-full bg-[#F6F0E1]/20" />
                  </div>
                  <span className="font-mono text-[11px] text-[#E6CA7E]/85 truncate">
                    grandhotel.com.np · Hospitality Booking UI
                  </span>
                </div>

                {/* Hotel Sub-Tabs */}
                <div className="px-4 pt-3 pb-2 border-b border-[#F6F0E1]/10 flex flex-wrap gap-1.5 bg-[#10291E]">
                  {(
                    [
                      { id: 'rooms', label: 'Rooms' },
                      { id: 'gallery', label: 'Gallery' },
                      { id: 'facilities', label: 'Facilities' },
                      { id: 'booking', label: 'Booking Details' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setHotelTab(tab.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                        hotelTab === tab.id
                          ? 'bg-[#C9A44C] text-[#122E22]'
                          : 'bg-[#F6F0E1]/8 text-[#F6F0E1]/75 hover:text-[#F6F0E1]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="p-4 sm:p-5 min-h-[215px] flex flex-col justify-between">
                  {hotelTab === 'rooms' && (
                    <div className="space-y-2.5">
                      <p className="text-[11px] font-mono font-bold text-[#F2C96B]">
                        SIGNATURE ROOMS &amp; SUITES SHOWCASE
                      </p>
                      <div className="space-y-2">
                        {HOTEL_ROOMS_SAMPLE.map((room) => (
                          <div
                            key={room.name}
                            className="rounded-xl bg-white/5 border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="font-display text-xs sm:text-sm font-bold text-[#FAF6EC] truncate">
                                {room.name}
                              </p>
                              <p className="text-[11px] text-[#FAF6EC]/60 truncate">{room.specs}</p>
                            </div>
                            <span className="font-mono text-xs font-bold text-[#F2C96B] shrink-0 tabular-nums">
                              {room.rate}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {hotelTab === 'gallery' && (
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <p className="text-[11px] font-mono font-bold text-[#F2C96B]">
                          CURATED PROPERTY GALLERY
                        </p>
                        <Images className="w-4 h-4 text-[#D4A13E]" aria-hidden="true" />
                      </div>
                      <div className="grid grid-cols-3 gap-2.5">
                        <div className="col-span-2 rounded-xl overflow-hidden border border-[#D4A13E]/30 aspect-[16/10] bg-black">
                          <img
                            src={hotelWebImg}
                            alt="Luxury hotel lobby & suite showcase"
                            className="w-full h-full object-cover"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                        <div className="space-y-2 flex flex-col justify-between">
                          <div className="flex-1 rounded-xl bg-white/5 border border-white/10 p-2 flex flex-col justify-center items-center text-center">
                            <Utensils className="w-4 h-4 text-[#F2C96B] mb-1" />
                            <span className="text-[10px] font-semibold">Fine Dining</span>
                          </div>
                          <div className="flex-1 rounded-xl bg-white/5 border border-white/10 p-2 flex flex-col justify-center items-center text-center">
                            <Sparkles className="w-4 h-4 text-[#F2C96B] mb-1" />
                            <span className="text-[10px] font-semibold">Lounge &amp; Pool</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {hotelTab === 'facilities' && (
                    <div className="space-y-3">
                      <p className="text-[11px] font-mono font-bold text-[#F2C96B]">
                        HOTEL AMENITIES &amp; GUEST FACILITIES
                      </p>
                      <div className="grid grid-cols-2 gap-2.5">
                        {[
                          { icon: Wifi, label: 'High-Speed Wi-Fi & Workspace' },
                          { icon: Coffee, label: 'Complimentary Breakfast & Café' },
                          { icon: Car, label: 'Valet Parking & Airport Pickup' },
                          { icon: Utensils, label: 'Rooftop Dining & Banquet Hall' },
                        ].map((fac) => {
                          const Icon = fac.icon;
                          return (
                            <div
                              key={fac.label}
                              className="rounded-xl bg-white/5 border border-white/10 p-3 flex items-center gap-2.5"
                            >
                              <Icon className="w-4 h-4 text-[#F2C96B] shrink-0" />
                              <span className="text-[11px] font-medium text-[#FAF6EC]/85">
                                {fac.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {hotelTab === 'booking' && (
                    <div className="space-y-3">
                      <p className="text-[11px] font-mono font-bold text-[#F2C96B]">
                        DIRECT ROOM BOOKING &amp; CHECK-IN BAR
                      </p>
                      <div className="rounded-xl bg-white/5 border border-[#D4A13E]/35 p-3.5 space-y-2.5">
                        <div className="grid grid-cols-3 gap-2">
                          <div className="rounded-lg bg-[#0B0B0B] border border-white/15 px-2.5 py-2 flex items-center gap-1.5 text-[11px] text-[#FAF6EC]/80">
                            <Calendar className="w-3.5 h-3.5 text-[#F2C96B] shrink-0" />
                            <span>Check-In</span>
                          </div>
                          <div className="rounded-lg bg-[#0B0B0B] border border-white/15 px-2.5 py-2 flex items-center gap-1.5 text-[11px] text-[#FAF6EC]/80">
                            <Calendar className="w-3.5 h-3.5 text-[#F2C96B] shrink-0" />
                            <span>Check-Out</span>
                          </div>
                          <div className="rounded-lg bg-[#0B0B0B] border border-white/15 px-2.5 py-2 flex items-center gap-1.5 text-[11px] text-[#FAF6EC]/80">
                            <Users className="w-3.5 h-3.5 text-[#F2C96B] shrink-0" />
                            <span>2 Guests</span>
                          </div>
                        </div>
                        <div className="h-8 rounded-lg bg-[#D4A13E] text-[#111111] text-xs font-bold flex items-center justify-center gap-1.5">
                          <MessageCircle className="w-3.5 h-3.5" />
                          <span>Confirm Room Inquiry via WhatsApp</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#FAF6EC]/80">
                {[
                  'Dedicated Rooms & Suites catalog with NPR rates',
                  'Multi-view gallery (Lobby, Rooms, Dining, Events)',
                  'Facilities grid (Pool, Restaurant, Parking, Wi-Fi)',
                  'Check-In / Guests booking bar + Google Maps',
                ].map((pt) => (
                  <li key={pt} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-[#F2C96B] shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-[#F6F0E1]/12 flex items-center justify-between gap-4">
              <span className="text-xs text-[#F6F0E1]/62">Domain &amp; hosting extra</span>
              <button
                type="button"
                onClick={() => onSelectService('website_hotel')}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-lg bg-[#C9A44C] text-[#122E22] text-xs sm:text-sm font-bold hover:bg-[#E6CA7E] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Order Hotel Website</span>
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
