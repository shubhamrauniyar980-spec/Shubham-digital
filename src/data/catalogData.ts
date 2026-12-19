import type { AppLanguage } from '../i18n/translations';
import aiVideoImg from '../assets/images/service_ai_video_1797305926557.jpg';
import videoReelImg from '../assets/images/video_reel_motion_1797427908844.jpg';
import posterDesignImg from '../assets/images/service_poster_design_1797305928404.jpg';
import luxuryPosterImg from '../assets/images/poster_design_luxury_1797427908368.jpg';
import logoLuxuryImg from '../assets/images/logo_identity_luxury_1797427908891.jpg';
import webDesignImg from '../assets/images/service_web_design_1797305928509.jpg';
import hotelWebImg from '../assets/images/hotel_web_showcase_1797427910254.jpg';
import workspaceImg from '../assets/images/about_studio_workspace_1797305926813.jpg';
import directorImg from '../assets/images/hero_studio_director_1797305926718.jpg';

export type CategoryCode =
  | 'ai_video'
  | 'graphic_design'
  | 'logo_design'
  | 'product_photography'
  | 'video_editing'
  | 'website_design'
  | 'creative_services';

export interface LocalizedText {
  en: string;
  ne: string;
  ro: string;
}

export interface ServiceCategoryDef {
  id: CategoryCode;
  code: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G';
  label: LocalizedText;
  description: LocalizedText;
  image: string;
}

export interface CatalogServiceItem {
  id: string;
  category: CategoryCode;
  title: string;
  titleLocalized?: LocalizedText;
  shortDescription: string;
  shortDescriptionLocalized?: LocalizedText;
  fullDescription: string;
  fullDescriptionLocalized?: LocalizedText;
  features: string[];
  suitableFor: string;
  suitableForLocalized?: LocalizedText;
  priceLabel: string;
  imageUrl: string;
  aspectHint?: '4:5' | '16:10';
  enabled: boolean;
  sortOrder: number;
}

export const SERVICE_CATEGORIES: ServiceCategoryDef[] = [
  {
    id: 'ai_video',
    code: 'A',
    label: {
      en: 'AI Video Advertising',
      ne: 'AI भिडियो विज्ञापन',
      ro: 'AI Video Advertising',
    },
    description: {
      en: '10s & 30s AI commercials, product reels, AI influencer and UGC promo videos.',
      ne: '१० र ३० सेकेन्डका AI विज्ञापन, प्रोडक्ट रिल र प्रोमो भिडियोहरू।',
      ro: '10s ra 30s AI commercial ads, product reels, AI influencer ra UGC promo videos.',
    },
    image: aiVideoImg,
  },
  {
    id: 'graphic_design',
    code: 'B',
    label: {
      en: 'Graphic Design',
      ne: 'ग्राफिक डिजाइन',
      ro: 'Graphic Design',
    },
    description: {
      en: 'Promo posters, product ads, social media creatives, banners and event visuals.',
      ne: 'प्रोमो पोस्टर, उत्पादन विज्ञापन, सोशल मिडिया क्रिएटिभ र ब्यानरहरू।',
      ro: 'Promo posters, product ad posters, social creatives, banners ra event visuals.',
    },
    image: '/assets/posters/poster_perfume_prestige.jpg',
  },
  {
    id: 'logo_design',
    code: 'C',
    label: {
      en: 'Logo Design',
      ne: 'लोगो डिजाइन',
      ro: 'Logo Design',
    },
    description: {
      en: 'Business logos, luxury brand identities, minimalist concepts and custom marks.',
      ne: 'व्यावसायिक लोगो, लक्जरी ब्रान्ड पहिचान र मिनिमलिस्ट कन्सेप्ट।',
      ro: 'Business logos, luxury brand identity, minimalist concepts ra custom marks.',
    },
    image: logoLuxuryImg,
  },
  {
    id: 'product_photography',
    code: 'D',
    label: {
      en: 'Product Photography',
      ne: 'प्रोडक्ट फोटोग्राफी',
      ro: 'Product Photography',
    },
    description: {
      en: 'AI product staging, luxury studio backdrops and commercial presentation visuals.',
      ne: 'AI प्रोडक्ट फोटोग्राफी, प्रिमियम ब्याकग्राउन्ड र व्यावसायिक प्रस्तुति।',
      ro: 'AI product photography, luxury studio backgrounds ra commercial visuals.',
    },
    image: '/assets/posters/poster_jewellery_gold.jpg',
  },
  {
    id: 'video_editing',
    code: 'E',
    label: {
      en: 'Video Editing',
      ne: 'भिडियो एडिटिङ',
      ro: 'Video Editing',
    },
    description: {
      en: 'Professional editing, color grading, sound design, VFX and short-form Reels.',
      ne: 'प्रो एडिटिङ, कलर ग्रेडिङ, साउन्ड डिजाइन, VFX र Reels/शर्ट भिडियो।',
      ro: 'Pro editing, color grading, sound design, VFX ra Reels/short-form cuts.',
    },
    image: videoReelImg,
  },
  {
    id: 'website_design',
    code: 'F',
    label: {
      en: 'Website Design',
      ne: 'वेबसाइट डिजाइन',
      ro: 'Website Design',
    },
    description: {
      en: 'Business, hotel & resort, restaurant, e-commerce, portfolio and custom web builds.',
      ne: 'व्यावसायिक, होटल, रेस्टुरेन्ट, ई-कमर्स, पोर्टफोलियो र कस्टम वेबसाइट।',
      ro: 'Business, hotel & resort, restaurant, e-commerce, portfolio ra custom websites.',
    },
    image: webDesignImg,
  },
  {
    id: 'creative_services',
    code: 'G',
    label: {
      en: 'Creative Services',
      ne: 'सिर्जनशील सेवाहरू',
      ro: 'Creative Services',
    },
    description: {
      en: 'AI prompts, storyboarding, creative direction, storytelling and campaign concepts.',
      ne: 'AI प्रम्प्ट, स्टोरीबोर्डिङ, क्रिएटिभ डाइरेक्सन र अभियान कन्सेप्ट।',
      ro: 'AI image/video prompts, storyboarding, creative direction ra campaign concepts.',
    },
    image: workspaceImg,
  },
];

export const DEFAULT_CATALOG_SERVICES: CatalogServiceItem[] = [
  // A. AI Video Advertising
  {
    id: 'ai-video-10s',
    category: 'ai_video',
    title: '10s AI Video Ad',
    titleLocalized: {
      en: '10s AI Video Ad',
      ne: '१० सेकेन्ड AI भिडियो विज्ञापन',
      ro: '10s AI Video Ad',
    },
    shortDescription: 'Fast-paced 10-second AI commercial reel built to stop the scroll on Reels and TikTok.',
    shortDescriptionLocalized: {
      en: 'Fast-paced 10-second AI commercial reel built to stop the scroll on Reels and TikTok.',
      ne: 'Reels र TikTok मा ध्यान तान्ने १० सेकेन्डको छिटो AI विज्ञापन भिडियो।',
      ro: 'Reels ra TikTok ma attention tanne 10 second ko sharp AI ad video.',
    },
    fullDescription:
      'High-impact 10-second AI video advertisement crafted for quick offers, product drops, and social media hooks. Includes AI motion scenes, clean typography, music sync, and delivery optimized for mobile feeds.',
    features: [
      '10-second HD MP4 export (9:16, 16:9, or 1:1)',
      'AI-directed visual scenes & dynamic transitions',
      'On-screen hook headline & WhatsApp/offer CTA',
      'Sound sync & social-ready compression',
    ],
    suitableFor: 'Local shops, product launches, festive offers, restaurants & social brands',
    suitableForLocalized: {
      en: 'Local shops, product launches, festive offers, restaurants & social brands',
      ne: 'पसल, नयाँ प्रोडक्ट लन्च, चाडपर्व अफर, रेस्टुरेन्ट र ब्रान्डहरू',
      ro: 'Local shops, product launches, festive offers, restaurants ra social brands',
    },
    priceLabel: 'NPR 1,000 – 1,500',
    imageUrl: videoReelImg,
    aspectHint: '16:10',
    enabled: true,
    sortOrder: 10,
  },
  {
    id: 'ai-video-30s',
    category: 'ai_video',
    title: '30s Cinematic AI Commercial',
    titleLocalized: {
      en: '30s Cinematic AI Commercial',
      ne: '३० सेकेन्ड सिनेम्याटिक AI विज्ञापन',
      ro: '30s Cinematic AI Commercial',
    },
    shortDescription: 'Full 30-second commercial storytelling with multi-scene AI direction and audio mix.',
    shortDescriptionLocalized: {
      en: 'Full 30-second commercial storytelling with multi-scene AI direction and audio mix.',
      ne: 'धेरै सिन, म्युजिक मिक्स र ब्रान्ड स्टोरीसहितको ३० सेकेन्डको पूर्ण विज्ञापन।',
      ro: 'Multi-scene AI visuals, audio mix ra brand story sahit 30s commercial ad.',
    },
    fullDescription:
      'Complete 30-second cinematic AI brand commercial covering script flow, cohesive visual direction, voiceover/music integration, captions, and final platform-ready exports.',
    features: [
      '30-second full HD commercial video (MP4)',
      'Structured script flow & multi-scene AI production',
      'Background music mix, SFX & synced captions',
      'Delivered in your preferred social or widescreen ratio',
    ],
    suitableFor: 'Hotels, resorts, jewellery brands, perfume labels, electronics & companies',
    priceLabel: 'NPR 3,000 – 5,000',
    imageUrl: aiVideoImg,
    aspectHint: '16:10',
    enabled: true,
    sortOrder: 11,
  },
  {
    id: 'ai-influencer-ugc',
    category: 'ai_video',
    title: 'AI Influencer & UGC Promo Videos',
    titleLocalized: {
      en: 'AI Influencer & UGC Promo Videos',
      ne: 'AI इन्फ्लुएन्सर र UGC प्रोमो भिडियो',
      ro: 'AI Influencer & UGC Promo Videos',
    },
    shortDescription: 'Natural spokesperson and UGC-style promotional videos tailored for ad campaigns.',
    shortDescriptionLocalized: {
      en: 'Natural spokesperson and UGC-style promotional videos tailored for ad campaigns.',
      ne: 'विज्ञापन अभियानका लागि आकर्षक AI स्पोक्सपर्सन र UGC शैलीका भिडियोहरू।',
      ro: 'Ad campaign ko lagi natural AI presenter ra UGC-style promo videos.',
    },
    fullDescription:
      'Product demo, spokesperson, and UGC-style social ads built with modern AI workflows to help brands test messaging quickly without full studio shoot overhead.',
    features: [
      'Scripted product highlight & call-to-action flow',
      'Clean subtitles for muted mobile viewing',
      'Product showcase integration',
      'Aspect ratio formatted for Instagram, TikTok & Facebook Ads',
    ],
    suitableFor: 'E-commerce sellers, beauty/perfume brands, footwear stores & startups',
    priceLabel: 'Price on request',
    imageUrl: directorImg,
    aspectHint: '16:10',
    enabled: true,
    sortOrder: 12,
  },

  // B. Graphic Design
  {
    id: 'promo-product-poster',
    category: 'graphic_design',
    title: 'Promotional & Product Ad Poster',
    titleLocalized: {
      en: 'Promotional & Product Ad Poster',
      ne: 'प्रोमो र प्रोडक्ट विज्ञापन पोस्टर',
      ro: 'Promo & Product Ad Poster',
    },
    shortDescription: 'High-contrast commercial posters crafted for social feeds, WhatsApp Status & print.',
    shortDescriptionLocalized: {
      en: 'High-contrast commercial posters crafted for social feeds, WhatsApp Status & print.',
      ne: 'सोसल मिडिया, WhatsApp स्टेटस र प्रिन्टका लागि आकर्षक व्यावसायिक पोस्टर।',
      ro: 'Social feeds, WhatsApp status ra print ko lagi high-impact commercial posters.',
    },
    fullDescription:
      'Custom-designed promotional and product posters built with bold typography, disciplined color harmony, and print-safe margins tailored to your industry.',
    features: [
      'Custom layout & luxury visual hierarchy',
      'High-resolution PNG/JPG for social platforms',
      'Print-ready PDF option on request',
      'Up to 2 revision rounds included',
    ],
    suitableFor: 'Hotels, retail showrooms, perfume/jewellery brands, events & offers',
    priceLabel: 'NPR 700 – 900',
    imageUrl: '/assets/posters/poster_perfume_prestige.jpg',
    aspectHint: '4:5',
    enabled: true,
    sortOrder: 20,
  },
  {
    id: 'social-creatives-banners',
    category: 'graphic_design',
    title: 'Social Media Creatives & Business Banners',
    titleLocalized: {
      en: 'Social Media Creatives & Business Banners',
      ne: 'सोसल मिडिया क्रिएटिभ र बिजनेस ब्यानर',
      ro: 'Social Media Creatives & Banners',
    },
    shortDescription: 'Campaign posts, carousels, cover banners, festival greetings and event graphics.',
    shortDescriptionLocalized: {
      en: 'Campaign posts, carousels, cover banners, festival greetings and event graphics.',
      ne: 'अभियान पोस्ट, कभर ब्यानर, चाडपर्व शुभकामना र कार्यक्रमका ग्राफिक्स।',
      ro: 'Campaign posts, carousels, cover banners, festive greetings ra event graphics.',
    },
    fullDescription:
      'Cohesive graphic design packs that keep your Facebook, Instagram, YouTube, website hero banners, and printed event displays visually unified.',
    features: [
      'Brand-consistent color & font styling',
      'Multi-size adaptation (Feed, Story, Cover, Banner)',
      'Clean editable message placement',
      'Crisp export ready for digital upload or print',
    ],
    suitableFor: 'Businesses, academies, event organizers, showrooms & digital campaigns',
    priceLabel: 'Price on request',
    imageUrl: posterDesignImg,
    aspectHint: '16:10',
    enabled: true,
    sortOrder: 21,
  },

  // C. Logo Design
  {
    id: 'business-luxury-logo',
    category: 'logo_design',
    title: 'Business Logo & Luxury Brand Identity',
    titleLocalized: {
      en: 'Business Logo & Luxury Brand Identity',
      ne: 'बिजनेस लोगो र लक्जरी ब्रान्ड पहिचान',
      ro: 'Business Logo & Luxury Brand Identity',
    },
    shortDescription: 'Minimalist wordmarks, monograms, symbols and complete brand identity marks.',
    shortDescriptionLocalized: {
      en: 'Minimalist wordmarks, monograms, symbols and complete brand identity marks.',
      ne: 'मिनिमलिस्ट वर्डमार्क, मोनोग्राम र पूर्ण ब्रान्ड पहिचान लोगो।',
      ro: 'Minimalist wordmarks, monograms, symbols ra complete brand identity marks.',
    },
    fullDescription:
      'Original logo design developed around your brand personality—delivered in transparent, dark/light, and scalable vector-ready formats for signage, packaging, and web.',
    features: [
      'Original custom concept aligned to your sector',
      'High-resolution transparent PNG & vector files',
      'Light & dark background lockup variations',
      'Color palette & basic usage guidance',
    ],
    suitableFor: 'New businesses, hotels, jewellery houses, clothing labels & creators',
    priceLabel: 'Price on request',
    imageUrl: logoLuxuryImg,
    aspectHint: '16:10',
    enabled: true,
    sortOrder: 30,
  },

  // D. Product Photography
  {
    id: 'ai-product-photography',
    category: 'product_photography',
    title: 'AI Product Photography & Luxury Staging',
    titleLocalized: {
      en: 'AI Product Photography & Luxury Staging',
      ne: 'AI प्रोडक्ट फोटोग्राफी र लक्जरी स्टेजिङ',
      ro: 'AI Product Photography & Luxury Staging',
    },
    shortDescription: 'Transform basic product photos into luxury studio visuals and ad-ready scenes.',
    shortDescriptionLocalized: {
      en: 'Transform basic product photos into luxury studio visuals and ad-ready scenes.',
      ne: 'साधारण प्रोडक्ट फोटोलाई प्रिमियम स्टुडियो ब्याकग्राउन्डसहित विज्ञापन-योग्य बनाउनुहोस्।',
      ro: 'Simple product photo lai luxury studio backdrop ra ad-ready visual ma badalnus.',
    },
    fullDescription:
      'High-converting product visuals created with lighting direction, luxury textures, and realistic commercial backgrounds—ideal for e-commerce listings, posters, and reels.',
    features: [
      'Luxury studio & lifestyle background staging',
      'Consistent lighting, shadows & reflections',
      'High-resolution exports for web, print & ads',
      'Multiple framing options per product',
    ],
    suitableFor: 'Perfume, jewellery, electronics, footwear, cosmetics & D2C brands',
    priceLabel: 'Price on request',
    imageUrl: '/assets/posters/poster_jewellery_gold.jpg',
    aspectHint: '4:5',
    enabled: true,
    sortOrder: 40,
  },
  {
    id: 'commercial-electronics-footwear-visuals',
    category: 'product_photography',
    title: 'Commercial Campaign Product Visuals',
    titleLocalized: {
      en: 'Commercial Campaign Product Visuals',
      ne: 'व्यावसायिक अभियान प्रोडक्ट भिजुअल',
      ro: 'Commercial Campaign Product Visuals',
    },
    shortDescription: 'Hero shots for electronics, sneakers, apparel and packaged goods.',
    shortDescriptionLocalized: {
      en: 'Hero shots for electronics, sneakers, apparel and packaged goods.',
      ne: 'इलेक्ट्रोनिक्स, जुत्ता, कपडा र प्याकेज गरिएका उत्पादनका हिरो सटहरू।',
      ro: 'Electronics, sneakers, apparel ra packaged goods ko lagi hero visuals.',
    },
    fullDescription:
      'Dramatic commercial hero framing that highlights product craftsmanship, specs, and brand attitude across launch posters, banners, and online storefronts.',
    features: [
      'Hero composition styled for your industry palette',
      'Sharp detail preservation & clean cutouts',
      'Ready for storefront cards & promo posters',
      'Fast turnaround from reference phone photos',
    ],
    suitableFor: 'Smartwatch/tech sellers, sneaker stores, distributors & retail brands',
    priceLabel: 'Price on request',
    imageUrl: '/assets/posters/poster_electronics_smartwatch.jpg',
    aspectHint: '4:5',
    enabled: true,
    sortOrder: 41,
  },

  // E. Video Editing
  {
    id: 'pro-video-editing-reels',
    category: 'video_editing',
    title: 'Pro Video Editing, Color Grading & Reels',
    titleLocalized: {
      en: 'Pro Video Editing, Color Grading & Reels',
      ne: 'प्रो भिडियो एडिटिङ, कलर ग्रेडिङ र Reels',
      ro: 'Pro Video Editing, Color Grading & Reels',
    },
    shortDescription: 'Cinematic cuts, sound design, VFX accents, color grading and short-form Reels.',
    shortDescriptionLocalized: {
      en: 'Cinematic cuts, sound design, VFX accents, color grading and short-form Reels.',
      ne: 'सिनेम्याटिक कट्स, साउन्ड डिजाइन, VFX, कलर ग्रेडिङ र शर्ट-फर्म Reels एडिट।',
      ro: 'Cinematic cuts, sound design, VFX accents, color grading ra Reels editing.',
    },
    fullDescription:
      'Turn raw event clips, brand footage, or phone recordings into polished commercial edits featuring clean pacing, cinematic color grading, sound effects, and engaging captions.',
    features: [
      'Precision pacing, jump cuts & motion transitions',
      'Cinematic color grading & lighting balance',
      'Sound design, voice cleanup & music licensing sync',
      'Captions & vertical/widescreen exports',
    ],
    suitableFor: 'Creators, businesses, event videographers, hotels & YouTube channels',
    priceLabel: 'Price on request',
    imageUrl: luxuryPosterImg,
    aspectHint: '16:10',
    enabled: true,
    sortOrder: 50,
  },

  // F. Website Design
  {
    id: 'website-business-pro',
    category: 'website_design',
    title: 'Business, Portfolio & Corporate Website',
    titleLocalized: {
      en: 'Business, Portfolio & Corporate Website',
      ne: 'बिजनेस, पोर्टफोलियो र कर्पोरेट वेबसाइट',
      ro: 'Business, Portfolio & Corporate Website',
    },
    shortDescription: 'Modern responsive business site built for clarity, trust and direct WhatsApp leads.',
    shortDescriptionLocalized: {
      en: 'Modern responsive business site built for clarity, trust and direct WhatsApp leads.',
      ne: 'विश्वास र सिधा WhatsApp इन्क्वायरीका लागि आधुनिक रेस्पोन्सिभ व्यावसायिक वेबसाइट।',
      ro: 'Clarity, trust ra direct WhatsApp leads ko lagi modern responsive business site.',
    },
    fullDescription:
      'Tailored executive layout for agencies, showrooms, clinics, institutes, and local enterprises. Includes responsive sections, service catalog, map integration, and WhatsApp lead flow. Domain and hosting are billed separately.',
    features: [
      'Mobile, tablet & desktop responsive architecture',
      'Service/product catalog & company trust sections',
      'Lead inquiry form & direct WhatsApp CTA',
      'Domain and hosting billed separately',
    ],
    suitableFor: 'Agencies, retail showrooms, clinics, schools & corporate businesses',
    priceLabel: 'NPR 10,000 – 20,000',
    imageUrl: webDesignImg,
    aspectHint: '16:10',
    enabled: true,
    sortOrder: 60,
  },
  {
    id: 'website-hotel-resort',
    category: 'website_design',
    title: 'Hotel, Resort & Restaurant Website',
    titleLocalized: {
      en: 'Hotel, Resort & Restaurant Website',
      ne: 'होटल, रिसोर्ट र रेस्टुरेन्ट वेबसाइट',
      ro: 'Hotel, Resort & Restaurant Website',
    },
    shortDescription: 'Luxury hospitality showcase with rooms, gallery, facilities & booking inquiries.',
    shortDescriptionLocalized: {
      en: 'Luxury hospitality showcase with rooms, gallery, facilities & booking inquiries.',
      ne: 'रुम विवरण, ग्यालेरी, सुविधा र बुकिङ इन्क्वायरीसहितको प्रिमियम होटल वेबसाइट।',
      ro: 'Rooms, gallery, facilities ra booking inquiries sahit luxury hospitality website.',
    },
    fullDescription:
      'Atmosphere-driven hospitality website designed specifically for hotels, resorts, villas, and fine dining spaces—showcasing suites, curated photo galleries, amenities, and instant WhatsApp booking inquiries. Domain and hosting are billed separately.',
    features: [
      'Dedicated Rooms & Suites showcase with rate cards',
      'Curated property & dining photo gallery',
      'Facilities & guest amenities overview',
      'Direct check-in/guest inquiry via WhatsApp',
    ],
    suitableFor: 'Hotels, resorts, boutique villas, lodges & fine-dining restaurants',
    priceLabel: 'NPR 20,000 – 25,000',
    imageUrl: hotelWebImg,
    aspectHint: '16:10',
    enabled: true,
    sortOrder: 61,
  },
  {
    id: 'website-ecommerce-custom',
    category: 'website_design',
    title: 'E-Commerce & Custom Web Development',
    titleLocalized: {
      en: 'E-Commerce & Custom Web Development',
      ne: 'ई-कमर्स र कस्टम वेब विकास',
      ro: 'E-Commerce & Custom Web Development',
    },
    shortDescription: 'Custom storefronts, customer dashboards, admin panels and tailored web platforms.',
    shortDescriptionLocalized: {
      en: 'Custom storefronts, customer dashboards, admin panels and tailored web platforms.',
      ne: 'कस्टम अनलाइन स्टोर, ग्राहक ड्यासबोर्ड र एडमिन प्यानलसहितको वेब प्लेटफर्म।',
      ro: 'Custom storefronts, client dashboards, admin panels ra tailored web apps.',
    },
    fullDescription:
      'Full custom web platforms engineered for brands needing product catalogs, customer accounts, order tracking, multilingual interfaces, and dedicated admin tools.',
    features: [
      'Custom UI/UX built around your brand identity',
      'Database-backed orders, accounts & admin dashboard',
      'Multilingual & mobile-first performance',
      'Custom scope quotation after reviewing requirements',
    ],
    suitableFor: 'Growing retail brands, service agencies, startups & multi-category stores',
    priceLabel: 'Price on request',
    imageUrl: '/assets/posters/poster_footwear_sneakers.jpg',
    aspectHint: '4:5',
    enabled: true,
    sortOrder: 62,
  },

  // G. Creative Services
  {
    id: 'creative-direction-prompts',
    category: 'creative_services',
    title: 'AI Prompts, Storyboarding & Creative Direction',
    titleLocalized: {
      en: 'AI Prompts, Storyboarding & Creative Direction',
      ne: 'AI प्रम्प्ट, स्टोरीबोर्डिङ र क्रिएटिभ डाइरेक्सन',
      ro: 'AI Prompts, Storyboarding & Creative Direction',
    },
    shortDescription: 'Campaign concepts, AI image/video prompt systems and visual storytelling plans.',
    shortDescriptionLocalized: {
      en: 'Campaign concepts, AI image/video prompt systems and visual storytelling plans.',
      ne: 'अभियान कन्सेप्ट, AI इमेज/भिडियो प्रम्प्ट र दृश्य स्टोरीबोर्ड योजना।',
      ro: 'Campaign concepts, AI image/video prompts ra storytelling direction.',
    },
    fullDescription:
      'End-to-end creative direction before production begins: moodboards, shot-by-shot storyboarding, tailored AI image/video prompt packs, and cohesive campaign concepts built to keep every asset on-brand.',
    features: [
      'Brand-aligned campaign concept & mood direction',
      'Shot-by-shot storyboard for video ads',
      'Custom AI image & video prompt engineering',
      'Visual consistency guide for ongoing content',
    ],
    suitableFor: 'Marketing teams, founders, agencies & ambitious content creators',
    priceLabel: 'Price on request',
    imageUrl: workspaceImg,
    aspectHint: '16:10',
    enabled: true,
    sortOrder: 70,
  },
];

export function getLocalizedCategoryLabel(category: ServiceCategoryDef, lang: AppLanguage): string {
  return category.label[lang] || category.label.en;
}

export function getLocalizedCategoryDesc(category: ServiceCategoryDef, lang: AppLanguage): string {
  return category.description[lang] || category.description.en;
}

export function getLocalizedServiceTitle(service: CatalogServiceItem, lang: AppLanguage): string {
  return service.titleLocalized?.[lang] || service.title;
}

export function getLocalizedServiceShortDesc(
  service: CatalogServiceItem,
  lang: AppLanguage
): string {
  return service.shortDescriptionLocalized?.[lang] || service.shortDescription;
}

export function getLocalizedServiceSuitable(
  service: CatalogServiceItem,
  lang: AppLanguage
): string {
  return service.suitableForLocalized?.[lang] || service.suitableFor;
}

export function getCategoryById(id: string): ServiceCategoryDef | undefined {
  return SERVICE_CATEGORIES.find((cat) => cat.id === id);
}

/**
 * Merges Firestore /services documents with defaults cleanly.
 * If an admin edits or adds services in Firestore, those take precedence.
 */
export function mergeCatalogServices(
  overrides: Partial<CatalogServiceItem>[],
  disabledCategories: string[] = []
): CatalogServiceItem[] {
  const byId = new Map<string, CatalogServiceItem>();

  for (const def of DEFAULT_CATALOG_SERVICES) {
    byId.set(def.id, { ...def });
  }

  for (const item of overrides) {
    if (!item.id) continue;
    const existing = byId.get(item.id);
    if (existing) {
      byId.set(item.id, {
        ...existing,
        ...item,
        features: Array.isArray(item.features) && item.features.length > 0 ? item.features : existing.features,
        imageUrl: item.imageUrl || existing.imageUrl,
        priceLabel: item.priceLabel || existing.priceLabel,
      });
    } else {
      byId.set(item.id, {
        id: item.id,
        category: (item.category as CategoryCode) || 'creative_services',
        title: item.title || 'Studio Service',
        shortDescription: item.shortDescription || '',
        fullDescription: item.fullDescription || item.shortDescription || '',
        features: Array.isArray(item.features) ? item.features : [],
        suitableFor: item.suitableFor || '',
        priceLabel: item.priceLabel || 'Price on request',
        imageUrl: item.imageUrl || workspaceImg,
        aspectHint: item.aspectHint || '16:10',
        enabled: item.enabled !== false,
        sortOrder: Number.isFinite(Number(item.sortOrder)) ? Number(item.sortOrder) : 99,
      });
    }
  }

  return Array.from(byId.values())
    .filter((svc) => !disabledCategories.includes(svc.category))
    .sort((a, b) => a.sortOrder - b.sortOrder);
}
