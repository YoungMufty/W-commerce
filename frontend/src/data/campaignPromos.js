/**
 * Shared Campaign Promotional System definitions & helpers.
 * Used across Seller Dashboard, Storefront Tabs, Cart Checkout Promo Validation, and Buyer Receipt.
 */

export const STORE_CAMPAIGNS_CACHE_KEY = 'openslug_store_campaign_promos';
export const ORDER_PROMO_META_KEY = 'openslug_order_promo_cards';

export const CAMPAIGN_PROMOS = [
  {
    id: 'black-friday',
    name: 'BLACK FRIDAY',
    shortLabel: 'Black Friday',
    tabLabel: '🔥 Black Friday',
    eyebrow: 'END OF SEASON',
    headline: 'BLACK FRIDAY',
    badgeText: 'SALE • UP TO 50% OFF',
    subtitle: 'Biggest markdowns across curated picks — limited time only.',
    defaultDiscount: '50% OFF',
    benefitType: 'PERCENTAGE',
    discountValue: 50,
    defaultCode: 'BLACKFRIDAY',
    ctaLabel: 'Shop Black Friday Deals',
    visualType: 'tag-hanging',
    imageUrl: '/campaigns/humanity-blackfriday.jpg',
    cartImageUrl: '/campaigns/add-to-cart.png',
    gradientClass: 'from-[#8f000b] via-[#d90b1c] to-[#590006]',
    accentHex: '#ef4444',
    pillBg: 'bg-white text-black',
    durationHours: 72,
  },
  {
    id: 'free-delivery',
    name: 'FREE DELIVERY 🚚',
    shortLabel: 'Free Delivery 🚚',
    tabLabel: '🚚 Free Delivery',
    eyebrow: '30 MIN EXPRESS DISPATCH',
    headline: 'FREE DELIVERY 🚚',
    badgeText: '₦0 SHIPPING TODAY',
    subtitle: 'Fast doorstep delivery at zero shipping fee on qualifying orders.',
    defaultDiscount: 'FREE SHIPPING',
    benefitType: 'FREE_DELIVERY',
    discountValue: 100,
    defaultCode: 'FREEDELIVERY',
    ctaLabel: 'Order With Free Delivery',
    visualType: 'delivery-poster',
    imageUrl: '/campaigns/home-delivery.jpg',
    cartImageUrl: '/campaigns/add-to-cart.png',
    gradientClass: 'from-[#7e0408] via-[#b80c14] to-[#4a0205]',
    accentHex: '#f59e0b',
    pillBg: 'bg-amber-400 text-slate-950',
    durationHours: 48,
  },
  {
    id: 'happy-new-year',
    name: 'HAPPY NEW YEAR',
    shortLabel: 'Happy New Year',
    tabLabel: '🎉 Happy New Year',
    eyebrow: 'NEW SEASON CELEBRATION',
    headline: 'HAPPY NEW YEAR',
    badgeText: 'FESTIVE 30% OFF',
    subtitle: 'Celebrate fresh beginnings with curated bundles & seasonal savings.',
    defaultDiscount: '30% OFF',
    benefitType: 'PERCENTAGE',
    discountValue: 30,
    defaultCode: 'NEWYEAR',
    ctaLabel: 'Claim New Year Offer',
    visualType: 'festive-gold',
    imageUrl: '/campaigns/humanity-happy.jpg',
    secondaryImageUrl: '/campaigns/humanity-newyear.jpg',
    cartImageUrl: '/campaigns/add-to-cart.png',
    gradientClass: 'from-[#090b10] via-[#1c1b16] to-[#3a2c09]',
    accentHex: '#eab308',
    pillBg: 'bg-amber-300 text-slate-950',
    durationHours: 168,
  },
  {
    id: 'today-offer',
    name: 'TODAY OFFER',
    shortLabel: 'Today Offer',
    tabLabel: '⚡ Today Offer',
    eyebrow: '24H FLASH CART DROP',
    headline: 'TODAY OFFER',
    badgeText: 'ENDS TONIGHT • 25% OFF',
    subtitle: 'Add today’s featured picks to cart and checkout before midnight.',
    defaultDiscount: '25% OFF',
    benefitType: 'PERCENTAGE',
    discountValue: 25,
    defaultCode: 'TODAYOFFER',
    ctaLabel: 'Grab Today Offer',
    visualType: 'flash-chrome',
    imageUrl: '/campaigns/add-to-cart.png',
    secondaryImageUrl: '/campaigns/humanity-offer.jpg',
    cartImageUrl: '/campaigns/add-to-cart.png',
    gradientClass: 'from-[#070a0f] via-[#101820] to-[#1a2e05]',
    accentHex: '#84cc16',
    pillBg: 'bg-lime-400 text-slate-950',
    durationHours: 24,
  },
];

export function getCampaignPreset(id) {
  return CAMPAIGN_PROMOS.find((c) => c.id === id) || CAMPAIGN_PROMOS[0];
}

export function parsePortfolioConfig(raw) {
  if (!raw) return {};
  if (typeof raw === 'object') return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export function getCampaignCountdown(endsAt) {
  if (!endsAt) return null;
  const diff = new Date(endsAt).getTime() - Date.now();
  if (!Number.isFinite(diff) || diff <= 0) return null;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  if (days > 0) return `${days}d ${hours}h left`;
  if (hours > 0) return `${hours}h ${minutes}m left`;
  return `${Math.max(1, minutes)}m left`;
}

export function isCampaignCurrentlyLive(campaign) {
  if (!campaign || !campaign.isActive) return false;
  if (!campaign.endsAt) return true;
  const endMs = new Date(campaign.endsAt).getTime();
  return Number.isFinite(endMs) && endMs > Date.now();
}

/**
 * Returns deduplicated list of live campaigns from promoConfig (`activeCampaigns` or `activeCampaign`).
 */
export function getActiveCampaignsList(promoConfig = {}) {
  const fromArray = Array.isArray(promoConfig?.activeCampaigns) ? promoConfig.activeCampaigns : [];
  const merged = [...fromArray];
  if (promoConfig?.activeCampaign?.id) {
    const exists = merged.some((c) => c?.id === promoConfig.activeCampaign.id);
    if (!exists) merged.unshift(promoConfig.activeCampaign);
  }
  const seen = new Set();
  return merged.filter((c) => {
    if (!c?.id || seen.has(c.id)) return false;
    seen.add(c.id);
    return isCampaignCurrentlyLive(c);
  });
}

export function cacheStoreCampaignPromos({ sellerId, storeId, storeSlug, storeName, campaigns }) {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(STORE_CAMPAIGNS_CACHE_KEY);
    const map = raw ? JSON.parse(raw) : {};
    const entry = {
      sellerId: sellerId || null,
      storeId: storeId || null,
      storeSlug: storeSlug || null,
      storeName: storeName || null,
      campaigns: Array.isArray(campaigns) ? campaigns : [],
      updatedAt: Date.now(),
    };
    const keys = [sellerId, storeId, storeSlug, storeName].filter(Boolean).map(String);
    keys.forEach((k) => {
      map[k] = entry;
    });
    localStorage.setItem(STORE_CAMPAIGNS_CACHE_KEY, JSON.stringify(map));
  } catch {}
}

export function readCachedCampaignPromosForItems(cartItems = []) {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORE_CAMPAIGNS_CACHE_KEY);
    if (!raw) return [];
    const map = JSON.parse(raw);
    const keys = new Set();
    cartItems.forEach((item) => {
      [item.sellerId, item.storeId, item.storeSlug, item.seller, item.storeName].filter(Boolean).forEach((k) => keys.add(String(k)));
    });
    const collected = [];
    const seen = new Set();
    const listEntries = keys.size > 0
      ? Array.from(keys).map((k) => map[k]).filter(Boolean)
      : Object.values(map);

    listEntries.forEach((entry) => {
      (entry?.campaigns || []).forEach((c) => {
        if (!isCampaignCurrentlyLive(c)) return;
        const code = String(c.promoCode || '').toUpperCase();
        if (!code || seen.has(`${c.id}:${code}`)) return;
        seen.add(`${c.id}:${code}`);
        collected.push({
          ...c,
          sellerId: entry.sellerId,
          storeId: entry.storeId,
          storeSlug: entry.storeSlug,
          storeName: entry.storeName,
        });
      });
    });
    return collected;
  } catch {
    return [];
  }
}

/**
 * Resolves a promo code cleanly against active store campaigns & selected product restrictions.
 */
export function resolveStoreCampaignPromoCode({ code, storeCampaigns = [], cartItems = [] }) {
  const cleanCode = String(code || '').trim().toUpperCase();
  if (!cleanCode) return null;

  const matched = (storeCampaigns || []).find((c) => {
    if (!isCampaignCurrentlyLive(c)) return false;
    const cCode = String(c.promoCode || c.defaultCode || '').trim().toUpperCase();
    return cCode === cleanCode;
  });

  if (!matched) return null;

  const preset = getCampaignPreset(matched.id);
  const selectedIds = Array.isArray(matched.selectedProductIds) ? matched.selectedProductIds.map(String) : [];

  if (selectedIds.length > 0 && Array.isArray(cartItems) && cartItems.length > 0) {
    const hasMatch = cartItems.some((item) => {
      const pid = String(item.productId || item.id || '');
      return selectedIds.includes(pid);
    });
    if (!hasMatch) {
      return {
        error: `Code "${cleanCode}" applies only to selected ${matched.headline || preset.name} products.`,
      };
    }
  }

  const benefitType = matched.benefitType || preset.benefitType || 'PERCENTAGE';
  const rawVal = Number(matched.discountPercent ?? matched.discountValue ?? preset.discountValue ?? 20);
  const discountType = benefitType === 'FREE_DELIVERY' ? 'FREE_DELIVERY' : benefitType === 'FIXED' ? 'FIXED' : 'PERCENTAGE';

  return {
    promoObj: {
      id: `campaign-${matched.id}-${cleanCode}`,
      code: cleanCode,
      discountType,
      discountValue: discountType === 'FREE_DELIVERY' ? 0 : Math.max(1, rawVal),
      benefitType,
      sellerId: matched.sellerId || null,
      storeId: matched.storeId || null,
      selectedProductIds: selectedIds,
      productId: selectedIds.length === 1 ? selectedIds[0] : null,
      promoCard: {
        id: matched.id,
        name: matched.name || preset.name,
        headline: matched.headline || preset.headline,
        badgeText: matched.badgeText || preset.badgeText,
        promoCode: cleanCode,
        benefitType,
        discountValue: rawVal,
        imageUrl: matched.imageUrl || preset.imageUrl,
        cartImageUrl: matched.cartImageUrl || preset.cartImageUrl,
        gradientClass: preset.gradientClass,
      },
    },
  };
}

export function saveOrderPromoCardMeta(keys = [], promoMeta) {
  if (typeof window === 'undefined' || !promoMeta) return;
  try {
    const raw = localStorage.getItem(ORDER_PROMO_META_KEY);
    const map = raw ? JSON.parse(raw) : {};
    keys.filter(Boolean).forEach((k) => {
      map[String(k)] = promoMeta;
    });
    localStorage.setItem(ORDER_PROMO_META_KEY, JSON.stringify(map));
  } catch {}
}

export function getOrderPromoCardMeta(order) {
  if (!order) return null;
  if (order.promoCard) return order.promoCard;
  if (order.appliedPromoCard) return order.appliedPromoCard;

  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(ORDER_PROMO_META_KEY);
      if (raw) {
        const map = JSON.parse(raw);
        const candidates = [order.id, order._id, order.transactionRef, order.paymentReference].filter(Boolean);
        for (const k of candidates) {
          if (map[String(k)]) return map[String(k)];
        }
      }
    } catch {}
  }

  // Fallback reconstruct from backend promoCode relation or string if available
  const codeObj = order.promoCode && typeof order.promoCode === 'object' ? order.promoCode : null;
  const codeStr = codeObj?.code || (typeof order.promoCode === 'string' ? order.promoCode : order.promoCodeStr);
  if (!codeStr) return null;

  const clean = String(codeStr).toUpperCase();
  const presetMatch = CAMPAIGN_PROMOS.find((p) => p.defaultCode === clean || clean.includes(p.defaultCode));
  const preset = presetMatch || CAMPAIGN_PROMOS[0];
  return {
    id: preset.id,
    name: preset.name,
    headline: presetMatch ? preset.headline : `PROMO CODE ${clean}`,
    badgeText: codeObj?.discountType === 'PERCENTAGE'
      ? `${codeObj.discountValue}% OFF APPLIED`
      : codeObj?.discountType === 'FIXED'
        ? `₦${Number(codeObj.discountValue || 0).toLocaleString()} OFF`
        : preset.badgeText,
    promoCode: clean,
    benefitType: codeObj?.discountType || preset.benefitType,
    discountSaved: Number(order.promoDiscount || order.discountAmount || 0),
    imageUrl: preset.imageUrl,
    cartImageUrl: preset.cartImageUrl,
    gradientClass: preset.gradientClass,
  };
}

export function serializeCampaignShareText({ campaign, storeName, storeUrl }) {
  const headline = campaign?.headline || campaign?.name || 'Special Promotion';
  const badge = campaign?.badgeText || campaign?.defaultDiscount || '';
  const code = campaign?.promoCode || campaign?.defaultCode || '';
  const subtitle = campaign?.subtitle || '';

  return [
    `🔥 ${headline} — ${storeName || 'OpenSlug Store'}`,
    badge ? `💥 Offer: ${badge}` : null,
    subtitle || null,
    code ? `🏷️ Use Promo Code: ${code}` : null,
    storeUrl ? `🛍️ Shop Now: ${storeUrl}` : null,
  ]
    .filter(Boolean)
    .join('\n');
}
