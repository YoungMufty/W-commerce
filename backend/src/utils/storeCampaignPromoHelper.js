const prisma = require('./prismaClient');

const CAMPAIGN_PRESETS = {
  'black-friday': { id: 'black-friday', name: 'BLACK FRIDAY', headline: 'BLACK FRIDAY', badgeText: 'SALE • UP TO 50% OFF', benefitType: 'PERCENTAGE', discountValue: 50, defaultCode: 'BLACKFRIDAY', imageUrl: '/campaigns/humanity-blackfriday.jpg', cartImageUrl: '/campaigns/add-to-cart.png' },
  'free-delivery': { id: 'free-delivery', name: 'FREE DELIVERY 🚚', headline: 'FREE DELIVERY 🚚', badgeText: '₦0 SHIPPING TODAY', benefitType: 'FREE_DELIVERY', discountValue: 0, defaultCode: 'FREEDELIVERY', imageUrl: '/campaigns/home-delivery.jpg', cartImageUrl: '/campaigns/add-to-cart.png' },
  'happy-new-year': { id: 'happy-new-year', name: 'HAPPY NEW YEAR', headline: 'HAPPY NEW YEAR', badgeText: 'FESTIVE 30% OFF', benefitType: 'PERCENTAGE', discountValue: 30, defaultCode: 'NEWYEAR', imageUrl: '/campaigns/humanity-happy.jpg', cartImageUrl: '/campaigns/add-to-cart.png' },
  'today-offer': { id: 'today-offer', name: 'TODAY OFFER', headline: 'TODAY OFFER', badgeText: 'ENDS TONIGHT • 25% OFF', benefitType: 'PERCENTAGE', discountValue: 25, defaultCode: 'TODAYOFFER', imageUrl: '/campaigns/add-to-cart.png', cartImageUrl: '/campaigns/add-to-cart.png' },
};

function parseConfigSafe(raw) {
  if (!raw) return {};
  if (typeof raw === 'object') return raw;
  try { return JSON.parse(raw); } catch { return {}; }
}

function getActiveCampaignsFromStore(store) {
  const cfg = parseConfigSafe(store?.portfolioConfig);
  const promoCfg = cfg?.promoConfig || {};
  const list = Array.isArray(promoCfg.activeCampaigns) ? [...promoCfg.activeCampaigns] : [];
  if (promoCfg.activeCampaign?.id && !list.some((c) => c?.id === promoCfg.activeCampaign.id)) {
    list.unshift(promoCfg.activeCampaign);
  }
  const now = Date.now();
  return list.filter((c) => c && c.isActive && (!c.endsAt || new Date(c.endsAt).getTime() > now));
}

/**
 * Finds an active promotional campaign card across stores matching a promo code.
 */
async function findActiveCampaignPromo({ code, sellerIds = [], productIds = [] }) {
  const cleanCode = String(code || '').trim().toUpperCase();
  if (!cleanCode) return null;

  const stores = await prisma.store.findMany({
    where: {
      ...(Array.isArray(sellerIds) && sellerIds.length > 0 ? { sellerId: { in: sellerIds } } : {}),
      portfolioConfig: { not: null },
    },
    select: {
      id: true,
      sellerId: true,
      storeName: true,
      portfolioSlug: true,
      portfolioConfig: true,
    },
  });

  const cartIds = Array.isArray(productIds) ? productIds.map(String) : [];

  for (const store of stores) {
    const activeList = getActiveCampaignsFromStore(store);
    const matched = activeList.find((c) => {
      const cCode = String(c.promoCode || c.defaultCode || '').trim().toUpperCase();
      return cCode === cleanCode;
    });

    if (!matched) continue;

    const selectedIds = Array.isArray(matched.selectedProductIds) ? matched.selectedProductIds.map(String) : [];
    if (selectedIds.length > 0 && cartIds.length > 0) {
      const overlaps = cartIds.some((id) => selectedIds.includes(id));
      if (!overlaps) {
        return { error: `This promo code applies only to selected ${matched.headline || matched.name} products.` };
      }
    }

    const preset = CAMPAIGN_PRESETS[matched.id] || CAMPAIGN_PRESETS['today-offer'];
    const benefitType = matched.benefitType || preset.benefitType || 'PERCENTAGE';
    const rawVal = Number(matched.discountPercent ?? matched.discountValue ?? preset.discountValue ?? 20);
    const discountType = benefitType === 'FREE_DELIVERY' ? 'FREE_DELIVERY' : benefitType === 'FIXED' ? 'FIXED' : 'PERCENTAGE';

    return {
      promo: {
        id: `campaign-${store.id}-${matched.id}`,
        code: cleanCode,
        description: `${matched.headline || preset.headline} (${matched.badgeText || preset.badgeText})`,
        sellerId: store.sellerId,
        storeId: store.id,
        productId: selectedIds.length === 1 ? selectedIds[0] : null,
        selectedProductIds: selectedIds,
        discountType,
        discountValue: discountType === 'FREE_DELIVERY' ? 0 : Math.max(1, rawVal),
        benefitType,
        isCampaignPromo: true,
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
        },
      },
    };
  }

  return null;
}

module.exports = {
  getActiveCampaignsFromStore,
  findActiveCampaignPromo,
};
