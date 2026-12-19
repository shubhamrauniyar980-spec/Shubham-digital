/**
 * ============================================================================
 * EASY-TO-REPLACE POSTER PORTFOLIO SHOWCASE
 * ============================================================================
 * To replace any poster image in the future:
 * 1. Save your new sharp image (4:5 portrait recommended, e.g. 1200x1500)
 *    inside `public/assets/posters/`.
 * 2. Update the `image` path, `title`, `subtitle`, or `description` below.
 * All gallery cards, category filters, and lightbox previews update automatically.
 * ============================================================================
 */

export type PosterCategoryId =
  | 'All'
  | 'Hotel'
  | 'Jewellery'
  | 'Perfume'
  | 'Electronics'
  | 'Footwear';

export interface PosterShowcaseItem {
  id: string;
  index: string;
  category: Exclude<PosterCategoryId, 'All'>;
  title: string;
  campaignLabel: string;
  paletteLabel: string;
  description: string;
  highlights: string[];
  image: string;
  alt: string;
  /** Category-adaptive surface accent colors (preserves overall studio identity) */
  accentBg: string;
  accentBorder: string;
  accentText: string;
  accentChipBg: string;
}

export const POSTER_CATEGORIES: PosterCategoryId[] = [
  'All',
  'Hotel',
  'Jewellery',
  'Perfume',
  'Electronics',
  'Footwear',
];

export const CATEGORY_THEME_META: Record<
  Exclude<PosterCategoryId, 'All'>,
  { label: string; tagline: string; swatch: string; surface: string; border: string }
> = {
  Hotel: {
    label: 'Hotel & Resort',
    tagline: 'Forest green, cream & champagne gold hospitality campaigns.',
    swatch: '#1F4D3A',
    surface: '#122E22',
    border: 'rgba(201, 164, 76, 0.45)',
  },
  Jewellery: {
    label: 'Jewellery',
    tagline: 'Deep burgundy velvet, warm ivory & heirloom gold presentation.',
    swatch: '#6B1325',
    surface: '#3B0B15',
    border: 'rgba(223, 184, 92, 0.45)',
  },
  Perfume: {
    label: 'Perfume',
    tagline: 'Charcoal black, warm gold & dramatic fragrance studio lighting.',
    swatch: '#26211A',
    surface: '#161411',
    border: 'rgba(224, 184, 90, 0.45)',
  },
  Electronics: {
    label: 'Electronics',
    tagline: 'Midnight navy, graphite & crisp electric-blue product highlights.',
    swatch: '#0E2E5C',
    surface: '#091B34',
    border: 'rgba(72, 174, 255, 0.4)',
  },
  Footwear: {
    label: 'Footwear',
    tagline: 'Obsidian, burnt orange & warm cream athletic campaign energy.',
    swatch: '#C95A10',
    surface: '#1A130E',
    border: 'rgba(242, 122, 26, 0.45)',
  },
};

export const POSTER_SHOWCASE_ITEMS: PosterShowcaseItem[] = [
  {
    id: 'hotel-himalayan-grand',
    index: '01',
    category: 'Hotel',
    title: 'The Himalayan Grand',
    campaignLabel: 'Luxury Resort & Hospitality Campaign',
    paletteLabel: 'Forest Green · Champagne Gold · Ivory',
    description:
      'Editorial hospitality poster crafted with deep forest green tones, glowing architectural twilight photography, and clear booking hierarchy.',
    highlights: [
      'Twilight infinity pool & mountain architecture',
      'Balanced amenity iconography (Rooms, Dining, Views)',
      'Prominent gold Book Your Stay call-to-action',
    ],
    image: '/assets/posters/poster_hotel_himalayan_grand.jpg',
    alt: 'The Himalayan Grand luxury resort and hotel poster design in forest green and champagne gold',
    accentBg: '#122E22',
    accentBorder: 'rgba(201, 164, 76, 0.45)',
    accentText: '#E6CA7E',
    accentChipBg: 'rgba(31, 77, 58, 0.85)',
  },
  {
    id: 'perfume-prestige',
    index: '02',
    category: 'Perfume',
    title: 'Prestige Eau De Parfum',
    campaignLabel: 'Luxury Fragrance Product Launch',
    paletteLabel: 'Charcoal Black · Warm Gold · Amber',
    description:
      'High-drama studio fragrance composition featuring sculpted crystal reflections, botanical styling, amber mist, and refined gold serif headlines.',
    highlights: [
      'Macro glass lighting & marble pedestal reflection',
      'Ivory rose, oud wood & jasmine note storytelling',
      'Editorial serif headline hierarchy with golden depth',
    ],
    image: '/assets/posters/poster_perfume_prestige.jpg',
    alt: 'Prestige Eau De Parfum luxury perfume poster design with warm golden studio lighting',
    accentBg: '#161411',
    accentBorder: 'rgba(224, 184, 90, 0.45)',
    accentText: '#EAD086',
    accentChipBg: 'rgba(22, 20, 17, 0.85)',
  },
  {
    id: 'jewellery-gold',
    index: '03',
    category: 'Jewellery',
    title: 'Timeless 22K Gold Collection',
    campaignLabel: 'Editorial Bridal & Fine Jewellery',
    paletteLabel: 'Burgundy Velvet · Rich Gold · Ivory',
    description:
      'Regal fine-jewellery campaign pairing intricate 22K gold craftsmanship against rich burgundy velvet drapery with poised serif typography.',
    highlights: [
      'Crisp macro highlight on necklace & jhumka detailing',
      'Royal velvet backdrop creating luminous gold contrast',
      'Clear trust markers & Explore Collection footer',
    ],
    image: '/assets/posters/poster_jewellery_gold.jpg',
    alt: 'Timeless 22K gold jewellery necklace and earrings poster on burgundy velvet',
    accentBg: '#3B0B15',
    accentBorder: 'rgba(223, 184, 92, 0.45)',
    accentText: '#F0D284',
    accentChipBg: 'rgba(59, 11, 21, 0.85)',
  },
  {
    id: 'electronics-smartwatch',
    index: '04',
    category: 'Electronics',
    title: 'Smarter Every Second',
    campaignLabel: 'Consumer Tech & Wearable Campaign',
    paletteLabel: 'Midnight Navy · Electric Blue · Slate',
    description:
      'High-impact commercial tech poster showcasing hero product lighting, scannable specification callouts, and sharp contrast for digital feeds.',
    highlights: [
      'Crisp hero smartwatch angle on volcanic stone plinth',
      'Left-aligned scannable feature rail (Fitness, Battery)',
      'High-contrast social & e-commerce conversion layout',
    ],
    image: '/assets/posters/poster_electronics_smartwatch.jpg',
    alt: 'Smartwatch electronics poster design in midnight navy and electric blue',
    accentBg: '#091B34',
    accentBorder: 'rgba(72, 174, 255, 0.4)',
    accentText: '#8CD0FF',
    accentChipBg: 'rgba(9, 27, 52, 0.85)',
  },
  {
    id: 'footwear-sneakers',
    index: '05',
    category: 'Footwear',
    title: 'Step Into Greatness',
    campaignLabel: 'Athletic Footwear Concept Campaign',
    paletteLabel: 'Obsidian · Signal Orange · Warm Cream',
    description:
      'Dynamic sports-commercial poster capturing suspended footwear motion, bold kinetic typography, and crisp material texture on rugged stone.',
    highlights: [
      'Dynamic angled hero shoe composition with motion depth',
      'Bold athletic headline & crisp side feature markers',
      'Balanced obsidian, burnt orange & cream contrast',
    ],
    image: '/assets/posters/poster_footwear_sneakers.jpg',
    alt: 'Athletic sneaker footwear concept poster in black, orange, and warm cream',
    accentBg: '#1A130E',
    accentBorder: 'rgba(242, 122, 26, 0.45)',
    accentText: '#FFAA66',
    accentChipBg: 'rgba(26, 19, 14, 0.85)',
  },
];
