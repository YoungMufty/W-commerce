import { PLACEHOLDER_IMAGE } from '../constants/placeholders';
import { isVideoUrl, getImageUrl } from '../utils/imageHelpers';
import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { apiClient as axios } from '../utils/apiClient';
import { Sparkles, Menu, Search, Filter } from 'lucide-react';
import { useCartStore } from '../store/cartStore';
import { useAuthStore } from '../store/authStore';
import { isSellerUser } from '../utils/sellerAccess';
import { celebrate } from '../components/visual/CelebrationController';
import toast from 'react-hot-toast';
import FeedImmersiveViewer from '../components/feed/FeedImmersiveViewer';
import { WFetchingAnimation } from '../components/motion/WFetchingAnimation';
import { WEmptyState } from '../components/motion/WEmptyState';
import { CURATED_STARTER_DROPS, getFilteredStarterDrops } from '../data/starterDrops';

class FeedItemBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {
    // Error captured by boundary
  }
  render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback(() => this.setState({ hasError: false }));
      }
      return null;
    }
    return this.props.children;
  }
}

const sanitizeText = (str = '') => String(str)
  .replace(/\uFFFD/g, '™')
  .replace(/â„¢/g, '™')
  .replace(/Â®/g, '®')
  .replace(/\s+\d{11,}$/g, '')
  .trim();

const isNoiseDrop = (p) => {
  const title = (p?.title || p?.name || '').toLowerCase();
  const storeName = (p?.store?.storeName || p?.seller || '').toLowerCase();
  const rawImg = p?.images?.[0]?.url || p?.images?.[0] || p?.imageUrl || p?.image || '';
  return !title || title.includes('test low stock') || title.includes('strict policy') || storeName.includes('strict policy') || storeName.includes('no returns') || !rawImg || String(rawImg).startsWith('data:image/svg+xml');
};

const optimizeImageUrl = (url) => {
  if (!url || typeof url !== 'string') return url;
  if (isVideoUrl(url)) return getImageUrl(url);
  if (url.includes('cloudinary.com') && url.includes('/upload/')) {
    if (!url.includes('q_auto') && !url.includes('f_auto')) {
      return url.replace('/upload/', '/upload/q_auto,f_auto/');
    }
  }
  return getImageUrl(url);
};

const Feed = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('foryou');
  const [immersiveIndex, setImmersiveIndex] = useState(null);
  const [showCategories, setShowCategories] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const searchQuery = searchParams.get('search') || '';
  const urlCategory = searchParams.get('category') || '';
  
  const [localSearch, setLocalSearch] = useState(searchQuery);

  // Use URL category if present, otherwise default to activeCategory state
  const effectiveCategory = urlCategory || activeCategory;
  
  useEffect(() => {
    if (urlCategory && urlCategory !== activeCategory) {
      setActiveCategory(urlCategory);
    }
  }, [urlCategory]);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (localSearch !== searchQuery) {
        const newParams = new URLSearchParams(searchParams);
        if (localSearch) newParams.set('search', localSearch);
        else newParams.delete('search');
        setSearchParams(newParams);
      }
    }, 500);
    return () => clearTimeout(timeoutId);
  }, [localSearch, searchParams, searchQuery, setSearchParams]);

  const addToCart = useCartStore(state => state.addToCart);
  const authUser = useAuthStore(state => state.user);
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);
  const isSeller = isAuthenticated && isSellerUser(authUser);

  // ── Fetch real products from backend ──────────────────────────────────────
  useEffect(() => {
    const fetchFeed = async () => {
      setLoading(true);
      try {
        if (effectiveCategory === 'promotions') {
          const res = await axios.get('/api/v1/flash-deals/active', { timeout: 5000 });
          if (res.data.success && res.data.flashDeals?.length > 0) {
            const mapped = res.data.flashDeals.map(deal => {
              const product = deal.product || {};
              const primaryImg = deal.bannerImage || product.images?.[0]?.url || (typeof product.images?.[0] === 'string' ? product.images[0] : null) || product.imageUrl || PLACEHOLDER_IMAGE;
              return {
                id:              product.id || product._id || deal.id,
                sellerId:        product.store?.sellerId || product.sellerId,
                storeSlug:       product.store?.portfolioSlug,
                storeId:         product.store?.id,
                seller:          product.store?.storeName || 'Verified Seller',
                avatar:          (product.store?.storeName || 'V')[0].toUpperCase(),
                time:            '🔥 Flash Deal',
                text:            `${deal.promoTitle || product.title} - ${deal.discount}% OFF! ${product.description?.slice(0, 80) || ''}`,
                image:           optimizeImageUrl(primaryImg),
                promoTitle:      deal.promoTitle,
                promoType:       deal.promoType,
                isFlashSale:     true,
                discount:        deal.discount,
                dealPrice:       deal.dealPrice,
                audioUrl:        product.audioUrl || product.audio || null,
                audioTitle:      product.audioTitle || null,
                likes:           product.viewCount || 0,
                comments:        product._count?.reviews || 0,
                originalProduct: product,
              };
            });
            for (let i = mapped.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [mapped[i], mapped[j]] = [mapped[j], mapped[i]];
            }
            setPosts(mapped);
          } else {
            setPosts(getFilteredStarterDrops('promotions', searchQuery));
          }
          setLoading(false);
          return;
        }

        let endpointFeed = '';
        let endpointTrend = '';
        let endpointAll = '';

        if (searchQuery) {
          endpointFeed = `/api/v1/feed?limit=30&search=${encodeURIComponent(searchQuery)}`;
          endpointAll = `/api/v1/products?limit=30&sort=newest&search=${encodeURIComponent(searchQuery)}`;
        } else if (effectiveCategory === 'trending') {
          endpointFeed = '/api/v1/feed?limit=30&category=trending';
          endpointTrend = '/api/v1/products/trending?limit=30';
        } else if (effectiveCategory && effectiveCategory !== 'foryou') {
          // For specific categories like 'fashion', 'electronics', 'food'
          endpointFeed = `/api/v1/feed?limit=30&category=${encodeURIComponent(effectiveCategory)}`;
          endpointAll = `/api/v1/products?limit=30&sort=newest&category=${encodeURIComponent(effectiveCategory)}`;
        } else {
          // Default: foryou (fetch feed and trending)
          endpointFeed = '/api/v1/feed?limit=30';
          endpointTrend = '/api/v1/products/trending?limit=15';
          endpointAll = '/api/v1/products?limit=30&sort=newest';
        }

        const requests = [];
        const requestTypes = [];
        if (endpointFeed) { requests.push(axios.get(endpointFeed, { timeout: 5000 })); requestTypes.push('feed'); }
        if (endpointTrend) { requests.push(axios.get(endpointTrend, { timeout: 5000 })); requestTypes.push('trend'); }
        if (endpointAll) { requests.push(axios.get(endpointAll, { timeout: 5000 })); requestTypes.push('all'); }

        const results = await Promise.allSettled(requests);
        
        let products = [];
        const existingIds = new Set();

        // 1. Process /feed endpoint response
        const feedIdx = requestTypes.indexOf('feed');
        if (feedIdx !== -1) {
          const res = results[feedIdx];
          if (res.status === 'fulfilled' && res.value.data?.success) {
            const feedProds = res.value.data.products || res.value.data.feed || res.value.data.data || [];
            feedProds.forEach(p => {
              const pid = p.id || p._id;
              if (pid && !existingIds.has(pid)) {
                existingIds.add(pid);
                products.push(p);
              }
            });
          }
        }

        // 2. Merge trending products
        const trendIdx = requestTypes.indexOf('trend');
        if (trendIdx !== -1) {
          const res = results[trendIdx];
          if (res.status === 'fulfilled' && res.value.data?.success) {
            const trendProds = res.value.data.products || res.value.data.data || [];
            trendProds.forEach(p => {
              const pid = p.id || p._id;
              if (pid && !existingIds.has(pid)) {
                existingIds.add(pid);
                products.push(p);
              }
            });
          }
        }

        // 3. Merge remaining catalog products
        const allIdx = requestTypes.indexOf('all');
        if (allIdx !== -1) {
          const res = results[allIdx];
          if (res.status === 'fulfilled' && res.value.data?.success) {
            const allProds = res.value.data.data || res.value.data.products || [];
            allProds.forEach(p => {
              const pid = p.id || p._id;
              if (pid && !existingIds.has(pid)) {
                existingIds.add(pid);
                products.push(p);
              }
            });
          }
        }

        if (products.length > 0) {
          // Filter out dead/test products & sanitize UTF-8 glyphs
          const cleanProducts = products.filter(p => !isNoiseDrop(p));
          const sourceList = cleanProducts.length > 0 ? cleanProducts : products;
          const mapped = sourceList.map(product => {
            const primaryImg = product.images?.[0]?.url || (typeof product.images?.[0] === 'string' ? product.images[0] : null) || product.imageUrl || PLACEHOLDER_IMAGE;
            const cleanTitle = sanitizeText(product.title || product.name || 'Curated Drop');
            const cleanSeller = sanitizeText(product.store?.storeName || 'Verified Seller');
            const cleanDesc = sanitizeText(product.description?.slice(0, 110) || `${cleanTitle} — Curated quality, verified merchant`);
            return {
              id:              product.id || product._id,
              sellerId:        product.store?.sellerId || product.sellerId,
              storeSlug:       product.store?.portfolioSlug,
              storeId:         product.store?.id,
              seller:          cleanSeller,
              avatar:          (cleanSeller || 'V')[0].toUpperCase(),
              time:            product.isFlashSale ? '🔥 Flash Deal' : 'Just Dropped',
              text:            cleanDesc,
              image:           optimizeImageUrl(primaryImg),
              promoTitle:      product.isFlashSale ? `🔥 FLASH SALE: ${cleanTitle}` : null,
              promoType:       product.isFlashSale ? 'FLASH_DEAL' : null,
              isFlashSale:     !!product.isFlashSale,
              discount:        product.discount || product.discountPercentage || 0,
              dealPrice:       product.dealPrice || product.price,
              audioUrl:        product.audioUrl || product.audio || null,
              audioTitle:      product.audioTitle || null,
              likes:           product.viewCount || 0,
              comments:        product._count?.reviews || 0,
              originalProduct: product,
            };
          });

          if (mapped.length > 0) {
            for (let i = mapped.length - 1; i > 0; i--) {
              const j = Math.floor(Math.random() * (i + 1));
              [mapped[i], mapped[j]] = [mapped[j], mapped[i]];
            }
            setPosts(mapped);
          } else {
            const starter = getFilteredStarterDrops(effectiveCategory, searchQuery);
            setPosts(starter.length > 0 ? starter : CURATED_STARTER_DROPS);
          }
        } else {
          // Curated starter drops ensure feed is lively even if DB is initial or unseeded
          const starter = getFilteredStarterDrops(effectiveCategory, searchQuery);
          setPosts(starter.length > 0 ? starter : CURATED_STARTER_DROPS);
        }
      } catch (err) {
        // On API error — gracefully display curated starter drops
        const starter = getFilteredStarterDrops(effectiveCategory, searchQuery);
        setPosts(starter.length > 0 ? starter : CURATED_STARTER_DROPS);
      } finally {
        setLoading(false);
      }
    };
    fetchFeed();
  }, [searchQuery, effectiveCategory]);

  const handleAddToCart = async (product, e) => {
    if (isSeller) {
      toast.error('Seller accounts cannot shop or add items to cart.', { id: 'seller-shop-block' });
      return;
    }
    if (!product?.id) return;
    try {
      await addToCart(product.id, 1);
      celebrate('standard', e);
    } catch (err) {
      throw err;
    }
  };

  const [immersivePosts, setImmersivePosts] = useState(null);

  const handleCardClick = (post) => {
    const sellerPosts = posts.filter(p => p.sellerId === post.sellerId);
    const idx = sellerPosts.findIndex(p => p.id === post.id);
    if (idx !== -1) {
      setImmersivePosts(sellerPosts);
      setImmersiveIndex(idx);
    }
  };

  const renderFeedFallback = (retry) => (
    <div className="w-full h-full flex justify-center items-center bg-[var(--bg-primary)] p-6">
      <WEmptyState
        icon={Sparkles}
        title="Feed Interrupted"
        message="We hit a snag loading this drop. Tap below to reload curated drops."
        actionLabel="Reload Feed"
        onAction={() => {
          setPosts(CURATED_STARTER_DROPS);
          retry();
        }}
      />
    </div>
  );

  return (
    <div className="w-full h-[calc(100vh-64px)] h-[calc(100dvh-64px)] bg-[var(--bg-primary)] overflow-hidden relative">
      {/* TikTok-style Categories Bar */}
      <div className="absolute top-0 left-0 right-0 z-[50] flex justify-center items-center pt-3 sm:pt-4 pb-8 sm:pb-10 pointer-events-none lg:pl-[300px] gap-2 sm:gap-3 px-2 sm:px-4 bg-gradient-to-b from-black/60 via-black/20 to-transparent">
         {/* Promotion Button */}
         <div className="pointer-events-auto shrink-0 relative z-50">
            <button onClick={() => {
              setActiveCategory('promotions');
              const newParams = new URLSearchParams(searchParams);
              newParams.set('category', 'promotions');
              setSearchParams(newParams);
            }} className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/30 dark:bg-black/40 backdrop-blur-xl flex items-center justify-center text-white hover:bg-black/50 transition-colors border border-white/20 shadow-xl" title="Daily Promotions">
              <Sparkles size={18} strokeWidth={2.5} className="text-amber-400" />
            </button>
         </div>

         <div className="flex flex-1 min-w-0 max-w-md gap-1 sm:gap-2 pointer-events-auto overflow-x-auto hide-scrollbar px-1.5 sm:px-3 py-1 sm:py-1.5 items-center bg-black/45 backdrop-blur-xl rounded-full border border-white/15 shadow-2xl">
            {['For You', 'Trending', 'Fashion', 'Electronics', 'Food'].map(cat => {
              const catKey = cat.toLowerCase().replace(' ', '');
              const isActive = effectiveCategory === catKey || (effectiveCategory === '' && catKey === 'foryou');
              return (
               <button 
                  key={cat}
                  onClick={() => {
                    setActiveCategory(catKey);
                    const newParams = new URLSearchParams(searchParams);
                    if (catKey === 'foryou') newParams.delete('category');
                    else newParams.set('category', catKey);
                    setSearchParams(newParams);
                  }}
                  className={`text-[11px] sm:text-xs md:text-sm font-bold px-2.5 sm:px-3.5 py-1 sm:py-1.5 rounded-full transition-all whitespace-nowrap shrink-0 cursor-pointer ${isActive ? 'bg-white text-black shadow-md' : 'text-white/80 hover:text-white hover:bg-white/10'}`}
               >
                 {cat}
               </button>
              );
            })}
         </div>

         {/* Search Button */}
         <div className="pointer-events-auto shrink-0 relative z-50">
            <button onClick={() => { setShowSearch(!showSearch); setShowFilter(false); }} className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/30 dark:bg-black/40 backdrop-blur-xl flex items-center justify-center text-white hover:bg-black/50 transition-colors border border-white/20 shadow-xl" aria-label="Search drops" title="Search drops">
              <Search size={18} strokeWidth={2.5} />
            </button>
            <AnimatePresence>
              {showSearch && (
                <motion.div initial={{ opacity: 0, scale: 0.9, originTopRight: 1 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.9 }} className="absolute right-0 top-12 w-64 sm:w-72 bg-neutral-900/90 backdrop-blur-2xl border border-white/20 shadow-2xl rounded-2xl p-3 z-[60]">
                  <input autoFocus type="text" placeholder="Search drops..." value={localSearch} onChange={(e) => setLocalSearch(e.target.value)} className="w-full bg-transparent outline-none py-1.5 text-sm font-medium text-white placeholder-gray-400" />
                </motion.div>
              )}
            </AnimatePresence>
         </div>
      </div>

      {loading ? (
        <div className="w-full h-full flex justify-center items-center bg-[var(--bg-primary)]">
          <WFetchingAnimation message={searchQuery ? "Searching global catalog..." : "Fetching your feed..."} />
        </div>
      ) : posts.length === 0 ? (
        searchQuery ? (
          <div className="w-full h-full flex justify-center items-center bg-[var(--bg-primary)] p-6">
            <WEmptyState 
              icon={Sparkles}
              title="No Drops Found" 
              message="No active drops matched your search. Tap below to discover our curated starter drops." 
              actionLabel="Discover Curated Drops" 
              onAction={() => {
                setActiveCategory('foryou');
                setLocalSearch('');
                const newParams = new URLSearchParams(searchParams);
                newParams.delete('search');
                newParams.delete('category');
                setSearchParams(newParams);
                setPosts(CURATED_STARTER_DROPS);
              }} 
            />
          </div>
        ) : (
          <FeedItemBoundary fallback={renderFeedFallback}>
            <FeedImmersiveViewer 
              posts={CURATED_STARTER_DROPS}
              initialIndex={0}
              onClose={() => {}} 
              onAddToCart={handleAddToCart}
              asMainFeed={true}
            />
          </FeedItemBoundary>
        )
      ) : (
        <FeedItemBoundary fallback={renderFeedFallback}>
          <FeedImmersiveViewer 
            posts={posts}
            initialIndex={0}
            onClose={() => {}} 
            onAddToCart={handleAddToCart}
            asMainFeed={true}
          />
        </FeedItemBoundary>
      )}
      
      {/* Glowing Black Gradient at the bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-40 pointer-events-none bg-gradient-to-t from-black via-black/50 to-transparent z-[10]" />
    </div>
  );
};

export default Feed;
