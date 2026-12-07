/**
 * Role and route access helpers for Seller accounts.
 * Sellers are restricted to:
 * - Their Dashboard & Seller Hub (`/seller/*`)
 * - Their Own Storefront (`/store/:slug` / `/preview/:engine/:storeId`)
 * - The Live Feed (`/feed`)
 * Buyer shopping routes (`/shop`, `/deals`, `/cart`, `/product/*`, `/buyer/*`, etc.)
 * and shopping actions (addToCart, cart drawer) are blocked for Seller accounts.
 */

export const isSellerUser = (user) =>
  Boolean(user?.role && String(user.role).toUpperCase() === 'SELLER');

const slugify = (val) =>
  String(val || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

export const getSellerStoreSlug = (user, storeConfig = null) => {
  if (!user && !storeConfig) return '';
  return (
    storeConfig?.portfolioSlug ||
    storeConfig?.slug ||
    user?.store?.slug ||
    user?.username ||
    user?.storeSlug ||
    (user?.storeName ? slugify(user.storeName) : '') ||
    (storeConfig?.storeName ? slugify(storeConfig.storeName) : '') ||
    (user?.id ? `store-${user.id}` : '')
  );
};

export const getSellerStorePath = (user, storeConfig = null) => {
  const slug = getSellerStoreSlug(user, storeConfig);
  return slug ? `/store/${slug}` : '/seller/dashboard';
};

export const isOwnSellerStorePath = (pathname, user, storeConfig = null) => {
  if (!pathname) return false;
  const parts = pathname.split('/').filter(Boolean);
  // Expect /store/:slug or /preview/:engine/:storeId
  const targetToken =
    parts[0] === 'store'
      ? decodeURIComponent(parts[1] || '').toLowerCase()
      : parts[0] === 'preview'
      ? decodeURIComponent(parts[2] || '').toLowerCase()
      : '';

  if (!targetToken) return false;

  const knownTokens = new Set(
    [
      getSellerStoreSlug(user, storeConfig),
      user?.username,
      user?.storeSlug,
      user?.store?.slug,
      user?.store?.id,
      user?.id,
      user?.id ? `store-${user.id}` : null,
      storeConfig?.portfolioSlug,
      storeConfig?.slug,
      storeConfig?.id,
      user?.storeName ? slugify(user.storeName) : null,
      storeConfig?.storeName ? slugify(storeConfig.storeName) : null,
    ]
      .filter(Boolean)
      .map((t) => String(t).toLowerCase())
  );

  // Allow StorefrontRouter to perform authoritative sellerId check if store slug isn't hydrated yet
  if (knownTokens.size === 0) return true;
  return knownTokens.has(targetToken);
};

export const isSellerAllowedRoute = (pathname, user, storeConfig = null) => {
  if (!pathname) return false;
  if (pathname === '/seller' || pathname.startsWith('/seller/')) return true;
  if (pathname === '/feed' || pathname.startsWith('/feed/')) return true;
  if (pathname.startsWith('/store/') || pathname.startsWith('/preview/')) {
    return isOwnSellerStorePath(pathname, user, storeConfig);
  }
  return false;
};
