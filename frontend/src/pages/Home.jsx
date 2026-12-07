import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiClient as axios } from '@/utils/apiClient';
import toast from 'react-hot-toast';
import { useCartStore } from '../store/cartStore';
import { useBuyerStore } from '../store/buyerStore';
import { useAuthStore } from '../store/authStore';
import { Star, Sparkles, ArrowRight, ShoppingBag, UtensilsCrossed, Shirt, Footprints, Search, X, Store, Tag, ArrowUpDown, RotateCcw, ChevronLeft, ChevronRight } from 'lucide-react';
import { PLACEHOLDER_IMAGE } from '@/constants/placeholders';
import { AnimatedList, AnimatedItem } from '../components/motion/AnimatedList';
import { ErrorState } from '../components/shared/ErrorState';
import LayoutEngine from '../components/storefront/LayoutEngine';
import { 
  useDiscoveryData, 
  SellerStoriesSection, 
  StoresNearYouSection 
} from '../components/home/DiscoverySections';
import BuyProductAgain from '../components/home/BuyProductAgain';
import { offlineStorage } from '../offline/offlineStorage';
import { STARTER_PRODUCTS, CURATED_STARTER_DROPS } from '../data/starterDrops';
import SellerStoreBanners, { DEFAULT_SELLER_STORES, resolveStoreBanner } from '../components/home/SellerStoreBanners';
import { 
  AmbientGlowMesh, 
  ScrollReveal, 
  TextReveal, 
  AnimatedCounter, 
  GradientText, 
  MagneticButton, 
  SpotlightCard,
  StaggerContainer,
  StaggerItem,
  SlideUp,
  FadeIn
} from '../components/motion';
import { motion } from 'framer-motion';

// Generate a unique vivid gradient from a store ID string
const storeGradient = (id = '') => {
  const palette = [
    'from-violet-600 to-indigo-500',
    'from-rose-500 to-orange-400',
    'from-cyan-500 to-blue-600',
    'from-emerald-500 to-teal-600',
    'from-fuchsia-500 to-pink-600',
    'from-amber-500 to-yellow-400',
    'from-sky-500 to-cyan-400',
    'from-green-500 to-emerald-400',
  ];
  let hash = 0;
  for (let i = 0; i < id.length; i++) hash = id.charCodeAt(i) + ((hash << 5) - hash);
  return palette[Math.abs(hash) % palette.length];
};

// 2X Scaled Circular Store Categories matching Global Deals Page
const STORE_CATEGORIES = [
  {
    id: 'ALL',
    storeName: 'All Stores',
    displayName: 'All Stores',
    category: 'All Deals',
    avatar: null,
    icon: '🌟',
    badge: 'ALL',
    slug: ''
  },
  {
    id: 'tirimisiyu-kalid-s-shop',
    storeName: "Tirimisiyu Kalid's Shop",
    displayName: "Kalid's Shop",
    category: 'Food Hub',
    avatar: 'https://res.cloudinary.com/dtrxl12it/image/upload/v1772097034/WhatsApp_Image_2026-02-23_at_11.51.57_PM_oev2ir.jpg',
    icon: '🍲',
    badge: 'VERIFIED',
    slug: 'tirimisiyu-kalid-s-shop'
  },
  {
    id: 'bella-chic',
    storeName: 'Bella Chic Fashion',
    displayName: 'Bella Chic',
    category: 'Fashion',
    avatar: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=200&q=80',
    icon: '👗',
    badge: 'VERIFIED',
    slug: 'bella-chic'
  },
  {
    id: 'techhub-gadgets',
    storeName: 'TechHub Gadgets',
    displayName: 'TechHub',
    category: 'Gadgets',
    avatar: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=200&q=80',
    icon: '⚡',
    badge: 'VERIFIED',
    slug: 'techhub-gadgets'
  },
  {
    id: 'scent-haven',
    storeName: 'Naija Scent Haven',
    displayName: 'Scent Haven',
    category: 'Fragrance',
    avatar: 'https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&w=200&q=80',
    icon: '🌸',
    badge: 'VERIFIED',
    slug: 'scent-haven'
  },
  {
    id: 'mama-put-express',
    storeName: 'Mama Put Gourmet Express',
    displayName: 'Mama Put',
    category: 'Food Hub',
    avatar: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=200&q=80',
    icon: '🍔',
    badge: 'VERIFIED',
    slug: 'mama-put-express'
  },
  {
    id: 'solevibe',
    storeName: 'SoleVibe Sneakers',
    displayName: 'SoleVibe',
    category: 'Shoes & Bags',
    avatar: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=200&q=80',
    icon: '👟',
    badge: 'VERIFIED',
    slug: 'solevibe'
  },
  {
    id: 'luxe-living',
    storeName: 'Luxe Living NG',
    displayName: 'Luxe Living',
    category: 'Home & Decor',
    avatar: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=200&q=80',
    icon: '🏠',
    badge: 'VERIFIED',
    slug: 'luxe-living'
  },
  {
    id: 'glow-essence',
    storeName: 'Glow Essence Beauty',
    displayName: 'Glow Essence',
    category: 'Beauty',
    avatar: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=200&q=80',
    icon: '✨',
    badge: 'VERIFIED',
    slug: 'glow-essence'
  }
];

export default function Home() {
  const [products, setProducts] = useState([]);
  const [stores, setStores] = useState([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const navigate = useNavigate();

  const addToCart = useCartStore(state => state.addToCart);
  const { wishlist, addToWishlist, removeFromWishlist, fetchWishlist } = useBuyerStore();
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const { stories, stores: nearStores, country } = useDiscoveryData();

  const [randomLayout] = useState('editorial-masonry');

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStoreFilter, setSelectedStoreFilter] = useState('all');
  const [priceRange, setPriceRange] = useState('all');
  const [priceSort, setPriceSort] = useState('default');

  // Horizontal Scroller Ref & Handler for Global Deals Style Nav
  const storeCategoryScrollRef = useRef(null);

  const scrollNavCategories = (direction) => {
    if (storeCategoryScrollRef.current) {
      const scrollAmount = direction === 'left' ? -250 : 250;
      storeCategoryScrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  // Nav Categories dynamically merging verified presets with DB stores
  const navCategories = useMemo(() => {
    const list = [...STORE_CATEGORIES];
    const existingIds = new Set(list.map(s => s.id));

    stores.forEach(st => {
      const id = st.id || st.slug;
      if (id && !existingIds.has(id)) {
        list.push({
          id,
          storeName: st.name,
          displayName: st.name?.length > 14 ? st.name.slice(0, 12) + '...' : st.name,
          category: st.category || 'Verified',
          avatar: st.logoUrl || st.bannerUrl,
          icon: st.logoLetter || '🏬',
          badge: 'VERIFIED',
          slug: st.slug || id
        });
        existingIds.add(id);
      }
    });

    return list;
  }, [stores]);

  const filteredProducts = useMemo(() => {
    let list = products;
    const q = searchQuery.trim().toLowerCase();

    if (q) {
      const numericQuery = parseFloat(q.replace(/[^0-9.]/g, ''));
      list = list.filter(p => {
        const titleMatch = (p.title || p.name || '').toLowerCase().includes(q);
        const catMatch = (p.category || '').toLowerCase().includes(q);
        const tagsMatch = (p.tags || '').toLowerCase().includes(q);
        const storeNameMatch = (p.store?.storeName || p.store?.name || '').toLowerCase().includes(q);
        const storeDescMatch = (p.store?.description || '').toLowerCase().includes(q);
        const descMatch = (p.description || '').toLowerCase().includes(q);
        const priceMatch = !isNaN(numericQuery) && numericQuery > 0 && Math.abs((Number(p.price) || 0) - numericQuery) < 1;
        return titleMatch || catMatch || tagsMatch || storeNameMatch || storeDescMatch || descMatch || priceMatch;
      });
    }

    if (selectedStoreFilter && selectedStoreFilter !== 'all' && selectedStoreFilter !== 'ALL') {
      const filterKey = selectedStoreFilter.toLowerCase().replace(/-/g, ' ');
      list = list.filter(p => {
        const sId = String(p.store?.id || p.store?.sellerId || p.storeId || '').toLowerCase();
        const sName = String(p.store?.storeName || p.store?.name || '').toLowerCase();
        const sSlug = String(p.store?.portfolioSlug || p.store?.slug || '').toLowerCase();
        const sCat = String(p.store?.category || p.category || '').toLowerCase();
        return (
          sId === selectedStoreFilter.toLowerCase() ||
          sSlug === selectedStoreFilter.toLowerCase() ||
          sName.includes(filterKey) ||
          sCat.includes(filterKey)
        );
      });
    }

    if (priceRange && priceRange !== 'all') {
      list = list.filter(p => {
        const price = Number(p.price) || 0;
        if (priceRange === 'under-5k') return price < 5000;
        if (priceRange === '5k-20k') return price >= 5000 && price <= 20000;
        if (priceRange === '20k-100k') return price > 20000 && price <= 100000;
        if (priceRange === 'over-100k') return price > 100000;
        return true;
      });
    }

    if (priceSort === 'low-to-high') {
      list = [...list].sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
    } else if (priceSort === 'high-to-low') {
      list = [...list].sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
    }

    return list;
  }, [products, searchQuery, selectedStoreFilter, priceRange, priceSort]);

  useEffect(() => {
    if (isAuthenticated && fetchWishlist) {
      fetchWishlist();
    }
  }, [isAuthenticated]);

  useEffect(() => {
    let isMounted = true;

    // Fisher-Yates shuffle
    const shuffle = (array) => {
      const arr = [...array];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[j], arr[i]] = [arr[i], arr[j]];
      }
      return arr;
    };

    const sanitizeText = (str = '') => String(str)
      .replace(/\uFFFD/g, '™')
      .replace(/â„¢/g, '™')
      .replace(/Â®/g, '®')
      .replace(/\s+\d{11,}$/g, '')
      .trim();

    const isNoiseEntity = (name = '') => {
      const lower = String(name).toLowerCase();
      return !lower || lower.includes('strict policy') || lower.includes('no returns') || lower.includes('test low stock') || lower.includes('test store');
    };

    const mapProducts = (rawProducts) => {
      const unique = [];
      const seenIds = new Set();
      for (const p of rawProducts) {
        const cleanTitle = sanitizeText(p?.title || p?.name || '');
        if (p && p.id && !seenIds.has(p.id) && !isNoiseEntity(cleanTitle)) {
          seenIds.add(p.id);
          unique.push(p);
        }
      }

      return unique.map(p => ({
        ...p,
        coverUrl: p.images?.[0]?.url || (typeof p.images?.[0] === 'string' ? p.images[0] : null) || p.imageUrl || p.coverUrl || PLACEHOLDER_IMAGE,
        price: parseFloat(p.price) || 0,
        title: sanitizeText(p.title || p.name || 'Curated Item'),
      }));
    };

    const extractStores = (rawProducts) => {
      const storeMap = {};
      const seenNames = new Set();
      rawProducts.forEach(p => {
        if (p && p.store && p.store.id && !storeMap[p.store.id]) {
          const s = p.store;
          const cleanName = sanitizeText(s.storeName || '');
          if (isNoiseEntity(cleanName) || seenNames.has(cleanName.toLowerCase())) return;
          seenNames.add(cleanName.toLowerCase());
          const rawBanner = resolveStoreBanner({
            bannerUrl: s.bannerUrl,
            slug: s.portfolioSlug,
            category: s.category || p.category,
          });
          storeMap[s.id] = {
            id: s.id,
            name: cleanName,
            slug: s.portfolioSlug,
            logoUrl: s.logoUrl,
            logoLetter: cleanName[0] || 'S',
            bannerUrl: rawBanner === '/banners/graphic/food-9.jpg'
              ? 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80'
              : rawBanner,
            country: s.country,
            category: s.category || p.category,
            averageRating: s.averageRating || 0,
            isVerified: s.isVerified ?? true,
            description: s.description || (p.title ? `Home of ${sanitizeText(p.title)} & curated items.` : undefined),
          };
        }
      });
      return Object.values(storeMap);
    };

    const fetchPublicStores = async () => {
      try {
        const res = await axios.get('/api/v1/stores?limit=20', { timeout: 4000 });
        const fetched = res.data?.stores || res.data?.data || (Array.isArray(res.data) ? res.data : []);
        if (Array.isArray(fetched) && fetched.length > 0 && isMounted) {
          const mapped = fetched
            .filter(s => !isNoiseEntity(s.storeName || s.name))
            .map(s => {
              const rawBanner = resolveStoreBanner({
                bannerUrl: s.bannerUrl,
                slug: s.portfolioSlug || s.slug,
                category: s.category,
              });
              return {
                id: s.id,
                name: sanitizeText(s.storeName || s.name),
                slug: s.portfolioSlug || s.slug,
                logoUrl: s.logoUrl,
                logoLetter: (s.storeName || s.name)?.[0] || 'S',
                bannerUrl: rawBanner === '/banners/graphic/food-9.jpg'
                  ? 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80'
                  : rawBanner,
                country: s.country,
                category: s.category,
                averageRating: s.averageRating || 0,
                isVerified: s.isVerified ?? true,
                description: s.description,
              };
            });

          setStores(prev => {
            const map = new Map();
            const seenNames = new Set();
            [...prev, ...mapped].forEach(item => {
              const nameKey = (item.name || '').toLowerCase();
              const idKey = item.slug || item.id;
              if (nameKey && !seenNames.has(nameKey) && !map.has(idKey)) {
                seenNames.add(nameKey);
                map.set(idKey, item);
              }
            });
            return Array.from(map.values());
          });
        }
      } catch (e) {
        // quiet fallback
      }
    };

    const applyProductList = (rawList) => {
      const mapped = mapProducts(rawList);
      setProducts(shuffle(mapped));
      const extractedStores = extractStores(rawList);
      if (extractedStores.length > 0) {
        setStores(shuffle(extractedStores));
      }
    };

    const loadFallbackCatalog = async () => {
      try {
        const cached = await offlineStorage.getProducts();
        if (cached && cached.length > 0) {
          if (import.meta.env.DEV) console.info('[Home] Hydrated from offline cache:', cached.length);
          applyProductList(cached);
          return;
        }
      } catch (cErr) {
        if (import.meta.env.DEV) console.warn('[Home] Offline cache read error:', cErr);
      }

      // Fall back to curated starter catalog so /shop is NEVER empty or broken
      if (import.meta.env.DEV) console.info('[Home] Hydrating with curated starter catalog');
      const starterList = (STARTER_PRODUCTS && STARTER_PRODUCTS.length > 0)
        ? STARTER_PRODUCTS
        : CURATED_STARTER_DROPS.map(d => d.originalProduct || d);
      applyProductList(starterList);
      offlineStorage.saveProducts(starterList);
    };

    const fetchHomeData = async () => {
      setIsLoaded(false);
      try {
        const res = await axios.get('/api/v1/products?limit=24&page=1', { timeout: 5000 });
        if (!isMounted) return;

        const fetched = res.data?.data || res.data?.products || (Array.isArray(res.data) ? res.data : []);
        const mapped = Array.isArray(fetched) ? mapProducts(fetched) : [];
        if (mapped.length > 0) {
          setProducts(shuffle(mapped));
          const extractedStores = extractStores(fetched);
          if (extractedStores.length > 0) {
            setStores(prev => {
              const map = new Map();
              const seenNames = new Set();
              [...extractedStores, ...prev].forEach(item => {
                const nameKey = (item.name || '').toLowerCase();
                const idKey = item.slug || item.id;
                if (nameKey && !seenNames.has(nameKey) && !map.has(idKey)) {
                  seenNames.add(nameKey);
                  map.set(idKey, item);
                }
              });
              return Array.from(map.values());
            });
          }
          offlineStorage.saveProducts(fetched);
        } else {
          await loadFallbackCatalog();
        }
      } catch (err) {
        console.warn('[Home] Products API unavailable, loading curated catalog:', err?.message || err);
        if (!isMounted) return;
        await loadFallbackCatalog();
      } finally {
        if (isMounted) {
          setIsLoaded(true);
        }
      }
    };

    fetchHomeData();
    fetchPublicStores();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <main className="relative w-full max-w-[1180px] mx-auto px-4 pb-32 md:pb-20 overflow-x-clip">
      {/* 1. Ambient Aurora Mesh Background */}
      <AmbientGlowMesh className="top-0 left-0 h-[600px]" />

      {/* Seller Store Banners (Clickable to each seller's store) */}
      <ScrollReveal direction="up" delay={0.15}>
        <SellerStoreBanners stores={stores} isLoading={!isLoaded && stores.length === 0} />
      </ScrollReveal>

      {/* 2. Upgraded Store Nav & Search Bar (2X Scaled Circular Categories Scroller + Bottom Search Bar - Nue Glassmorphism Style) */}
      <ScrollReveal direction="up" delay={0.15}>
        <div className="my-4 sm:my-6 p-5 sm:p-6 nue-glass-card">
          
          {/* Top Section: Circular Store Categories (2X Size) */}
          <div className="relative w-full">
            <div 
              ref={storeCategoryScrollRef}
              className="flex items-center gap-5 sm:gap-8 overflow-x-auto hide-scrollbar pt-3 pb-3 px-2 sm:px-3 scroll-smooth w-full"
            >
              {navCategories.map((store) => {
                const isSelected = selectedStoreFilter === store.id || (store.id === 'ALL' && (selectedStoreFilter === 'all' || selectedStoreFilter === 'ALL'));
                return (
                  <button
                    key={store.id}
                    type="button"
                    onClick={() => {
                      if (store.id === 'ALL') {
                        setSelectedStoreFilter('all');
                        setSearchQuery('');
                      } else {
                        setSelectedStoreFilter(isSelected ? 'all' : store.id);
                      }
                      const el = document.getElementById('products-section');
                      if (el) {
                        el.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                    className="flex flex-col items-center gap-1.5 shrink-0 group cursor-pointer select-none focus:outline-none transition-transform active:scale-95"
                  >
                    {/* Circular Avatar Ring (2X Size) */}
                    <div className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full transition-all duration-300 flex items-center justify-center shrink-0 ${
                      store.id === 'ALL'
                        ? `p-[3px] bg-gradient-to-tr from-lime-400 via-lime-500 to-lime-600 shadow-[0_0_20px_rgba(132,204,22,0.38)] ${isSelected ? 'scale-105 ring-2 ring-lime-500/50' : 'hover:scale-105'}`
                        : isSelected
                          ? 'p-1.5 bg-[var(--bg-secondary)] ring-3 ring-lime-500 shadow-[0_0_18px_rgba(132,204,22,0.45)] scale-105 border border-lime-500'
                          : 'p-1.5 nue-glass border border-[var(--border-color)] hover:scale-105'
                    }`}>
                      <div className="w-full h-full rounded-full bg-white dark:bg-[#1e1e1e] overflow-hidden flex items-center justify-center">
                        {store.avatar ? (
                          <img 
                            src={store.avatar} 
                            alt={store.displayName} 
                            className="w-full h-full rounded-full object-cover group-hover:scale-110 transition-transform duration-300" 
                            onError={(e) => {
                              e.currentTarget.src = 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=200&q=80';
                            }}
                          />
                        ) : (
                          <span className="text-2xl sm:text-3xl select-none">{store.icon || '🌟'}</span>
                        )}
                      </div>
                    </div>

                    {/* Store Display Name & Category */}
                    <div className="flex flex-col items-center mt-1">
                      <span className={`text-xs sm:text-sm font-black truncate max-w-[95px] sm:max-w-[115px] transition-colors leading-tight ${
                        store.id === 'ALL'
                          ? 'text-lime-700 dark:text-lime-400 font-black'
                          : isSelected
                            ? 'text-lime-700 dark:text-lime-400 font-black'
                            : 'text-[var(--text-main)] group-hover:text-lime-600 dark:group-hover:text-lime-400'
                      }`}>
                        {store.displayName}
                      </span>
                      <span className="text-[10px] sm:text-xs font-bold italic text-[var(--text-muted)] truncate max-w-[90px] sm:max-w-[110px] leading-tight mt-0.5">
                        {store.category}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Desktop Scroller Arrows */}
            <button
              type="button"
              onClick={() => scrollNavCategories('left')}
              className="hidden md:flex absolute -left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full nue-glass-btn items-center justify-center cursor-pointer z-10"
              aria-label="Scroll left"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() => scrollNavCategories('right')}
              className="hidden md:flex absolute -right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full nue-glass-btn items-center justify-center cursor-pointer z-10"
              aria-label="Scroll right"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Bottom Section: Search Input + Dedicated Lemon Green Search Button (NO Cart Button) */}
          <div className="mt-4 pt-3.5 border-t border-[var(--border-color)] flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                placeholder="Search deals, products or stores..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    if (searchQuery.trim()) {
                      toast.success(`Filtering products by "${searchQuery}"`, { icon: '🔍' });
                    }
                    const el = document.getElementById('products-section');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }
                }}
                className="w-full pl-10 pr-9 py-2.5 text-xs font-bold rounded-2xl bg-[var(--bg-primary)] text-[var(--text-main)] placeholder-[var(--text-muted)] shadow-[var(--neu-pressed)] focus:outline-none focus:ring-2 focus:ring-lime-500/50 border border-[var(--border-color)] transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                if (searchQuery.trim()) {
                  toast.success(`Filtering products by "${searchQuery}"`, { icon: '🔍' });
                }
                const el = document.getElementById('products-section');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
              }}
              className="px-6 py-2.5 rounded-2xl nue-glass-primary font-black text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0"
            >
              <Search size={14} className="stroke-[2.5]" />
              <span>Search</span>
            </button>
          </div>

          {/* Filter Controls Row: By Store Details & By Price */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3.5 mt-2 border-t border-[var(--border-color)]/60">
            <div className="flex flex-wrap items-center gap-2.5">
              {/* Filter By Store Details */}
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl nue-glass text-xs font-semibold text-[var(--text-main)]">
                <Store size={14} className="text-lime-600 dark:text-lime-400 shrink-0" />
                <select
                  value={selectedStoreFilter}
                  onChange={(e) => setSelectedStoreFilter(e.target.value)}
                  className="bg-transparent border-none outline-none text-[var(--text-main)] text-xs font-semibold cursor-pointer pr-1"
                >
                  <option value="all">All Stores</option>
                  {stores.map((st) => (
                    <option key={st.id || st.slug} value={st.id || st.slug} className="bg-[var(--bg-secondary)] text-[var(--text-main)]">
                      {st.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Filter By Price Range */}
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl nue-glass text-xs font-semibold text-[var(--text-main)]">
                <Tag size={14} className="text-lime-600 dark:text-lime-400 shrink-0" />
                <select
                  value={priceRange}
                  onChange={(e) => setPriceRange(e.target.value)}
                  className="bg-transparent border-none outline-none text-[var(--text-main)] text-xs font-semibold cursor-pointer pr-1"
                >
                  <option value="all">All Prices</option>
                  <option value="under-5k" className="bg-[var(--bg-secondary)] text-[var(--text-main)]">Under ₦5,000</option>
                  <option value="5k-20k" className="bg-[var(--bg-secondary)] text-[var(--text-main)]">₦5,000 – ₦20,000</option>
                  <option value="20k-100k" className="bg-[var(--bg-secondary)] text-[var(--text-main)]">₦20,000 – ₦100,000</option>
                  <option value="over-100k" className="bg-[var(--bg-secondary)] text-[var(--text-main)]">Above ₦100,000</option>
                </select>
              </div>

              {/* Sort By Price */}
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl nue-glass text-xs font-semibold text-[var(--text-main)]">
                <ArrowUpDown size={14} className="text-lime-600 dark:text-lime-400 shrink-0" />
                <select
                  value={priceSort}
                  onChange={(e) => setPriceSort(e.target.value)}
                  className="bg-transparent border-none outline-none text-[var(--text-main)] text-xs font-semibold cursor-pointer pr-1"
                >
                  <option value="default">Sort: Default</option>
                  <option value="low-to-high" className="bg-[var(--bg-secondary)] text-[var(--text-main)]">Price: Low → High</option>
                  <option value="high-to-low" className="bg-[var(--bg-secondary)] text-[var(--text-main)]">Price: High → Low</option>
                </select>
              </div>

              {/* Reset Filters Button */}
              {(searchQuery || (selectedStoreFilter !== 'all' && selectedStoreFilter !== 'ALL') || priceRange !== 'all' || priceSort !== 'default') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedStoreFilter('all');
                    setPriceRange('all');
                    setPriceSort('default');
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold text-rose-500 hover:text-rose-600 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/20 transition cursor-pointer"
                >
                  <RotateCcw size={12} />
                  <span>Reset</span>
                </button>
              )}
            </div>

            {/* Real-time Result Count */}
            <div className="text-xs font-bold text-[var(--text-muted)] flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-lime-500 animate-pulse" />
              <span>
                Showing <strong className="text-[var(--text-main)]">{filteredProducts.length}</strong> {filteredProducts.length === 1 ? 'item' : 'items'}
              </span>
            </div>
          </div>

        </div>
      </ScrollReveal>

      {/* 6. Products Section with Staggered 2-Column Masonry Layout */}
      <section id="products-section" className="py-4">
        {isLoaded && filteredProducts.length === 0 ? (
          <div className="py-16 text-center nue-glass-card p-8">
            <div className="w-12 h-12 rounded-full bg-lime-500/15 text-lime-600 dark:text-lime-400 flex items-center justify-center mx-auto mb-3">
              <Search size={22} />
            </div>
            <h3 className="text-base font-bold text-[var(--text-main)] mb-1">No products found</h3>
            <p className="text-xs text-[var(--text-muted)] max-w-sm mx-auto mb-4">
              We couldn't find any products matching your search criteria. Try adjusting your search query or filters.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedStoreFilter('all');
                setPriceRange('all');
                setPriceSort('default');
              }}
              className="px-4 py-2 rounded-xl text-xs font-black nue-glass-primary transition-all cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="min-h-[400px] relative">
            {!isLoaded ? (
              <div key="loading-skeleton" className="columns-2 md:columns-2 lg:columns-3 gap-3 md:gap-4 space-y-3 md:space-y-4">
                {Array.from({length: 6}).map((_, i) => (
                  <div key={`skel-${i}`} className="break-inside-avoid w-full aspect-[4/5] animate-pulse bg-gray-200/20 rounded-2xl mb-4" />
                ))}
              </div>
            ) : (
              <div key={`layout-${randomLayout}`}>
                <LayoutEngine 
                    section={{ type: 'editorial-masonry', title: '', hideTitle: true }} 
                    products={filteredProducts} 
                    addToCart={(productId) => addToCart(productId, 1)} 
                    wishlist={wishlist}
                    toggleWishlist={(productId) => {
                      const isWished = wishlist.some(w => String(w.productId) === String(productId) || String(w.product?.id) === String(productId));
                      if (isWished) removeFromWishlist(productId);
                      else addToWishlist(productId);
                    }}
                />
              </div>
            )}
          </div>
        )}
      </section>

      {/* 7. The Real Store Section with 3D Spotlight Tilt Cards */}
      <ScrollReveal direction="up" delay={0.15}>
        <section className="py-6 dark:bg-[#090b0f]/86 dark:backdrop-blur-2xl dark:border dark:border-white/12 dark:rounded-3xl dark:p-5 dark:sm:p-6 dark:shadow-[0_20px_44px_-16px_rgba(0,0,0,0.82)]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-black tracking-tight text-[var(--text-main)]">
              Featured Verified Stores
            </h3>
            <span className="text-xs text-[var(--text-muted)] font-semibold">Swipe to explore →</span>
          </div>

          {!isLoaded ? (
            <div className="flex gap-6 overflow-x-auto pb-8 hide-scrollbar snap-x">
              <div className="animate-pulse flex gap-6 w-full">
                {[1,2,3].map(i => <div key={i} className="neu-card w-[300px] md:w-[340px] h-64 shrink-0 bg-gray-200/20 rounded-xl"></div>)}
              </div>
            </div>
          ) : (
            <AnimatedList className="flex gap-6 overflow-x-auto pb-8 hide-scrollbar snap-x">
              {stores.map(store => (
                <AnimatedItem
                  key={store.id}
                  className="shrink-0 w-[300px] md:w-[340px] snap-start"
                >
                  <SpotlightCard className="rounded-2xl neu-panel p-0 overflow-hidden shadow-lg hover:shadow-2xl transition-all">
                    <Link to={`/store/${store.slug || store.id}`} target="_blank" rel="noopener noreferrer" className="block h-full cursor-pointer">
                      {/* Full Card Banner/Image */}
                      <div className="h-[380px] relative overflow-hidden bg-[var(--bg-secondary)] rounded-2xl">
                        {store.bannerUrl ? (
                          <img 
                            src={store.bannerUrl} 
                            alt={store.name} 
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" 
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80';
                            }}
                          />
                        ) : (
                          <div className={`w-full h-full bg-gradient-to-br ${storeGradient(store.id)} flex items-center justify-center group-hover:scale-105 transition-transform duration-500`}>
                            <span className="text-8xl font-black text-white/30 select-none">{store.logoLetter}</span>
                          </div>
                        )}
                        
                        {/* Dark gradient overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-transparent flex flex-col justify-end p-5">
                          <div className="flex justify-between items-end">
                            <div className="flex-1 min-w-0">
                              <h4 className="font-bold text-white text-lg truncate mb-1">
                                {store.name && store.name !== store.country ? store.name : `Store ${store.id?.substring(0, 6)}`}
                              </h4>
                              {store.averageRating > 0 && (
                                <div className="font-bold text-white text-sm flex items-center gap-1">
                                  <Star size={13} className="fill-yellow-400 text-yellow-400" /> {store.averageRating.toFixed(1)}
                                </div>
                              )}
                            </div>
                            
                            {/* Action icon */}
                            <div className="text-white shrink-0 ml-3 pb-1">
                              <div className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center">
                                <ArrowRight size={15} />
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        {/* Country badge */}
                        {store.country && (
                          <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-sm text-white text-xs font-bold px-3 py-1 rounded-full">
                            {store.country}
                          </div>
                        )}
                      </div>
                    </Link>
                  </SpotlightCard>
                </AnimatedItem>
              ))}
            </AnimatedList>
          )}
        </section>
      </ScrollReveal>

      {/* 8. Stores Near You & Stories with Smooth Viewport Reveal */}
      <ScrollReveal direction="up" delay={0.1}>
        <SellerStoriesSection stories={stories} />
      </ScrollReveal>
      <ScrollReveal direction="up" delay={0.15}>
        <StoresNearYouSection stores={nearStores} country={country} />
      </ScrollReveal>

      {/* 9. Buy product again */}
      <ScrollReveal direction="up" delay={0.15}>
        <BuyProductAgain products={products} />
      </ScrollReveal>

    </main>
  );
}
