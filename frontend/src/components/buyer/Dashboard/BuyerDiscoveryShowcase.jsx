import React, { useEffect, useMemo, useState } from 'react';
import { Bell, Menu, Search, SlidersHorizontal, ShoppingBag, Sparkles, ArrowRight, Plus, Check, Store, ExternalLink, Eye } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useCartStore } from '../../../store/cartStore';
import { apiClient } from '../../../utils/apiClient';
import { resolveProductImage, getImageUrl } from '../../../utils/imageHelpers';
import { STARTER_PRODUCTS } from '../../../data/starterDrops';
import { PLACEHOLDER_AVATAR, PLACEHOLDER_IMAGE } from '@/constants/placeholders';

const NOISE_TERMS = ['strict policy', 'no returns', 'test low stock', 'test store'];

const isNoiseEntity = (text = '') => {
  const lower = String(text || '').toLowerCase().trim();
  return !lower || NOISE_TERMS.some((term) => lower.includes(term));
};

const formatNaira = (amount) => {
  const n = Number(amount || 0);
  if (Number.isNaN(n)) return '₦0';
  return `₦${n.toLocaleString()}`;
};

const normalizeProductRecord = (p, index = 0) => {
  const rawImg =
    (Array.isArray(p?.images) && (p.images[0]?.url || (typeof p.images[0] === 'string' ? p.images[0] : null))) ||
    p?.imageUrl ||
    p?.coverUrl ||
    null;

  const resolvedImg = rawImg ? getImageUrl(rawImg) : resolveProductImage(p, p?.title, p?.category);
  const price = Number(p?.flashPrice || p?.price || 0);
  const origPrice = Number(p?.price || 0);
  const hasFlashDiscount = Boolean(p?.isFlashSale && p?.flashPrice && origPrice > price);
  const discountPct = hasFlashDiscount
    ? Math.max(5, Math.round(((origPrice - price) / origPrice) * 100))
    : Number(p?.discountPercentage || 0);

  const storeSlug = p?.store?.portfolioSlug || p?.store?.slug || p?.store?.id || p?.storeId || '';
  const storeName = p?.store?.storeName || p?.store?.name || 'Verified Market Store';
  const isStarter = String(p?.id || '').startsWith('starter-');

  return {
    id: p?.id || p?._id || `mkt-${index}`,
    title: String(p?.title || p?.name || 'Marketplace Item').trim(),
    description: p?.description || '',
    storeId: p?.store?.id || p?.storeId || '',
    storeName,
    storeSlug,
    storeLogo: p?.store?.logoUrl ? getImageUrl(p.store.logoUrl) : null,
    category: String(p?.category || 'General').trim(),
    price,
    originalPrice: hasFlashDiscount ? origPrice : null,
    discountTag: discountPct > 0 ? `${discountPct}% OFF` : (p?.isFlashSale ? 'FLASH DEAL' : null),
    imageUrl: resolvedImg || PLACEHOLDER_IMAGE,
    productUrl: !isStarter && p?.id ? `/product/${p.id}` : (storeSlug ? `/store/${storeSlug}` : '/shop'),
    storeUrl: storeSlug ? `/store/${storeSlug}` : '/shop',
    rawProduct: p,
    isStarter,
  };
};

export default function BuyerDiscoveryShowcase({
  user,
  profile,
  unreadNotifications = 0,
  onOpenNotifications,
  onOpenMenu,
}) {
  const navigate = useNavigate();
  const addToCart = useCartStore((s) => s.addToCart);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Picks');
  const [selectedStoreSlug, setSelectedStoreSlug] = useState('ALL');
  const [activeSlide, setActiveSlide] = useState(0);
  const [showFilters, setShowFilters] = useState(false);
  const [maxPriceFilter, setMaxPriceFilter] = useState('all');
  const [addedId, setAddedId] = useState(null);
  const [isLoadingMarket, setIsLoadingMarket] = useState(true);
  const [marketProducts, setMarketProducts] = useState(() =>
    STARTER_PRODUCTS.map((p, idx) => normalizeProductRecord(p, idx))
  );
  const [marketStores, setMarketStores] = useState([]);

  const firstName = useMemo(() => {
    if (profile?.firstName) return profile.firstName;
    if (user?.name) return user.name.trim().split(' ')[0];
    return 'Buyer';
  }, [profile?.firstName, user?.name]);

  const avatarSrc = profile?.avatarUrl || user?.avatarUrl || PLACEHOLDER_AVATAR;

  // Fetch live Market Stores & Market Products from backend
  useEffect(() => {
    let cancelled = false;
    (async () => {
      setIsLoadingMarket(true);
      try {
        const [prodRes, storeRes] = await Promise.allSettled([
          apiClient.get('/api/v1/products', { params: { limit: 48 } }),
          apiClient.get('/api/v1/stores', { params: { limit: 24 } }),
        ]);

        const rawProds =
          prodRes.status === 'fulfilled'
            ? prodRes.value?.data?.data || prodRes.value?.data?.products || (Array.isArray(prodRes.value?.data) ? prodRes.value.data : [])
            : [];

        const validProds = (Array.isArray(rawProds) ? rawProds : [])
          .filter((p) => p && p.id && !isNoiseEntity(p.title) && !isNoiseEntity(p.store?.storeName))
          .map((p, idx) => normalizeProductRecord(p, idx));

        const extractedStoreMap = new Map();
        const seenStoreNames = new Set();
        validProds.forEach((item) => {
          const key = item.storeSlug || item.storeId;
          const normName = String(item.storeName || '').toLowerCase().trim();
          if (key && !isNoiseEntity(item.storeName)) {
            if (extractedStoreMap.has(key)) {
              extractedStoreMap.get(key).productCount += 1;
            } else if (!seenStoreNames.has(normName)) {
              seenStoreNames.add(normName);
              extractedStoreMap.set(key, {
                id: item.storeId || key,
                name: item.storeName,
                slug: item.storeSlug || item.storeId,
                logoUrl: item.storeLogo,
                category: item.category,
                productCount: 1,
                url: item.storeUrl,
              });
            }
          }
        });

        const rawStores =
          storeRes.status === 'fulfilled'
            ? storeRes.value?.data?.stores || storeRes.value?.data?.data || (Array.isArray(storeRes.value?.data) ? storeRes.value.data : [])
            : [];

        (Array.isArray(rawStores) ? rawStores : []).forEach((s) => {
          const slug = s?.portfolioSlug || s?.slug || s?.id;
          const name = s?.storeName || s?.name;
          const normName = String(name || '').toLowerCase().trim();
          if (!slug || isNoiseEntity(name)) return;
          if (!extractedStoreMap.has(slug) && !seenStoreNames.has(normName)) {
            const prodCount = Number(s?._count?.products || 0);
            if (prodCount > 0 || s?.portfolioSlug) {
              seenStoreNames.add(normName);
              extractedStoreMap.set(slug, {
                id: s.id,
                name,
                slug,
                logoUrl: s.logoUrl ? getImageUrl(s.logoUrl) : null,
                category: s.category || 'Store',
                productCount: prodCount,
                url: `/store/${slug}`,
              });
            }
          }
        });

        if (!cancelled) {
          if (validProds.length > 0) {
            setMarketProducts(validProds);
          }
          setMarketStores(Array.from(extractedStoreMap.values()).slice(0, 12));
        }
      } catch {
        // Keep starter fallback when network fails
      } finally {
        if (!cancelled) setIsLoadingMarket(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  // Build dynamic category pills directly from live marketplace products
  const categories = useMemo(() => {
    const counts = new Map();
    marketProducts.forEach((p) => {
      const cat = p.category || 'General';
      counts.set(cat, (counts.get(cat) || 0) + 1);
    });
    const sorted = Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([cat]) => cat)
      .slice(0, 8);
    return ['All Picks', ...sorted];
  }, [marketProducts]);

  // Build Promo Carousel Slides from real marketplace products (with Product + Store preview URLs)
  const promoSlides = useMemo(() => {
    const picks = marketProducts.filter((p) => p.imageUrl && p.imageUrl !== PLACEHOLDER_IMAGE).slice(0, 5);
    const source = picks.length > 0 ? picks : marketProducts.slice(0, 5);
    return source.map((item) => ({
      id: item.id,
      headline: item.discountTag || formatNaira(item.price),
      badge: item.title,
      subtext: `${item.storeName} • ${item.category}`,
      cta: 'Preview & Order',
      image: item.imageUrl,
      productUrl: item.productUrl,
      storeUrl: item.storeUrl,
      storeName: item.storeName,
    }));
  }, [marketProducts]);

  useEffect(() => {
    if (promoSlides.length <= 1) return undefined;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % promoSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, [promoSlides.length]);

  const safeSlideIdx = promoSlides.length > 0 ? activeSlide % promoSlides.length : 0;
  const currentPromo = promoSlides[safeSlideIdx];

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return marketProducts.filter((item) => {
      const catMatch =
        selectedCategory === 'All Picks' ||
        item.category.toLowerCase() === selectedCategory.toLowerCase();
      const storeMatch =
        selectedStoreSlug === 'ALL' ||
        item.storeSlug === selectedStoreSlug ||
        item.storeId === selectedStoreSlug;
      const searchMatch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.storeName.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      const priceMatch =
        maxPriceFilter === 'all' ||
        (maxPriceFilter === 'under5k' && item.price <= 5000) ||
        (maxPriceFilter === 'under10k' && item.price <= 10000);

      return catMatch && storeMatch && searchMatch && priceMatch;
    });
  }, [marketProducts, maxPriceFilter, searchQuery, selectedCategory, selectedStoreSlug]);

  const handleQuickAdd = async (e, item) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await addToCart(item.rawProduct || item, 1);
      setAddedId(item.id);
      toast.success(`${item.title} added to cart!`, { icon: '🛍️' });
      setTimeout(() => setAddedId(null), 1600);
    } catch {
      toast.error('Could not add item to cart');
    }
  };

  return (
    <section
      aria-label="Buyer Market Stores & Product Showcase"
      className="relative overflow-hidden rounded-[2rem] border border-orange-200/70 dark:border-orange-500/20 bg-white dark:bg-[#121316] shadow-[0_14px_40px_-14px_rgba(248,72,36,0.18)] p-4 sm:p-6"
    >
      {/* Warm Peach/Orange Top-Right Glow matching mockup */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-14 -right-12 w-72 h-56 rounded-full bg-gradient-to-br from-[#ff8a5b]/35 via-[#ffb496]/25 to-transparent dark:from-[#ff6b35]/20 dark:via-[#ff6b35]/10 dark:to-transparent blur-2xl"
      />

      <div className="relative z-10 space-y-4">
        {/* 1. Profile Greeting Header Row */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src={avatarSrc}
              alt={firstName}
              onError={(e) => {
                e.currentTarget.src = PLACEHOLDER_AVATAR;
              }}
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full object-cover border-2 border-orange-200 dark:border-orange-500/40 shadow-sm shrink-0 bg-orange-50"
            />
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 dark:text-white truncate">
                Hi, {firstName}
              </h2>
              <p className="text-[11px] font-semibold text-slate-500 dark:text-zinc-400 truncate">
                Connected to live OpenSlug stores &amp; previews
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onOpenNotifications}
              aria-label="View buyer notifications"
              className="relative w-10 h-10 rounded-full bg-white/90 dark:bg-white/10 border border-slate-200/80 dark:border-white/10 flex items-center justify-center text-slate-800 dark:text-white hover:border-orange-400 transition-colors cursor-pointer"
            >
              <Bell size={18} />
              {unreadNotifications > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-[#f84824] ring-2 ring-white dark:ring-[#121316]" />
              )}
            </button>

            <button
              type="button"
              onClick={onOpenMenu}
              aria-label="Open menu shortcuts"
              className="w-10 h-10 rounded-full bg-white/90 dark:bg-white/10 border border-slate-200/80 dark:border-white/10 flex items-center justify-center text-slate-800 dark:text-white hover:border-orange-400 transition-colors cursor-pointer"
            >
              <Menu size={18} />
            </button>
          </div>
        </div>

        {/* 2. Search Bar + Vibrant Orange Filter Square Button */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          <div className="flex-1 flex items-center gap-2.5 h-12 px-4 rounded-2xl bg-white dark:bg-white/[0.06] border border-slate-200/90 dark:border-white/10 shadow-sm focus-within:border-[#f84824] focus-within:ring-2 focus-within:ring-[#f84824]/15 transition-all">
            <Search size={18} className="text-slate-400 shrink-0" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && searchQuery.trim()) {
                  navigate(`/shop?q=${encodeURIComponent(searchQuery.trim())}`);
                }
              }}
              placeholder="Search live products, stores or categories"
              aria-label="Search market products and stores"
              className="w-full bg-transparent text-sm font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
            />
          </div>

          <button
            type="button"
            onClick={() => setShowFilters((v) => !v)}
            aria-label="Toggle quick price filters"
            aria-expanded={showFilters}
            className={`w-12 h-12 rounded-2xl flex items-center justify-center text-white shrink-0 shadow-lg shadow-orange-500/30 transition-all cursor-pointer active:scale-95 ${
              showFilters
                ? 'bg-slate-900 dark:bg-white dark:text-slate-900'
                : 'bg-gradient-to-br from-[#ff6a2b] to-[#e63717] hover:brightness-105'
            }`}
          >
            <SlidersHorizontal size={18} />
          </button>
        </div>

        {/* Expandable Quick Budget Filter Bar */}
        {showFilters && (
          <div className="flex flex-wrap items-center gap-2 pt-0.5">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-zinc-400 mr-1">
              Budget:
            </span>
            {[
              { id: 'all', label: 'All Prices' },
              { id: 'under5k', label: 'Under ₦5,000' },
              { id: 'under10k', label: 'Under ₦10,000' },
            ].map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setMaxPriceFilter(opt.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                  maxPriceFilter === opt.id
                    ? 'bg-[#f84824] text-white shadow-sm'
                    : 'bg-orange-50 dark:bg-white/10 text-slate-700 dark:text-zinc-200 hover:bg-orange-100'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        )}

        {/* 3. Connected Promo Banner Carousel -> Links directly to Product Preview & Seller Store */}
        {currentPromo && (
          <div className="space-y-3">
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#141416] via-[#1c1b1d] to-[#121214] text-white min-h-[168px] sm:min-h-[196px] p-5 sm:p-7 flex items-center justify-between gap-3 shadow-[0_18px_38px_-14px_rgba(0,0,0,0.65)] border border-white/10">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-6 top-1/2 -translate-y-1/2 w-52 h-52 rounded-full bg-gradient-to-tr from-[#f84824]/30 via-amber-400/20 to-transparent blur-2xl"
              />

              <motion.div
                key={currentPromo.id}
                initial={{ opacity: 0.4, x: 8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.22 }}
                className="relative z-10 flex-1 max-w-[60%] sm:max-w-[56%] space-y-2"
              >
                <p className="text-2xl sm:text-4xl font-black tracking-tight leading-none text-white">
                  {currentPromo.headline}
                </p>
                <Link
                  to={currentPromo.productUrl}
                  className="block text-xs sm:text-sm font-bold text-zinc-100 hover:text-orange-300 leading-snug line-clamp-1 transition-colors"
                >
                  {currentPromo.badge}
                </Link>
                <Link
                  to={currentPromo.storeUrl}
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-orange-300 hover:text-orange-200 hover:underline truncate max-w-full"
                >
                  <Store size={12} className="shrink-0" />
                  <span className="truncate">{currentPromo.storeName}</span>
                  <ExternalLink size={10} className="shrink-0" />
                </Link>

                <div className="pt-1.5 flex flex-wrap items-center gap-2">
                  <Link
                    to={currentPromo.productUrl}
                    className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-xl bg-gradient-to-r from-[#e63717] via-[#f84824] to-[#ff7235] hover:brightness-110 text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-orange-600/35 active:scale-95 transition-all"
                  >
                    <span>{currentPromo.cta}</span>
                    <ArrowRight size={14} />
                  </Link>
                  <Link
                    to={currentPromo.storeUrl}
                    className="hidden sm:inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs border border-white/15 transition-colors"
                  >
                    <span>Visit Store</span>
                  </Link>
                </div>
              </motion.div>

              <Link
                to={currentPromo.productUrl}
                aria-label={`Preview ${currentPromo.badge}`}
                className="relative z-10 w-28 h-28 sm:w-44 sm:h-40 shrink-0 flex items-center justify-center group"
              >
                <img
                  src={currentPromo.image}
                  alt={currentPromo.badge}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = '/banners/graphic/food-21.jpg';
                  }}
                  className="w-full h-full object-cover rounded-2xl sm:rounded-3xl shadow-2xl border border-white/15 group-hover:scale-105 transition-transform duration-300"
                />
              </Link>
            </div>

            {/* Pagination Dots */}
            {promoSlides.length > 1 && (
              <div className="flex items-center justify-center gap-1.5" aria-label="Featured market slides">
                {promoSlides.map((slide, idx) => {
                  const active = idx === safeSlideIdx;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      onClick={() => setActiveSlide(idx)}
                      aria-label={`Show ${slide.badge}`}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        active
                          ? 'w-4 bg-[#f84824]'
                          : 'w-1.5 bg-slate-300 dark:bg-zinc-600 hover:bg-orange-400'
                      }`}
                    />
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* 4. Connected Seller Stores Row (Every chip links directly to Seller Store Preview OR filters) */}
        {marketStores.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-zinc-400 flex items-center gap-1.5">
                <Store size={12} className="text-[#f84824]" />
                Seller Stores ({marketStores.length})
              </span>
              {selectedStoreSlug !== 'ALL' && (
                <button
                  type="button"
                  onClick={() => setSelectedStoreSlug('ALL')}
                  className="text-[11px] font-extrabold text-[#f84824] hover:underline cursor-pointer"
                >
                  Show All Stores
                </button>
              )}
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {marketStores.map((st) => (
                <Link
                  key={st.slug}
                  to={st.url}
                  className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-orange-50/70 dark:bg-white/[0.06] border border-orange-200/70 dark:border-white/10 hover:border-[#f84824] transition-all shrink-0 group"
                >
                  <span className="relative w-6 h-6 rounded-full overflow-hidden bg-gradient-to-br from-[#f84824] to-amber-500 text-white text-[10px] font-black flex items-center justify-center shrink-0">
                    <span>{(st.name?.[0] || 'S').toUpperCase()}</span>
                    {st.logoUrl && (
                      <img
                        src={st.logoUrl}
                        alt={st.name}
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                    )}
                  </span>
                  <span className="text-xs font-bold text-slate-800 dark:text-zinc-100 group-hover:text-[#f84824] whitespace-nowrap">
                    {st.name}
                  </span>
                  <ExternalLink size={10} className="text-slate-400 group-hover:text-[#f84824]" />
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* 5. Category Pills Row (Live categories from Marketplace Products) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
          {categories.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-[#f84824] to-[#ff7235] text-white shadow-md shadow-orange-500/25 border border-transparent'
                    : 'bg-white dark:bg-white/[0.06] text-slate-700 dark:text-zinc-200 border border-orange-200/80 dark:border-white/10 hover:border-orange-400'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* 6. Live Connected Products Grid (All clicks open Product Preview or Seller Store) */}
        <div className="pt-1">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h3 className="text-xs sm:text-sm font-black uppercase tracking-wider text-slate-700 dark:text-zinc-200 flex items-center gap-1.5">
              <Sparkles size={14} className="text-[#f84824]" />
              <span>
                {isLoadingMarket ? 'Syncing Market Products...' : `${selectedCategory} (${filteredItems.length})`}
              </span>
            </h3>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1 text-xs font-extrabold text-[#f84824] hover:underline"
            >
              <span>Explore Marketplace</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          {filteredItems.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {filteredItems.slice(0, 8).map((item) => {
                const isAdded = addedId === item.id;
                return (
                  <div
                    key={item.id}
                    className="group rounded-2xl bg-slate-50/90 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10 overflow-hidden flex flex-col hover:border-orange-400 hover:shadow-md transition-all"
                  >
                    {/* Clickable Product Image -> Product Preview */}
                    <Link
                      to={item.productUrl}
                      className="relative aspect-[4/3] overflow-hidden bg-slate-200 dark:bg-zinc-800 block"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = '/banners/graphic/food-21.jpg';
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {item.discountTag && (
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-[#141416]/85 text-white text-[10px] font-black tracking-wide">
                          {item.discountTag}
                        </span>
                      )}
                      <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-full bg-black/70 text-white text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1">
                        <Eye size={10} /> Preview
                      </span>
                    </Link>

                    <div className="p-2.5 sm:p-3 flex-1 flex flex-col justify-between gap-2">
                      <div>
                        {/* Clickable Product Title -> Product Preview */}
                        <Link
                          to={item.productUrl}
                          className="text-xs sm:text-sm font-extrabold text-slate-900 dark:text-white line-clamp-1 hover:text-[#f84824] transition-colors block"
                        >
                          {item.title}
                        </Link>
                        {/* Clickable Store Name -> Seller Store Preview */}
                        <Link
                          to={item.storeUrl}
                          className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 dark:text-zinc-400 hover:text-[#f84824] hover:underline truncate max-w-full mt-0.5"
                        >
                          <Store size={10} className="shrink-0" />
                          <span className="truncate">{item.storeName}</span>
                        </Link>
                      </div>

                      <div className="flex items-center justify-between gap-1.5 pt-1">
                        <Link to={item.productUrl} className="min-w-0">
                          <span className="text-xs sm:text-sm font-black text-slate-900 dark:text-white">
                            {formatNaira(item.price)}
                          </span>
                          {item.originalPrice && (
                            <span className="ml-1 text-[10px] line-through text-slate-400 hidden sm:inline">
                              {formatNaira(item.originalPrice)}
                            </span>
                          )}
                        </Link>

                        <button
                          type="button"
                          onClick={(e) => handleQuickAdd(e, item)}
                          aria-label={`Add ${item.title} to cart`}
                          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 transition-all cursor-pointer active:scale-90 ${
                            isAdded
                              ? 'bg-emerald-500 text-white'
                              : 'bg-gradient-to-r from-[#f84824] to-[#ff6b35] text-white shadow-sm shadow-orange-500/25 hover:brightness-110'
                          }`}
                        >
                          {isAdded ? <Check size={14} /> : <Plus size={15} />}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-200 dark:border-white/10 py-6 px-4 text-center">
              <ShoppingBag size={24} className="mx-auto text-slate-400 mb-1.5" />
              <p className="text-xs font-bold text-slate-600 dark:text-zinc-300">
                No products match &ldquo;{searchQuery}&rdquo; in {selectedCategory}
              </p>
              <div className="mt-2 flex items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All Picks');
                    setSelectedStoreSlug('ALL');
                    setMaxPriceFilter('all');
                  }}
                  className="text-xs font-extrabold text-[#f84824] hover:underline cursor-pointer"
                >
                  Reset filters
                </button>
                <Link
                  to="/shop"
                  className="text-xs font-extrabold text-slate-700 dark:text-zinc-200 hover:underline"
                >
                  Browse Full Market →
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
