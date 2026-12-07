import React, { useEffect, useRef, useState } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { Lock, ArrowRight, ChevronLeft, ChevronRight, CheckCircle2 } from 'lucide-react';
import { apiClient } from '../../utils/apiClient';
import { useCartStore } from '../../store/cartStore';
import { useAuthStore } from '../../store/authStore';
import { isSellerUser } from '../../utils/sellerAccess';
import { getImageUrl } from '../../utils/imageHelpers';
import StoreWelcomeLoadingCard from './StoreWelcomeLoadingCard';
import StoreOnboardingSteps from './StoreOnboardingSteps';

import UnifiedPortfolio from '../../pages/portfolios/UnifiedPortfolio';
import ExternalStoreShowcaseModal from '../payai/ExternalStoreShowcaseModal';

const STARTER_STORES = {
    'aura-sound-lab': {
        id: 'starter-store-aura-01',
        sellerId: 'starter-seller-aura',
        storeName: 'Aura Sound Lab',
        slug: 'aura-sound-lab',
        description: 'Studio-grade spatial audio, beryllium drivers & cutting-edge acoustics.',
        logoUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=80',
        bannerUrl: '/banners/graphic/elec-1.jpg',
        country: 'Nigeria',
        isVerified: true,
        subscriptionTier: 'PRO',
        banningRate: 0,
        averageRating: 4.9,
        totalReviews: 75,
        metrics: { followers: 1250, totalSales: 1420 },
        products: [
            { id: 'aura-p1', title: 'Aura Spatial One Studio Monitors', price: 850000, images: [{ url: 'https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=800&q=80' }], inStock: true, stockQuantity: 15, rating: 4.9, reviewCount: 42, soldCount: 180, category: 'Audio' },
            { id: 'aura-p2', title: 'Beryllium Reference Closed-Backs', price: 420000, images: [{ url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80' }], inStock: true, stockQuantity: 28, rating: 5.0, reviewCount: 65, soldCount: 310, category: 'Audio' },
            { id: 'aura-p3', title: 'Apex Balanced Headphone Amplifier', price: 610000, images: [{ url: 'https://images.unsplash.com/photo-1558089687-f282ffcbc126?auto=format&fit=crop&w=800&q=80' }], inStock: true, stockQuantity: 8, rating: 4.8, reviewCount: 19, soldCount: 95, category: 'Audio' }
        ]
    },
    'luxe-timepieces': {
        id: 'starter-store-luxe-01',
        sellerId: 'starter-seller-luxe',
        storeName: 'Luxe Timepieces',
        slug: 'luxe-timepieces',
        description: 'Master horology, Swiss chronographs & bespoke heirloom timepieces.',
        logoUrl: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1000&q=80',
        bannerUrl: '/banners/graphic/jewel-1.jpg',
        country: 'Nigeria',
        isVerified: true,
        subscriptionTier: 'ULTRA',
        banningRate: 0,
        averageRating: 5.0,
        totalReviews: 64,
        metrics: { followers: 2150, totalSales: 980 },
        products: [
            { id: 'luxe-p1', title: 'Chronograph Automatique Noir', price: 780000, images: [{ url: '/banners/graphic/jewel-1.jpg' }], inStock: true, stockQuantity: 8, rating: 5.0, reviewCount: 32, soldCount: 65, category: 'Jewelry' },
            { id: 'luxe-p2', title: 'Skeleton Heritage Gold Edition', price: 1250000, images: [{ url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80' }], inStock: true, stockQuantity: 5, rating: 5.0, reviewCount: 28, soldCount: 42, category: 'Jewelry' }
        ]
    },
    'solis-streetwear': {
        id: 'starter-store-solis-01',
        sellerId: 'starter-seller-solis',
        storeName: 'Solis Streetwear',
        slug: 'solis-streetwear',
        description: 'High-concept utilitarian streetwear, heavy cotton silhouettes & modern techwear.',
        logoUrl: 'https://images.unsplash.com/photo-1529139574466-a303027c1d8b?auto=format&fit=crop&w=1000&q=80',
        bannerUrl: '/banners/graphic/fash-1.jpg',
        country: 'Nigeria',
        isVerified: true,
        subscriptionTier: 'PRO',
        banningRate: 0,
        averageRating: 4.9,
        totalReviews: 54,
        metrics: { followers: 1820, totalSales: 1120 },
        products: [
            { id: 'solis-p1', title: 'Heavyweight Utilitarian Hoodie', price: 58000, images: [{ url: '/banners/graphic/fash-1.jpg' }], inStock: true, stockQuantity: 35, rating: 4.9, reviewCount: 30, soldCount: 220, category: 'Fashion' },
            { id: 'solis-p2', title: 'Technical Modular Cargo Pants', price: 64000, images: [{ url: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80' }], inStock: true, stockQuantity: 22, rating: 4.8, reviewCount: 19, soldCount: 165, category: 'Fashion' }
        ]
    },
    'kuro-studio': {
        id: 'starter-store-kuro-01',
        sellerId: 'starter-seller-kuro',
        storeName: 'Kuro Studio',
        slug: 'kuro-studio',
        description: 'Avant-garde Tokyo streetwear, technical apparel and aerodynamic footwear.',
        logoUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=1000&q=80',
        bannerUrl: '/banners/graphic/fash-2.jpg',
        country: 'Nigeria',
        isVerified: true,
        subscriptionTier: 'PRO',
        banningRate: 0,
        averageRating: 4.9,
        totalReviews: 42,
        metrics: { followers: 1400, totalSales: 890 },
        products: [
            { id: 'kuro-p1', title: 'Kuro Minimalist Technical Jacket', price: 72000, images: [{ url: '/banners/graphic/fash-2.jpg' }], inStock: true, stockQuantity: 20, rating: 4.9, reviewCount: 24, soldCount: 140, category: 'Fashion' },
            { id: 'kuro-p2', title: 'Structural Oversized Cyber Tee', price: 28000, images: [{ url: 'https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?auto=format&fit=crop&w=800&q=80' }], inStock: true, stockQuantity: 40, rating: 4.8, reviewCount: 18, soldCount: 260, category: 'Fashion' }
        ]
    },
    'volttech-labs': {
        id: 'starter-store-volt-01',
        sellerId: 'starter-seller-volt',
        storeName: 'VoltTech Labs',
        slug: 'volttech-labs',
        description: 'Next-generation custom mechanical peripherals, GaN charging stations and desk tech.',
        logoUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1000&q=80',
        bannerUrl: '/banners/graphic/elec-2.jpg',
        country: 'Nigeria',
        isVerified: true,
        subscriptionTier: 'PRO',
        banningRate: 0,
        averageRating: 4.8,
        totalReviews: 36,
        metrics: { followers: 980, totalSales: 670 },
        products: [
            { id: 'volt-p1', title: 'Volt Precision Mechanical Keyboard', price: 95000, images: [{ url: '/banners/graphic/elec-2.jpg' }], inStock: true, stockQuantity: 15, rating: 4.8, reviewCount: 18, soldCount: 95, category: 'Tech' },
            { id: 'volt-p2', title: '140W Ultra-Fast GaN Desktop Hub', price: 48000, images: [{ url: 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?auto=format&fit=crop&w=800&q=80' }], inStock: true, stockQuantity: 25, rating: 4.9, reviewCount: 16, soldCount: 120, category: 'Tech' }
        ]
    },
    'nomad-goods': {
        id: 'starter-store-nomad-01',
        sellerId: 'starter-seller-nomad',
        storeName: 'Nomad Goods Studio',
        slug: 'nomad-goods',
        description: 'Precision leather craft, titanium watch accessories & magnetic charging ecosystems.',
        logoUrl: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&w=1000&q=80',
        bannerUrl: '/banners/graphic/food-9.jpg',
        country: 'Nigeria',
        isVerified: true,
        subscriptionTier: 'ULTRA',
        banningRate: 2.1,
        averageRating: 4.95,
        totalReviews: 128,
        metrics: { followers: 3420, totalSales: 2190 },
        products: [
            { id: 'nomad-p1', title: 'Horween Leather Folio Wallet', price: 185000, images: [{ url: 'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80' }], inStock: true, stockQuantity: 24, rating: 4.9, reviewCount: 52, soldCount: 410, category: 'Leather' },
            { id: 'nomad-p2', title: 'Titanium Ultra Watch Band', price: 240000, images: [{ url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80' }], inStock: true, stockQuantity: 19, rating: 5.0, reviewCount: 88, soldCount: 620, category: 'Accessories' },
            { id: 'nomad-p3', title: 'Base One Max Magnetic Charging Stand', price: 295000, images: [{ url: 'https://images.unsplash.com/photo-1586953208448-b95a79798f07?auto=format&fit=crop&w=800&q=80' }], inStock: true, stockQuantity: 12, rating: 4.8, reviewCount: 34, soldCount: 290, category: 'Tech' }
        ]
    }
};

const getStarterStoreFallback = (slug) => {
    const s = String(slug || '').toLowerCase().trim();
    if (STARTER_STORES[s]) return STARTER_STORES[s];
    const cleanKey = s.replace(/[^a-z0-9]/g, '');
    for (const [key, val] of Object.entries(STARTER_STORES)) {
        if (key.replace(/[^a-z0-9]/g, '') === cleanKey) return val;
    }
    
    // Clean human-friendly title (handles possessives like "-s-" -> "'s ")
    let title = s
        .replace(/-s-/g, "'s-")
        .replace(/-s$/g, "'s")
        .split('-')
        .filter(Boolean)
        .map(w => {
            const parts = w.split("'");
            return parts[0].charAt(0).toUpperCase() + parts[0].slice(1) + (parts.length > 1 ? `'${parts[1]}` : '');
        })
        .join(' ') || 'Official Store';
    if (s.length > 20 && /^[0-9a-f-]+$/i.test(s)) {
        title = 'Verified Seller Store';
    }
    return {
        id: `demo-${s}`,
        sellerId: `seller-${s}`,
        storeName: title,
        slug: s,
        description: `Welcome to ${title}. Fresh gourmet recipes, artisanal meals & fast local delivery.`,
        logoUrl: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1000&q=80',
        bannerUrl: '/banners/graphic/food-9.jpg',
        country: 'Nigeria',
        isVerified: true,
        subscriptionTier: 'PRO',
        banningRate: 0,
        averageRating: 4.9,
        totalReviews: 88,
        whatsappNumber: '2348012345678',
        deliveryFee: 1500,
        freeDeliveryThreshold: 20000,
        bankDetails: {
            bankName: 'Access Bank',
            accountNumber: '0123456789',
            accountName: `${title} Kitchen`
        },
        operatingHours: {
            openTime: '08:00',
            closeTime: '23:00',
            display: '8:00 AM - 11:00 PM (Daily)'
        },
        metrics: { followers: 1650, totalSales: 2430 },
        products: [
            { id: `${s}-1`, title: 'Signature Gourmet Burger Box', price: 6500, images: [{ url: '/banners/graphic/food-9.jpg' }], inStock: true, stockQuantity: 25, rating: 4.9, reviewCount: 48, soldCount: 320, category: 'Food' },
            { id: `${s}-2`, title: 'Artisanal Crispy Chicken Basket', price: 5500, images: [{ url: 'https://images.unsplash.com/photo-1626082927389-6cd097cdc6ec?auto=format&fit=crop&w=800&q=80' }], inStock: true, stockQuantity: 30, rating: 5.0, reviewCount: 62, soldCount: 410, category: 'Food' },
            { id: `${s}-3`, title: 'Loaded Supreme Fries Feast', price: 4200, images: [{ url: 'https://images.unsplash.com/photo-1586190848861-99aa4a171e90?auto=format&fit=crop&w=800&q=80' }], inStock: true, stockQuantity: 18, rating: 4.8, reviewCount: 29, soldCount: 195, category: 'Food' }
        ]
    };
};

const StorefrontRouter = () => {
    const { slug } = useParams();
    const [searchParams] = useSearchParams();
    const linkId = searchParams.get('linkId');
    const navigate = useNavigate();
    const [store, setStore] = useState(null);
    const [expiredStoreInfo, setExpiredStoreInfo] = useState(null);
    const [activeStores, setActiveStores] = useState([]);
    const [brokenStoreLogos, setBrokenStoreLogos] = useState({});
    const activeStoresScrollRef = useRef(null);
    const [loading, setLoading] = useState(true);
    const [isWelcomeActive, setIsWelcomeActive] = useState(true);
    const [showSteps, setShowSteps] = useState(false);
    const [landingTab, setLandingTab] = useState('home');
    const [landingSearch, setLandingSearch] = useState('');
    const { addToCart } = useCartStore();
    const { user, isAuthenticated } = useAuthStore();

    const [isFollowing, setIsFollowing] = useState(false);
    const [followersCount, setFollowersCount] = useState(0);

    const isSellerAccount = isAuthenticated && isSellerUser(user);
    const isOwner = Boolean(
        user?.id && (
            user.id === store?.sellerId ||
            user.id === store?.seller?.id ||
            user.id === store?.store?.sellerId
        )
    );

    useEffect(() => {
        if (!loading && store && isSellerAccount && !isOwner) {
            import('react-hot-toast').then(({ default: toast }) => {
                toast.error('Seller accounts can only view their own store.', { id: 'seller-own-store-only' });
            });
            navigate('/seller/dashboard', { replace: true });
        }
    }, [loading, store, isSellerAccount, isOwner, navigate]);

    useEffect(() => {
        window.scrollTo(0, 0);
        setLoading(true);
        setExpiredStoreInfo(null);
        setIsWelcomeActive(true);
        setShowSteps(false);
        setLandingTab('home');
        setLandingSearch('');
        if (!slug || slug === 'null' || slug === 'undefined') {
            setLoading(false);
            return;
        }

        let isMounted = true;
        
        const fetchStore = async () => {
            try {
                const res = await apiClient.get(`/api/v1/stores/by-slug/${encodeURIComponent(slug)}`, {
                    params: { linkId: linkId || undefined },
                    timeout: 4000
                });
                if (!isMounted) return;

                if (res.data && res.data.success) {
                    const payload = res.data.data || res.data;
                    const storeObj = payload?.store || (payload?.id ? payload : null);
                    if (storeObj && (storeObj.storeName || storeObj.name || storeObj.id)) {
                        const mergedStoreData = {
                            ...storeObj,
                            isExternalShowcase: payload.isExternalShowcase || false,
                            logoUrl: storeObj.logoUrl || storeObj.logo,
                            bannerUrl: storeObj.bannerUrl || storeObj.banner,
                            seller: payload.seller || {
                                id: storeObj.sellerId,
                                name: storeObj.storeName || storeObj.name,
                                avatar: storeObj.logoUrl || storeObj.logo,
                                verified: Boolean(storeObj.isVerified)
                            },
                            metrics: payload.metrics || {
                                followers: 450,
                                rating: storeObj.averageRating || 4.9,
                                reviews: storeObj.totalReviews || 45
                            },
                            products: payload.products || storeObj.products || [],
                            sampleProducts: storeObj?.sampleProducts || payload.products || storeObj.products || [],
                            posts: payload.posts || [],
                            portfolio: payload.portfolio || {
                                theme: 'Aura Modern',
                                layout: 'Modern'
                            },
                            brandConfig: payload.brandConfig || {}
                        };
                        setStore(mergedStoreData);
                        setIsFollowing(Boolean(payload.isFollowing));
                        setFollowersCount(payload.metrics?.followers || 450);

                        // Native ads disabled for clean WhatsApp Store experience
                        setLoading(false);
                        return;
                    }
                }

                // If response had no valid store payload, fallback to instant starter
                const starterFallback = getStarterStoreFallback(slug);
                if (isMounted && starterFallback) {
                    setStore(starterFallback);
                    setFollowersCount(starterFallback.metrics?.followers || 0);
                }
            } catch (err) {
                if (
                    isMounted &&
                    err?.response?.status === 403 &&
                    (err.response?.data?.code === 'STORE_SUBSCRIPTION_EXPIRED' || err.response?.data?.planExpired)
                ) {
                    setExpiredStoreInfo(err.response.data);
                    setStore(null);
                    setIsWelcomeActive(false);
                    setLoading(false);

                    // Fetch active approved stores to display in the circular strip below
                    apiClient
                        .get('/api/v1/stores/public', { timeout: 4000 })
                        .then((pubRes) => {
                            if (!isMounted) return;
                            const raw = Array.isArray(pubRes.data?.stores) ? pubRes.data.stores : [];
                            const noiseTerms = ['no returns', 'strict policy', 'test low stock', 'test store'];
                            const cleaned = raw.filter((s) => {
                                const name = String(s?.storeName || '').toLowerCase();
                                const sSlug = s?.portfolioSlug || s?.slug || s?.id;
                                return sSlug && sSlug !== slug && !noiseTerms.some((t) => name.includes(t));
                            });
                            setActiveStores(cleaned.length > 0 ? cleaned : Object.values(STARTER_STORES));
                        })
                        .catch(() => {
                            if (isMounted) setActiveStores(Object.values(STARTER_STORES));
                        });
                    return;
                }
                console.warn("Store fetch error or timeout, falling back:", err?.message || err);
                if (isMounted) {
                    const starterFallback = getStarterStoreFallback(slug);
                    if (starterFallback) {
                        setStore(starterFallback);
                        setFollowersCount(starterFallback.metrics?.followers || 0);
                    }
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchStore();

        return () => {
            isMounted = false;
        };
    }, [slug, linkId]);

    const handleFollow = async () => {
        if (!store?.store?.id && !store?.id) return;
        const storeId = store?.store?.id || store?.id;
        
        if (!isAuthenticated) {
            const toast = (await import('react-hot-toast')).default;
            toast.error("Please login to follow stores");
            return;
        }

        if (isOwner) {
            const toast = (await import('react-hot-toast')).default;
            toast("This is your store! Opening seller dashboard...", { icon: '🏪' });
            navigate('/seller/dashboard');
            return;
        }

        try {
            const res = await apiClient.post(`/api/v1/stores/${storeId}/follow`, {});
            if (res.data.success) {
                const newIsFollowing = res.data.isFollowing;
                setIsFollowing(newIsFollowing);
                setFollowersCount(prev => newIsFollowing ? prev + 1 : Math.max(0, prev - 1));
                const toast = (await import('react-hot-toast')).default;
                toast.success(newIsFollowing ? "Followed store!" : "Unfollowed store");
            }
        } catch (error) {
            const toast = (await import('react-hot-toast')).default;
            const message = error.response?.data?.message || error.response?.data?.error || error.message || "Failed to follow store";
            toast.error(message);
        }
    };

    const handleAddToCart = async (e, productId) => {
        if (e && e.preventDefault) e.preventDefault();
        if (e && e.stopPropagation) e.stopPropagation();
        if (isSellerAccount) {
            const toast = (await import('react-hot-toast')).default;
            toast.error('Seller accounts cannot shop or add items to cart.', { id: 'seller-shop-block' });
            return;
        }
        const id = typeof e === 'string' ? e : (productId || (typeof e === 'object' && e !== null && !e.nativeEvent ? (e.id || e.productId) : null));
        const passedProduct = (typeof e === 'object' && e !== null && !e.nativeEvent) ? e : (typeof productId === 'object' && productId !== null ? productId : null);
        const targetProduct = passedProduct || store?.products?.find(p => p.id === id);

        const productWithStore = targetProduct ? {
            ...targetProduct,
            id: targetProduct.id || id,
            store: targetProduct.store || {
                id: store?.id,
                sellerId: store?.sellerId || store?.id,
                storeName: store?.storeName || store?.name,
                slug: store?.slug || store?.portfolioSlug,
                whatsappNumber: store?.whatsappNumber || store?.phone,
                phone: store?.whatsappNumber || store?.phone
            }
        } : id;

        if (id) {
            const toast = (await import('react-hot-toast')).default;
            try {
                await addToCart(productWithStore || id, 1);
                toast.success("Added to WhatsApp Order!", { icon: '🛒' });
            } catch (err) {
                console.error("Cart error:", err);
                toast.error("Failed to add to cart");
            }
        }
    };

    if (expiredStoreInfo) {
        const showOwnerRenew = Boolean(expiredStoreInfo.isOwner || isSellerAccount);
        const scrollActiveStores = (delta) => {
            if (activeStoresScrollRef.current) {
                activeStoresScrollRef.current.scrollBy({ left: delta, behavior: 'smooth' });
            }
        };

        return (
            <div className="min-h-screen app-dark-canvas bg-[var(--bg-primary)] text-[var(--text-main)] flex flex-col items-center justify-center gap-6 p-6">
                <div className="max-w-md w-full nue-glass-card p-7 sm:p-9 rounded-3xl text-center space-y-5 border border-[var(--border-color)]">
                    <div className="w-16 h-16 mx-auto rounded-2xl bg-rose-500/15 border border-rose-500/35 text-rose-600 dark:text-rose-400 flex items-center justify-center">
                        <Lock size={28} />
                    </div>
                    <div className="space-y-2">
                        <span className="inline-flex px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/30">
                            Store Blocked · Subscription Expired
                        </span>
                        <h1 className="text-2xl font-black tracking-tight text-[var(--text-main)]">
                            {expiredStoreInfo.storeName || 'Store Temporarily Unavailable'}
                        </h1>
                        <p className="text-xs sm:text-sm text-[var(--text-muted)] leading-relaxed">
                            {expiredStoreInfo.message || 'This store is temporarily blocked because the merchant’s ₦500/month plan has expired.'}
                        </p>
                    </div>
                    <div className="flex flex-col gap-2.5 pt-2">
                        {showOwnerRenew ? (
                            <>
                                <button
                                    type="button"
                                    onClick={() => navigate('/seller/subscription')}
                                    className="w-full py-3.5 px-5 rounded-2xl nue-glass-primary font-black text-xs flex items-center justify-center gap-2 cursor-pointer"
                                >
                                    <span>Renew Store Plan — ₦500 / Month</span>
                                    <ArrowRight size={15} />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => navigate('/seller/dashboard')}
                                    className="w-full py-3 px-4 rounded-2xl nue-glass-btn font-bold text-xs cursor-pointer"
                                >
                                    Back to Seller Dashboard
                                </button>
                            </>
                        ) : (
                            <button
                                type="button"
                                onClick={() => navigate('/shop')}
                                className="w-full py-3.5 px-5 rounded-2xl nue-glass-primary font-black text-xs flex items-center justify-center gap-2 cursor-pointer"
                            >
                                <span>Browse Active Stores</span>
                                <ArrowRight size={15} />
                            </button>
                        )}
                    </div>
                </div>

                {/* Circular Horizontal Scrollable Active Stores Strip below blocked card */}
                {activeStores.length > 0 && (
                    <div className="max-w-xl w-full space-y-2.5 pt-1">
                        <div className="flex items-center justify-between gap-2 px-1">
                            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                                Active Verified Stores ({activeStores.length})
                            </span>
                            <div className="flex items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => scrollActiveStores(-220)}
                                    aria-label="Scroll active stores left"
                                    className="w-7 h-7 rounded-full nue-glass-btn flex items-center justify-center cursor-pointer"
                                >
                                    <ChevronLeft size={14} />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => scrollActiveStores(220)}
                                    aria-label="Scroll active stores right"
                                    className="w-7 h-7 rounded-full nue-glass-btn flex items-center justify-center cursor-pointer"
                                >
                                    <ChevronRight size={14} />
                                </button>
                            </div>
                        </div>

                        <div
                            ref={activeStoresScrollRef}
                            className="flex items-start gap-3.5 overflow-x-auto snap-x scroll-smooth pb-2 pt-1 px-1 [scrollbar-width:thin]"
                        >
                            {activeStores.map((actStore, idx) => {
                                const targetSlug = actStore.portfolioSlug || actStore.slug || actStore.id;
                                const displayName = actStore.storeName || actStore.name || 'Active Store';
                                const rawLogo = actStore.logoUrl || actStore.logo;
                                const logoSrc = rawLogo ? getImageUrl(rawLogo) : null;
                                const initial = displayName.charAt(0).toUpperCase();

                                return (
                                    <button
                                        key={actStore.id || targetSlug || idx}
                                        type="button"
                                        onClick={() => navigate(`/store/${targetSlug}`)}
                                        className="group shrink-0 snap-start flex flex-col items-center gap-1.5 w-[80px] cursor-pointer focus:outline-none"
                                        title={`Visit ${displayName}`}
                                    >
                                        <div className="relative rounded-full p-1 ring-2 ring-lime-500/45 bg-lime-500/10 group-hover:ring-lime-500 group-hover:scale-105 transition-all duration-200">
                                            <div className="w-14 h-14 rounded-full overflow-hidden bg-gradient-to-br from-lime-500 to-emerald-600 flex items-center justify-center border-2 border-white/70 dark:border-white/20 shadow-md">
                                                {logoSrc && !brokenStoreLogos[actStore.id || targetSlug] ? (
                                                    <img
                                                        src={logoSrc}
                                                        alt={displayName}
                                                        className="w-full h-full object-cover"
                                                        onError={() =>
                                                            setBrokenStoreLogos((prev) => ({
                                                                ...prev,
                                                                [actStore.id || targetSlug]: true,
                                                            }))
                                                        }
                                                    />
                                                ) : (
                                                    <span className="text-lg font-black text-white">{initial}</span>
                                                )}
                                            </div>
                                            {actStore.isVerified !== false && (
                                                <span className="absolute -bottom-0.5 -right-0.5 w-4 h-4 rounded-full bg-lime-500 text-slate-950 flex items-center justify-center border border-white shadow-xs">
                                                    <CheckCircle2 size={10} strokeWidth={3} />
                                                </span>
                                            )}
                                        </div>
                                        <span className="text-[11px] font-extrabold text-[var(--text-main)] group-hover:text-lime-600 dark:group-hover:text-lime-400 truncate w-full text-center leading-tight">
                                            {displayName}
                                        </span>
                                        {actStore.category && (
                                            <span className="text-[9px] font-semibold text-[var(--text-muted)] truncate w-full text-center leading-none">
                                                {actStore.category}
                                            </span>
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
        );
    }

    if (loading || isWelcomeActive) {
        const candidateStore = store || getStarterStoreFallback(slug);
        return (
            <StoreWelcomeLoadingCard
                store={candidateStore}
                slug={slug}
                isLoading={loading}
                onFinish={(targetTab = 'home', searchQuery = '') => {
                    if (!store && candidateStore) {
                        setStore(candidateStore);
                        setFollowersCount(candidateStore.metrics?.followers || 0);
                    }
                    if (targetTab === 'steps') {
                        setShowSteps(true);
                    } else {
                        setShowSteps(false);
                        setLandingTab(targetTab || 'home');
                        setLandingSearch(searchQuery || '');
                    }
                    setLoading(false);
                    setIsWelcomeActive(false);
                    try {
                        window.scrollTo({ top: 0, behavior: 'instant' });
                    } catch {}
                }}
            />
        );
    }

    if (showSteps && store) {
        let parsedBrandConfig = {};
        if (store.brandConfig) {
            try {
                parsedBrandConfig = typeof store.brandConfig === 'string' ? JSON.parse(store.brandConfig) : store.brandConfig;
            } catch {}
        }
        return (
            <StoreOnboardingSteps
                store={store}
                brandConfig={parsedBrandConfig}
                onComplete={() => {
                    setShowSteps(false);
                    setLandingTab('home');
                }}
                onBackToLanding={() => {
                    setShowSteps(false);
                    setIsWelcomeActive(true);
                }}
                onAddToCart={handleAddToCart}
                onFollow={handleFollow}
                isFollowing={isFollowing}
                followersCount={followersCount}
            />
        );
    }
    
    if (!store) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white px-4 text-center">
                <div className="w-24 h-24 bg-gray-900 rounded-full flex items-center justify-center mb-6">
                    <span className="text-4xl">🏪</span>
                </div>
                <h2 className="text-3xl font-bold mb-2">Store Not Found</h2>
                <p className="text-gray-400 mb-8 max-w-md">The store you are looking for doesn't exist, is currently inactive, or the link is broken.</p>
                <button 
                    onClick={() => navigate('/')} 
                    className="px-6 py-3 bg-white text-black font-bold rounded-xl hover:bg-gray-200 transition-colors"
                >
                    Return to Marketplace
                </button>
            </div>
        );
    }

    if (store?.isExternalShowcase) {
        return (
            <ExternalStoreShowcaseModal
                isOpen={true}
                onClose={() => (window.history.length > 1 ? navigate(-1) : navigate(isSellerAccount ? '/seller/dashboard' : '/'))}
                store={store}
                isFullPage={true}
                onAddToCart={async (product) => {
                    const toast = (await import('react-hot-toast')).default;
                    if (isSellerAccount) {
                        toast.error('Seller accounts cannot shop or add items to cart.', { id: 'seller-shop-block' });
                        return;
                    }
                    try {
                        const id = product.id || product.productId || product.externalOfferId;
                        if (id) {
                            await addToCart(id, 1);
                            toast.success("Added to WhatsApp Order!", { icon: '🛒' });
                        }
                    } catch (e) {
                        toast.error(e?.message || "Failed to add to cart");
                    }
                }}
            />
        );
    }

    // Safely parse brandConfig + fallback merge with store.portfolioConfig
    let brandConfig = {};
    if (store.portfolioConfig) {
        try {
            const parsedPortfolio = typeof store.portfolioConfig === 'string' ? JSON.parse(store.portfolioConfig) : store.portfolioConfig;
            if (parsedPortfolio && typeof parsedPortfolio === 'object') {
                brandConfig = { ...parsedPortfolio };
            }
        } catch(e) {}
    }
    if (store.brandConfig) {
        try {
            const parsedBrand = typeof store.brandConfig === 'string' ? JSON.parse(store.brandConfig) : store.brandConfig;
            if (parsedBrand && typeof parsedBrand === 'object') {
                brandConfig = { ...brandConfig, ...parsedBrand };
            }
        } catch(e) {}
    }
    
    // Extract tier override from URL path if present (e.g., /store/slug/ultra)
    const currentPath = window.location.pathname.toLowerCase();
    let overrideTier = null;
    if (currentPath.endsWith('/free')) overrideTier = 'free';
    else if (currentPath.endsWith('/premium')) overrideTier = 'premium';
    else if (currentPath.endsWith('/pro')) overrideTier = 'pro';
    else if (currentPath.endsWith('/ultra')) overrideTier = 'ultra';
    
    // Choose portfolio based on URL override, tier, or default to premium
    const tier = overrideTier || store.subscriptionTier?.toLowerCase() || 'premium';
    
    const props = {
        store, 
        brandConfig, 
        handleAddToCart,
        handleFollow,
        isFollowing,
        followersCount,
        isOwner,
        onManageStore: () => navigate('/seller/dashboard')
    };

    return (
        <UnifiedPortfolio
            {...props}
            tier={tier}
            initialTab={landingTab}
            initialSearchQuery={landingSearch}
            onOpenLanding={() => {
                setShowSteps(false);
                setIsWelcomeActive(true);
            }}
            onOpenSteps={() => {
                setIsWelcomeActive(false);
                setShowSteps(true);
            }}
        />
    );
};

export default StorefrontRouter;
