import { PLACEHOLDER_IMAGE } from '@/constants/placeholders';
import React, { useState, useEffect, useMemo } from 'react';
import { ShieldCheck, Star, MapPin, Package, Users, ShoppingBag, Calendar, MessageSquare, LayoutGrid, Heart, ShoppingCart, Layout, AlertTriangle, QrCode, Maximize2, X, Download, Tag, Clock, Phone, Sparkles, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { apiClient } from '../../utils/apiClient';
import { useCartStore } from '../../store/cartStore';
import { useQRStore } from '../../store/qrStore';
import { useNavigate, Link } from 'react-router-dom';
import LayoutEngine from '../../components/storefront/LayoutEngine';
import { toast } from 'react-hot-toast';
import { NIGERIA_LOCATIONS } from '../../utils/nigeriaLocations';
import { GoogleMapProvider } from '../../maps/GoogleMapProvider';
import { PolylineF } from '@react-google-maps/api';
import { SmartProductCard } from '../../components/shared/SmartProductCard';
import { checkStoreOpenStatus } from '../../utils/whatsappOrderFormatter';
import { ScrollReveal, SlideUp, FadeIn, StaggerContainer, StaggerItem, Parallax } from '../../components/motion';

import { getCombinedFoodCatalog, deriveRestaurantCategories } from '../../components/storefront/restaurant/restaurantFoodData';
import RestaurantCategoryNav from '../../components/storefront/restaurant/RestaurantCategoryNav';
import RestaurantMenuSection from '../../components/storefront/restaurant/RestaurantMenuSection';
import FoodDetailModal from '../../components/storefront/restaurant/FoodDetailModal';
import RestaurantAboutSection from '../../components/storefront/restaurant/RestaurantAboutSection';
import RestaurantContactSection from '../../components/storefront/restaurant/RestaurantContactSection';
import StoreContactSection from '../../components/storefront/StoreContactSection';
import RestaurantHeroSpecials from '../../components/storefront/restaurant/RestaurantHeroSpecials';
import RestaurantTestimonials from '../../components/storefront/restaurant/RestaurantTestimonials';
import RestaurantCtaBanner from '../../components/storefront/restaurant/RestaurantCtaBanner';
import CrossStoreRecommendations from '../../components/storefront/CrossStoreRecommendations';
import StorefrontCampaignBanner from '../../components/storefront/StorefrontCampaignBanner';
import {
  cacheStoreCampaignPromos,
  getActiveCampaignsList,
  getCampaignCountdown,
  getCampaignPreset,
} from '../../data/campaignPromos';

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } }
};

/* ─────────────── SHARED: Dynamic Banner Engine ─────────────── */
export const generateBannerStyle = (styleId = 'Premium1', customColors = {}) => {
  let category = styleId.replace(/[0-9]/g, '');
  category = category.charAt(0).toUpperCase() + category.slice(1).toLowerCase();
  const variation = parseInt(styleId.replace(/[^0-9]/g, '') || 1);
  const v = variation;
  const mod = v * 20;

  // ViewBox: 0 0 1000 300
  let path = '';
  let strokeColor = '#b8860b';
  let leftFill = '#09090b';
  let strokeWidth = 4;
  let logoShape = 'rounded-full';

  switch(category) {
    case 'Geometric':
      const topX = 300 + (v * 30);
      const bottomX = 600 - (v * 20);
      path = `M 0 0 L ${topX} 0 L ${bottomX} 300 L 0 300 Z`;
      strokeColor = `hsl(${v * 36}, 80%, 60%)`;
      logoShape = v % 2 === 0 ? 'rounded-xl' : 'rounded-none';
      break;
    case 'Organic':
      path = `M 0 0 L ${200+mod} 0 C ${400+mod} 0, ${300+mod} 300, ${600+mod} 300 L 0 300 Z`;
      strokeColor = `hsl(${120 + v * 10}, 70%, 50%)`;
      break;
    case 'Premium':
      path = `M 0 0 L ${150+(v*10)} 0 Q ${350+(v*15)} 0, ${500+(v*15)} 300 L 0 300 Z`;
      strokeColor = '#eab308'; // Gold
      leftFill = '#000000'; // Pure black
      break;
    case 'Abstract':
      path = `M 0 0 L ${100+mod} 0 C ${500+mod} 100, ${100+mod} 200, ${500+mod} 300 L 0 300 Z`;
      strokeColor = `hsl(${280 + v * 15}, 80%, 60%)`;
      break;
    case 'Tech':
      path = `M 0 0 L ${200+mod} 0 L ${250+mod} 150 L ${400+mod} 150 L ${450+mod} 300 L 0 300 Z`;
      strokeColor = '#06b6d4';
      strokeWidth = 2;
      logoShape = 'rounded-none';
      break;
    case 'Fashion':
      path = `M 0 0 L ${300+mod} 0 L ${400+mod} 300 L 0 300 Z`;
      strokeColor = '#f43f5e';
      strokeWidth = 1;
      leftFill = '#1c1917';
      break;
    case 'Corporate':
      path = `M 0 0 L ${400+mod} 0 L ${400+mod} 300 L 0 300 Z`;
      strokeColor = '#3b82f6';
      logoShape = 'rounded-md';
      break;
    case 'Playful':
      path = `M 0 0 L ${200+mod} 0 Q ${300+mod} 150, ${200+mod} 300 L 0 300 Z`;
      strokeColor = `hsl(${v * 45}, 90%, 60%)`;
      logoShape = 'rounded-[2rem]';
      break;
    case 'Elegant':
      path = `M 0 0 L ${350+mod} 0 Q ${450+mod} 150, ${350+mod} 300 L 0 300 Z`;
      strokeColor = '#94a3b8';
      strokeWidth = 1;
      break;
    case 'Futuristic':
      path = `M 0 0 L ${100+mod} 0 L ${500+mod} 150 L ${100+mod} 300 L 0 300 Z`;
      strokeColor = '#a855f7';
      leftFill = '#020617';
      logoShape = 'rounded-tl-2xl rounded-br-2xl';
      break;
    case 'Minimal':
    case 'Classic':
    case 'Modern':
    case 'Bold':
    case 'Vibrant':
      // 1-SIDE layout: Path covers nothing or a very tiny sliver, effectively no split
      path = `M 0 0 L 0 0 Z`; 
      strokeColor = category === 'Vibrant' ? `hsl(${v * 36}, 90%, 60%)` : '#ffffff';
      leftFill = 'transparent';
      strokeWidth = 0;
      logoShape = category === 'Modern' ? 'rounded-3xl' : 'rounded-full';
      break;

    case 'Splitsolid':
    case 'Splitfade':
    case 'Splitneon':
      // 2-SIDE with custom colors (we use hues based on variation if custom isn't provided)
      const primary = customColors?.primary || `hsl(${v * 40}, 80%, 50%)`;
      const secondary = customColors?.secondary || `hsl(${200 + v * 30}, 80%, 50%)`;
      path = `M 0 0 L ${300+mod} 0 L ${200+mod} 300 L 0 300 Z`;
      if (category === 'Splitneon') {
        path = `M 0 0 L ${200+mod} 0 Q ${400+mod} 150, ${200+mod} 300 L 0 300 Z`;
      }
      strokeColor = secondary;
      leftFill = primary;
      strokeWidth = category === 'Splitneon' ? 4 : 2;
      break;

    case 'Darkglass':
    case 'Neonedge':
      // 20 Unique Advanced 3D Styles (Seller Profile Style)
      // DarkGlass is heavily glossy, NeonEdge is sharp and bright
      if (category === 'Neonedge') {
        path = `M 0 0 L ${150+(v*20)} 0 L ${250+(v*20)} 150 L ${150+(v*20)} 300 L 0 300 Z`;
        strokeColor = `hsl(${v * 36}, 100%, 50%)`; // pure neon
        leftFill = '#050505';
        strokeWidth = 3;
        logoShape = 'rounded-none';
      } else {
        path = `M 0 0 L ${250+(v*10)} 0 C ${450+(v*10)} 50, ${150+(v*10)} 250, ${350+(v*10)} 300 L 0 300 Z`;
        strokeColor = '#333333';
        leftFill = '#111111';
        strokeWidth = 1;
        logoShape = 'rounded-2xl';
      }
      break;

    case 'Default':
    default:
      // Legacy layout emulation
      const tierMap = {
        free: '#64748b',
        premium: '#eab308',
        pro: '#3b82f6',
        ultra: '#a855f7',
        proultra: '#f43f5e',
        ultra1pro: '#ec4899',
        ultra2pro: '#8b5cf6'
      };
      const tColor = customColors?.primary || tierMap[customColors?.tier] || '#a855f7';
      path = `M0,140 C80,50 190,200 300,105 C400,20 440,170 500,90 L500,300 L0,300 Z`; 
      strokeColor = tColor;
      leftFill = `${tColor}33`; // Transparent tint for the wavy background
      strokeWidth = 0;
      logoShape = 'rounded-2xl';
      break;
  }

  return { path, strokeColor, leftFill, strokeWidth, logoShape };
}

const DynamicBannerEngine = ({ store, brandConfig, isFollowing, followersCount, onFollow, tier = 'free', styleId = 'Premium1', isOwner = false, onManageStore, onOpenCart, cartCount = 0 }) => {
  const openStatus = checkStoreOpenStatus(store?.operatingHours);
  const { openShare, openGraphicFlyer } = useQRStore();
  const [isBannerMaximized, setIsBannerMaximized] = useState(false);
  const [logoError, setLogoError] = useState(false);
  const style = generateBannerStyle(styleId, { primary: store?.primaryColor, secondary: store?.secondaryColor, tier: tier?.toLowerCase() });
  
  const isDefault = styleId === 'Default';
  const isGraphicBanner = Boolean(store?.bannerUrl && (store.bannerUrl.includes('/banners/graphic/') || brandConfig?.bannerMode === 'full'));
  // Clamp margins so negative margin values never collide the logo with action buttons or store text
  const safeTopMargin = Math.max(0, Number(brandConfig?.logoMarginTop) || 0);
  const safeBottomMargin = Math.max(0, Number(brandConfig?.logoMarginBottom) || 0);
  const safeLeftMargin = Math.max(0, Number(brandConfig?.logoMarginLeft) || 0);
  const safeRightMargin = Math.max(0, Number(brandConfig?.logoMarginRight) || 0);

  const tierConfig = {
    free:    { label: 'Free Store',    gem: '🏪', badge: 'bg-slate-600 text-slate-200' },
    premium: { label: 'Premium Store', gem: '💎', badge: 'bg-lime-500/25 text-lime-200 border border-lime-400/40' },
    pro:     { label: 'Pro Store',     gem: '⚡', badge: 'bg-lime-500/25 text-lime-200 border border-lime-400/40' },
    ultra:   { label: 'Ultra Store',   gem: '👑', badge: 'bg-lime-500 text-slate-950 font-black' },
  };
  const cfg = tierConfig[tier?.toLowerCase()] || tierConfig.free;

  useEffect(() => {
    setLogoError(false);
  }, [store?.logoUrl]);

  return (
    <div 
      className={`relative w-full min-h-[240px] sm:min-h-[250px] md:min-h-[270px] rounded-3xl group shadow-[0_24px_60px_rgba(0,0,0,0.85)] border border-white/10 flex flex-col justify-end overflow-hidden ${
        isDefault ? 'bg-[#0b0c10]' : 'bg-[#08090c]'
      }`}
    >
      
      {/* Clipped Backgrounds & Overlays */}
      <div className="absolute inset-0 rounded-3xl overflow-hidden pointer-events-none">
        {/* Background Image with Subtle Scroll Parallax */}
        {!isDefault ? (
          <div className="absolute inset-0 w-full h-full">
            {store?.bannerUrl ? (
              <Parallax speed={0.06} offset={20} disableOnMobile={true} className="w-full h-full">
                <img src={store.bannerUrl} alt="Store Banner" className="w-full h-full object-cover object-center opacity-95"/>
              </Parallax>
            ) : (
              <div className="w-full h-full bg-slate-800" />
            )}
          </div>
        ) : (
          <div className="absolute inset-0 w-full h-full">
            {store?.bannerUrl ? (
              <Parallax speed={0.06} offset={20} disableOnMobile={true} className="w-full h-full">
                <img src={store.bannerUrl} alt="Store Banner" className="w-full h-full object-cover object-center opacity-90"/>
              </Parallax>
            ) : (
              <>
                {/* Glowing orbs */}
                <div className="absolute top-3 sm:p-4 right-24 w-32 h-32 bg-lime-500/20 rounded-full blur-2xl"/>
                <div className="absolute bottom-0 left-1/3 w-48 h-24 bg-lime-400/15 rounded-full blur-3xl"/>
              </>
            )}
          </div>
        )}
        
        {!isDefault && !isGraphicBanner && (
          <>
            {/* Overlay gradient for the right side */}
            <div className="absolute inset-0 opacity-40 mix-blend-color" style={{ background: `linear-gradient(to right, transparent, ${style.strokeColor})` }}></div>
            <div className="absolute inset-0 bg-black/10"></div>
          </>
        )}

        {/* SVG Split Divider (Left side) */}
        {!isDefault ? (
          <svg className="absolute inset-0 w-full h-full z-10" viewBox="0 0 1000 300" preserveAspectRatio="none">
            {/* Soft left fill if graphic banner, solid otherwise */}
            <path d={style.path} fill={style.leftFill} fillOpacity={isGraphicBanner ? "0.45" : "0.95"} />
            {style.strokeWidth > 0 && <path d={style.path} fill="none" stroke={style.strokeColor} strokeWidth={style.strokeWidth} vectorEffect="non-scaling-stroke" opacity="0.8" />}
          </svg>
        ) : (
          <svg className="absolute inset-0 w-full h-full opacity-40 z-10" viewBox="0 0 500 240" preserveAspectRatio="none">
            <path d="M0,140 C80,50 190,200 300,105 C400,20 440,170 500,90 L500,240 L0,240 Z" fill="#7c3aed" fillOpacity="0.4"/>
            <path d="M0,175 C110,110 215,195 340,145 C445,100 468,170 500,130 L500,240 L0,240 Z" fill="#7c3aed" fillOpacity="0.2"/>
            <path d="M0,200 C130,155 230,210 360,170 C460,135 480,195 500,165 L500,240 L0,240 Z" fill="#6d28d9" fillOpacity="0.15"/>
          </svg>
        )}

        {/* Readability Scrim so bright banners never wash out white typography or badges */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/15 z-10" />
      </div>

      {/* Content & Responsive Action Layout (Never truncates on 390px/640px, zero button overlap) */}
      <div className="relative z-20 w-full flex flex-col md:flex-row md:items-end justify-between gap-4 p-5 sm:p-6 md:p-8">
        {/* Left: Brand Logo & Store Identity */}
        <div className="flex items-center gap-3.5 sm:gap-5 min-w-0 flex-1">
          {/* Logo */}
          <div 
            className={`w-16 h-16 sm:w-20 sm:h-20 md:w-[92px] md:h-[92px] ${style.logoShape} border-2 border-white/25 flex items-center justify-center flex-shrink-0 shadow-lg overflow-hidden relative backdrop-blur-md transition-transform duration-300 hover:scale-105`} 
            style={{ 
              backgroundColor: style.leftFill && style.leftFill !== 'transparent' ? `${style.leftFill}e6` : 'rgba(15, 23, 42, 0.85)',
              marginTop: `${safeTopMargin}px`,
              marginBottom: `${safeBottomMargin}px`,
              marginLeft: `${safeLeftMargin}px`,
              marginRight: `${safeRightMargin}px`
            }}
          >
            {store?.logoUrl && !logoError ? (
              <img
                src={store.logoUrl}
                alt={store?.storeName || 'Store Logo'}
                className="w-full h-full object-cover"
                onError={() => setLogoError(true)}
              />
            ) : (
              <span className="text-3xl md:text-4xl font-black text-white select-none">
                {store?.storeName?.charAt(0)?.toUpperCase() || 'S'}
              </span>
            )}
            {store?.isVerified && (
              <div className="absolute -bottom-0.5 -right-0.5 bg-lime-500 rounded-full p-1 border-2 border-black text-slate-950">
                <ShieldCheck size={11} />
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex-1 min-w-0 flex flex-col justify-center">
            <h1 className="text-lg sm:text-xl md:text-2xl font-black text-white drop-shadow-md truncate uppercase tracking-wider leading-tight">
              {store?.storeName || 'Store Name'}
            </h1>
            {(store?.tagline || brandConfig?.subtitle || brandConfig?.title || store?.description) && (
              <p className="text-xs text-white/85 drop-shadow-sm font-medium line-clamp-1 mt-0.5 italic">
                {store?.tagline || brandConfig?.subtitle || brandConfig?.title || store?.description}
              </p>
            )}
            <div className="flex items-center gap-2.5 mt-2 flex-wrap">
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] uppercase font-bold tracking-wider ${cfg.badge}`}>
                {cfg.gem} {cfg.label}
              </span>
              {store?.totalReviews > 0 ? (
                <span className="flex items-center gap-1 text-gray-200 text-xs font-semibold">
                  <Star size={12} fill="currentColor" className="text-amber-400"/> {store?.averageRating || '5.0'} ({store.totalReviews >= 1000 ? `${(store.totalReviews / 1000).toFixed(1)}k` : store.totalReviews})
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-lime-300 bg-lime-500/20 px-2 py-0.5 rounded-full border border-lime-500/35">
                  ✨ Verified Seller
                </span>
              )}
            </div>
            <div className="flex items-center gap-2.5 mt-2 text-white/80 text-[11px] flex-wrap">
              <span className="flex items-center gap-1"><MapPin size={11}/>{store?.country || 'Nigeria'}</span>
              <span>•</span>
              <span className="font-semibold text-white">
                {(followersCount || 0).toLocaleString()} {followersCount === 1 ? 'Follower' : 'Followers'}
              </span>
              <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-lime-950/85 text-lime-300 border border-lime-500/35 backdrop-blur-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-lime-400 animate-pulse"></span>
                WhatsApp Verified
              </span>
            </div>
          </div>
        </div>

        {/* Right: Clean Unified Action Dock (No overlaps, no duplicate Cart button) */}
        <div className="flex items-center gap-2 flex-wrap md:justify-end shrink-0 pointer-events-auto">
          {isOwner ? (
            <motion.button 
              whileHover={{ scale:1.03 }} 
              whileTap={{ scale:0.96 }} 
              onClick={onManageStore}
              className="px-4 py-2 rounded-xl text-xs font-bold shadow-lg transition-all bg-white text-black hover:bg-gray-100 flex items-center gap-1.5 cursor-pointer"
            >
              <span>⚙️</span> Manage Store
            </motion.button>
          ) : (
            <motion.button 
              whileHover={{ scale:1.03 }} 
              whileTap={{ scale:0.96 }} 
              onClick={onFollow}
              className={`px-4 py-2 rounded-xl text-xs font-bold shadow-lg transition-all cursor-pointer ${
                isFollowing 
                  ? 'bg-white/15 text-white border border-white/30 backdrop-blur-md' 
                  : 'bg-white text-black hover:bg-gray-100'
              }`}
            >
              {isFollowing ? '✓ Following' : 'Follow Store'}
            </motion.button>
          )}

          <motion.button 
            whileHover={{ scale:1.05 }} 
            whileTap={{ scale:0.95 }} 
            onClick={(e) => {
              e.stopPropagation();
              openShare({
                type: 'store',
                id: store?.id || store?.sellerId || store?.slug,
                slug: store?.slug || store?.portfolioSlug || store?.id,
                title: store?.storeName || store?.name || 'Verified Storefront',
                subtitle: store?.description || "Verified whats'app shop Merchant Partner",
                imageUrl: store?.logoUrl || store?.bannerUrl,
                metadata: {
                  tier,
                  followers: followersCount
                }
              });
            }}
            className="p-2 sm:px-3 sm:py-2 rounded-xl text-xs font-bold shadow-lg backdrop-blur-md transition-all bg-black/55 hover:bg-black/80 text-white border border-white/20 flex items-center justify-center gap-1.5 cursor-pointer"
            title="Share Storefront QR Code"
          >
            <QrCode size={14} />
            <span className="hidden md:inline">QR Pass</span>
          </motion.button>

          <motion.button 
            whileHover={{ scale:1.05 }} 
            whileTap={{ scale:0.95 }} 
            onClick={(e) => {
              e.stopPropagation();
              const currentSlug = store?.slug || store?.portfolioSlug || (typeof window !== 'undefined' ? window.location.pathname.replace(/^\/store\//, '').split('/')[0] : '');
              const specificStoreUrl = currentSlug ? `${window.location.origin}/store/${currentSlug}` : window.location.href;
              openGraphicFlyer({
                store: {
                  id: store?.id || store?.sellerId || currentSlug,
                  storeName: store?.storeName || store?.name || brandConfig?.storeConfig?.storeName || 'Store',
                  slug: currentSlug,
                  storeUrl: specificStoreUrl,
                  logoUrl: store?.logoUrl || brandConfig?.storeConfig?.logoUrl,
                  bannerUrl: store?.bannerUrl || brandConfig?.storeConfig?.bannerUrl || store?.bgImage,
                  phone: store?.phone || brandConfig?.storeConfig?.whatsappNumber,
                  tagline: store?.tagline || brandConfig?.storeConfig?.tagline,
                  products: store?.products || []
                },
                storeConfig: {
                  ...(brandConfig?.storeConfig || {}),
                  storeUrl: specificStoreUrl
                },
                storeUrl: specificStoreUrl
              });
            }}
            className="p-2 sm:px-3.5 sm:py-2 rounded-xl text-xs font-black shadow-lg transition-all nue-glass-primary flex items-center justify-center gap-1.5 cursor-pointer"
            title="Create & Download Shareable Promo Graphic Flyer"
          >
            <Sparkles size={14} className="text-slate-950" />
            <span className="hidden sm:inline">Promo Card</span>
          </motion.button>

          {store?.bannerUrl && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsBannerMaximized(true);
              }}
              className="p-2 rounded-xl bg-black/55 hover:bg-black/80 text-white backdrop-blur-md border border-white/20 transition-all flex items-center justify-center shadow-lg cursor-pointer"
              title="Maximize store banner"
            >
              <Maximize2 size={14} className="text-amber-300" />
            </button>
          )}
        </div>
      </div>

      {/* ── FULL SIZE BANNER MAXIMIZER LIGHTBOX ─────────────── */}
      {isBannerMaximized && store?.bannerUrl && (
        <div className="fixed inset-0 z-70 flex items-center justify-center p-3 sm:p-6 bg-black/95 backdrop-blur-xl pointer-events-auto">
          <div className="relative w-full max-w-6xl max-h-[96vh] bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
            <div className="p-4 px-6 border-b border-slate-800 flex items-center justify-between shrink-0 bg-slate-900/95">
              <div className="flex items-center gap-2.5">
                <Maximize2 size={16} className="text-orange-400" />
                <span className="font-extrabold text-sm md:text-base text-white">{store?.storeName || 'Store'} Banner — Full Size</span>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={store.bannerUrl}
                  download="store-banner.jpg"
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 border border-slate-700"
                >
                  <Download size={13} /> Download
                </a>
                <button
                  onClick={() => setIsBannerMaximized(false)}
                  className="p-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-4 md:p-6 flex items-center justify-center bg-black/90">
              <img
                src={store.bannerUrl}
                alt={store.storeName}
                className="w-full h-auto max-h-[78vh] object-contain rounded-xl select-none shadow-2xl"
              />
            </div>

            <div className="p-3.5 px-6 border-t border-slate-800 bg-slate-900 flex items-center justify-between text-xs text-slate-400 shrink-0">
              <span>Full uncropped resolution store banner (1200 × 450 px)</span>
              <button
                onClick={() => setIsBannerMaximized(false)}
                className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

/* ─────────────── PRODUCT GRID ─────────────── */
const ProductCard = ({ product, onAddToCart, onClick, index = 0, themeColor, isDark, showPrice = true, showAddToCart = true }) => (
  <motion.div variants={fadeUp} custom={index} className="break-inside-avoid mb-3 sm:mb-4 inline-block w-full">
    <SmartProductCard 
      product={product} 
      index={index}
      onAddToCart={(product) => onAddToCart(null, product?.id)} 
    />
  </motion.div>
);

/* ─────────────── SIGNATURE WELCOME HERO & ARCHED CIRCULAR PRODUCT SHOWCASE ─────────────── */
const WelcomeHeroShowcase = ({
  store,
  storeName,
  brandConfig,
  products = [],
  isDark,
  themeColor,
  handleAddToCart,
  setIsCartDrawerOpen,
  setActiveTab
}) => {
  const welcomeConfig = brandConfig?.welcomeConfig || {};

  // Read showcase product count: support 2 or 4 products, default 4
  const productCount = Number(welcomeConfig.showcaseProductCount) === 2 ? 2 : 4;
  const isCircle = welcomeConfig.showcaseStyle === 'circle';

  // 1. Top Welcome Section: left texts & right portrait photo
  const welcomeTitle = welcomeConfig.title || (
    store?.storeName && store.storeName !== 'Store Name'
      ? `WELCOME TO ${store.storeName.toUpperCase()}`
      : "WELCOME TO OUR STORE"
  );

  const welcomeDescription = welcomeConfig.description || store?.description || (
    "Browse our curated catalog and place orders directly with us on WhatsApp for fast, personalized service."
  );

  const buttonText = welcomeConfig.buttonText || "Contact";
  const sellerPortrait = welcomeConfig.imageUrl || store?.logoUrl || store?.avatarUrl || "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=600&q=80";

  // 2. Section Divider & Eyebrow
  const showcaseTag = welcomeConfig.showcaseTag || "Featured";
  const showcaseTitle = welcomeConfig.showcaseTitle || "CURATED SELECTION FOR YOU";
  const showcaseSubtitle = welcomeConfig.showcaseSubtitle || "";

  // 3. Circular / Arched Product Showcase items (only real store products)
  let showcaseItems = [];
  if (products && products.length > 0) {
    showcaseItems = products.slice(0, productCount).map((p, idx) => ({
      id: p.id || `prod-${idx}`,
      name: p.name || p.title || `Curated Offering ${idx + 1}`,
      title: p.title || p.name || `Curated Offering ${idx + 1}`,
      description: p.description || p.subtitle || 'Premium selection crafted with exceptional attention to detail.',
      price: Number(p.price || 0),
      imageUrl: p.coverUrl || (p.images && p.images[0] ? (typeof p.images[0] === 'string' ? p.images[0] : p.images[0].url) : null) || p.imageUrl || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
      rawProduct: p
    }));
  }

  // Handle Contact Button Action (WhatsApp chat or fallback)
  const handleWelcomeContact = () => {
    const phone = store?.whatsappNumber || store?.phone;
    if (phone) {
      const cleanPhone = phone.replace(/[^0-9]/g, '');
      const message = encodeURIComponent(`Hello ${store?.storeName || 'there'}, I would like to inquire about your services!`);
      window.open(`https://wa.me/${cleanPhone}?text=${message}`, '_blank');
    } else if (setActiveTab) {
      setActiveTab('about');
    }
  };

  // Handle Product 1-Click WhatsApp Order / Add to Cart
  const handleProductOrder = async (e, item) => {
    if (e && e.preventDefault) e.preventDefault();
    if (e && e.stopPropagation) e.stopPropagation();

    const pid = item?.rawProduct?.id || item?.id;
    if (pid && !String(pid).startsWith('prod-') && !String(pid).startsWith('demo-') && !String(pid).startsWith('culinary-')) {
      apiClient.post(`/api/v1/products/${pid}/click`).catch(() => {});
    }

    if (item.rawProduct && handleAddToCart) {
      try {
        await handleAddToCart(e, item.rawProduct.id || item.id);
        if (setIsCartDrawerOpen) setIsCartDrawerOpen(true);
        return;
      } catch (err) {
        console.warn("Cart add error, proceeding to direct chat", err);
      }
    }

    const phone = store?.whatsappNumber || store?.phone;
    if (phone) {
      const cleanPhone = phone.replace(/[^0-9]/g, '');
      const text = encodeURIComponent(
        `Hello ${store?.storeName || 'Chef'}, I would like to order / book: *${item.name || item.title}* (₦${Number(item.price || 0).toLocaleString()}). Please confirm availability!`
      );
      window.open(`https://wa.me/${cleanPhone}?text=${text}`, '_blank');
    } else {
      if (handleAddToCart) {
        handleAddToCart(e, item.id);
      }
      toast.success(`Selected "${item.name || item.title}" for WhatsApp order!`, { icon: '💬' });
      if (setIsCartDrawerOpen) setIsCartDrawerOpen(true);
    }
  };

  return (
    <div className="w-full mb-12">
      {/* ── TOP WELCOME SECTION ── */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-center pt-2 pb-6">
        {/* Left Column: Headline, Description & Contact Button */}
        <div className="md:col-span-7 lg:col-span-8 flex flex-col justify-center text-left">
          <h1 className={`text-2xl sm:text-3xl md:text-4xl lg:text-[2.6rem] font-black uppercase tracking-[0.06em] leading-tight ${isDark ? 'text-white' : 'text-slate-900'}`}>
            {welcomeTitle}
          </h1>

          <p className={`mt-4 sm:mt-5 text-sm sm:text-base leading-relaxed max-w-2xl font-normal ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
            {welcomeDescription}
          </p>

          <div className="mt-6 sm:mt-8 flex flex-wrap items-center gap-3 sm:gap-4">
            <button
              onClick={handleWelcomeContact}
              className={`px-7 sm:px-8 py-3.5 rounded-2xl font-black text-sm tracking-wider uppercase transition-all duration-300 active:scale-95 flex items-center gap-2.5 cursor-pointer ${
                isDark
                  ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-[0_12px_30px_rgba(16,185,129,0.28)]'
                  : 'nue-glass-primary'
              }`}
              style={welcomeConfig?.buttonColor ? { backgroundColor: welcomeConfig.buttonColor, color: '#ffffff' } : {}}
            >
              <MessageSquare size={16} className="text-slate-950" />
              <span>{buttonText}</span>
            </button>

            {store?.phone && (
              <a
                href={`tel:${store.phone}`}
                className={`px-5 py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition-all border flex items-center gap-2 ${
                  isDark
                    ? 'border-white/20 text-slate-300 hover:bg-white/10'
                    : 'border-slate-300 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Phone size={14} />
                <span>Call Store</span>
              </a>
            )}
          </div>
        </div>

        {/* Right Column: Circular / Oval Seller Portrait Photo */}
        <div className="md:col-span-5 lg:col-span-4 flex justify-center md:justify-end items-center">
          <div className="relative group p-2">
            <div
              className="absolute inset-0 rounded-full blur-2xl opacity-25 group-hover:opacity-40 transition-opacity pointer-events-none"
              style={{ backgroundColor: themeColor || '#eab308' }}
            />
            <div className="relative w-52 h-52 sm:w-64 sm:h-64 md:w-72 md:h-72 rounded-full overflow-hidden border-4 border-white dark:border-white/20 shadow-2xl bg-slate-100 dark:bg-slate-800">
              <img
                src={sellerPortrait}
                alt={welcomeTitle}
                className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out select-none"
                onError={(e) => {
                  e.target.src = "https://images.unsplash.com/photo-1577219491135-ce391730fb2c?auto=format&fit=crop&w=600&q=80";
                }}
              />
            </div>
            {/* Subtle orbital frame accent */}
            <div className="absolute inset-0 rounded-full border border-dashed border-gray-300 dark:border-white/20 pointer-events-none scale-105" />
          </div>
        </div>
      </div>

      {/* ── SECTION DIVIDER & EYEBROW ── */}
      {showcaseItems.length > 0 && (
        <>
          <SlideUp distance={24} duration={0.6} className="mt-14 mb-10 sm:mt-18 sm:mb-12 text-center">
            <div className="flex items-center justify-center gap-4 mb-3">
              <span className={`h-px w-12 sm:w-20 ${isDark ? 'bg-white/20' : 'bg-slate-300'}`} />
              <span className={`text-xs sm:text-sm font-black tracking-[0.25em] uppercase ${isDark ? 'text-lime-400' : 'text-lime-700'}`}>
                {showcaseTag}
              </span>
              <span className={`h-px w-12 sm:w-20 ${isDark ? 'bg-white/20' : 'bg-slate-300'}`} />
            </div>
            <h2 className={`text-xl sm:text-2xl md:text-3xl font-extrabold uppercase tracking-[0.06em] max-w-3xl mx-auto ${isDark ? 'text-white' : 'text-slate-900'}`}>
              {showcaseTitle}
            </h2>
            {showcaseSubtitle && (
              <p className={`text-xs sm:text-sm mt-2 max-w-xl mx-auto ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {showcaseSubtitle}
              </p>
            )}
          </SlideUp>

          {/* ── CIRCULAR / ARCHED PRODUCT SHOWCASE (2 OR 4 PRODUCTS) ── */}
          <StaggerContainer 
            stagger={0.08}
            className={
              productCount === 2
                ? "grid grid-cols-1 sm:grid-cols-2 max-w-3xl mx-auto gap-6 sm:gap-8"
                : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6"
            }
          >
            {showcaseItems.map((item, idx) => (
              <StaggerItem key={item.id || idx}>
                <div
                  className={`flex flex-col rounded-3xl transition-all duration-300 group/card p-3 sm:p-3.5 border ${
                    isDark
                      ? 'bg-[#101217] border-white/[0.08] hover:border-white/20 shadow-[0_16px_40px_rgba(0,0,0,0.7)]'
                      : 'nue-glass-card'
                  }`}
                >
                {/* Top Image Shape: Arched Roman Dome Window or Circular Orb */}
                <div
                  className={`w-full overflow-hidden relative group cursor-pointer transition-all ${
                    isCircle
                      ? 'rounded-full aspect-square mx-auto w-4/5 sm:w-full border-4'
                      : 'rounded-t-full rounded-b-xl aspect-[4/5] border'
                  } ${
                    isDark
                      ? 'bg-slate-800 border-white/15'
                      : 'bg-slate-100 border-slate-200/60'
                  } shadow-md`}
                  onClick={(e) => handleProductOrder(e, item)}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.name || item.title}
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out select-none"
                    onError={(e) => {
                      e.target.src = "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80";
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-center pb-4">
                    <span className="px-3 py-1 rounded-full text-[11px] font-extrabold bg-white/95 text-slate-900 shadow-md">
                      Order on WhatsApp
                    </span>
                  </div>
                </div>

                {/* Bottom Details Box */}
                <div className="pt-4 pb-2 px-1 text-center flex flex-col flex-1 items-center justify-between">
                  <div className="w-full">
                    <h3 className={`font-bold text-sm sm:text-base uppercase tracking-wider line-clamp-1 ${isDark ? 'text-white' : 'text-slate-900'}`}>
                      {item.name || item.title}
                    </h3>
                    <p className={`text-xs leading-relaxed mt-1.5 mb-3.5 line-clamp-3 min-h-[3rem] ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                      {item.description}
                    </p>
                  </div>

                  <div className="w-full mt-auto pt-2 border-t border-gray-100 dark:border-white/10">
                    <div className={`font-black text-base sm:text-lg mb-2.5 ${isDark ? 'text-lime-400' : 'text-slate-900'}`}>
                      ₦{Number(item.price || 0).toLocaleString()}
                    </div>
                    <button
                      type="button"
                      onClick={(e) => handleProductOrder(e, item)}
                      className={`w-full py-2.5 px-3.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all duration-300 flex items-center justify-center gap-1.5 active:scale-95 cursor-pointer ${
                        isDark
                          ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-[0_8px_20px_rgba(16,185,129,0.25)]'
                          : 'nue-glass-primary'
                      }`}
                      style={welcomeConfig.buttonColor ? { backgroundColor: welcomeConfig.buttonColor, color: '#ffffff' } : {}}
                    >
                      <span className="text-sm">💬</span>
                      <span>{welcomeConfig.orderButtonText || 'Order on WhatsApp'}</span>
                    </button>
                  </div>
                </div>
              </div>
              </StaggerItem>
            ))}
          </StaggerContainer>
        </>
      )}
    </div>
  );
};

/* ─────────────── UNIFIED PORTFOLIO ─────────────── */


const UnifiedPortfolio = ({ store, brandConfig, handleAddToCart, handleFollow, isFollowing, followersCount, tier, isOwner = false, onManageStore, initialTab = 'home', initialSearchQuery = '', onOpenLanding, onOpenSteps }) => {
  const [activeTab, setActiveTab] = useState(initialTab || 'home');
  const [catalogSearch, setCatalogSearch] = useState(initialSearchQuery || '');
  useEffect(() => {
    setCatalogSearch(initialSearchQuery || '');
  }, [initialSearchQuery]);
  const navigate = useNavigate();
  const { cartItems, addToCart, updateQuantity, removeFromCart } = useCartStore();
  const setIsCartDrawerOpen = (open) => {
    if (open) {
      navigate('/cart', { state: { highlightSeller: store?.storeName || store?.name } });
    }
  };

  const candidateStoreKeys = [
    store?.id,
    store?.sellerId,
    store?.seller?.id,
    store?.slug,
    store?.portfolioSlug,
    store?.storeName,
    store?.name
  ].filter(Boolean);

  const personalCartItems = cartItems.filter(item => 
    candidateStoreKeys.includes(item.sellerId) ||
    candidateStoreKeys.includes(item.storeId) ||
    candidateStoreKeys.includes(item.seller) ||
    candidateStoreKeys.includes(item.storeName) ||
    (item.storeSlug && candidateStoreKeys.includes(item.storeSlug))
  );
  const personalCartTotal = personalCartItems.reduce((sum, item) => sum + ((Number(item.price) || 0) * (item.quantity || 1)), 0);
  const personalCartCount = personalCartItems.reduce((sum, item) => sum + (item.quantity || 1), 0);
  const [wishlist, setWishlist] = useState([]);
  const [reviews, setReviews] = useState([]);
  
  // Parse legacy locationDescription into deliveryRoute if not present
  let activeDeliveryRoute = brandConfig?.aboutConfig?.deliveryRoute || [];
  if (activeDeliveryRoute.length === 0 && brandConfig?.aboutConfig?.locationDescription) {
    const rawStops = brandConfig.aboutConfig.locationDescription.split(/[-]+/);
    activeDeliveryRoute = rawStops.map(stopName => {
      const match = NIGERIA_LOCATIONS.find(loc => loc.name.toLowerCase() === stopName.trim().toLowerCase() || loc.id.toLowerCase() === stopName.trim().toLowerCase());
      if (match) return match;
      return null;
    }).filter(Boolean);
  }
  const [collections, setCollections] = useState([]);
  const [loadingExtras, setLoadingExtras] = useState(false);
  
  const products = store?.products || [];

  const storeConfig = brandConfig?.storeConfig || {};
  const promoConfig = brandConfig?.promoConfig || {};
  const reviewsConfig = brandConfig?.reviewsConfig || { showReviews: true };
  const animConfig = brandConfig || {};

  const isPremiumStore = tier === 'pro' || tier === 'ultra';

  const currentFont = storeConfig.font || brandConfig?.fontFamily || 'Inter';
  const primaryColor = storeConfig.primaryColor || store?.primaryColor || '#ffffff';
  const rawSecondaryColor = storeConfig.secondaryColor || store?.secondaryColor;
  const normalizedRawSec = String(rawSecondaryColor || '').trim().toLowerCase();
  const isLegacyLightDefault = !normalizedRawSec || ['#f8fafc', '#ffffff', '#fff', '#f1f5f9', '#eaeff5'].includes(normalizedRawSec);
  const secondaryColor = isLegacyLightDefault ? '#050507' : rawSecondaryColor;
  const storeName = storeConfig.storeName || store?.storeName || 'Store Name';
  const productCount = storeConfig.productCount || 4;
  const productLayoutType = storeConfig.productLayout || brandConfig?.productLayout || 'premium-coverflow';

  // Perceived luminance calculation — defaults to professional obsidian black mode
  const isDark = (() => {
    if (secondaryColor) {
      const cleanHex = secondaryColor.replace('#', '').trim();
      if (cleanHex.length === 6) {
        const r = parseInt(cleanHex.slice(0, 2), 16);
        const g = parseInt(cleanHex.slice(2, 4), 16);
        const b = parseInt(cleanHex.slice(4, 6), 16);
        const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        return luminance < 0.45;
      }
      if (cleanHex.length === 3) {
        const r = parseInt(cleanHex[0] + cleanHex[0], 16);
        const g = parseInt(cleanHex[1] + cleanHex[1], 16);
        const b = parseInt(cleanHex[2] + cleanHex[2], 16);
        const luminance = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
        return luminance < 0.45;
      }
    }
    return true;
  })();

  // Live countdown timer for promotional strip
  const [timeLeft, setTimeLeft] = useState({ hours: 23, minutes: 59, seconds: 59 });
  useEffect(() => {
    if (!promoConfig?.countdownEndDate) return;
    const calculateTime = () => {
      const end = new Date(promoConfig.countdownEndDate).getTime();
      const now = new Date().getTime();
      const distance = end - now;
      if (distance <= 0) {
        setTimeLeft({ hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      setTimeLeft({
        hours: Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((distance % (1000 * 60)) / 1000)
      });
    };
    calculateTime();
    const timer = setInterval(calculateTime, 1000);
    return () => clearInterval(timer);
  }, [promoConfig?.countdownEndDate]);

  useEffect(() => {
    const fetchExtras = async () => {
      if (!store?.id) return;
      try {
        setLoadingExtras(true);
        // We will build these endpoints on the backend
        const [revRes, colRes] = await Promise.all([
          apiClient.get(`/api/v1/stores/${store.id}/reviews`),
          apiClient.get(`/api/v1/stores/${store.id}/collections`)
        ]);
        
        if (revRes.data.success) setReviews(revRes.data.reviews || []);
        if (colRes.data.success) setCollections(colRes.data.collections || []);
      } catch (err) {
        console.error("Failed to fetch store extras", err);
      } finally {
        setLoadingExtras(false);
      }
    };
    
    fetchExtras();
  }, [store?.id]);

  // Dynamically load Google Font
  useEffect(() => {
    if (currentFont && currentFont !== 'monospace') {
      const link = document.createElement('link');
      link.href = `https://fonts.googleapis.com/css2?family=${currentFont.replace(/ /g, '+')}:wght@400;600;700;800;900&display=swap`;
      link.rel = 'stylesheet';
      document.head.appendChild(link);
      return () => { 
        if (document.head.contains(link)) {
          document.head.removeChild(link); 
        }
      };
    }
  }, [currentFont]);

  // Extract dynamic theme color from the selected layout style
  const styleParams = generateBannerStyle(brandConfig?.style || 'Default', { 
    primary: primaryColor, 
    secondary: secondaryColor,
    tier: tier?.toLowerCase()
  });
  const rawStrokeColor = styleParams.strokeColor;
  const themeColor = (!rawStrokeColor || rawStrokeColor.toLowerCase() === '#ffffff' || rawStrokeColor.toLowerCase() === '#fff')
    ? (primaryColor && primaryColor.toLowerCase() !== '#ffffff' && primaryColor.toLowerCase() !== '#0f172a' ? primaryColor : '#84cc16')
    : rawStrokeColor;

  // Pro Store / Restaurant Experience Detection
  // Pro stores receive the high-conversion restaurant / culinary showcase style (RESHT experience),
  // while basic/free tier stores keep the simple unified catalog layout.
  const isProStore = Boolean(
    tier === 'pro' ||
    tier === 'ultra' ||
    tier === 'premium' ||
    store?.subscriptionTier === 'PRO' ||
    store?.subscriptionTier === 'PREMIUM' ||
    store?.subscriptionTier === 'ULTRA' ||
    store?.sellerTier === 'PRO' ||
    store?.sellerTier === 'ULTRA' ||
    store?.slug?.includes('kalid') ||
    store?.portfolioSlug?.includes('kalid')
  );

  const isFoodStore = Boolean(
    isProStore ||
    brandConfig?.isRestaurant ||
    brandConfig?.engine === 'restaurant' ||
    store?.portfolioLayout?.toLowerCase() === 'restaurant' ||
    store?.category?.toLowerCase() === 'restaurant' ||
    store?.category?.toLowerCase() === 'food & dining' ||
    store?.category?.toLowerCase() === 'food' ||
    store?.slug?.includes('resht') ||
    store?.slug?.includes('kalid')
  );

  const combinedFoodCatalog = useMemo(() => {
    return getCombinedFoodCatalog(products);
  }, [products]);

  const dynamicCategories = useMemo(() => {
    return deriveRestaurantCategories(combinedFoodCatalog);
  }, [combinedFoodCatalog]);

  const [selectedFoodCategory, setSelectedFoodCategory] = useState('all');
  const [selectedFoodItem, setSelectedFoodItem] = useState(null);
  const [isFoodModalOpen, setIsFoodModalOpen] = useState(false);

  const handleOpenFoodModal = (food) => {
    setSelectedFoodItem(food);
    setIsFoodModalOpen(true);
  };

  const activeCampaigns = useMemo(() => getActiveCampaignsList(promoConfig), [promoConfig]);
  const primaryActiveCampaign = activeCampaigns[0] || promoConfig?.activeCampaign || null;

  useEffect(() => {
    if (activeCampaigns.length > 0 && store) {
      cacheStoreCampaignPromos({
        sellerId: store?.sellerId,
        storeId: store?.id,
        storeSlug: store?.portfolioSlug || store?.slug,
        storeName,
        campaigns: activeCampaigns,
      });
    }
  }, [activeCampaigns, store, storeName]);

  const promoTabIds = activeCampaigns.map((c) => `campaign:${c.id}`);
  const baseTabs = isFoodStore
    ? ['home', 'menu', 'about', 'contact', ...(reviewsConfig.showReviews !== false ? ['reviews'] : [])]
    : ['home', 'products', 'collections', ...(reviewsConfig.showReviews !== false ? ['reviews'] : []), 'about', 'contact'];
  const TABS = [baseTabs[0], ...promoTabIds, ...baseTabs.slice(1)];

  useEffect(() => {
    if (!initialTab) return;
    if (initialTab === 'products' && isFoodStore) {
      setActiveTab('menu');
    } else if (initialTab === 'menu' && !isFoodStore) {
      setActiveTab('products');
    } else {
      setActiveTab(initialTab);
    }
  }, [initialTab, isFoodStore]);

  return (
    <div
      className={`min-h-screen w-full overflow-x-hidden pb-24 transition-colors duration-300 relative ${
        isDark ? 'dark bg-[#050507] text-white' : 'bg-[#f8fafc] text-gray-900'
      }`}
      style={{ fontFamily: `'${currentFont}', sans-serif`, backgroundColor: secondaryColor }}
    >
      {/* Subtle Top Obsidian Studio Ambient Vignette in Black Mode */}
      {isDark && (
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-x-0 top-0 h-[420px] z-0"
          style={{
            background:
              'radial-gradient(ellipse 75% 55% at 50% -10%, rgba(255, 255, 255, 0.055), transparent 70%)',
          }}
        />
      )}

      {/* Top Marketplace Navigation Strip so buyers are never stranded */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 pt-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Link
            to="/shop"
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
              isDark
                ? 'bg-[#101115] hover:bg-[#171920] text-zinc-200 hover:text-white border border-white/10 shadow-[0_6px_18px_rgba(0,0,0,0.65)]'
                : 'nue-glass-btn'
            }`}
          >
            <ArrowLeft size={14} />
            <span>Back to Marketplace</span>
          </Link>
          {onOpenLanding && (
            <button
              type="button"
              onClick={onOpenLanding}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                isDark
                  ? 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/25 shadow-md'
                  : 'nue-glass-pill'
              }`}
            >
              <Sparkles size={13} />
              <span>Welcome Page</span>
            </button>
          )}
          {onOpenSteps && (
            <button
              type="button"
              onClick={onOpenSteps}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition cursor-pointer ${
                isDark
                  ? 'bg-lime-500/15 hover:bg-lime-500/25 text-lime-300 border border-lime-500/30 shadow-md'
                  : 'nue-glass-pill'
              }`}
            >
              <LayoutGrid size={13} />
              <span>4-Step Tour</span>
            </button>
          )}
        </div>
        <span className={`text-[11px] font-semibold truncate ${isDark ? 'text-zinc-400' : 'text-[var(--text-muted)]'}`}>
          Verified Storefront
        </span>
      </div>

      {/* Active Promotional Campaign Banner */}
      {primaryActiveCampaign?.isActive && (
        <StorefrontCampaignBanner
          campaign={primaryActiveCampaign}
          storeName={storeName}
          isDark={isDark}
          onShopOffer={() => setActiveTab(`campaign:${primaryActiveCampaign.id}`)}
        />
      )}

      {/* Announcement Bar (only when Campaign Banner isn't already active) */}
      {promoConfig?.announcementBar && !primaryActiveCampaign?.isActive && (
        <div className="max-w-5xl mx-auto px-4 pt-3 z-50 relative">
          <div 
            className="w-full text-center py-2.5 px-4 text-xs sm:text-sm font-bold rounded-2xl transition-all shadow-md text-white"
            style={{ backgroundColor: promoConfig.announcementBg || themeColor || '#84cc16' }}
          >
            {(promoConfig.announcementText || '🎉 Free delivery on qualifying orders!').replace(/over ₦50!/i, 'on orders over ₦25,000!')}
          </div>
        </div>
      )}

      {/* Promotional Strip: Voucher & Active Countdown (only show active countdown > 0) */}
      {(promoConfig?.voucher || (promoConfig?.countdown && (timeLeft.hours + timeLeft.minutes + timeLeft.seconds > 0))) && (
        <div className="max-w-5xl mx-auto px-4 pt-3 z-40 relative">
          <div className={`flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl border transition-all ${
            isDark 
              ? 'bg-white/5 border-white/10 backdrop-blur-md shadow-[0_0_5px_rgba(255,255,255,0.1)]' 
              : 'bg-white border-gray-200 shadow-sm'
          }`}>
            {promoConfig?.voucher && (
              <div className="flex items-center gap-3">
                <div 
                  className="px-2.5 py-1 text-slate-950 font-black text-xs rounded-lg tracking-wider uppercase flex items-center gap-1 shadow-sm"
                  style={{ backgroundColor: themeColor || '#84cc16' }}
                >
                  <Tag size={12} /> {promoConfig.voucherCode || 'WELCOME20'}
                </div>
                <span className={`text-xs font-bold ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>
                  {promoConfig.voucherLabel || 'Get 20% off your first order'}
                </span>
              </div>
            )}
            {promoConfig?.countdown && (timeLeft.hours + timeLeft.minutes + timeLeft.seconds > 0) && (
              <div className="flex items-center gap-2 text-xs font-bold ml-auto">
                <Clock size={13} className="text-orange-500 animate-pulse" />
                <span className={isDark ? 'text-gray-300' : 'text-gray-600'}>{promoConfig.countdownTitle || 'Flash Sale Ends In:'}</span>
                <span className={`px-2 py-0.5 rounded font-mono font-black text-xs tracking-widest border ${
                  isDark 
                    ? 'bg-black/60 text-orange-400 border-orange-500/30' 
                    : 'bg-orange-50 text-orange-600 border-orange-200'
                }`}>
                  {String(timeLeft.hours).padStart(2, '0')}:{String(timeLeft.minutes).padStart(2, '0')}:{String(timeLeft.seconds).padStart(2, '0')}
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Banner */}
      <div className={`max-w-5xl mx-auto px-4 ${promoConfig?.announcementBar ? 'pt-4' : 'pt-6'}`}>
        <DynamicBannerEngine 
          store={{ ...store, storeName }} 
          brandConfig={brandConfig} 
          isFollowing={isFollowing} 
          followersCount={followersCount} 
          onFollow={handleFollow} 
          tier={tier} 
          styleId={brandConfig?.style || 'Default'}
          isOwner={isOwner}
          onManageStore={onManageStore || (() => navigate('/seller/dashboard'))}
          onOpenCart={() => setIsCartDrawerOpen(true)}
          cartCount={personalCartCount}
        />
      </div>

      {/* Tabs */}
      <div className="max-w-5xl mx-auto px-4 mt-5">
        <div className={`flex items-center justify-between gap-2 border-b ${isDark ? 'border-white/10' : 'border-gray-200'}`}>
          <div className="flex flex-1 min-w-0 overflow-x-auto no-scrollbar">
            {TABS.map(tab => {
              const isActive = activeTab === tab;
              const campaignTabMatch = tab.startsWith('campaign:')
                ? activeCampaigns.find((c) => `campaign:${c.id}` === tab)
                : null;
              const campaignPresetMatch = campaignTabMatch ? getCampaignPreset(campaignTabMatch.id) : null;
              const tabLabel = campaignTabMatch
                ? (campaignPresetMatch?.tabLabel || campaignTabMatch.headline || campaignTabMatch.name)
                : tab === 'about'
                ? (isFoodStore ? 'Our Story' : 'About Store')
                : tab === 'menu'
                ? '✦ Full Menu'
                : tab === 'contact'
                ? 'Contact'
                : tab;

              return (
                <button
                  key={tab}
                  data-store-tab={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 sm:px-5 py-3 text-xs sm:text-sm font-semibold capitalize whitespace-nowrap transition-all border-b-2 -mb-px shrink-0 cursor-pointer flex items-center gap-1.5
                    ${!isActive
                      ? (isDark ? 'border-transparent text-gray-400 hover:text-gray-200' : 'border-transparent text-gray-500 hover:text-gray-800')
                      : ''
                    }`}
                  style={isActive ? { borderColor: themeColor, color: themeColor } : {}}
                >
                  {tabLabel}
                </button>
              );
            })}
          </div>

          {/* Store-Specific Cart Button inside Store */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsCartDrawerOpen(true);
            }}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-black transition-all cursor-pointer shrink-0 ml-3 my-1.5 ${
              isDark
                ? 'bg-[#111318] hover:bg-[#191c24] text-white border border-white/12 shadow-lg'
                : 'nue-glass-pill hover:opacity-90 shadow-xs'
            }`}
            title="Open Store Cart"
          >
            <ShoppingCart size={14} className={isDark ? 'text-emerald-400' : ''} />
            <span className="hidden sm:inline">Store Cart</span>
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] font-black ${
              personalCartCount > 0 ? 'bg-emerald-500 text-slate-950' : (isDark ? 'bg-white/10 text-zinc-400' : 'bg-white/10 text-[var(--text-muted)]')
            }`}>
              {personalCartCount}
            </span>
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-5xl mx-auto px-4 py-5 sm:py-6">
        <div 
          className={`relative rounded-[2rem] sm:rounded-[2.5rem] p-5 sm:p-7 overflow-hidden transition-all duration-300 ${
            isDark
              ? 'bg-[#0f1217] border border-white/[0.08] shadow-[0_24px_80px_rgba(0,0,0,0.85)]'
              : 'bg-white border border-slate-200/80 shadow-md'
          }`}
        >
          <div className="relative z-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
            {/* HOME TAB */}
            {activeTab === 'home' && (
              <div>
                {isFoodStore ? (
                  <div className="space-y-10">
                    {/* 1. RESHT Hero Specials with Floating Circular Plates & Rating Card */}
                    <RestaurantHeroSpecials
                      storeName={storeName}
                      phone={store?.phone || brandConfig?.whatsappNumber || '2348000000000'}
                      onExploreMenu={() => setActiveTab('menu')}
                      themeColor={themeColor}
                      isDark={isDark}
                      store={store}
                      products={products}
                      rating={store?.averageRating}
                      totalReviews={store?.totalReviews}
                    />

                    {/* 2. Gemini Circular Category Navigation */}
                    <RestaurantCategoryNav
                      categories={dynamicCategories}
                      selectedCategory={selectedFoodCategory}
                      onSelectCategory={(catId) => {
                        setSelectedFoodCategory(catId);
                        const menuElem = document.getElementById('restaurant-menu');
                        if (menuElem) {
                          menuElem.scrollIntoView({ behavior: 'smooth' });
                        }
                      }}
                      themeColor={themeColor}
                      isDark={isDark}
                    />

                    {/* 3. Full Menu Section with Real-Time Search & Category Pills */}
                    <RestaurantMenuSection
                      foods={combinedFoodCatalog}
                      categories={dynamicCategories}
                      selectedCategory={selectedFoodCategory}
                      onSelectCategory={setSelectedFoodCategory}
                      onOpenFoodModal={handleOpenFoodModal}
                      onAddToCart={handleAddToCart}
                      initialSearchQuery={initialSearchQuery}
                      storeName={storeName}
                      storePhone={store?.whatsappNumber || store?.phone || brandConfig?.whatsappNumber || ''}
                      themeColor={themeColor}
                      isDark={isDark}
                    />

                    {/* 4. About Us Preview (Philosophy & Craft Badge) */}
                    <RestaurantAboutSection
                      storeName={storeName}
                      themeColor={themeColor}
                      isDark={isDark}
                      store={store}
                    />

                    {/* 5. Guest Testimonials & Reviews */}
                    <RestaurantTestimonials
                      themeColor={themeColor}
                      isDark={isDark}
                    />

                    {/* 6. Call To Action Banner */}
                    <RestaurantCtaBanner
                      storeName={storeName}
                      phone={store?.phone || brandConfig?.whatsappNumber || '2348000000000'}
                      onExploreMenu={() => setActiveTab('menu')}
                      themeColor={themeColor}
                      isDark={isDark}
                    />

                    {/* 7. Contact Us & Reservations */}
                    <RestaurantContactSection
                      storeName={storeName}
                      phone={brandConfig?.whatsappNumber || store?.whatsappNumber || store?.phone || brandConfig?.contactPhone || ''}
                      address={brandConfig?.contactAddress || store?.address || ''}
                      openingHours={brandConfig?.operatingHoursDisplay || store?.operatingHours || ''}
                      openStatusLabel={brandConfig?.openStatusLabel || ''}
                      email={store?.supportEmail || brandConfig?.supportEmail || brandConfig?.contactEmail || ''}
                      title={brandConfig?.contactTitle || ''}
                      subtitle={brandConfig?.contactSubtitle || ''}
                      themeColor={themeColor}
                      isDark={isDark}
                    />
                  </div>
                ) : (
                  <>
                    {brandConfig?.welcomeConfig?.enabled !== false ? (
                      <>
                        {/* Signature Welcome Hero & Arched Circular Product Showcase */}
                        <WelcomeHeroShowcase
                      store={store}
                      storeName={storeName}
                      brandConfig={brandConfig}
                      products={products}
                      isDark={isDark}
                      themeColor={themeColor}
                      handleAddToCart={handleAddToCart}
                      setIsCartDrawerOpen={setIsCartDrawerOpen}
                      setActiveTab={setActiveTab}
                    />

                    {/* Additional Catalog Products if available beyond showcase */}
                    {products.length > (Number(brandConfig?.welcomeConfig?.showcaseProductCount) === 2 ? 2 : 4) && (
                      <div className="mt-12 pt-8 border-t border-gray-200/40 dark:border-white/10">
                        <div className="flex justify-between items-center mb-6">
                          <div>
                            <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>More From Our Catalog</h2>
                            <p className={`text-xs mt-0.5 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>Explore our full range of offerings</p>
                          </div>
                          <button onClick={() => setActiveTab('products')} className="text-sm font-semibold hover:underline" style={{ color: themeColor }}>View All ({products.length})</button>
                        </div>

                        {isPremiumStore && productLayoutType && productLayoutType !== 'grid' && productLayoutType !== 'Classic' && productLayoutType !== 'editorial-masonry' ? (
                          <div className="-mx-4 sm:mx-0 mb-8">
                            <LayoutEngine 
                              section={{ type: productLayoutType, title: '' }} 
                              products={products.slice(Number(brandConfig?.welcomeConfig?.showcaseProductCount) === 2 ? 2 : 4)} 
                              addToCart={handleAddToCart} 
                              animationConfig={{ 
                                hoverEffect: animConfig.hoverAnim || 'lift', 
                                buttonStyle: animConfig.buttonAnim || 'magnetic',
                                sectionReveal: animConfig.modalAnim || 'reveal'
                              }}
                            />
                          </div>
                        ) : (
                          <div className="columns-2 md:columns-2 lg:columns-3 gap-3 md:gap-4 mb-12">
                            {products.slice(Number(brandConfig?.welcomeConfig?.showcaseProductCount) === 2 ? 2 : 4).map((p, i) => (
                              <ProductCard 
                                key={p.id} 
                                product={p} 
                                index={i}
                                onAddToCart={handleAddToCart} 
                                themeColor={themeColor} 
                                isDark={isDark}
                                showPrice={storeConfig.showPrice !== false}
                                showAddToCart={storeConfig.showAddToCart !== false}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    {products.length === 0 ? (
                      <div className={`py-20 text-center ${isDark ? 'text-white/60' : 'text-gray-400'}`}>
                        <Package size={48} className={`mx-auto mb-4 ${isDark ? 'text-white/20' : 'text-gray-200'}`}/>
                        <p className="font-semibold">No products listed yet.</p>
                      </div>
                    ) : (
                      <>
                        <div className="flex justify-between items-center mb-5">
                          <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>Featured Products</h2>
                          <button onClick={() => setActiveTab('products')} className="text-sm font-semibold hover:underline" style={{ color: themeColor }}>View All</button>
                        </div>

                        {isPremiumStore && productLayoutType && productLayoutType !== 'grid' && productLayoutType !== 'Classic' && productLayoutType !== 'editorial-masonry' ? (
                          <div className="-mx-4 sm:mx-0 mb-8">
                            <LayoutEngine 
                              section={{ type: productLayoutType, title: '' }} 
                              products={products.slice(0, productCount)} 
                              addToCart={handleAddToCart} 
                              animationConfig={{ 
                                hoverEffect: animConfig.hoverAnim || 'lift', 
                                buttonStyle: animConfig.buttonAnim || 'magnetic',
                                sectionReveal: animConfig.modalAnim || 'reveal'
                              }}
                            />
                          </div>
                        ) : (
                          <div className="columns-2 md:columns-2 lg:columns-3 gap-3 md:gap-4 mb-12">
                            {products.slice(0, productCount).map((p, i) => (
                              <ProductCard 
                                key={p.id} 
                                product={p} 
                                index={i}
                                onAddToCart={handleAddToCart} 
                                themeColor={themeColor} 
                                isDark={isDark}
                                showPrice={storeConfig.showPrice !== false}
                                showAddToCart={storeConfig.showAddToCart !== false}
                              />
                            ))}
                          </div>
                        )}
                      </>
                    )}
                  </>
                )}
              </>
            )}

            {/* WhatsApp Order & Fulfillment Guarantee */}
            <div className={`mt-8 pt-8 border-t ${isDark ? 'border-white/[0.08]' : 'border-gray-200/40'}`}>
              <div className={`rounded-3xl p-6 sm:p-7 border ${isDark ? 'bg-[#101217] border-white/[0.08] shadow-xl' : 'bg-lime-50/60 border-lime-200'}`}>
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0 ${
                      isDark ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/25' : 'bg-lime-500/20 text-lime-700'
                    }`}>
                      💬
                    </div>
                    <div>
                      <h3 className={`font-bold text-lg ${isDark ? 'text-white' : 'text-lime-700'}`}>Direct WhatsApp Ordering &amp; Support</h3>
                      <p className={`text-xs mt-0.5 ${isDark ? 'text-zinc-400' : 'text-[var(--text-muted)]'}`}>Order directly through WhatsApp chat, get instant item confirmation, and pay seamlessly via Bank Transfer or Pay on Delivery.</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    <span className={`px-3 py-1.5 rounded-full text-xs font-bold border ${
                      isDark ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/25' : 'nue-glass-pill'
                    }`}>
                      ⚡ Fast Response
                    </span>
                    <span className={`px-3 py-1.5 rounded-full text-xs font-bold border ${
                      isDark ? 'bg-white/[0.05] text-zinc-200 border-white/10' : 'nue-glass-btn'
                    }`}>
                      📦 Fresh Delivery
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Cross-Store Product Recommendations */}
            <CrossStoreRecommendations 
              store={store} 
              onAddToCart={handleAddToCart} 
              themeColor={themeColor} 
              isDark={isDark} 
            />
          </div>
        )}

            {/* ACTIVE PROMO CARD TAB — Displays Seller's Selected Products for this Campaign */}
            {activeTab.startsWith('campaign:') && (() => {
              const targetCampaign = activeCampaigns.find((c) => `campaign:${c.id}` === activeTab);
              if (!targetCampaign) return null;
              const preset = getCampaignPreset(targetCampaign.id);
              const selectedIds = Array.isArray(targetCampaign.selectedProductIds)
                ? targetCampaign.selectedProductIds.map(String)
                : [];
              const campaignProducts = selectedIds.length > 0
                ? products.filter((p) => selectedIds.includes(String(p.id)))
                : products;
              const codeStr = (targetCampaign.promoCode || preset.defaultCode || '').toUpperCase();
              const remainingStr = getCampaignCountdown(targetCampaign.endsAt);

              return (
                <div data-testid="storefront-promo-tab-panel" className="space-y-6">
                  <div className={`relative rounded-3xl overflow-hidden border border-white/15 bg-gradient-to-r ${preset.gradientClass} text-white p-5 sm:p-6 shadow-xl`}>
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="w-16 h-16 rounded-2xl overflow-hidden border border-white/25 bg-black/30 shrink-0 shadow-lg">
                          <img
                            src={targetCampaign.imageUrl || preset.imageUrl}
                            alt={targetCampaign.headline || preset.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${preset.pillBg}`}>
                              {targetCampaign.badgeText || preset.badgeText}
                            </span>
                            {remainingStr && (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/35 border border-white/15 text-[10px] font-bold">
                                <Clock size={10} /> {remainingStr}
                              </span>
                            )}
                          </div>
                          <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                            {targetCampaign.headline || preset.headline}
                          </h2>
                          <p className="text-xs text-white/85 mt-0.5">
                            {targetCampaign.subtitle || preset.subtitle}
                          </p>
                        </div>
                      </div>

                      {codeStr && (
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              sessionStorage.setItem('auto_apply_promo', codeStr);
                              await navigator.clipboard?.writeText(codeStr);
                            } catch {}
                            toast.success(`Code ${codeStr} copied & auto-queued for checkout!`);
                          }}
                          className="px-4 py-2.5 rounded-xl bg-black/45 hover:bg-black/60 border border-white/25 font-mono text-xs font-black text-white shrink-0 cursor-pointer flex items-center gap-2"
                        >
                          <Tag size={14} className="text-amber-300" />
                          <span>USE CODE: {codeStr}</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <h3 className={`text-lg font-black ${isDark ? 'text-white' : 'text-gray-900'}`}>
                      Featured Offer Products ({campaignProducts.length})
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab(isFoodStore ? 'menu' : 'products')}
                      className="text-xs font-bold hover:underline cursor-pointer"
                      style={{ color: themeColor }}
                    >
                      View All Catalog →
                    </button>
                  </div>

                  {campaignProducts.length === 0 ? (
                    <div className={`py-14 text-center rounded-2xl border border-dashed ${isDark ? 'border-white/15 text-zinc-400' : 'border-slate-200 text-slate-500'}`}>
                      <Package size={40} className="mx-auto mb-3 opacity-40" />
                      <p className="text-sm font-bold">No products linked to this promo tab yet.</p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {campaignProducts.map((p, i) => (
                        <ProductCard
                          key={p.id}
                          product={p}
                          index={i}
                          onAddToCart={(e) => {
                            if (codeStr) {
                              try { sessionStorage.setItem('auto_apply_promo', codeStr); } catch {}
                            }
                            handleAddToCart(e, p.id);
                          }}
                          themeColor={themeColor}
                          isDark={isDark}
                          showPrice={storeConfig.showPrice !== false}
                          showAddToCart={storeConfig.showAddToCart !== false}
                        />
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}

            {/* PRODUCTS & MENU TAB */}
            {(activeTab === 'products' || activeTab === 'menu') && (
              <div>
                {isFoodStore ? (
                  <div className="space-y-6">
                    <RestaurantCategoryNav
                      categories={dynamicCategories}
                      selectedCategory={selectedFoodCategory}
                      onSelectCategory={setSelectedFoodCategory}
                      themeColor={themeColor}
                      isDark={isDark}
                    />
                    <RestaurantMenuSection
                      foods={combinedFoodCatalog}
                      categories={dynamicCategories}
                      selectedCategory={selectedFoodCategory}
                      onSelectCategory={setSelectedFoodCategory}
                      onOpenFoodModal={handleOpenFoodModal}
                      onAddToCart={handleAddToCart}
                      initialSearchQuery={initialSearchQuery}
                      storeName={storeName}
                      storePhone={store?.whatsappNumber || store?.phone || brandConfig?.whatsappNumber || ''}
                      themeColor={themeColor}
                      isDark={isDark}
                    />
                  </div>
                ) : (
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                      <h2 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-gray-900'}`}>All Products</h2>
                      {catalogSearch && (
                        <button
                          type="button"
                          onClick={() => setCatalogSearch('')}
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                            isDark ? 'bg-white/10 border-white/15 text-gray-200 hover:bg-white/15' : 'bg-gray-100 border-gray-200 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          <span>Filter: "{catalogSearch}"</span>
                          <X size={12} />
                        </button>
                      )}
                    </div>
                    {(() => {
                      const q = catalogSearch.trim().toLowerCase();
                      const visibleProducts = q
                        ? products.filter(p =>
                            String(p.title || p.name || '').toLowerCase().includes(q) ||
                            String(p.description || '').toLowerCase().includes(q) ||
                            String(p.category || '').toLowerCase().includes(q)
                          )
                        : products;
                      if (visibleProducts.length === 0) {
                        return (
                          <div className={`py-20 text-center ${isDark ? 'text-white/60' : 'text-gray-400'}`}>
                            <Package size={48} className={`mx-auto mb-4 ${isDark ? 'text-white/20' : 'text-gray-200'}`}/>
                            <p className="font-semibold">{q ? `No products found matching "${catalogSearch}".` : 'No products listed yet.'}</p>
                          </div>
                        );
                      }
                      return (
                        <div className="columns-2 md:columns-2 lg:columns-3 gap-3 md:gap-4 mb-12">
                          {visibleProducts.map((p, i) => (
                            <ProductCard 
                              key={p.id} 
                              product={p} 
                              index={i} 
                              onClick={() => navigate(`/product/${p.id}`)}
                              onAddToCart={handleAddToCart} 
                              themeColor={themeColor} 
                              isDark={isDark}
                              showPrice={storeConfig.showPrice !== false}
                              showAddToCart={storeConfig.showAddToCart !== false}
                            />
                          ))}
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* Cross-Store Product Recommendations */}
                <CrossStoreRecommendations 
                  store={store} 
                  onAddToCart={handleAddToCart} 
                  themeColor={themeColor} 
                  isDark={isDark} 
                />
              </div>
            )}

            {/* COLLECTIONS TAB */}
            {activeTab === 'collections' && (
              <div>
                <h2 className={`text-xl font-bold mb-5 ${isDark ? 'text-white' : 'text-gray-900'}`}>Store Collections</h2>
                {loadingExtras ? (
                   <div className={`py-10 text-center animate-pulse ${isDark ? 'text-white/60' : 'text-gray-400'}`}>Loading collections...</div>
                ) : collections.length === 0 ? (
                  <div className={`py-20 text-center ${isDark ? 'text-white/60' : 'text-gray-400'}`}>
                    <Layout size={48} className={`mx-auto mb-4 ${isDark ? 'text-white/20' : 'text-gray-200'}`}/>
                    <p className="font-semibold">No collections created yet.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {collections.map(col => (
                      <div key={col.id} className={`group relative h-48 rounded-xl overflow-hidden cursor-pointer ${isDark ? 'shadow-[0_0_5px_#ffffff]' : 'shadow-sm'}`}>
                          <img src={col.imageUrl || PLACEHOLDER_IMAGE} alt={col.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent flex flex-col justify-end p-4">
                              <h3 className="text-white font-bold text-lg">{col.name}</h3>
                              <p className="text-white/80 text-sm">{col._count?.products || 0} Items</p>
                          </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Cross-Store Product Recommendations */}
                <CrossStoreRecommendations 
                  store={store} 
                  onAddToCart={handleAddToCart} 
                  themeColor={themeColor} 
                  isDark={isDark} 
                />
              </div>
            )}

            {/* REVIEWS TAB */}
            {activeTab === 'reviews' && (
              <div>
                <h2 className={`text-xl font-bold mb-5 ${isDark ? 'text-white' : 'text-gray-900'}`}>Customer Reviews</h2>
                {loadingExtras ? (
                   <div className={`py-10 text-center animate-pulse ${isDark ? 'text-white/60' : 'text-gray-400'}`}>Loading reviews...</div>
                ) : reviews.length === 0 ? (
                  <div className={`py-12 text-center rounded-2xl border ${
                    isDark ? 'bg-white/5 border-white/10 text-gray-300' : 'bg-white border-gray-100 text-gray-500'
                  }`}>
                    <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-500">
                      <Star size={24} />
                    </div>
                    <h3 className={`text-base font-bold mb-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>No Reviews Yet</h3>
                    <p className="text-sm max-w-sm mx-auto">
                      Be the first to review {storeName}! Verified buyer reviews will appear here.
                    </p>
                  </div>
                ) : (
                  <div className={reviewsConfig?.layout === 'Grid' ? 'grid grid-cols-1 md:grid-cols-2 gap-4' : 'space-y-4'}>
                    {reviews.map(review => (
                      <div key={review.id} className={`rounded-xl p-5 transition-all ${
                        isDark 
                          ? 'bg-white/10 backdrop-blur-[24px] border border-white/10 shadow-[0_0_5px_rgba(255,255,255,0.1)]' 
                          : 'bg-white border border-gray-100 shadow-sm'
                      }`}>
                          <div className="flex items-center gap-3 mb-3">
                              <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden shrink-0">
                                  {review.user?.avatarUrl ? (
                                      <img src={review.user.avatarUrl} alt="" className="w-full h-full object-cover"/>
                                  ) : (
                                      <div className="w-full h-full flex items-center justify-center bg-blue-100 text-blue-700 font-bold">
                                          {review.user?.fullName?.charAt(0) || 'U'}
                                      </div>
                                  )}
                              </div>
                              <div>
                                  <p className={`font-semibold text-sm ${isDark ? 'text-white' : 'text-gray-900'}`}>{review.user?.fullName || 'Anonymous User'}</p>
                                  <div className="flex items-center gap-1 text-amber-400 text-xs">
                                      {[...Array(5)].map((_, i) => (
                                          <Star key={i} size={12} fill={i < review.rating ? "currentColor" : "none"} />
                                      ))}
                                  </div>
                              </div>
                              <span className={`ml-auto text-xs ${isDark ? 'text-white/40' : 'text-gray-400'}`}>
                                {new Date(review.createdAt).toLocaleDateString()}
                              </span>
                          </div>
                          <p className={`text-sm whitespace-pre-wrap ${isDark ? 'text-white/80' : 'text-gray-700'}`}>{review.comment}</p>
                          {review.reply && (
                              <div className={`mt-3 p-3 rounded-lg text-sm border-l-2 border-emerald-500 ${isDark ? 'bg-white/5 text-white/80' : 'bg-gray-50 text-gray-700'}`}>
                                  <p className="font-semibold mb-1">Seller Reply:</p>
                                  <p className="whitespace-pre-wrap">{review.reply}</p>
                              </div>
                          )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Cross-Store Product Recommendations */}
                <CrossStoreRecommendations 
                  store={store} 
                  onAddToCart={handleAddToCart} 
                  themeColor={themeColor} 
                  isDark={isDark} 
                />
              </div>
            )}

            {/* ABOUT TAB */}
            {activeTab === 'about' && (
              <div>
                {isFoodStore && (
                  <div className="mb-10">
                    <RestaurantAboutSection
                      storeName={storeName}
                      themeColor={themeColor}
                      isDark={isDark}
                      store={store}
                    />
                  </div>
                )}

                <div className="max-w-2xl">
                  <h2 className={`text-xl font-bold mb-5 ${isDark ? 'text-white' : 'text-gray-900'}`}>About {store?.storeName}</h2>
                  <p className={`mb-8 leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{store?.description || store?.tagline || 'Curated products for a better life'}</p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:p-4 mb-8">
                  {[
                    { icon: ShoppingBag, label: 'Total Orders', value: store?.totalOrders || '148' },
                    { icon: Package, label: 'Products', value: products.length },
                    { icon: Calendar, label: 'Joined', value: store?.createdAt ? new Date(store.createdAt).getFullYear() : '2024' },
                    { icon: Star, label: 'Rating', value: store?.averageRating || '4.9' },
                  ].map(({ icon: Icon, label, value }) => (
                    <div key={label} className={`rounded-xl p-3 sm:p-4 border text-center shadow-sm ${
                      isDark ? 'bg-white/10 border-white/10 text-white' : 'bg-white border-gray-100 text-gray-900'
                    }`}>
                      <Icon size={20} className="mx-auto mb-2 text-gray-400"/>
                      <div className={`text-xl font-black ${isDark ? 'text-white' : 'text-gray-900'}`}>{value}</div>
                      <div className={`text-[11px] sm:text-xs mt-1 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>{label}</div>
                    </div>
                  ))}
                </div>

                <div className={`mb-6 rounded-2xl p-4 border flex items-center gap-3 ${
                  isDark ? 'bg-[#101217] border-emerald-500/20' : 'nue-glass-pill'
                }`}>
                  <ShieldCheck size={20} className="text-emerald-400 shrink-0"/>
                  <div>
                    <h4 className={`text-sm font-bold ${isDark ? 'text-white' : 'text-[var(--text-main)]'}`}>Verified WhatsApp Business</h4>
                    <p className={`text-xs ${isDark ? 'text-zinc-400' : 'text-[var(--text-muted)]'}`}>This store fulfills direct WhatsApp orders with guaranteed local packaging and delivery.</p>
                  </div>
                </div>

                <div className={`rounded-2xl p-3 sm:p-5 border mb-6 ${isDark ? 'bg-[#101217] border-white/[0.08]' : 'bg-slate-50 border-slate-200'}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <ShieldCheck size={16} className="text-emerald-400"/>
                    <span className={`text-sm font-semibold ${isDark ? 'text-white' : 'text-[var(--text-main)]'}`}>Store Details</span>
                  </div>
                  {store?.country && <p className={`text-sm flex items-center gap-1 ${isDark ? 'text-zinc-400' : 'text-[var(--text-muted)]'}`}><MapPin size={14}/> {store.country}</p>}
                  {store?.isVerified !== false && <p className="text-sm text-emerald-400 flex items-center gap-1 mt-1"><ShieldCheck size={14}/> Verified Store</p>}
                </div>

                {/* Delivery Route / Location Map */}
                {activeDeliveryRoute.length > 0 && (
                    <div className={`rounded-xl border p-3 sm:p-5 shadow-sm mb-6 overflow-hidden ${
                      isDark ? 'bg-white/10 border-white/10' : 'bg-white border-gray-100'
                    }`}>
                        <h4 className={`text-sm font-semibold mb-4 flex items-center gap-2 ${isDark ? 'text-gray-200' : 'text-gray-700'}`}><MapPin size={16}/> Interactive Delivery Route</h4>
                        <div className="h-64 w-full rounded-lg overflow-hidden border border-gray-200 dark:border-white/10 relative z-0">
                            <div className="absolute inset-0">
                                {(() => {
                                    const mapMarkers = activeDeliveryRoute.map((loc, idx, arr) => {
                                        const isFirst = idx === 0;
                                        const isLast = idx === arr.length - 1;
                                        let type = 'WAYPOINT';
                                        if (isFirst) type = 'PICKUP';
                                        else if (isLast) type = 'DROPOFF';

                                        return {
                                            id: `wp-${idx}`,
                                            lat: loc.lat,
                                            lng: loc.lng,
                                            type: type,
                                            popup: `<div style="font-weight:bold">${loc.name}</div><div style="font-size:10px;color:gray">${isFirst ? 'Origin' : isLast ? 'Destination' : 'Transit Point'}</div>`
                                        };
                                    });

                                    const path = activeDeliveryRoute.map(loc => ({ lat: loc.lat, lng: loc.lng }));
                                    const center = path.length > 0 ? path[0] : { lat: 9.0820, lng: 8.6753 };

                                    return (
                                        <GoogleMapProvider center={center} markers={mapMarkers}>
                                            {path.length > 1 && <PolylineF path={path} options={{ strokeColor: '#22c55e', strokeWeight: 3, strokeOpacity: 0.8 }} />}
                                        </GoogleMapProvider>
                                    );
                                })()}
                            </div>
                        </div>
                        <div className="flex items-center gap-2 overflow-x-auto py-3 whitespace-nowrap text-sm mt-2 no-scrollbar">
                            {activeDeliveryRoute.map((loc, i, arr) => (
                                <React.Fragment key={i}>
                                    <span className={`font-semibold ${isDark ? 'text-white' : 'text-gray-800'}`}>{loc.name}</span>
                                    {i < arr.length - 1 && <span className="text-gray-400">→</span>}
                                </React.Fragment>
                            ))}
                        </div>
                    </div>
                )}

                {/* Refund Policy */}
                <div className={`rounded-xl border p-3 sm:p-5 shadow-sm mb-6 ${
                  isDark ? 'bg-white/10 border-white/10' : 'bg-white border-gray-100'
                }`}>
                    <h4 className={`text-sm font-semibold mb-2 ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>Refund Policy</h4>
                    <p className={`text-sm whitespace-pre-wrap ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{brandConfig?.aboutConfig?.refundPolicy || "No refund policy specified by the seller."}</p>
                </div>

                {/* Return Policy */}
                <div className={`rounded-xl border p-3 sm:p-5 shadow-sm mb-6 ${
                  isDark ? 'bg-white/10 border-white/10' : 'bg-white border-gray-100'
                }`}>
                    <h4 className={`text-sm font-semibold mb-2 ${isDark ? 'text-gray-200' : 'text-gray-700'}`}>Return Policy</h4>
                    <p className={`text-sm whitespace-pre-wrap ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>{brandConfig?.aboutConfig?.returnPolicy || "No return policy specified by the seller."}</p>
                </div>
              </div>
            </div>
            )}

            {/* CONTACT TAB */}
            {activeTab === 'contact' && (
              <div>
                {isFoodStore ? (
                  <RestaurantContactSection
                    storeName={storeName}
                    phone={brandConfig?.whatsappNumber || store?.whatsappNumber || store?.phone || brandConfig?.contactPhone || ''}
                    address={brandConfig?.contactAddress || store?.address || ''}
                    openingHours={brandConfig?.operatingHoursDisplay || store?.operatingHours || ''}
                    openStatusLabel={brandConfig?.openStatusLabel || ''}
                    email={store?.supportEmail || brandConfig?.supportEmail || brandConfig?.contactEmail || ''}
                    title={brandConfig?.contactTitle || ''}
                    subtitle={brandConfig?.contactSubtitle || ''}
                    themeColor={themeColor}
                    isDark={isDark}
                  />
                ) : (
                  <StoreContactSection
                    storeName={storeName}
                    description={store?.description || ''}
                    phone={brandConfig?.contactPhone || store?.phone || ''}
                    whatsappNumber={brandConfig?.whatsappNumber || store?.whatsappNumber || store?.phone || ''}
                    email={store?.supportEmail || brandConfig?.supportEmail || brandConfig?.contactEmail || ''}
                    address={brandConfig?.contactAddress || store?.address || ''}
                    country={store?.country || ''}
                    openingHours={brandConfig?.operatingHoursDisplay || store?.operatingHours || ''}
                    openStatusLabel={brandConfig?.openStatusLabel || ''}
                    title={brandConfig?.contactTitle || ''}
                    subtitle={brandConfig?.contactSubtitle || ''}
                    socialLinks={{
                      instagram: brandConfig?.instagramUrl || store?.instagramUrl || '',
                      tiktok: brandConfig?.tiktokUrl || store?.tiktokUrl || '',
                      twitter: brandConfig?.twitterUrl || store?.twitterUrl || '',
                      website: brandConfig?.websiteUrl || store?.websiteUrl || ''
                    }}
                    themeColor={themeColor}
                    isDark={isDark}
                  />
                )}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {personalCartCount > 0 && (
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2">
            <button 
                onClick={(e) => {
              e.stopPropagation();
              setIsCartDrawerOpen(true);
            }}
                className="flex items-center gap-3 bg-[#25D366] hover:bg-[#20ba59] text-black px-6 py-4 rounded-full shadow-2xl hover:scale-105 active:scale-95 transition-all border-2 border-emerald-400 font-extrabold cursor-pointer"
            >
                <div className="relative">
                    <span className="text-2xl">💬</span>
                    <span className="absolute -top-2 -right-2 bg-black text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full border border-emerald-300">
                        {personalCartCount}
                    </span>
                </div>
                <div className="flex flex-col text-left border-l border-black/20 pl-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-black/80">Order on WhatsApp</span>
                    <span className="font-black text-base text-black">₦{personalCartTotal.toLocaleString()}</span>
                </div>
            </button>
        </div>
      )}

      {/* Interactive Food Detail Modal */}
      <FoodDetailModal
        isOpen={isFoodModalOpen}
        onClose={() => setIsFoodModalOpen(false)}
        food={selectedFoodItem}
        onAddToCart={handleAddToCart}
        storeName={storeName}
        storePhone={store?.phone || brandConfig?.whatsappNumber || '2348000000000'}
        themeColor={themeColor}
        isDark={isDark}
      />

      {/* End Store Content */}
    </div>
  </div>
</div>
  );
};

export default UnifiedPortfolio;
