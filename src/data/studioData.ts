export type ServiceId =
  | 'poster'
  | 'video_10s'
  | 'video_30s'
  | 'website_business'
  | 'website_hotel'
  | 'logo';

export interface StudioService {
  id: ServiceId;
  index: string;
  name: string;
  shortName: string;
  priceLabel: string;
  minNpr: number | null;
  maxNpr: number | null;
  tagline: string;
  includes: string[];
  image?: string;
  extraNote?: string;
}

export interface PlaylistItem {
  number: string;
  title: string;
  category: string;
  previewUrl: string;
}

export interface FaqItem {
  question: string;
  answer: string;
}

import { OWNER_WHATSAPP } from '../config/studioConfig';

export const WHATSAPP_NUMBER = OWNER_WHATSAPP;
export const STUDIO_EMAIL = 'shubhamrauniyar980@gmail.com';
export const LOGO_PATH = '/assets/aistudio/Shubham_Digital_Studio_Logo_c5bc878b.png';

export const STUDIO_SERVICES: StudioService[] = [
  {
    id: 'poster',
    index: '01',
    name: 'Poster Design',
    shortName: 'Poster',
    priceLabel: 'NPR 700 – 900',
    minNpr: 700,
    maxNpr: 900,
    tagline: 'Scroll-stopping promotional posters and print-ready flyers tailored to your brand.',
    includes: [
      'Custom layout & bold visual hierarchy',
      'High-resolution PNG / JPG for social media',
      'Print-ready PDF option with clean margins',
      'Up to 2 revision rounds included',
    ],
    image: '/assets/posters/poster_perfume_prestige.jpg',
  },
  {
    id: 'video_10s',
    index: '02',
    name: '10s AI Video',
    shortName: '10s Video',
    priceLabel: 'NPR 1,000 – 1,500',
    minNpr: 1000,
    maxNpr: 1500,
    tagline: 'Punchy 10-second AI-crafted motion reel built for hooks, offers, and reels.',
    includes: [
      '10-second vertical or landscape HD video (MP4)',
      'AI motion scenes, transitions & sound sync',
      'On-screen headline & call-to-action text',
      'Ready for Reels, TikTok, and WhatsApp Status',
    ],
    image: '/src/assets/images/video_reel_motion_1797427908844.jpg',
  },
  {
    id: 'video_30s',
    index: '03',
    name: '30s AI Video',
    shortName: '30s Video',
    priceLabel: 'NPR 3,000 – 5,000',
    minNpr: 3000,
    maxNpr: 5000,
    tagline: 'Full 30-second commercial AI video story with pacing, music, and brand messaging.',
    includes: [
      '30-second full HD commercial production (MP4)',
      'Structured script flow & multi-scene AI visuals',
      'Background audio mix & synced captions',
      'Exported in your chosen aspect ratio (9:16, 16:9, or 1:1)',
    ],
    image: '/src/assets/images/service_ai_video_1797305926557.jpg',
  },
  {
    id: 'website_business',
    index: '04',
    name: 'Business Website',
    shortName: 'Business Website',
    priceLabel: 'NPR 10,000 – 20,000',
    minNpr: 10000,
    maxNpr: 20000,
    tagline: 'Conversion-focused company, showroom, or agency site built for trust and WhatsApp leads.',
    includes: [
      'Executive company hero & trust metrics strip',
      'Services catalog, team/about & client FAQ sections',
      'Direct WhatsApp quote CTA & Google Maps branch pin',
      'Fast mobile-first SEO & lead-capture structure',
    ],
    extraNote: 'Domain and hosting extra',
    image: '/src/assets/images/service_web_design_1797305928509.jpg',
  },
  {
    id: 'website_hotel',
    index: '05',
    name: 'Hotel Website',
    shortName: 'Hotel Website',
    priceLabel: 'NPR 20,000 – 25,000',
    minNpr: 20000,
    maxNpr: 25000,
    tagline: 'Hospitality resort & hotel experience with room showcases, photo gallery, facilities, and booking inquiry.',
    includes: [
      'Rooms & Suites showcase with nightly rate cards',
      'Interactive photo gallery (rooms, dining, exterior)',
      'Resort facilities grid (pool, spa, dining, parking)',
      'Check-in / guests room booking inquiry on WhatsApp',
    ],
    extraNote: 'Domain and hosting extra',
    image: '/assets/posters/poster_hotel_himalayan_grand.jpg',
  },
  {
    id: 'logo',
    index: '06',
    name: 'Logo Design',
    shortName: 'Logo',
    priceLabel: 'Price on request',
    minNpr: null,
    maxNpr: null,
    tagline: 'Distinctive brand mark or monogram engineered to stand out across print and digital.',
    includes: [
      'Original concept development tailored to your business',
      'High-resolution PNG (transparent) + vector files',
      'Light and dark background variations',
      'Custom quote shared after reviewing your brief',
    ],
    image: '/src/assets/images/logo_identity_luxury_1797427908891.jpg',
  },
];

export const PORTFOLIO_PLAYLIST: PlaylistItem[] = [
  {
    number: '01',
    title: 'Brand Motion Showcase',
    category: 'AI Commercial Reel',
    previewUrl: 'https://drive.google.com/file/d/1AxWmZSAFhI8Ts0mTpEC2fYltTPcoHjZ7/preview',
  },
  {
    number: '02',
    title: 'Product Visual Spotlight',
    category: 'AI Video Production',
    previewUrl: 'https://drive.google.com/file/d/1aitwYyjJeRkpHCA7garyaNO_XGUj9GsO/preview',
  },
  {
    number: '03',
    title: 'Dynamic Campaign Cut',
    category: 'Social & Brand Motion',
    previewUrl: 'https://drive.google.com/file/d/1I9Ewbd4IIaId1G9S5tPFD8q2RcKRgSAI/preview',
  },
  {
    number: '04',
    title: 'Cinematic Story Reel',
    category: 'AI Visual Direction',
    previewUrl: 'https://drive.google.com/file/d/1gR2-G6ZOdhuz1HFmcQXGqUnAlpNrpm2q/preview',
  },
  {
    number: '05',
    title: 'Studio Highlight Edit',
    category: 'Promotional Video',
    previewUrl: 'https://drive.google.com/file/d/1WhyOvW-6WGUw849Pm_hYQBBJBzf_evQW/preview',
  },
];

export const POSTER_SIZE_OPTIONS = [
  '1080 × 1080 (Instagram / Facebook Square)',
  '1080 × 1920 (Story / Reels Cover)',
  'A4 Print (210 × 297 mm)',
  'A3 Print (297 × 420 mm)',
  'Custom Size (Specify in description)',
];

export const VIDEO_ASPECT_OPTIONS = [
  '9:16 Vertical (Reels / TikTok / Shorts)',
  '16:9 Landscape (YouTube / Website)',
  '1:1 Square (Feed Post)',
];

export const VIDEO_VOICEOVER_OPTIONS = [
  'Background Music + Text Captions',
  'AI Voiceover + Music + Captions',
  'Music Only (No Voiceover)',
];

export const WEBSITE_PAGE_OPTIONS = [
  '1–3 Pages (Landing / Starter)',
  '4–6 Pages (Standard)',
  '7–10 Pages (Full Showcase)',
  '10+ Pages (Custom Scope)',
];

export const BUSINESS_SECTOR_OPTIONS = [
  'Corporate / Agency / Consultancy',
  'Retail Store / Showroom / Brand',
  'Clinic / Pharmacy / Healthcare',
  'School / Institute / Coaching',
  'Construction / Real Estate / Trade',
  'Other Local Business',
];

export const BUSINESS_FEATURE_OPTIONS = [
  'Executive Hero & Trust Highlights',
  'Products / Services Catalog',
  'Team / Company About Section',
  'Direct WhatsApp Quote CTA',
  'Google Maps Office Pin',
  'Customer Lead Inquiry Form',
];

export const HOTEL_PROPERTY_OPTIONS = [
  'Luxury / Business Hotel',
  'Resort & Spa',
  'Boutique Hotel / Villa',
  'Guest House / Highway Lodge',
];

export const HOTEL_ROOM_OPTIONS = [
  'Standard, Deluxe & Suite Showcase',
  'Rooms + Banquet / Event Hall Pages',
  'Full Resort Rooms, Villas & Dining Menu',
];

export const HOTEL_FACILITY_OPTIONS = [
  'Room & Suite Photo Gallery',
  'Check-In / Out & Guests Booking Bar',
  'Restaurant & Dining Menu Showcase',
  'Facilities Grid (Pool, Spa, Parking, Wi-Fi)',
  'Nearby Attractions & Map Pin',
  'Direct WhatsApp Room Reservation',
];

export const LOGO_STYLE_OPTIONS = [
  'Monogram / Lettermark',
  'Clean Minimalist Wordmark',
  'Symbol + Brand Name Lockup',
  'Complete Brand Color & Usage Kit',
];

export const STUDIO_FAQS: FaqItem[] = [
  {
    question: 'How do pricing and final quotes work?',
    answer:
      'Every service displays a clear starting range in NPR. Because complexity, number of pages, custom scenes, and print specifications vary per project, the final price is confirmed after reviewing your brief on WhatsApp. For Business and Hotel websites, domain registration and hosting are billed separately.',
  },
  {
    question: 'Why do I sign in with Google to place an order?',
    answer:
      'Browsing the portfolio, services, and price list is completely free without signing in. Signing in with Google when placing an order protects your project brief in your account and lets us verify your submission before opening WhatsApp.',
  },
  {
    question: 'How do I pay or confirm my project?',
    answer:
      'There is no online payment gateway on this website. Once you submit the Order Form, your detailed brief opens directly in WhatsApp so you can send the message to Shubham Digital Studio and discuss timeline and next steps directly.',
  },
  {
    question: 'Can I order multiple services together?',
    answer:
      'Yes. In the Order Form, you can select any combination of posters, 10s or 30s AI videos, a business or hotel website, and a logo, customize the details and quantity for each, and send one unified brief.',
  },
  {
    question: 'What files do I receive upon delivery?',
    answer:
      'Posters are delivered in high-resolution digital formats (and print-ready PDF if requested). AI videos are delivered as crisp MP4 files ready for social platforms. Websites are delivered mobile-ready and tested across phones and desktops.',
  },
];
