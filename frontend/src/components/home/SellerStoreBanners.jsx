import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Curated high-res graphic & photo banners for seller stores
export const FALLBACK_STORE_BANNERS = {
  'tirimisiyu-kalid-s-shop': '/banners/graphic/food-9.jpg',
  'tirimisiyu-kalid-shop': '/banners/graphic/food-9.jpg',
  'aura-sound-lab': '/banners/graphic/elec-1.jpg',
  'luxe-timepieces': '/banners/graphic/jewel-1.jpg',
  'solis-streetwear': '/banners/graphic/fash-1.jpg',
  'kuro-studio': '/banners/graphic/fash-2.jpg',
  'volttech-labs': '/banners/graphic/elec-2.jpg',
  'chronos-horology': 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1400&q=80',
};

export const CATEGORY_FALLBACK_BANNERS = {
  'food': '/banners/graphic/food-9.jpg',
  'dining': '/banners/graphic/food-10.jpg',
  'electronics': '/banners/graphic/elec-1.jpg',
  'tech': '/banners/graphic/elec-2.jpg',
  'fashion': '/banners/graphic/fash-1.jpg',
  'clothing': '/banners/graphic/fash-2.jpg',
  'jewelry': '/banners/graphic/jewel-1.jpg',
  'luxury': '/banners/graphic/jewel-1.jpg',
  'beauty': '/banners/graphic/beauty-1.jpg',
  'auto': '/banners/graphic/auto-1.jpg',
};

const DEFAULT_BANNER = 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=80';

export const DEFAULT_SELLER_STORES = [
  {
    id: 'e0aaf673-baba-4d17-a1af-23875bef6ff0',
    name: "TIRIMISIYU KALID's Shop",
    slug: 'tirimisiyu-kalid-s-shop',
    category: 'food',
    bannerUrl: '/banners/graphic/food-9.jpg',
    averageRating: 4.9,
  },
  {
    id: 'starter-store-aura-01',
    name: 'Aura Sound Lab',
    slug: 'aura-sound-lab',
    category: 'electronics',
    bannerUrl: '/banners/graphic/elec-1.jpg',
    averageRating: 4.8,
  },
  {
    id: 'starter-store-luxe-01',
    name: 'Luxe Timepieces',
    slug: 'luxe-timepieces',
    category: 'jewelry',
    bannerUrl: '/banners/graphic/jewel-1.jpg',
    averageRating: 5.0,
  },
  {
    id: 'starter-store-solis-01',
    name: 'Solis Streetwear',
    slug: 'solis-streetwear',
    category: 'fashion',
    bannerUrl: '/banners/graphic/fash-1.jpg',
    averageRating: 4.9,
  },
  {
    id: 'starter-store-kuro-01',
    name: 'Kuro Studio',
    slug: 'kuro-studio',
    category: 'fashion',
    bannerUrl: '/banners/graphic/fash-2.jpg',
    averageRating: 4.9,
  },
  {
    id: 'starter-store-volt-01',
    name: 'VoltTech Labs',
    slug: 'volttech-labs',
    category: 'electronics',
    bannerUrl: '/banners/graphic/elec-2.jpg',
    averageRating: 4.8,
  },
];

export const resolveStoreBanner = (store = {}) => {
  if (store.bannerUrl && typeof store.bannerUrl === 'string' && store.bannerUrl.trim().length > 0) {
    return store.bannerUrl;
  }
  const slug = (store.slug || store.portfolioSlug || '').toLowerCase();
  if (FALLBACK_STORE_BANNERS[slug]) {
    return FALLBACK_STORE_BANNERS[slug];
  }
  const cat = (store.category || '').toLowerCase();
  for (const [key, banner] of Object.entries(CATEGORY_FALLBACK_BANNERS)) {
    if (cat.includes(key)) return banner;
  }
  return DEFAULT_BANNER;
};

export default function SellerStoreBanners({ stores = [], isLoading = false }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const timerRef = useRef(null);

  const activeStores = React.useMemo(() => {
    if (Array.isArray(stores) && stores.length > 0) {
      const map = new Map();
      stores.forEach(s => {
        if (s && (s.id || s.slug)) {
          const key = s.slug || s.id;
          map.set(key, {
            ...s,
            bannerUrl: resolveStoreBanner(s),
            averageRating: s.averageRating || 4.9,
          });
        }
      });
      if (map.size < 4) {
        DEFAULT_SELLER_STORES.forEach(ds => {
          const key = ds.slug || ds.id;
          if (!map.has(key)) {
            map.set(key, ds);
          }
        });
      }
      return Array.from(map.values());
    }
    return DEFAULT_SELLER_STORES;
  }, [stores]);

  const total = activeStores.length;

  useEffect(() => {
    if (total <= 1 || isPaused) return;

    timerRef.current = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % total);
    }, 4500);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [total, isPaused]);

  useEffect(() => {
    if (currentIndex >= total) {
      setCurrentIndex(0);
    }
  }, [total, currentIndex]);

  const handlePrev = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentIndex(prev => (prev - 1 + total) % total);
  };

  const handleNext = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setCurrentIndex(prev => (prev + 1) % total);
  };

  const currentStore = activeStores[currentIndex] || activeStores[0];
  const storeLink = `/store/${currentStore.slug || currentStore.portfolioSlug || currentStore.id}`;
  const rating = Number(currentStore.averageRating || 4.9).toFixed(1);

  if (isLoading && (!activeStores || activeStores.length === 0)) {
    return (
      <div className="w-full my-4">
        <div 
          className="w-full rounded-2xl md:rounded-3xl bg-gray-200/40 dark:bg-zinc-800/40 animate-pulse" 
          style={{ aspectRatio: '1200 / 450' }}
        />
      </div>
    );
  }

  return (
    <section 
      className="w-full my-4"
      aria-label="Seller Store Banners"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={() => setIsPaused(true)}
      onTouchEnd={() => setIsPaused(false)}
    >
      {/* Banner Card — Clean with Rating Only, Full Complete Aspect Ratio */}
      <div className="relative w-full rounded-2xl md:rounded-3xl overflow-hidden shadow-md border border-[var(--border-color)] bg-[var(--bg-secondary)] group">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentStore.id || currentStore.slug || currentIndex}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease: 'easeInOut' }}
            className="w-full"
          >
            <Link
              to={storeLink}
              className="block relative w-full overflow-hidden cursor-pointer select-none"
              style={{ aspectRatio: '1200 / 450' }}
            >
              {/* Clean Seller Banner Image without cropping */}
              <img
                src={currentStore.bannerUrl}
                alt={`${currentStore.name || 'Store'} banner`}
                className="w-full h-full object-cover object-center group-hover:scale-101 transition-transform duration-500 ease-out"
                loading="eager"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = '/banners/graphic/food-9.jpg';
                }}
              />

              {/* Rating Only Pill */}
              <div className="absolute top-3 right-3 sm:top-4 sm:right-4 z-10 inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-black/60 backdrop-blur-md text-amber-400 text-xs sm:text-sm font-extrabold border border-white/20 shadow-lg">
                <Star size={13} className="fill-amber-400 text-amber-400" />
                <span className="text-white font-bold">{rating}</span>
              </div>
            </Link>
          </motion.div>
        </AnimatePresence>

        {/* Previous / Next Arrow Buttons */}
        {total > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous banner"
              className="absolute left-2.5 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/40 hover:bg-black/75 text-white backdrop-blur-md border border-white/20 flex items-center justify-center transition-all shadow-md cursor-pointer opacity-80 hover:opacity-100"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next banner"
              className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-black/40 hover:bg-black/75 text-white backdrop-blur-md border border-white/20 flex items-center justify-center transition-all shadow-md cursor-pointer opacity-80 hover:opacity-100"
            >
              <ChevronRight size={18} />
            </button>
          </>
        )}

        {/* Carousel Pagination Dots */}
        {total > 1 && (
          <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5">
            {activeStores.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setCurrentIndex(i);
                }}
                aria-label={`Slide ${i + 1}`}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  i === currentIndex 
                    ? 'w-6 bg-white shadow-md' 
                    : 'w-1.5 bg-white/40 hover:bg-white/80'
                }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
