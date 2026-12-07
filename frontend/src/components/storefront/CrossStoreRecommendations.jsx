import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShoppingBag,
  ShoppingCart,
  Star,
  ExternalLink,
  Sparkles,
  Store,
  ShieldCheck,
  ChevronRight,
  Check,
  ArrowRight
} from 'lucide-react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { apiClient } from '../../utils/apiClient';
import toast from 'react-hot-toast';
import { ScrollReveal, StaggerContainer, StaggerItem } from '../motion';

// Curated verified ecosystem stores for fallback & diversity
const ECOSYSTEM_STORES = [
  {
    id: 'e0aaf673-baba-4d17-a1af-23875bef6ff0',
    storeName: "TIRIMISIYU KALID's Shop",
    slug: 'tirimisiyu-kalid-s-shop',
    category: 'Food',
    isVerified: true,
    rating: 4.9,
    products: [
      {
        id: 'kalid-rec-1',
        title: 'Signature Gourmet Burger Box',
        price: 6500,
        images: [{ url: '/banners/graphic/food-9.jpg' }],
        category: 'Food',
        rating: 4.9,
        reviewsCount: 48,
        description: 'Double artisanal beef patty with brioche bun & secret house aioli.'
      },
      {
        id: 'kalid-rec-2',
        title: 'Artisanal Crispy Chicken Basket',
        price: 5500,
        images: [{ url: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=800&q=80' }],
        category: 'Food',
        rating: 5.0,
        reviewsCount: 62,
        description: 'Buttermilk soaked golden chicken tenders with smoked chili dip.'
      }
    ]
  },
  {
    id: 'starter-store-aura-01',
    storeName: 'Aura Sound Lab',
    slug: 'aura-sound-lab',
    category: 'Tech',
    isVerified: true,
    rating: 4.9,
    products: [
      {
        id: 'aura-rec-1',
        title: 'Beryllium Reference Closed-Backs',
        price: 420000,
        images: [{ url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80' }],
        category: 'Tech',
        rating: 5.0,
        reviewsCount: 65,
        description: 'Pure beryllium 50mm dynamic drivers with lambskin memory ear cushions.'
      },
      {
        id: 'aura-rec-2',
        title: 'Aura Spatial One Studio Monitors',
        price: 850000,
        images: [{ url: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80' }],
        category: 'Tech',
        rating: 4.9,
        reviewsCount: 42,
        description: 'Active nearfield bi-amplified reference studio acoustic monitors.'
      }
    ]
  },
  {
    id: 'starter-store-luxe-01',
    storeName: 'Luxe Timepieces',
    slug: 'luxe-timepieces',
    category: 'Luxury',
    isVerified: true,
    rating: 5.0,
    products: [
      {
        id: 'luxe-rec-1',
        title: 'Chronograph Automatique Noir',
        price: 780000,
        images: [{ url: '/banners/graphic/jewel-1.jpg' }],
        category: 'Luxury',
        rating: 5.0,
        reviewsCount: 32,
        description: 'Swiss column-wheel chronograph with sapphire crystal & ceramic bezel.'
      },
      {
        id: 'luxe-rec-2',
        title: 'Skeleton Heritage Gold Edition',
        price: 1250000,
        images: [{ url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80' }],
        category: 'Luxury',
        rating: 5.0,
        reviewsCount: 28,
        description: 'Exposed manual-wind balance wheel in satin 18k gold-finished case.'
      }
    ]
  },
  {
    id: 'starter-store-solis-01',
    storeName: 'Solis Streetwear',
    slug: 'solis-streetwear',
    category: 'Fashion',
    isVerified: true,
    rating: 4.9,
    products: [
      {
        id: 'solis-rec-1',
        title: 'Heavyweight Utilitarian Hoodie',
        price: 58000,
        images: [{ url: '/banners/graphic/fash-1.jpg' }],
        category: 'Fashion',
        rating: 4.9,
        reviewsCount: 30,
        description: 'Custom 480GSM loopback French terry with relaxed boxy drape.'
      },
      {
        id: 'solis-rec-2',
        title: 'Technical Modular Cargo Pants',
        price: 64000,
        images: [{ url: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80' }],
        category: 'Fashion',
        rating: 4.8,
        reviewsCount: 19,
        description: 'DWR-coated nylon ripstop with magnetic fidlock strap closures.'
      }
    ]
  },
  {
    id: 'starter-store-volt-01',
    storeName: 'VoltTech Labs',
    slug: 'volttech-labs',
    category: 'Tech',
    isVerified: true,
    rating: 4.8,
    products: [
      {
        id: 'volt-rec-1',
        title: '140W Ultra-Fast GaN Desktop Hub',
        price: 48000,
        images: [{ url: 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?auto=format&fit=crop&w=800&q=80' }],
        category: 'Tech',
        rating: 4.9,
        reviewsCount: 16,
        description: 'Quad-port Gallium Nitride power delivery station with active heat sink.'
      }
    ]
  },
  {
    id: 'starter-store-nomad-01',
    storeName: 'Nomad Goods Studio',
    slug: 'nomad-goods',
    category: 'Luxury',
    isVerified: true,
    rating: 4.95,
    products: [
      {
        id: 'nomad-rec-1',
        title: 'Horween Leather Folio Wallet',
        price: 185000,
        images: [{ url: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80' }],
        category: 'Luxury',
        rating: 4.9,
        reviewsCount: 52,
        description: 'Full-grain vegetable tanned leather with vegetable waxes and natural oils.'
      }
    ]
  }
];

const CATEGORIES = [
  { id: 'All', label: 'All Recommendations' },
  { id: 'Food', label: 'Food & Dining' },
  { id: 'Tech', label: 'Tech & Audio' },
  { id: 'Fashion', label: 'Fashion & Style' },
  { id: 'Luxury', label: 'Luxury & Jewelry' }
];

// Staggered aspect ratios to match app shop product card style
const CARD_ASPECT_RATIOS = [
  'aspect-[4/5]',
  'aspect-[1/1]',
  'aspect-[3/4]',
  'aspect-[4/3]'
];

/**
 * CrossStoreProductCard:
 * Reusable product card with the App Shop product layout style,
 * interactive 3D spotlight cursor glare hover effect, scrolling animation,
 * and seamless "Click-Seller Store" navigation.
 */
function CrossStoreProductCard({ product, index, onAddToCart, isAdded, navigate }) {
  const cardRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);
  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });

  // 3D Tilt spring animation
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 350, damping: 25 });
  const springY = useSpring(mouseY, { stiffness: 350, damping: 25 });
  const rotateX = useTransform(springY, [-0.5, 0.5], [6, -6]);
  const rotateY = useTransform(springX, [-0.5, 0.5], [-6, 6]);

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    setCursorPos({ x, y });

    const normX = x / rect.width - 0.5;
    const normY = y / rect.height - 0.5;
    mouseX.set(normX);
    mouseY.set(normY);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    mouseX.set(0);
    mouseY.set(0);
  };

  const storeSlug = product.store?.portfolioSlug || product.store?.slug || product.store?.id;
  const storeName = product.store?.storeName || 'Verified Merchant';
  const cardAspect = CARD_ASPECT_RATIOS[index % CARD_ASPECT_RATIOS.length];

  return (
    <StaggerItem className="w-full">
      <div className="relative group w-full select-none">
        <motion.div
          ref={cardRef}
          onMouseMove={handleMouseMove}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={handleMouseLeave}
          onClick={() => navigate(`/store/${storeSlug}`)}
          style={{
            transformStyle: 'preserve-3d',
            rotateX: isHovered ? rotateX : 0,
            rotateY: isHovered ? rotateY : 0,
          }}
          whileHover={{ y: -6, transition: { duration: 0.25 } }}
          whileTap={{ scale: 0.985 }}
          className={`relative w-full ${cardAspect} rounded-2xl overflow-hidden group cursor-pointer border border-black/10 dark:border-white/10 shadow-sm hover:shadow-2xl hover:border-emerald-500/40 transition-all duration-300 bg-zinc-900 select-none break-inside-avoid`}
        >
          {/* Dynamic Cursor Spotlight Layer (App Shop Hover Effect) */}
          {isHovered && (
            <div
              className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
              style={{
                background: `radial-gradient(220px circle at ${cursorPos.x}px ${cursorPos.y}px, rgba(255, 255, 255, 0.18), transparent 70%)`,
              }}
            />
          )}

          {/* Top-Bar: Click-Seller Store Badge & Hover Action */}
          <div className="absolute top-2.5 inset-x-2.5 z-30 flex items-center justify-between gap-1 pointer-events-none">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/store/${storeSlug}`);
              }}
              className="pointer-events-auto flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/70 hover:bg-black/95 backdrop-blur-md border border-white/20 hover:border-emerald-400 text-white text-[11px] font-bold transition-all shadow-md hover:scale-105 group/store cursor-pointer max-w-[75%] truncate"
              title={`Visit ${storeName}`}
            >
              <Store size={12} className="text-emerald-400 shrink-0 group-hover/store:text-emerald-300" />
              <span className="truncate">{storeName}</span>
              {product.store.isVerified && (
                <ShieldCheck size={12} className="text-sky-400 shrink-0" />
              )}
              <ExternalLink size={10} className="text-white/60 opacity-0 group-hover/store:opacity-100 transition-opacity ml-0.5 shrink-0" />
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/store/${storeSlug}`);
              }}
              className="pointer-events-auto opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-1 group-hover:translate-y-0 flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500 hover:bg-emerald-400 text-white text-[10px] font-extrabold tracking-wide shadow-lg cursor-pointer hover:scale-105 shrink-0"
              title={`Open ${storeName}`}
            >
              <span>Store</span>
              <ArrowRight size={10} />
            </button>
          </div>

          {/* Background Product Image with Smooth Scale on Hover */}
          <img
            src={product.image}
            alt={product.title}
            loading="lazy"
            className="w-full h-full object-cover transition-all duration-700 ease-out group-hover:scale-108"
          />

          {/* Dark Gradient Overlay for Crisp App Shop Typography */}
          <div className="absolute inset-x-0 bottom-0 pt-20 pb-3 px-3.5 bg-gradient-to-t from-black/95 via-black/55 to-transparent flex flex-col justify-end pointer-events-none z-10">
            
            {/* Meta Row: Category Pill & Rating */}
            <div className="flex items-center gap-1.5 mb-1.5">
              <span className="text-[10px] font-extrabold tracking-wider uppercase text-emerald-400 px-1.5 py-0.5 rounded bg-emerald-500/20 backdrop-blur-xs border border-emerald-500/30">
                {product.category}
              </span>
              <div className="flex items-center gap-1 text-[10px] font-bold text-amber-300 bg-black/40 px-1.5 py-0.5 rounded backdrop-blur-xs border border-white/10">
                <Star size={10} className="fill-amber-400 text-amber-400" />
                <span>{product.rating}</span>
              </div>
            </div>

            {/* Product Title */}
            <h3 className="text-white font-bold text-sm md:text-base leading-tight drop-shadow-sm line-clamp-1 mb-1 group-hover:text-emerald-300 transition-colors">
              {product.title}
            </h3>

            {/* Footer Row: Price + Clickable Store Link + WhatsApp Cart Action */}
            <div className="flex items-center justify-between mt-1">
              <div>
                <span className="text-white/90 font-extrabold text-sm md:text-base tracking-tight drop-shadow-sm font-mono">
                  ₦{Number(product.price).toLocaleString()}
                </span>
              </div>

              <div className="flex items-center gap-2 pointer-events-auto">
                {/* Secondary Click-Seller Store text */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate(`/store/${storeSlug}`);
                  }}
                  className="text-[11px] font-bold text-gray-300 hover:text-white underline underline-offset-2 hover:text-emerald-400 transition-colors cursor-pointer"
                  title={`Visit ${storeName}`}
                >
                  View Store
                </button>

                {/* Add to WhatsApp Cart Micro-interaction */}
                <motion.button
                  type="button"
                  onClick={(e) => onAddToCart(e, product)}
                  whileHover={{ scale: 1.15 }}
                  whileTap={{ scale: 0.85 }}
                  className={`p-2 rounded-full transition-all cursor-pointer shadow-md ${
                    isAdded
                      ? 'bg-emerald-500 text-white shadow-emerald-500/30'
                      : 'bg-white/10 hover:bg-emerald-500 text-white hover:text-white border border-white/15'
                  }`}
                  title="Add to WhatsApp Order"
                >
                  {isAdded ? (
                    <Check size={14} className="stroke-[3]" />
                  ) : (
                    <ShoppingCart size={14} />
                  )}
                </motion.button>
              </div>
            </div>

          </div>
        </motion.div>
      </div>
    </StaggerItem>
  );
}

export default function CrossStoreRecommendations({ store, onAddToCart, themeColor = '#10b981', isDark = true }) {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('All');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addedItems, setAddedItems] = useState(new Set());

  // Normalize current store keys to prevent recommending current store's own products
  const currentStoreKeys = useMemo(() => {
    return new Set([
      store?.id,
      store?.sellerId,
      store?.seller?.id,
      store?.slug,
      store?.portfolioSlug,
      store?.storeName?.toLowerCase?.(),
      store?.name?.toLowerCase?.()
    ].filter(Boolean));
  }, [store]);

  useEffect(() => {
    let isMounted = true;

    async function fetchCrossStoreRecommendations() {
      setLoading(true);
      let fetched = [];

      try {
        const storeSlug = store?.slug || store?.portfolioSlug || store?.id;
        const res = await apiClient.get(`/api/v1/stores/by-slug/${encodeURIComponent(storeSlug)}/cross-recommendations`, {
          params: { limit: 16 },
          timeout: 4000
        });

        if (res.data?.success && Array.isArray(res.data.recommendations) && res.data.recommendations.length > 0) {
          fetched = res.data.recommendations.map(p => {
            const primaryImg = p.images?.find(img => img.isPrimary)?.url || p.images?.[0]?.url || p.imageUrl || '/banners/graphic/food-9.jpg';
            const storeObj = p.store || {};
            return {
              id: p.id,
              title: p.title,
              price: Number(p.price || 0),
              image: primaryImg,
              category: p.category || 'General',
              rating: p.rating || 4.9,
              reviewsCount: p.soldCount ? p.soldCount * 2 + 5 : 24,
              description: p.description || 'Verified product from partner merchant.',
              store: {
                id: storeObj.id,
                storeName: storeObj.storeName || storeObj.name || 'Verified Merchant',
                slug: storeObj.portfolioSlug || storeObj.slug || storeObj.id,
                portfolioSlug: storeObj.portfolioSlug || storeObj.slug,
                isVerified: Boolean(storeObj.isVerified),
                sellerId: storeObj.sellerId || storeObj.id,
                whatsappNumber: storeObj.user?.phone || storeObj.phone || storeObj.whatsappNumber || '2348012345678'
              }
            };
          });
        }
      } catch (err) {
        // Fallback to curated recommendations on timeout or error
      }

      // Filter out products from the current store
      let filtered = fetched.filter(p => {
        const pStoreId = p.store?.id;
        const pSellerId = p.store?.sellerId;
        const pSlug = p.store?.slug || p.store?.portfolioSlug;
        const pName = p.store?.storeName?.toLowerCase?.();
        return !currentStoreKeys.has(pStoreId) && !currentStoreKeys.has(pSellerId) && !currentStoreKeys.has(pSlug) && !currentStoreKeys.has(pName);
      });

      // If database has few items, enrich with curated ecosystem verified stores
      if (filtered.length < 8) {
        ECOSYSTEM_STORES.forEach(ecoStore => {
          const isCurrent = currentStoreKeys.has(ecoStore.id) || currentStoreKeys.has(ecoStore.slug) || currentStoreKeys.has(ecoStore.storeName.toLowerCase());
          if (!isCurrent) {
            ecoStore.products.forEach(ecoProd => {
              if (!filtered.some(f => f.id === ecoProd.id || f.title === ecoProd.title)) {
                filtered.push({
                  id: ecoProd.id,
                  title: ecoProd.title,
                  price: ecoProd.price,
                  image: ecoProd.images[0].url,
                  category: ecoProd.category,
                  rating: ecoProd.rating,
                  reviewsCount: ecoProd.reviewsCount,
                  description: ecoProd.description,
                  store: {
                    id: ecoStore.id,
                    storeName: ecoStore.storeName,
                    slug: ecoStore.slug,
                    portfolioSlug: ecoStore.slug,
                    isVerified: ecoStore.isVerified,
                    sellerId: ecoStore.id,
                    whatsappNumber: '2348012345678'
                  }
                });
              }
            });
          }
        });
      }

      if (isMounted) {
        setProducts(filtered);
        setLoading(false);
      }
    }

    fetchCrossStoreRecommendations();

    return () => {
      isMounted = false;
    };
  }, [store, currentStoreKeys]);

  // Filter products by selected category
  const filteredProducts = useMemo(() => {
    if (activeCategory === 'All') return products;
    return products.filter(p => {
      const cat = String(p.category || '').toLowerCase();
      const target = activeCategory.toLowerCase();
      return cat.includes(target);
    });
  }, [products, activeCategory]);

  const handleItemAddToCart = (e, product) => {
    e.stopPropagation();
    e.preventDefault();

    const productPayload = {
      id: product.id,
      title: product.title,
      price: product.price,
      image: product.image,
      images: [{ url: product.image }],
      stock: 50,
      store: product.store
    };

    if (typeof onAddToCart === 'function') {
      onAddToCart(e, productPayload);
    }

    setAddedItems(prev => new Set(prev).add(product.id));
    toast.success(
      <span>Added to WhatsApp Cart under <strong>{product.store.storeName}</strong>!</span>,
      { icon: '🛒' }
    );

    setTimeout(() => {
      setAddedItems(prev => {
        const next = new Set(prev);
        next.delete(product.id);
        return next;
      });
    }, 2200);
  };

  if (products.length === 0 && !loading) {
    return null;
  }

  return (
    <section className="mt-14 pt-12 border-t border-gray-200/40 dark:border-white/10 relative overflow-hidden" id="cross-store-recommendations">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Header Block with ScrollReveal animation */}
        <ScrollReveal direction="up" distance={20} duration={0.6}>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-3 shadow-sm">
                <Sparkles className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                <span>Cross-Store Discoveries</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white tracking-tight">
                Recommended From Other Stores
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1 max-w-2xl">
                Bestsellers from verified independent merchants. Click any merchant badge to visit their full store.
              </p>
            </div>

            <div className="flex items-center gap-2 self-start md:self-end">
              <Link
                to="/shop"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-white/5 hover:bg-white/10 text-gray-700 dark:text-gray-200 border border-gray-200 dark:border-white/10 transition-colors shadow-sm cursor-pointer hover:border-emerald-500/40"
              >
                <span>Explore Full Marketplace</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </ScrollReveal>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar">
          {CATEGORIES.map(cat => {
            const isActive = activeCategory === cat.id;
            const count = cat.id === 'All' 
              ? products.length 
              : products.filter(p => String(p.category || '').toLowerCase().includes(cat.id.toLowerCase())).length;

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                  isActive
                    ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/25 ring-1 ring-emerald-400'
                    : 'bg-gray-100 dark:bg-white/5 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/10 border border-gray-200/50 dark:border-white/5'
                }`}
              >
                <span>{cat.label}</span>
                {count > 0 && (
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-extrabold ${
                    isActive ? 'bg-white/25 text-white' : 'bg-black/10 dark:bg-white/10 text-gray-500 dark:text-gray-400'
                  }`}>
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Product Cards Grid: Staggered Masonry / Columns Layout with App Shop hover effects & scrolling animation */}
        <StaggerContainer
          stagger={0.06}
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 md:gap-4.5"
        >
          {filteredProducts.slice(0, 8).map((product, idx) => (
            <CrossStoreProductCard
              key={product.id || idx}
              product={product}
              index={idx}
              onAddToCart={handleItemAddToCart}
              isAdded={addedItems.has(product.id)}
              navigate={navigate}
            />
          ))}
        </StaggerContainer>

        {/* Direct WhatsApp Multi-Store Checkout Notice */}
        <ScrollReveal direction="up" distance={15} delay={0.2}>
          <div className="mt-10 p-4.5 rounded-2xl bg-gray-50 dark:bg-white/5 border border-gray-200 dark:border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-600 dark:text-gray-300">
            <div className="flex items-center gap-2.5">
              <span className="text-xl">🛍️</span>
              <div>
                <span className="font-bold text-gray-900 dark:text-white block sm:inline">Multi-Store WhatsApp Checkout: </span>
                <span>Items added from different stores are organized into independent merchant tabs in your cart drawer.</span>
              </div>
            </div>
            <Link
              to="/cart"
              className="font-bold text-emerald-600 dark:text-emerald-400 hover:underline shrink-0 flex items-center gap-1"
            >
              <span>Open Multi-Tab Cart</span>
              <ChevronRight size={13} />
            </Link>
          </div>
        </ScrollReveal>

      </div>
    </section>
  );
}
