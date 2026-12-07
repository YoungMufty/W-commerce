import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import StoreBannerEngine from '../../storefront/StoreBannerEngine';
import LayoutEngine from '../../storefront/LayoutEngine';
import UnifiedPortfolio, { generateBannerStyle } from '../../../pages/portfolios/UnifiedPortfolio';
import { Settings, Image as ImageIcon, LayoutTemplate, MessageSquare, Star, Plus, X, Trash2, Check, MapPin, Sparkles, ShoppingBag, Clock, Tag, ShieldCheck, RefreshCw, Truck, Upload, User } from 'lucide-react';
import { apiClient as axios } from '@/utils/apiClient';
import { NIGERIA_LOCATIONS } from '../../../utils/nigeriaLocations';
import toast from 'react-hot-toast';
import { PLACEHOLDER_AVATAR, PLACEHOLDER_BANNER } from '@/constants/placeholders';

import { categories } from '../../../config/bannerStyles';
import { layoutLibrary } from '../../../config/layoutLibrary';
import FreeBannerPickerModal from '../FreeBannerPickerModal';
import FreeLogoPickerModal from '../FreeLogoPickerModal';
import { useQRStore } from '../../../store/qrStore';

const FONTS = [
  'Inter', 'Playfair Display', 'Syne', 'Montserrat', 'Poppins', 'Lato', 'Roboto', 'Oswald',
  'Raleway', 'Nunito', 'Ubuntu', 'Merriweather', 'Lora', 'PT Serif', 'Mukta', 'Rubik',
  'Work Sans', 'Fira Sans', 'Quicksand', 'Karla', 'Inconsolata', 'Space Grotesk', 'Outfit',
  'Manrope', 'Cinzel', 'Josefin Sans', 'DM Sans', 'Cabin', 'Anton', 'Teko', 'Bebas Neue',
  'Righteous', 'Permanent Marker', 'Amatic SC', 'Caveat', 'Pacifico', 'Dancing Script',
  'Satisfy', 'Courgette', 'Great Vibes', 'Zilla Slab', 'Arvo', 'Rokkitt', 'Crete Round',
  'Cormorant Garamond', 'EB Garamond', 'Crimson Text', 'Libre Baskerville', 'Abril Fatface', 'Comfortaa'
];

const SAMPLE_PRODUCTS = [
  {
    id: 'sample-p1',
    title: 'Fresh Eggs Pack of 12',
    price: 4200,
    coverUrl: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=800&auto=format&fit=crop&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=800&auto=format&fit=crop&q=80',
    images: [{ url: 'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?w=800&auto=format&fit=crop&q=80' }],
    description: 'Farm-fresh organic brown eggs, carefully packed and delivered fresh daily.',
    stockQuantity: 24,
    soldCount: 140,
    averageRating: 4.9,
    category: 'Groceries',
    aspectRatio: 'aspect-[4/5]'
  },
  {
    id: 'sample-p2',
    title: 'Gymshark Essential Collection',
    price: 3200,
    coverUrl: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&auto=format&fit=crop&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&auto=format&fit=crop&q=80',
    images: [{ url: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?w=800&auto=format&fit=crop&q=80' }],
    description: 'Classic edition with vintage styling and high-grade optical precision.',
    stockQuantity: 10,
    soldCount: 95,
    averageRating: 4.8,
    category: 'Lifestyle',
    aspectRatio: 'aspect-[4/3]'
  },
  {
    id: 'sample-p3',
    title: 'Smoked Catfish',
    price: 1800,
    coverUrl: 'https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?w=800&auto=format&fit=crop&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?w=800&auto=format&fit=crop&q=80',
    images: [{ url: 'https://images.unsplash.com/photo-1541696432-82c6da8ce7bf?w=800&auto=format&fit=crop&q=80' }],
    description: 'Artisanal oven-smoked catfish seasoned with traditional herbs and spices.',
    stockQuantity: 30,
    soldCount: 210,
    averageRating: 5.0,
    category: 'Food',
    aspectRatio: 'aspect-[1/1]'
  },
  {
    id: 'sample-p4',
    title: 'Original Crunch Meal',
    price: 6500,
    coverUrl: 'https://images.unsplash.com/photo-1562967914-608f82629710?w=800&auto=format&fit=crop&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1562967914-608f82629710?w=800&auto=format&fit=crop&q=80',
    images: [{ url: 'https://images.unsplash.com/photo-1562967914-608f82629710?w=800&auto=format&fit=crop&q=80' }],
    description: 'Crispy golden tenders served with signature garlic tartar dipping sauce.',
    stockQuantity: 15,
    soldCount: 88,
    averageRating: 4.9,
    category: 'Food',
    aspectRatio: 'aspect-[3/4]'
  },
  {
    id: 'sample-p5',
    title: 'Urban Explorer High-Tops',
    price: 38000,
    coverUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80',
    images: [{ url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80' }],
    description: 'Cushioned ergonomic soles engineered for urban commuting and athletic agility.',
    stockQuantity: 25,
    soldCount: 115,
    averageRating: 4.7,
    category: 'Footwear',
    aspectRatio: 'aspect-[4/5]'
  },
  {
    id: 'sample-p6',
    title: 'Aura Studio Headphones',
    price: 45000,
    coverUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
    imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80',
    images: [{ url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80' }],
    description: 'High-fidelity audio with active noise cancellation and memory-foam cushions.',
    stockQuantity: 18,
    soldCount: 63,
    averageRating: 4.9,
    category: 'Electronics',
    aspectRatio: 'aspect-[1/1]'
  }
];

const DesignStudio = () => {
  const [template, setTemplate] = useState({
    style: 'Default',
    fontFamily: 'Inter',
    bgImage: PLACEHOLDER_BANNER,
    title: 'Welcome to our store',
    subtitle: 'Discover our premium collections',
    overlayColor: 'rgba(15, 23, 42, 0.4)',
    themeColor: '#ffffff',
    buttonAnim: 'ripple',
    borderAnim: 'gemini',
    hoverAnim: 'lift',
    modalAnim: 'pop'
  });

  const [store, setStore] = useState({
    storeName: 'My Premium Store',
    tagline: 'Curated products for a better life',
    primaryColor: '#0f172a',
    secondaryColor: '#f8fafc',
    font: 'Inter',
    layout: 'Classic',
    productLayout: 'editorial-masonry',
    cardStyle: 'Clean',
    gridLayout: '2-col masonry',
    showPrice: true,
    showRating: true,
    showAddToCart: true,
    showSold: true,
    productCount: 4,
    productModalStyle: 'Classic'
  });

  const [promo, setPromo] = useState({
    announcementBar: true,
    announcementText: '🎉 Free shipping on all orders over ₦50!',
    announcementBg: '#3b82f6',
    voucher: true,
    voucherCode: 'WELCOME20',
    voucherLabel: 'Get 20% off your first order',
    countdown: true,
    countdownTitle: 'Flash Sale Ends In:',
    countdownEndDate: new Date(Date.now() + 86400000).toISOString(),
    linkedProductTemplate: 'Banner',
    linkedProductId: ''
  });

  const [isLayoutModalOpen, setIsLayoutModalOpen] = useState(false);
  const [isBannerLayoutModalOpen, setIsBannerLayoutModalOpen] = useState(false);
  const [isFreeBannerModalOpen, setIsFreeBannerModalOpen] = useState(false);
  const [isFreeLogoModalOpen, setIsFreeLogoModalOpen] = useState(false);
  const [recentColors, setRecentColors] = useState(null);

  const [reviewsConfig, setReviewsConfig] = useState({
    showReviews: true,
    layout: 'Carousel', // Carousel, Grid, List
    style: 'Cards' // Cards, Minimal
  });

  const [aboutConfig, setAboutConfig] = useState({
    locationDescription: 'oyo-----akinyele-----ibadan----lagos----oshodi----dot to my store',
    deliveryRoute: [],
    refundPolicy: '30-day no questions asked refund policy.',
    returnPolicy: 'Items can be returned within 14 days of receipt.'
  });

  const [welcomeConfig, setWelcomeConfig] = useState({
    enabled: true,
    title: "WELCOME TO MARIA JOHNSON'S PERSONAL CHEF SERVICE",
    description: "I specialize in crafting personalized culinary experiences right in your home. Whether you're looking to elevate your daily meals, host an intimate dinner party, or enjoy a stress-free holiday feast, I'm here to bring delicious, restaurant-quality dishes directly to your table. My passion is creating customized menus that cater to your taste, dietary preferences, and lifestyle.",
    imageUrl: "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=600&q=80",
    buttonText: "Contact",
    buttonAction: "whatsapp", // 'whatsapp' | 'scroll' | 'custom'
    buttonCustomUrl: "",
    showcaseProductCount: 4, // 2 or 4 products (as requested by user)
    showcaseTag: "Services",
    showcaseTitle: "CULINARY SERVICES TAILORED TO YOUR NEEDS",
    showcaseStyle: "arched" // 'arched' (Roman arch dome) | 'circle' (Circular Orb) | 'cathedral' (Gothic Arch)
  });

  const [activeMainTab, setActiveMainTab] = useState('Store'); 
  const [activeTab, setActiveTab] = useState('Geometric');
  const [showModal, setShowModal] = useState(false);
  const [products, setProducts] = useState([]);
  const [isSaving, setIsSaving] = useState(false);
  const [viewMode, setViewMode] = useState('settings'); // 'settings' or 'preview'
  const openGraphicFlyer = useQRStore(state => state.openGraphicFlyer);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axios.get('/api/v1/products/my-products', { withCredentials: true });
        if (res.data.success) {
          setProducts(res.data.products);
        }
      } catch (err) {
        // Error handled silently
      }
    };
    
    const fetchStoreConfig = async () => {
      try {
        const res = await axios.get('/api/v1/stores/profile', { withCredentials: true });
        if (res.data.success && res.data.data) {
          const storeData = res.data.data;
          setStore(prev => ({
            ...prev,
            storeName: storeData.storeName || prev.storeName,
            slug: storeData.slug || prev.slug,
            logoUrl: storeData.logoUrl || prev.logoUrl,
            bannerUrl: storeData.bannerUrl || prev.bannerUrl
          }));
          if (storeData.portfolioConfig) {
             const parsed = JSON.parse(storeData.portfolioConfig);
             setTemplate(prev => ({ ...prev, ...parsed }));
             if (parsed.storeConfig) setStore(prev => ({ ...prev, ...parsed.storeConfig }));
             if (parsed.promoConfig) setPromo(prev => ({ ...prev, ...parsed.promoConfig }));
             if (parsed.reviewsConfig) setReviewsConfig(prev => ({ ...prev, ...parsed.reviewsConfig }));
             if (parsed.aboutConfig) setAboutConfig(prev => ({ ...prev, ...parsed.aboutConfig }));
             if (parsed.welcomeConfig) setWelcomeConfig(prev => ({ ...prev, ...parsed.welcomeConfig }));
          }
        }
      } catch (err) {
        console.error("Failed to fetch store layout", err);
      }
    };

    fetchProducts();
    fetchStoreConfig();
  }, []);

  const handleUpdate = (key, value) => {
    setTemplate(prev => ({ ...prev, [key]: value }));
    if (key === 'bgImage') {
      setStore(prev => ({ ...prev, bannerUrl: value }));
    }
    if (key === 'primaryColor') {
      setStore(prev => ({ ...prev, primaryColor: value }));
    }
    if (key === 'secondaryColor') {
      setStore(prev => ({ ...prev, secondaryColor: value }));
    }
    if (key === 'logoUrl') {
      setStore(prev => ({ ...prev, logoUrl: value }));
    }
  };

  const handleStoreUpdate = (key, value) => {
    setStore(prev => ({ ...prev, [key]: value }));
    if (key === 'bannerUrl') {
      setTemplate(prev => ({ ...prev, bgImage: value }));
    }
    if (key === 'primaryColor') {
      setTemplate(prev => ({ ...prev, primaryColor: value }));
    }
    if (key === 'secondaryColor') {
      setTemplate(prev => ({ ...prev, secondaryColor: value }));
    }
    if (key === 'font') {
      setTemplate(prev => ({ ...prev, fontFamily: value }));
    }
    if (key === 'logoUrl') {
      setTemplate(prev => ({ ...prev, logoUrl: value }));
    }
  };

  const handleStoreBrandConfigUpdate = (key, value) => setStore(prev => ({
    ...prev,
    brandConfig: { ...(prev.brandConfig || {}), [key]: value }
  }));
  const handlePromoUpdate = (key, value) => setPromo(prev => ({ ...prev, [key]: value }));
  const handleWelcomeUpdate = (key, value) => setWelcomeConfig(prev => ({ ...prev, [key]: value }));

  const [timeLeft, setTimeLeft] = useState({ hours: 23, minutes: 59, seconds: 59 });
  useEffect(() => {
    const timer = setInterval(() => {
      const end = new Date(promo.countdownEndDate).getTime();
      const now = new Date().getTime();
      const distance = end - now;
      if (distance < 0) {
        clearInterval(timer);
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      setTimeLeft({
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000)
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [promo.countdownEndDate]);

  const displayProducts = products.length > 0 
    ? products.slice(0, parseInt(store.productCount) || 3) 
    : SAMPLE_PRODUCTS.slice(0, parseInt(store.productCount) || 3);

  const previewBrandConfig = {
    ...template,
    style: template.style || 'Default',
    bannerMode: template.style === 'full' || template.style === 'clean' || template.bgImage?.includes('/banners/graphic/') ? 'full' : 'split',
    logoMarginTop: Math.max(-16, Math.min(16, template.logoMarginTop || 0)),
    logoMarginBottom: Math.max(-16, Math.min(16, template.logoMarginBottom || 0)),
    logoMarginLeft: Math.max(-16, Math.min(16, template.logoMarginLeft || 0)),
    logoMarginRight: Math.max(-16, Math.min(16, template.logoMarginRight || 0)),
    fontFamily: store.font || template.fontFamily || 'Inter',
    primaryColor: store.primaryColor || template.primaryColor || '#0f172a',
    secondaryColor: store.secondaryColor || template.secondaryColor || '#f8fafc',
    productLayout: store.productLayout || 'editorial-masonry',
    storeConfig: {
      ...store,
      font: store.font || template.fontFamily || 'Inter',
      primaryColor: store.primaryColor || template.primaryColor || '#0f172a',
      secondaryColor: store.secondaryColor || template.secondaryColor || '#f8fafc',
      productLayout: store.productLayout || 'editorial-masonry'
    },
    promoConfig: promo,
    reviewsConfig,
    aboutConfig,
    welcomeConfig
  };

  const previewStore = {
    id: 'preview-1',
    sellerId: 'preview-seller-1',
    storeName: store.storeName || 'My Premium Store',
    tagline: store.tagline || template.subtitle || 'Curated products for a better life',
    description: store.tagline || template.subtitle || 'Curated products for a better life',
    logoUrl: store.logoUrl || template.logoUrl || PLACEHOLDER_AVATAR,
    bannerUrl: template.bgImage || store.bannerUrl || PLACEHOLDER_BANNER,
    primaryColor: store.primaryColor || template.primaryColor || '#0f172a',
    secondaryColor: store.secondaryColor || template.secondaryColor || '#f8fafc',
    country: store.country || 'Nigeria',
    banningRate: store.banningRate ?? 0,
    averageRating: 4.9,
    totalReviews: 120,
    createdAt: new Date().toISOString(),
    seller: {
      id: 'preview-seller-1',
      name: store.storeName || 'Your Name',
      fullName: store.storeName || 'Your Name',
      avatar: store.logoUrl || template.logoUrl || PLACEHOLDER_AVATAR,
      isVerified: true
    },
    metrics: {
      followers: 1250,
      likes: 8500,
      products: displayProducts.length,
      rating: 4.9,
      reviews: 120
    },
    products: displayProducts
  };

  return (
    <div className="flex flex-col h-full min-h-[700px] bg-slate-50 dark:bg-black overflow-hidden font-sans rounded-2xl border border-slate-200 dark:border-white/10">
      
      {/* Top Level Tab Switcher */}
      <div className="flex w-full bg-white dark:bg-[#0a0a0a] border-b border-slate-200 dark:border-white/10 z-50 shadow-sm shrink-0">
        <button 
          onClick={() => setViewMode('settings')} 
          className={`flex-1 py-4 text-center font-bold tracking-wide transition-all ${viewMode === 'settings' ? 'text-slate-900 dark:text-white border-b-2 border-slate-900 bg-slate-50 dark:bg-black' : 'text-slate-500 dark:text-gray-400 hover:text-slate-700 dark:hover:text-gray-200 hover:bg-slate-50 dark:bg-black'}`}
        >
          Configuration Settings
        </button>
        <button 
          onClick={() => setViewMode('preview')} 
          className={`flex-1 py-4 text-center font-bold tracking-wide transition-all ${viewMode === 'preview' ? 'text-slate-900 dark:text-white border-b-2 border-slate-900 bg-slate-50 dark:bg-black' : 'text-slate-500 dark:text-gray-400 hover:text-slate-700 dark:hover:text-gray-200 hover:bg-slate-50 dark:bg-black'}`}
        >
          Live Storefront Preview
        </button>
      </div>

      <div className="flex-1 overflow-hidden relative">
      {/* Settings View */}
      {viewMode === 'settings' && (
      <aside className="w-full max-w-4xl mx-auto h-full bg-white dark:bg-[#0a0a0a] flex flex-col z-20">
        <div className="p-6 border-b border-slate-100 dark:border-white/5 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">Design Studio</h2>
            <p className="text-sm text-slate-500 dark:text-gray-400 mt-1">Configure your storefront</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                const storeSlug = store?.slug || '';
                const storeUrl = storeSlug 
                  ? `${window.location.origin}/store/${storeSlug}` 
                  : window.location.href;
                const activeProducts = (products && products.length > 0) ? products : SAMPLE_PRODUCTS;
                openGraphicFlyer({
                  storeName: store?.storeName || 'My Store',
                  tagline: store?.tagline || template?.subtitle || 'Shop Smart. Live Better.',
                  slug: storeSlug,
                  storeUrl: storeUrl,
                  logoUrl: store?.logoUrl || '',
                  bannerUrl: template?.bgImage || store?.bannerUrl || '',
                  products: activeProducts,
                  announcementText: promo?.announcementText || '',
                  voucherCode: promo?.voucherCode || ''
                });
              }}
              className="px-4 py-2.5 bg-gradient-to-r from-red-600 via-rose-600 to-amber-500 hover:opacity-95 text-white font-bold rounded-xl transition-all duration-300 shadow-md flex items-center gap-2 text-sm"
              title="Generate shareable promotional graphic flyer"
            >
              <Sparkles size={16} />
              <span>Promo Flyer Card</span>
            </button>
            <button 
              onClick={async () => {
                if (!window.confirm('Are you sure you want to clear all designs and return to the default store style?')) return;
                setIsSaving(true);
                try {
                  await axios.put('/api/v1/stores/layout', {}, { withCredentials: true });
                  toast.success('Design reset successfully! Please refresh the page.');
                  window.location.reload();
                } catch (err) {
                  toast.error('Failed to reset design');
                } finally {
                  setIsSaving(false);
                }
              }}
              disabled={isSaving}
              className="px-6 py-2.5 bg-red-50 dark:bg-red-500/10 hover:bg-red-100 dark:hover:bg-red-500/20 text-red-600 dark:text-red-400 rounded-xl font-bold transition-all duration-300"
            >
              Reset to Default
            </button>
            <button 
              onClick={async () => {
                setIsSaving(true);
                try {
                  const payload = { ...template, storeConfig: store, promoConfig: promo, reviewsConfig, aboutConfig, welcomeConfig };
                  await axios.put('/api/v1/stores/layout', payload, { withCredentials: true });
                toast.success('Design saved successfully!');
              } catch (err) {
                toast.error('Failed to save design');
              } finally {
                setIsSaving(false);
              }
            }}
            disabled={isSaving}
            className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white dark:bg-white dark:hover:bg-gray-200 dark:text-black rounded-xl font-bold transition-all duration-300 shadow-md"
          >
            {isSaving ? 'Saving...' : 'Save Design'}
          </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6 no-scrollbar">
          
          {/* Main Tabs */}
          <div className="flex flex-wrap bg-slate-100 dark:bg-white/5 p-1 rounded-xl gap-1">
            {['Store', 'Banner', 'Welcome & Showcase', 'Products', 'Promos', 'Anim', 'Reviews', 'About'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveMainTab(tab)}
                className={`flex-1 py-1.5 px-1.5 text-xs font-bold rounded-lg transition-all ${
                  activeMainTab === tab || 
                  (activeMainTab === 'Promotions' && tab === 'Promos') || 
                  (activeMainTab === 'Animations' && tab === 'Anim') ||
                  (activeMainTab === 'Welcome' && tab === 'Welcome & Showcase')
                    ? 'bg-white dark:bg-[#0a0a0a] shadow-sm text-slate-800 dark:text-white' 
                    : 'text-slate-500 dark:text-gray-400 hover:text-slate-700 dark:hover:text-gray-200'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {activeMainTab === 'Store' && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Brand Identity</h3>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-600 dark:text-gray-300">Store Name</label>
                  <input type="text" value={store.storeName} onChange={(e) => handleStoreUpdate('storeName', e.target.value)} className="w-full px-3 py-2 bg-slate-100 dark:bg-white/5 border-none rounded-lg text-sm text-slate-900 dark:text-white" />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-600 dark:text-gray-300">Tagline</label>
                  <input type="text" value={store.tagline} onChange={(e) => handleStoreUpdate('tagline', e.target.value)} className="w-full px-3 py-2 bg-slate-100 dark:bg-white/5 border-none rounded-lg text-sm text-slate-900 dark:text-white" />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-600 dark:text-gray-300">Store Logo</label>
                    <button
                      type="button"
                      onClick={() => setIsFreeLogoModalOpen(true)}
                      className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-black flex items-center gap-1.5 cursor-pointer shadow-xs transition-all hover:scale-102"
                    >
                      <Sparkles size={13} />
                      <span>Browse 500+ Logos</span>
                    </button>
                  </div>
                  <div className="flex gap-3 items-center">
                    <div 
                      onClick={() => setIsFreeLogoModalOpen(true)}
                      className="w-12 h-12 rounded-xl bg-slate-200 dark:bg-white/10 overflow-hidden flex items-center justify-center shrink-0 border border-slate-300 dark:border-white/20 shadow-sm cursor-pointer hover:ring-2 ring-emerald-500 transition-all p-0.5"
                      title="Click to choose a logo"
                    >
                      {store.logoUrl ? (
                        <img src={store.logoUrl} alt="Store Logo" className="w-full h-full object-contain" />
                      ) : (
                        <span className="font-bold text-slate-600 dark:text-gray-300 text-base">{store.storeName?.charAt(0) || 'S'}</span>
                      )}
                    </div>
                    <div className="flex-1 space-y-1">
                      <input 
                        type="text" 
                        value={store.logoUrl || ''} 
                        onChange={(e) => handleStoreUpdate('logoUrl', e.target.value)} 
                        placeholder="https://example.com/logo.png"
                        className="w-full px-3 py-2 bg-slate-100 dark:bg-white/5 border-none rounded-lg text-sm text-slate-900 dark:text-white" 
                      />
                      <button
                        type="button"
                        onClick={() => setIsFreeLogoModalOpen(true)}
                        className="text-[11px] text-emerald-600 dark:text-emerald-400 font-bold hover:underline cursor-pointer flex items-center gap-1"
                      >
                        <span>🎨 Pick from 50 unique logos for {store.category || 'your category'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Colors & Typography</h3>
                  <div className="flex gap-2">
                    <button 
                      onClick={() => {
                        if (!recentColors) setRecentColors({ primary: store.primaryColor, secondary: store.secondaryColor });
                        handleStoreUpdate('primaryColor', '#101827');
                        handleStoreUpdate('secondaryColor', '#ffffff');
                      }}
                      className="px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-200 text-slate-800 hover:bg-slate-300 transition-colors"
                    >
                      Light
                    </button>
                    <button 
                      onClick={() => {
                        if (!recentColors) setRecentColors({ primary: store.primaryColor, secondary: store.secondaryColor });
                        handleStoreUpdate('primaryColor', '#f8fafc');
                        handleStoreUpdate('secondaryColor', '#0a0a0a');
                      }}
                      className="px-3 py-1.5 text-xs font-bold rounded-lg bg-[#111] text-white hover:bg-black transition-colors"
                    >
                      Dark
                    </button>
                    <button 
                      onClick={() => {
                        if (recentColors) {
                          handleStoreUpdate('primaryColor', recentColors.primary);
                          handleStoreUpdate('secondaryColor', recentColors.secondary);
                          setRecentColors(null);
                        }
                      }}
                      disabled={!recentColors}
                      className="px-3 py-1.5 text-xs font-bold rounded-lg bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-gray-300 hover:bg-slate-200 dark:hover:bg-white/10 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Default
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-600 dark:text-gray-300">Primary Color</label>
                    <div className="flex gap-2 items-center">
                      <input type="color" value={store.primaryColor} onChange={(e) => handleStoreUpdate('primaryColor', e.target.value)} className="w-8 h-8 rounded cursor-pointer" />
                      <span className="text-xs">{store.primaryColor}</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-slate-600 dark:text-gray-300">Secondary Color</label>
                    <div className="flex gap-2 items-center">
                      <input type="color" value={store.secondaryColor} onChange={(e) => handleStoreUpdate('secondaryColor', e.target.value)} className="w-8 h-8 rounded cursor-pointer" />
                      <span className="text-xs">{store.secondaryColor}</span>
                    </div>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-slate-600 dark:text-gray-300">Font Family</label>
                  <select value={store.font} onChange={(e) => handleStoreUpdate('font', e.target.value)} className="w-full px-3 py-2 bg-slate-100 dark:bg-white/5 border-none rounded-lg text-sm text-slate-900 dark:text-white">
                    {FONTS.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
              </div>
            </motion.div>
          )}

          {activeMainTab === 'Banner' && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
              {/* Existing Banner Controls */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Content</h3>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 dark:text-gray-300">Headline</label>
                  <input type="text" value={template.title} onChange={(e) => handleUpdate('title', e.target.value)} className="w-full px-3 py-2 bg-slate-100 dark:bg-white/5 border-none rounded-lg text-sm text-slate-900 dark:text-white" />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-600 dark:text-gray-300">Subtitle</label>
                  <input type="text" value={template.subtitle} onChange={(e) => handleUpdate('subtitle', e.target.value)} className="w-full px-3 py-2 bg-slate-100 dark:bg-white/5 border-none rounded-lg text-sm text-slate-900 dark:text-white" />
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-600 dark:text-gray-300">Background Image</label>
                    <button
                      type="button"
                      onClick={() => setIsFreeBannerModalOpen(true)}
                      className="text-xs font-bold text-orange-500 hover:text-orange-400 bg-orange-500/10 hover:bg-orange-500/20 px-2.5 py-1 rounded-lg transition-colors flex items-center gap-1"
                    >
                      <Sparkles size={13} /> Browse Free Banners
                    </button>
                  </div>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      value={template.bgImage} 
                      onChange={(e) => handleUpdate('bgImage', e.target.value)} 
                      placeholder="https://..."
                      className="flex-1 px-3 py-2 bg-slate-100 dark:bg-white/5 border-none rounded-lg text-sm text-slate-900 dark:text-white" 
                    />
                    <button
                      type="button"
                      onClick={() => setIsFreeBannerModalOpen(true)}
                      className="px-3 py-2 bg-gradient-to-r from-orange-500 to-amber-500 text-white rounded-lg text-xs font-bold hover:brightness-110 transition flex items-center gap-1 shrink-0"
                    >
                      <Sparkles size={13} /> Pick Free
                    </button>
                  </div>
                  {template.bgImage && (
                    <div className="relative aspect-[3/1] w-full rounded-lg overflow-hidden border border-slate-200 dark:border-white/10 bg-slate-100 dark:bg-white/5 mt-1">
                      <img src={template.bgImage} alt="Banner Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Logo Positioning & Margins</h3>
                  <span className="text-[11px] font-semibold text-slate-500 dark:text-gray-400">Safe Bounds (-16px to +16px)</span>
                </div>

                {/* Alignment Presets */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {[
                    { id: 'center', label: 'Center', margins: { logoMarginTop: 0, logoMarginBottom: 0, logoMarginLeft: 0, logoMarginRight: 0 } },
                    { id: 'left', label: 'Left', margins: { logoMarginTop: 0, logoMarginBottom: 0, logoMarginLeft: -16, logoMarginRight: 0 } },
                    { id: 'right', label: 'Right', margins: { logoMarginTop: 0, logoMarginBottom: 0, logoMarginLeft: 0, logoMarginRight: -16 } },
                    { id: 'overlap', label: 'Overlap Bottom', margins: { logoMarginTop: 16, logoMarginBottom: -16, logoMarginLeft: 0, logoMarginRight: 0 } }
                  ].map((preset) => {
                    const isActive = 
                      (template.logoMarginTop || 0) === preset.margins.logoMarginTop &&
                      (template.logoMarginBottom || 0) === preset.margins.logoMarginBottom &&
                      (template.logoMarginLeft || 0) === preset.margins.logoMarginLeft &&
                      (template.logoMarginRight || 0) === preset.margins.logoMarginRight;

                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => {
                          Object.entries(preset.margins).forEach(([k, v]) => handleUpdate(k, v));
                        }}
                        className={`px-3 py-2 text-xs font-bold rounded-xl border transition-all text-center cursor-pointer ${
                          isActive 
                            ? 'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-500/20' 
                            : 'bg-white dark:bg-[#0a0a0a] border-slate-200 dark:border-white/10 text-slate-700 dark:text-gray-200 hover:border-blue-400'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                {/* Fine Tuning Sliders Clamped (-16px to +16px) */}
                <div className="grid grid-cols-2 gap-4 pt-1">
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-gray-300">
                      <span>Margin Top</span>
                      <span className="font-mono text-blue-600 dark:text-blue-400">{Math.max(-16, Math.min(16, template.logoMarginTop || 0))}px</span>
                    </div>
                    <input 
                      type="range" 
                      min="-16" 
                      max="16" 
                      step="2" 
                      value={Math.max(-16, Math.min(16, template.logoMarginTop || 0))} 
                      onChange={(e) => handleUpdate('logoMarginTop', Math.max(-16, Math.min(16, parseInt(e.target.value, 10) || 0)))} 
                      className="w-full accent-blue-600" 
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-gray-300">
                      <span>Margin Bottom</span>
                      <span className="font-mono text-blue-600 dark:text-blue-400">{Math.max(-16, Math.min(16, template.logoMarginBottom || 0))}px</span>
                    </div>
                    <input 
                      type="range" 
                      min="-16" 
                      max="16" 
                      step="2" 
                      value={Math.max(-16, Math.min(16, template.logoMarginBottom || 0))} 
                      onChange={(e) => handleUpdate('logoMarginBottom', Math.max(-16, Math.min(16, parseInt(e.target.value, 10) || 0)))} 
                      className="w-full accent-blue-600" 
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-gray-300">
                      <span>Margin Left</span>
                      <span className="font-mono text-blue-600 dark:text-blue-400">{Math.max(-16, Math.min(16, template.logoMarginLeft || 0))}px</span>
                    </div>
                    <input 
                      type="range" 
                      min="-16" 
                      max="16" 
                      step="2" 
                      value={Math.max(-16, Math.min(16, template.logoMarginLeft || 0))} 
                      onChange={(e) => handleUpdate('logoMarginLeft', Math.max(-16, Math.min(16, parseInt(e.target.value, 10) || 0)))} 
                      className="w-full accent-blue-600" 
                    />
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-gray-300">
                      <span>Margin Right</span>
                      <span className="font-mono text-blue-600 dark:text-blue-400">{Math.max(-16, Math.min(16, template.logoMarginRight || 0))}px</span>
                    </div>
                    <input 
                      type="range" 
                      min="-16" 
                      max="16" 
                      step="2" 
                      value={Math.max(-16, Math.min(16, template.logoMarginRight || 0))} 
                      onChange={(e) => handleUpdate('logoMarginRight', Math.max(-16, Math.min(16, parseInt(e.target.value, 10) || 0)))} 
                      className="w-full accent-blue-600" 
                    />
                  </div>
                </div>
              </div>
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Banner Layout Style</h3>
                <button 
                  onClick={() => setIsBannerLayoutModalOpen(true)}
                  className="w-full flex items-center justify-between px-4 py-3 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/10 rounded-xl hover:border-blue-500 hover:shadow-md transition-all group"
                >
                  <span className="font-semibold text-slate-700 dark:text-white capitalize">
                    {template.style || 'Default Style'}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-blue-500 bg-blue-50 dark:bg-blue-500/10 px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity">Browse Styles</span>
                    <LayoutTemplate size={18} className="text-slate-400 group-hover:text-blue-500 transition-colors" />
                  </div>
                </button>
              </div>
            </motion.div>
          )}

          {activeMainTab === 'Welcome & Showcase' && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
              {/* Section Header Card */}
              <div className="bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-transparent p-4 rounded-xl border border-amber-500/20">
                <div className="flex items-center gap-2 mb-1">
                  <Sparkles size={16} className="text-amber-500" />
                  <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">
                    Welcome & Products Showcase
                  </h3>
                </div>
                <p className="text-xs text-slate-600 dark:text-gray-300">
                  Configure your personal narrative, creator photo, and show your first 2 or 4 products in circular or arched frames with details beneath.
                </p>
              </div>

              {/* Master Enable/Disable Toggle */}
              <div className="p-4 bg-slate-50 dark:bg-black rounded-xl border border-slate-200 dark:border-white/10 flex items-center justify-between">
                <div>
                  <label className="text-sm font-bold text-slate-800 dark:text-white cursor-pointer flex items-center gap-2">
                    <span>Show Welcome & Showcase Section</span>
                  </label>
                  <p className="text-xs text-slate-500 dark:text-gray-400 mt-0.5">
                    Toggle this section on or off on your storefront
                  </p>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input 
                    type="checkbox" 
                    checked={welcomeConfig.enabled} 
                    onChange={(e) => handleWelcomeUpdate('enabled', e.target.checked)} 
                    className="sr-only peer" 
                  />
                  <div className="w-11 h-6 bg-slate-200 peer-focus:outline-none rounded-full peer dark:bg-white/10 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-emerald-500"></div>
                </label>
              </div>

              {welcomeConfig.enabled && (
                <>
                  {/* Welcome Headline & Bio */}
                  <div className="space-y-4 p-4 bg-slate-50 dark:bg-black rounded-xl border border-slate-200 dark:border-white/10">
                    <h4 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">
                      Welcome Headline & Story
                    </h4>
                    
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-600 dark:text-gray-300">Welcome Headline</label>
                      <input 
                        type="text" 
                        value={welcomeConfig.title} 
                        onChange={(e) => handleWelcomeUpdate('title', e.target.value)} 
                        placeholder="e.g. WELCOME TO MARIA JOHNSON'S PERSONAL CHEF SERVICE" 
                        className="w-full px-3 py-2 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/10 rounded-lg text-sm text-slate-900 dark:text-white font-medium" 
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-slate-600 dark:text-gray-300">Welcome Bio / Intro Text</label>
                      <textarea 
                        rows={4}
                        value={welcomeConfig.description} 
                        onChange={(e) => handleWelcomeUpdate('description', e.target.value)} 
                        placeholder="Describe your craft, background, or personal culinary service..." 
                        className="w-full px-3 py-2 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/10 rounded-lg text-sm text-slate-900 dark:text-white leading-relaxed resize-y" 
                      />
                    </div>
                  </div>

                  {/* Seller Portrait / Image Controls */}
                  <div className="space-y-4 p-4 bg-slate-50 dark:bg-black rounded-xl border border-slate-200 dark:border-white/10">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">
                        Seller Portrait / Featured Image
                      </h4>
                      <span className="text-[11px] text-slate-400">Displayed directly below intro text</span>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
                      <div className="relative w-28 h-28 rounded-2xl overflow-hidden border-2 border-slate-200 dark:border-white/20 bg-slate-100 dark:bg-white/5 shrink-0 shadow-sm flex items-center justify-center">
                        {welcomeConfig.imageUrl ? (
                          <img 
                            src={welcomeConfig.imageUrl} 
                            alt="Seller portrait" 
                            className="w-full h-full object-cover" 
                          />
                        ) : (
                          <div className="flex flex-col items-center justify-center text-slate-400">
                            <User size={28} />
                            <span className="text-[10px] mt-1">No Image</span>
                          </div>
                        )}
                      </div>

                      <div className="flex-1 w-full space-y-2">
                        <label className="text-xs font-semibold text-slate-600 dark:text-gray-300">Image URL</label>
                        <input 
                          type="text" 
                          value={welcomeConfig.imageUrl} 
                          onChange={(e) => handleWelcomeUpdate('imageUrl', e.target.value)} 
                          placeholder="https://..." 
                          className="w-full px-3 py-2 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/10 rounded-lg text-sm text-slate-900 dark:text-white" 
                        />

                        {/* File Upload & Remove */}
                        <div className="flex items-center gap-2 pt-1">
                          <label className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 dark:bg-white/10 dark:hover:bg-white/20 text-slate-800 dark:text-white text-xs font-bold rounded-lg cursor-pointer transition flex items-center gap-1.5">
                            <Upload size={13} />
                            <span>Upload From Device</span>
                            <input 
                              type="file" 
                              accept="image/*" 
                              className="hidden" 
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  const reader = new FileReader();
                                  reader.onload = (ev) => {
                                    handleWelcomeUpdate('imageUrl', ev.target.result);
                                    toast.success('Portrait image loaded!');
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }} 
                            />
                          </label>
                          {welcomeConfig.imageUrl && (
                            <button 
                              type="button" 
                              onClick={() => handleWelcomeUpdate('imageUrl', '')}
                              className="text-xs text-red-500 hover:text-red-600 underline font-semibold"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Quick Avatar Presets */}
                    <div className="space-y-1.5 pt-2 border-t border-slate-200 dark:border-white/10">
                      <span className="text-[11px] font-bold text-slate-500 dark:text-gray-400 uppercase tracking-wider">
                        Quick Preset Avatars:
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {[
                          { label: 'Chef Maria', url: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=600&q=80' },
                          { label: 'Artisan / Baker', url: 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=600&q=80' },
                          { label: 'Fashion Designer', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80' },
                          { label: 'Tech Specialist', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80' }
                        ].map(preset => (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => {
                              handleWelcomeUpdate('imageUrl', preset.url);
                              toast.success(`Selected ${preset.label} preset`);
                            }}
                            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold border transition text-left truncate ${
                              welcomeConfig.imageUrl === preset.url
                                ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold'
                                : 'border-slate-200 dark:border-white/10 hover:border-slate-300 text-slate-600 dark:text-gray-300'
                            }`}
                          >
                            {preset.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Action Button Controls */}
                  <div className="space-y-4 p-4 bg-slate-50 dark:bg-black rounded-xl border border-slate-200 dark:border-white/10">
                    <h4 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">
                      Action Button
                    </h4>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-600 dark:text-gray-300">Button Label</label>
                        <input 
                          type="text" 
                          value={welcomeConfig.buttonText} 
                          onChange={(e) => handleWelcomeUpdate('buttonText', e.target.value)} 
                          placeholder="e.g. Contact, Order on WhatsApp" 
                          className="w-full px-3 py-2 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/10 rounded-lg text-sm text-slate-900 dark:text-white" 
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-600 dark:text-gray-300">Button Click Action</label>
                        <select 
                          value={welcomeConfig.buttonAction} 
                          onChange={(e) => handleWelcomeUpdate('buttonAction', e.target.value)} 
                          className="w-full px-3 py-2 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/10 rounded-lg text-sm text-slate-900 dark:text-white font-medium"
                        >
                          <option value="whatsapp">Open WhatsApp Chat</option>
                          <option value="scroll">Scroll to Products</option>
                          <option value="custom">Custom Link</option>
                        </select>
                      </div>
                    </div>

                    {welcomeConfig.buttonAction === 'custom' && (
                      <div className="space-y-1.5 pt-2">
                        <label className="text-xs font-semibold text-slate-600 dark:text-gray-300">Custom Link URL</label>
                        <input 
                          type="text" 
                          value={welcomeConfig.buttonCustomUrl} 
                          onChange={(e) => handleWelcomeUpdate('buttonCustomUrl', e.target.value)} 
                          placeholder="https://..." 
                          className="w-full px-3 py-2 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/10 rounded-lg text-sm text-slate-900 dark:text-white" 
                        />
                      </div>
                    )}
                  </div>

                  {/* Featured Showcase Products Controls */}
                  <div className="space-y-4 p-4 bg-slate-50 dark:bg-black rounded-xl border border-slate-200 dark:border-white/10">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">
                        Featured Showcase Products
                      </h4>
                      <span className="text-[11px] font-bold text-blue-500 bg-blue-50 dark:bg-blue-500/10 px-2 py-0.5 rounded-full">
                        2 or 4 Products
                      </span>
                    </div>

                    {/* Product Count Selector (2 or 4 products) */}
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-slate-600 dark:text-gray-300">
                        Product Count (Select 2 or 4 items)
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => handleWelcomeUpdate('showcaseProductCount', 2)}
                          className={`py-3 px-4 rounded-xl border-2 flex flex-col items-center justify-center transition-all cursor-pointer ${
                            welcomeConfig.showcaseProductCount === 2
                              ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 font-bold shadow-sm'
                              : 'border-slate-200 dark:border-white/10 hover:border-slate-300 bg-white dark:bg-[#0a0a0a] text-slate-600 dark:text-gray-300'
                          }`}
                        >
                          <span className="text-base font-black">2 Products</span>
                          <span className="text-[11px] font-medium opacity-80 mt-0.5">Dual Focus Spotlight</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleWelcomeUpdate('showcaseProductCount', 4)}
                          className={`py-3 px-4 rounded-xl border-2 flex flex-col items-center justify-center transition-all cursor-pointer ${
                            welcomeConfig.showcaseProductCount === 4
                              ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 font-bold shadow-sm'
                              : 'border-slate-200 dark:border-white/10 hover:border-slate-300 bg-white dark:bg-[#0a0a0a] text-slate-600 dark:text-gray-300'
                          }`}
                        >
                          <span className="text-base font-black">4 Products</span>
                          <span className="text-[11px] font-medium opacity-80 mt-0.5">4-Item Showcase Grid</span>
                        </button>
                      </div>
                    </div>

                    {/* Shape Style Selector */}
                    <div className="space-y-2">
                      <label className="text-xs font-semibold text-slate-600 dark:text-gray-300">
                        Showcase Shape Style
                      </label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'arched', label: 'Arched Roman Dome', desc: 'Curved top arch, flat base' },
                          { id: 'circle', label: 'Circular Orb', desc: 'Pure circular shape' },
                          { id: 'cathedral', label: 'Cathedral Arch', desc: 'Tall elegant Gothic arch' }
                        ].map(st => (
                          <button
                            key={st.id}
                            type="button"
                            onClick={() => handleWelcomeUpdate('showcaseStyle', st.id)}
                            className={`p-2.5 rounded-xl border flex flex-col items-center text-center transition ${
                              welcomeConfig.showcaseStyle === st.id
                                ? 'border-blue-500 bg-blue-50/50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 font-bold'
                                : 'border-slate-200 dark:border-white/10 hover:border-slate-300 bg-white dark:bg-[#0a0a0a] text-slate-600 dark:text-gray-300'
                            }`}
                          >
                            <div className={`w-8 h-10 mb-1.5 border-2 border-current transition-all ${
                              st.id === 'arched' ? 'rounded-t-full rounded-b-none' : st.id === 'circle' ? 'rounded-full !h-8' : 'rounded-t-full rounded-b-lg'
                            }`} />
                            <span className="text-xs font-bold leading-tight">{st.label}</span>
                            <span className="text-[10px] opacity-70 mt-0.5 hidden sm:inline">{st.desc}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Section Eyebrow Tag & Title */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-600 dark:text-gray-300">Section Eyebrow Tag</label>
                        <input 
                          type="text" 
                          value={welcomeConfig.showcaseTag} 
                          onChange={(e) => handleWelcomeUpdate('showcaseTag', e.target.value)} 
                          placeholder="e.g. Services, Featured" 
                          className="w-full px-3 py-2 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/10 rounded-lg text-sm text-slate-900 dark:text-white" 
                        />
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-semibold text-slate-600 dark:text-gray-300">Section Title</label>
                        <input 
                          type="text" 
                          value={welcomeConfig.showcaseTitle} 
                          onChange={(e) => handleWelcomeUpdate('showcaseTitle', e.target.value)} 
                          placeholder="e.g. CULINARY SERVICES TAILORED TO YOUR NEEDS" 
                          className="w-full px-3 py-2 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/10 rounded-lg text-sm text-slate-900 dark:text-white" 
                        />
                      </div>
                    </div>

                    <div className="text-[11px] text-slate-500 dark:text-gray-400 bg-slate-100 dark:bg-white/5 p-2.5 rounded-lg flex items-start gap-2">
                      <Sparkles size={14} className="text-amber-500 shrink-0 mt-0.5" />
                      <span>
                        The first {welcomeConfig.showcaseProductCount} products from your store will be featured in the selected circular/arched shape with their title, price, description, and order button positioned below the image.
                      </span>
                    </div>
                  </div>
                </>
              )}
            </motion.div>
          )}

          {activeMainTab === 'Products' && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Product Layout (Pro/Ultra)</h3>
                <button 
                  onClick={() => setIsLayoutModalOpen(true)}
                  className="w-full flex items-center justify-between px-4 py-3 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/10 rounded-xl hover:border-blue-500 hover:shadow-md transition-all group"
                >
                  <span className="font-semibold text-slate-700 capitalize">
                    {layoutLibrary.find(l => l.id === (store.productLayout || 'premium-coverflow'))?.title || 'Premium Coverflow'}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-blue-500 bg-blue-50 px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity">Live Preview</span>
                    <LayoutTemplate size={18} className="text-slate-400 group-hover:text-blue-500 transition-colors" />
                  </div>
                </button>
                <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider mt-4">Card Style</h3>
                <div className="grid grid-cols-2 gap-2">
                  {['Clean', 'Glassmorphism', 'Polaroid', 'Dark'].map(style => (
                    <button key={style} onClick={() => handleStoreUpdate('cardStyle', style)} className={`py-2 text-xs font-bold rounded-lg border ${store.cardStyle === style ? 'bg-slate-800 text-white border-slate-800' : 'bg-white dark:bg-[#0a0a0a] text-slate-600 dark:text-gray-300 border-slate-200 dark:border-white/10'}`}>
                      {style}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider mt-4">Modal Layout Style</label>
                <select value={store.productModalStyle || 'Classic'} onChange={(e) => handleStoreUpdate('productModalStyle', e.target.value)} className="w-full px-3 py-2 bg-slate-100 dark:bg-white/5 border-none rounded-lg text-sm text-slate-900 dark:text-white">
                  <option value="Classic">Classic</option>
                  <option value="Split">Split Screen</option>
                  <option value="Floating">Floating Card</option>
                  <option value="Fullscreen">Fullscreen Overlay</option>
                </select>
              </div>
              <div className="space-y-4 mt-4">
                <h3 className="text-sm font-bold text-slate-800 dark:text-white uppercase tracking-wider">Card Elements</h3>
                {['showPrice', 'showRating', 'showAddToCart', 'showSold'].map(key => (
                  <label key={key} className="flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={store[key]} onChange={(e) => handleStoreUpdate(key, e.target.checked)} className="rounded text-blue-500" />
                    <span className="text-sm text-slate-700 capitalize">{key.replace('show', '')}</span>
                  </label>
                ))}
              </div>
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-600 dark:text-gray-300">Product Count ({store.productCount})</label>
                <input type="range" min="3" max="12" step="3" value={store.productCount} onChange={(e) => handleStoreUpdate('productCount', e.target.value)} className="w-full" />
              </div>
            </motion.div>
          )}

          {(activeMainTab === 'Promotions' || activeMainTab === 'Promos') && (
            <motion.div initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
              <div className="space-y-3 bg-slate-50 dark:bg-black p-4 rounded-xl border border-slate-100 dark:border-white/5">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-sm text-slate-800 dark:text-white">
                  <input type="checkbox" checked={promo.announcementBar} onChange={(e) => handlePromoUpdate('announcementBar', e.target.checked)} className="rounded text-blue-500" />
                  Announcement Bar
                </label>
                {promo.announcementBar && (
                  <>
                    <input type="text" value={promo.announcementText} onChange={(e) => handlePromoUpdate('announcementText', e.target.value)} className="w-full px-3 py-2 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/10 rounded-lg text-sm" placeholder="Text..." />
                    <div className="flex gap-2 items-center">
                      <input type="color" value={promo.announcementBg} onChange={(e) => handlePromoUpdate('announcementBg', e.target.value)} className="w-6 h-6 rounded cursor-pointer" />
                      <span className="text-xs text-slate-500 dark:text-gray-400">Background</span>
                    </div>
                  </>
                )}
              </div>

              <div className="space-y-3 bg-slate-50 dark:bg-black p-4 rounded-xl border border-slate-100 dark:border-white/5">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-sm text-slate-800 dark:text-white">
                  <input type="checkbox" checked={promo.voucher} onChange={(e) => handlePromoUpdate('voucher', e.target.checked)} className="rounded text-blue-500" />
                  Voucher Strip
                </label>
                {promo.voucher && (
                  <>
                    <input type="text" value={promo.voucherCode} onChange={(e) => handlePromoUpdate('voucherCode', e.target.value)} className="w-full px-3 py-2 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/10 rounded-lg text-sm" placeholder="Code..." />
                    <input type="text" value={promo.voucherLabel} onChange={(e) => handlePromoUpdate('voucherLabel', e.target.value)} className="w-full px-3 py-2 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/10 rounded-lg text-sm" placeholder="Label..." />
                  </>
                )}
              </div>

              <div className="space-y-3 bg-slate-50 dark:bg-black p-4 rounded-xl border border-slate-100 dark:border-white/5">
                <label className="flex items-center gap-2 cursor-pointer font-bold text-sm text-slate-800 dark:text-white">
                  <input type="checkbox" checked={promo.countdown} onChange={(e) => handlePromoUpdate('countdown', e.target.checked)} className="rounded text-blue-500" />
                  Countdown Deal
                </label>
                {promo.countdown && (
                  <>
                    <input type="text" value={promo.countdownTitle} onChange={(e) => handlePromoUpdate('countdownTitle', e.target.value)} className="w-full px-3 py-2 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/10 rounded-lg text-sm" placeholder="Title..." />
                    <input type="datetime-local" value={promo.countdownEndDate ? promo.countdownEndDate.substring(0, 16) : ''} onChange={(e) => handlePromoUpdate('countdownEndDate', new Date(e.target.value).toISOString())} className="w-full px-3 py-2 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/10 rounded-lg text-sm" />
                  </>
                )}
              </div>
              <div className="space-y-3 bg-slate-50 dark:bg-black p-4 rounded-xl border border-slate-100 dark:border-white/5">
                <label className="flex items-center gap-2 font-bold text-sm text-slate-800 dark:text-white">
                  <Tag size={16} className="text-blue-500" />
                  Link to Product
                </label>
                <div className="space-y-2">
                  <select value={promo.linkedProductTemplate} onChange={(e) => handlePromoUpdate('linkedProductTemplate', e.target.value)} className="w-full px-3 py-2 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/10 rounded-lg text-sm">
                    <option value="Banner">Banner Overlay</option>
                    <option value="Popup">Popup Modal</option>
                    <option value="Inline">Inline Card</option>
                  </select>
                  <select value={promo.linkedProductId} onChange={(e) => handlePromoUpdate('linkedProductId', e.target.value)} className="w-full px-3 py-2 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/10 rounded-lg text-sm">
                    <option value="">Select a product...</option>
                    {products?.map(p => (
                      <option key={p.id} value={p.id}>{p.title}</option>
                    ))}
                    {(!products || products.length === 0) && <option value="demo">Demo Premium Product</option>}
                  </select>
                </div>
              </div>
            </motion.div>
          )}

          {(activeMainTab === 'Animations' || activeMainTab === 'Anim') && (
            <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Button Style</label>
                <select value={template.buttonAnim} onChange={(e) => handleUpdate('buttonAnim', e.target.value)} className="w-full px-3 py-2 bg-slate-100 dark:bg-white/5 border-none rounded-lg text-sm font-semibold text-slate-700 dark:text-gray-200">
                  <option value="ripple">Ripple Effect</option>
                  <option value="magnetic">Magnetic Snap</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Border Style</label>
                <select value={template.borderAnim} onChange={(e) => handleUpdate('borderAnim', e.target.value)} className="w-full px-3 py-2 bg-slate-100 dark:bg-white/5 border-none rounded-lg text-sm font-semibold text-slate-700 dark:text-gray-200">
                  <option value="gemini">Gemini Glow</option>
                  <option value="ai">AI Shimmer</option>
                  <option value="none">None</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Hover Effect</label>
                <div className="flex bg-slate-100 dark:bg-white/5 p-1 rounded-lg">
                  {['lift', 'scale'].map(eff => (
                    <button key={eff} onClick={() => handleUpdate('hoverAnim', eff)} className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${template.hoverAnim === eff ? 'bg-white dark:bg-[#0a0a0a] shadow-sm text-slate-800 dark:text-white' : 'text-slate-500 dark:text-gray-400 hover:text-slate-700 dark:hover:text-gray-200'}`}>
                      {eff.charAt(0).toUpperCase() + eff.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Modal Style</label>
                <div className="flex bg-slate-100 dark:bg-white/5 p-1 rounded-lg">
                  {['pop', 'slide'].map(eff => (
                    <button key={eff} onClick={() => handleUpdate('modalAnim', eff)} className={`flex-1 py-1.5 text-xs font-semibold rounded-md transition-all ${template.modalAnim === eff ? 'bg-white dark:bg-[#0a0a0a] shadow-sm text-slate-800 dark:text-white' : 'text-slate-500 dark:text-gray-400 hover:text-slate-700 dark:hover:text-gray-200'}`}>
                      {eff.charAt(0).toUpperCase() + eff.slice(1)}
                    </button>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeMainTab === 'Reviews' && (
            <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
              <label className="flex items-center gap-2 cursor-pointer font-bold text-sm text-slate-800 dark:text-white">
                <input type="checkbox" checked={reviewsConfig.showReviews} onChange={(e) => setReviewsConfig(prev => ({ ...prev, showReviews: e.target.checked }))} className="rounded text-blue-500" />
                Show Store Reviews
              </label>
              {reviewsConfig.showReviews && (
                <>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Review Layout</label>
                    <select value={reviewsConfig.layout} onChange={(e) => setReviewsConfig(prev => ({ ...prev, layout: e.target.value }))} className="w-full px-3 py-2 bg-slate-100 dark:bg-white/5 border-none rounded-lg text-sm text-slate-900 dark:text-white">
                      <option value="Carousel">Carousel</option>
                      <option value="Grid">Grid Layout</option>
                      <option value="List">List View</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Review Style</label>
                    <select value={reviewsConfig.style} onChange={(e) => setReviewsConfig(prev => ({ ...prev, style: e.target.value }))} className="w-full px-3 py-2 bg-slate-100 dark:bg-white/5 border-none rounded-lg text-sm text-slate-900 dark:text-white">
                      <option value="Cards">Cards</option>
                      <option value="Minimal">Minimal</option>
                    </select>
                  </div>
                </>
              )}
            </motion.div>
          )}

          {activeMainTab === 'About' && (
            <motion.div initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
              <div className="space-y-4">
                <label className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Delivery Route Map</label>
                <div className="bg-slate-100 dark:bg-white/5 p-4 rounded-xl space-y-4">
                  <div className="flex items-center gap-2">
                    <select id="route-location-select" className="flex-1 px-3 py-2 bg-white dark:bg-[#0a0a0a] border border-slate-200 dark:border-white/10 rounded-lg text-sm">
                      <option value="">Select a location to add...</option>
                      {NIGERIA_LOCATIONS.map(loc => (
                        <option key={loc.id} value={loc.id}>{loc.name} ({loc.state})</option>
                      ))}
                    </select>
                    <button 
                      type="button"
                      className="px-4 py-2 bg-slate-800 text-white text-sm font-bold rounded-lg hover:bg-slate-700 whitespace-nowrap"
                      onClick={() => {
                        const select = document.getElementById('route-location-select');
                        const selectedId = select.value;
                        if (!selectedId) return;
                        const loc = NIGERIA_LOCATIONS.find(l => l.id === selectedId);
                        if (loc) {
                          setAboutConfig(prev => ({
                            ...prev,
                            deliveryRoute: [...(prev.deliveryRoute || []), loc]
                          }));
                          select.value = '';
                        }
                      }}
                    >
                      Add Stop
                    </button>
                  </div>
                  
                  {aboutConfig.deliveryRoute && aboutConfig.deliveryRoute.length > 0 ? (
                    <div className="space-y-2 mt-4">
                      {aboutConfig.deliveryRoute.map((stop, idx) => (
                        <div key={idx} className="flex items-center justify-between bg-white dark:bg-[#0a0a0a] px-3 py-2 rounded-lg border border-slate-200 dark:border-white/10">
                          <div className="flex items-center gap-2">
                            <MapPin size={14} className={idx === 0 ? "text-blue-500" : (idx === aboutConfig.deliveryRoute.length - 1 ? "text-red-500" : "text-slate-500 dark:text-gray-400")} />
                            <span className="text-sm font-semibold">{stop.name}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setAboutConfig(prev => ({
                                ...prev,
                                deliveryRoute: prev.deliveryRoute.filter((_, i) => i !== idx)
                              }));
                            }}
                            className="text-red-500 hover:bg-red-50 dark:bg-red-500/10 p-1 rounded"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-gray-400 italic">No stops added. Add cities to build your delivery route map.</p>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Refund Policy</label>
                <textarea value={aboutConfig.refundPolicy} onChange={(e) => setAboutConfig(prev => ({ ...prev, refundPolicy: e.target.value }))} className="w-full px-3 py-2 bg-slate-100 dark:bg-white/5 border-none rounded-lg text-sm text-slate-900 dark:text-white" rows="3"></textarea>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-800 dark:text-white uppercase tracking-wider">Return Policy</label>
                <textarea value={aboutConfig.returnPolicy} onChange={(e) => setAboutConfig(prev => ({ ...prev, returnPolicy: e.target.value }))} className="w-full px-3 py-2 bg-slate-100 dark:bg-white/5 border-none rounded-lg text-sm text-slate-900 dark:text-white" rows="3"></textarea>
              </div>
            </motion.div>
          )}
        </div>
      </aside>
      )}

      {/* Main Preview Area */}
      {viewMode === 'preview' && (
      <main className="flex-1 flex flex-col relative overflow-hidden" style={{ fontFamily: store.font, backgroundColor: store.secondaryColor }}>
        <div className="h-16 border-b border-slate-200 dark:border-white/10 bg-white dark:bg-[#0a0a0a]/80 backdrop-blur-md flex items-center justify-between px-8 z-30 sticky top-0 shadow-sm">
          <h1 className="text-xl font-bold text-slate-800 dark:text-white tracking-tight">Live Storefront Preview</h1>
          <div className="text-sm font-semibold text-slate-500 dark:text-gray-400 bg-slate-100 dark:bg-white/5 px-3 py-1 rounded-full">Interactive</div>
        </div>
        
        <div className="flex-1 overflow-y-auto w-full no-scrollbar relative z-0">
          <UnifiedPortfolio 
            store={previewStore}
            brandConfig={previewBrandConfig}
            handleAddToCart={() => toast.success('Added item to preview cart!')}
            handleFollow={() => toast.success('Store followed in preview!')}
            isFollowing={false}
            followersCount={previewStore.metrics.followers}
            tier={store.tier || 'ultra'}
          />
        </div>
      </main>
      )}
      </div>

      {/* Layout Selection Modal */}
      <AnimatePresence>
        {isLayoutModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[100]"
              onClick={() => setIsLayoutModalOpen(false)}
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-x-0 bottom-0 max-h-[85vh] bg-[#0f172a] rounded-t-3xl shadow-2xl z-[101] flex flex-col overflow-hidden border-t border-slate-700"
            >
              <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-[#0f172a] sticky top-0 z-20">
                <h2 className="text-xl font-bold text-white flex items-center gap-2">
                  <LayoutTemplate className="text-blue-400" /> Choose Product Layout
                </h2>
                <button onClick={() => setIsLayoutModalOpen(false)} className="p-2 text-slate-400 hover:text-white bg-slate-800/50 hover:bg-slate-700 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-8 bg-[#0a0a0a]">
                {layoutLibrary.map(layout => {
                  const isSelected = store.productLayout === layout.id;
                  
                  return (
                    <div key={layout.id} className={`relative rounded-2xl overflow-hidden border-2 transition-all ${isSelected ? 'border-blue-500 shadow-[0_0_20px_rgba(59,130,246,0.3)]' : 'border-slate-800 hover:border-slate-600'}`}>
                      <div className="absolute top-4 left-4 z-10 bg-black/60 backdrop-blur-md px-4 py-2 rounded-full border border-white/10 flex flex-col pointer-events-none">
                        <span className="text-white font-bold text-lg">{layout.title}</span>
                        <span className="text-slate-300 text-xs">{layout.desc}</span>
                      </div>
                      
                      {isSelected && (
                        <div className="absolute top-4 right-4 z-10 bg-blue-500 text-white p-2 rounded-full shadow-lg">
                          <Check size={20} />
                        </div>
                      )}

                      <div className="w-full bg-[#111] max-h-[500px] overflow-hidden relative pointer-events-none origin-top" style={{ zoom: 0.8 }}>
                        {/* We use scale or zoom to fit the preview nicely */}
                        <LayoutEngine 
                          section={{ type: layout.id, title: layout.title }} 
                          products={displayProducts.length > 0 ? displayProducts : SAMPLE_PRODUCTS.slice(0, 5)} 
                          animationConfig={template} 
                        />
                      </div>
                      
                      <button 
                        onClick={() => {
                          handleStoreUpdate('productLayout', layout.id);
                          setIsLayoutModalOpen(false);
                          toast.success(`${layout.title} layout applied!`);
                        }}
                        className={`absolute inset-0 w-full h-full z-0 cursor-pointer ${isSelected ? 'bg-blue-500/10' : 'bg-transparent hover:bg-white dark:bg-[#0a0a0a]/5'} transition-colors`}
                      />
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    
      {/* Banner Layout Selection Modal */}
      <AnimatePresence>
        {isBannerLayoutModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }} 
              className="fixed inset-0 bg-black/80 backdrop-blur-md z-[100]"
              onClick={() => setIsBannerLayoutModalOpen(false)}
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed inset-x-0 bottom-0 max-h-[90vh] bg-[#0a0a0a] rounded-t-3xl shadow-[0_-10px_40px_rgba(0,0,0,0.8)] z-[101] flex flex-col overflow-hidden border-t border-white/10"
            >
              <div className="p-4 border-b border-white/10 flex justify-between items-center bg-[#0a0a0a] sticky top-0 z-20">
                <h2 className="text-xl font-bold text-white flex items-center gap-2 uppercase tracking-wider">
                  <LayoutTemplate className="text-blue-400" /> Layout Style
                </h2>
                <button onClick={() => setIsBannerLayoutModalOpen(false)} className="p-2 text-slate-400 hover:text-white bg-white/5 hover:bg-white/10 rounded-full transition-colors">
                  <X size={20} />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 bg-[#0a0a0a] no-scrollbar">
                <div className="flex flex-wrap gap-2">
                  {Object.keys(categories).map(cat => (
                    <button key={cat} onClick={() => setActiveTab(cat)} className={`px-4 py-2 rounded-full text-xs font-bold transition-all duration-300 ${activeTab === cat ? 'bg-slate-800 text-white shadow-md' : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10'}`}>
                      {cat.replace(/([A-Z])/g, ' ₦1').trim()}
                    </button>
                  ))}
                </div>
                <AnimatePresence mode="wait">
                  <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} transition={{ duration: 0.2 }} className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                    {categories[activeTab]?.map(styleName => {
                      const st = generateBannerStyle(styleName, { primary: template.primaryColor, secondary: template.secondaryColor });
                      const isSelected = template.style === styleName;
                      return (
                      <button 
                        key={styleName} 
                        onClick={() => {
                          handleUpdate('style', styleName);
                          setIsBannerLayoutModalOpen(false);
                        }} 
                        className={`relative flex flex-col items-center justify-center p-3 rounded-2xl border transition-all duration-300 hover:-translate-y-1 overflow-hidden group shadow-xl 
                        ${isSelected ? 'border-yellow-500/50 bg-[#151515] shadow-[0_0_20px_rgba(234,179,8,0.15)] ring-1 ring-yellow-500/30' : 'border-white/10 bg-[#0a0a0a] hover:border-white/20 hover:shadow-2xl'}`}
                      >
                        {/* 3D Glass overlay */}
                        <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent opacity-50 pointer-events-none"></div>
                        
                        {/* Mini SVG Preview */}
                        <div 
                          className="w-full h-16 mb-2 rounded-xl overflow-hidden bg-black relative shadow-[inset_0_2px_10px_rgba(0,0,0,0.8)]"
                          style={{ border: `1px solid ${st.strokeColor}` }}
                        >
                          {/* Mini background texture for right side */}
                          <div className="absolute inset-0 bg-gradient-to-r from-zinc-800 to-slate-900 opacity-60"></div>
                          
                          <svg className="absolute inset-0 w-full h-full drop-shadow-xl" viewBox="0 0 1000 300" preserveAspectRatio="none">
                            {/* Glow effect */}
                            <path d={st.path} fill="none" stroke={st.strokeColor} strokeWidth={st.strokeWidth * 10} opacity="0.4" filter="blur(4px)" vectorEffect="non-scaling-stroke" />
                            {/* Dark left fill */}
                            <path d={st.path} fill={st.leftFill} />
                            <path d={st.path} fill="none" stroke={st.strokeColor} strokeWidth={st.strokeWidth * 2} vectorEffect="non-scaling-stroke" />
                          </svg>
                          
                          {/* Mini 3D logo dot */}
                          <div 
                            className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full border shadow-[0_2px_5px_rgba(0,0,0,0.8)] backdrop-blur-sm"
                            style={{ borderColor: st.strokeColor, backgroundColor: `${st.leftFill}e6` }}
                          ></div>
                        </div>
                        
                        <span className={`text-xs font-bold capitalize tracking-wide ${isSelected ? 'text-yellow-400' : 'text-gray-400 group-hover:text-gray-200'}`}>
                          {styleName.replace(/([A-Z])/g, ' ₦1').trim()}
                        </span>
                      </button>
                      );
                    })}
                  </motion.div>
                </AnimatePresence>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Free Category Banner Picker Modal */}
      <FreeBannerPickerModal
        isOpen={isFreeBannerModalOpen}
        onClose={() => setIsFreeBannerModalOpen(false)}
        currentCategory={store.category || 'food'}
        storeName={store.storeName || 'My Store'}
        storeLogo={store.logoUrl || ''}
        tagline={store.tagline || 'Curated products for a better life'}
        activeBannerUrl={template.bgImage || ''}
        onSelectBanner={(url) => {
          handleUpdate('bgImage', url);
          handleStoreUpdate('bannerUrl', url);
        }}
      />

      {/* Free Category Store Logo Picker Modal (500+ Logos) */}
      <FreeLogoPickerModal
        isOpen={isFreeLogoModalOpen}
        onClose={() => setIsFreeLogoModalOpen(false)}
        currentCategory={store.category || 'food'}
        storeName={store.storeName || 'My Store'}
        tagline={store.tagline || 'Fresh & Quality'}
        activeLogoUrl={store.logoUrl || ''}
        onSelectLogo={(url) => {
          handleStoreUpdate('logoUrl', url);
          handleUpdate('logoUrl', url);
        }}
      />
</div>
  );
};

export default DesignStudio;
