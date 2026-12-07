// Comprehensive 500+ Category Store Logos Library
// 50 unique logo designs for each of the 10 store categories
// Enhanced with distinct Gemini frame geometries, rich 3D shading, badges, and high-contrast light-mode palettes

import { FOOD_LOGOS } from './logos/foodLogos.js';
import { FASHION_LOGOS } from './logos/fashionLogos.js';
import { ELECTRONICS_LOGOS } from './logos/electronicsLogos.js';
import { BEAUTY_LOGOS } from './logos/beautyLogos.js';
import { JEWELRY_LOGOS } from './logos/jewelryLogos.js';
import { COFFEE_LOGOS } from './logos/coffeeLogos.js';
import { SPORTS_LOGOS } from './logos/sportsLogos.js';
import { HOME_LOGOS } from './logos/homeLogos.js';
import { PETS_LOGOS } from './logos/petsLogos.js';
import { AUTO_LOGOS } from './logos/autoLogos.js';
import { renderGeminiLogoSvg, ICON_PATHS } from './logos/geminiFrames.js';

export const LOGO_CATEGORIES = [
  {
    "id": "food",
    "name": "Food & Groceries",
    "emoji": "🍔",
    "desc": "Restaurants, organic food, fresh farm groceries, fast food & catering"
  },
  {
    "id": "fashion",
    "name": "Fashion & Apparel",
    "emoji": "👗",
    "desc": "Streetwear, luxury apparel, boutique, clothing lines & footwear"
  },
  {
    "id": "electronics",
    "name": "Electronics & Tech",
    "emoji": "💻",
    "desc": "Gadgets, audio, smartphones, computer gear & smart home"
  },
  {
    "id": "beauty",
    "name": "Beauty & Cosmetics",
    "emoji": "💄",
    "desc": "Skincare, botanical cosmetics, makeup, spa & perfumes"
  },
  {
    "id": "jewelry",
    "name": "Jewelry & Luxury",
    "emoji": "💍",
    "desc": "Fine jewelry, chronograph timepieces, gold, diamonds & accessories"
  },
  {
    "id": "coffee",
    "name": "Cafe & Bakery",
    "emoji": "☕",
    "desc": "Artisan espresso, pastries, sourdough bakery & dessert shops"
  },
  {
    "id": "sports",
    "name": "Sports & Fitness",
    "emoji": "⚽",
    "desc": "Gym apparel, athletics, fitness equipment, supplements & activewear"
  },
  {
    "id": "home",
    "name": "Home & Living",
    "emoji": "🏠",
    "desc": "Interior decor, artisan furniture, lighting, kitchenware & bedding"
  },
  {
    "id": "pets",
    "name": "Pets & Animal Care",
    "emoji": "🐾",
    "desc": "Pet boutique, organic pet nutrition, grooming & accessories"
  },
  {
    "id": "auto",
    "name": "Automotive & Motors",
    "emoji": "🚗",
    "desc": "Auto detailing, performance parts, motors, garage & tuning"
  }
];

// Re-export individual category collections and icons
export {
  FOOD_LOGOS,
  FASHION_LOGOS,
  ELECTRONICS_LOGOS,
  BEAUTY_LOGOS,
  JEWELRY_LOGOS,
  COFFEE_LOGOS,
  SPORTS_LOGOS,
  HOME_LOGOS,
  PETS_LOGOS,
  AUTO_LOGOS,
  ICON_PATHS
};

// Full collection of 500 redesigned logos
export const CATEGORY_LOGOS = [
  ...FOOD_LOGOS,
  ...FASHION_LOGOS,
  ...ELECTRONICS_LOGOS,
  ...BEAUTY_LOGOS,
  ...JEWELRY_LOGOS,
  ...COFFEE_LOGOS,
  ...SPORTS_LOGOS,
  ...HOME_LOGOS,
  ...PETS_LOGOS,
  ...AUTO_LOGOS
];

// Re-export SVG generator with Gemini frame rendering
export const renderLogoSvg = renderGeminiLogoSvg;

export function getLogoDataUrl(logo, customTitle = null, customTagline = null, customColor = null, customSecondary = null) {
  const svg = renderLogoSvg(logo, customTitle, customTagline, customColor, customSecondary);
  if (typeof window !== 'undefined' && window.btoa) {
    try {
      return 'data:image/svg+xml;base64,' + window.btoa(unescape(encodeURIComponent(svg)));
    } catch (e) {
      return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
    }
  }
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}
