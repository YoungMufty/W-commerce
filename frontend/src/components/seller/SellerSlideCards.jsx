import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  Sparkles, Store, ShieldCheck, Zap, TrendingUp, Clock, 
  ArrowRight, ChevronLeft, ChevronRight, QrCode, CheckCircle2,
  Gift, Megaphone, Share2, Printer
} from 'lucide-react';
import OpenSlugLogo from '../shared/OpenSlugLogo';
import { useAuthStore } from '../../store/authStore';

export default function SellerSlideCards() {
  const { isAuthenticated, user } = useAuthStore();
  const userRole = user?.role?.toUpperCase();
  const isAdmin = isAuthenticated && userRole === 'ADMIN';

  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const slides = [
    // Slide 1: Professional Welcome Card
    {
      id: 'welcome',
      badge: 'OFFICIAL MERCHANT STUDIO',
      badgeIcon: ShieldCheck,
      badgeColor: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30',
      title: 'Welcome to OpenSlug Merchant Studio',
      highlight: 'One Link. All Your Products. Direct WhatsApp Orders.',
      description: 'Turn your catalog into a high-converting digital storefront in under 3 minutes. Customers browse your products and send pre-filled WhatsApp orders with 1 tap.',
      perks: [
        'Mobile-first responsive storefront for Instagram & TikTok bios',
        'Direct customer WhatsApp chat with pre-filled cart orders',
        'Automated digital receipts with multi-sig security'
      ],
      bgGradient: 'from-emerald-950/40 via-slate-900/60 to-slate-950/80',
      borderAccent: 'border-emerald-500/30',
      accentColor: 'text-emerald-400',
      heroVisual: (
        <div className="relative flex items-center justify-center">
          <OpenSlugLogo size="lg" useBag={true} showText={false} />
          <motion.div
            animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -inset-4 rounded-full bg-emerald-500/20 blur-xl pointer-events-none"
          />
        </div>
      )
    },

    // Slide 2: 3-Day Free Trial Card
    {
      id: 'trial',
      badge: '3-DAY UNLIMITED PRO TRIAL',
      badgeIcon: Gift,
      badgeColor: 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
      title: 'Start Your 3-Day Unlimited Pro Trial',
      highlight: '₦0 Today. Zero Setup Fees. Instant Store Activation.',
      description: 'Experience the full power of OpenSlug Pro completely free for 3 days. No credit card required. Upload unlimited products, customize your theme, and start taking verified orders.',
      perks: [
        'Unlimited product catalog with high-res image galleries',
        'Custom themes, free logo picker & banner customizer',
        'Zero platform transaction fees during your 3-day trial'
      ],
      bgGradient: 'from-amber-950/35 via-slate-900/60 to-slate-950/80',
      borderAccent: 'border-amber-500/30',
      accentColor: 'text-amber-400',
      heroVisual: (
        <div className="relative w-28 h-28 rounded-3xl bg-gradient-to-br from-amber-500/20 to-emerald-500/10 border-2 border-amber-500/40 flex flex-col items-center justify-center p-3 text-center shadow-lg">
          <Clock size={32} className="text-amber-400 mb-1 animate-pulse" />
          <span className="text-2xl font-black text-amber-400 leading-none">3 DAYS</span>
          <span className="text-[10px] font-black uppercase text-amber-300/80 tracking-wider mt-0.5">100% FREE</span>
        </div>
      )
    },

    // Slide 3: App Promo Flyer Banner Card
    {
      id: 'promo-flyer',
      badge: 'AUTO PROMO FLYER GENERATOR',
      badgeIcon: Megaphone,
      badgeColor: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border-cyan-500/30',
      title: 'Auto-Generate Your Store Promo Flyer',
      highlight: 'Viral WhatsApp Status & Instagram Story Banners in 1-Click.',
      description: 'Never pay a graphic designer again. OpenSlug instantly creates personalized, print-ready promo flyers embedded with your store QR code and WhatsApp direct order link.',
      perks: [
        '1-Click flyer download formatted for WhatsApp & Instagram Stories',
        'Scannable dynamic QR code leading straight to your catalog',
        'Print-ready tabletop counter cards for physical pop-ups'
      ],
      bgGradient: 'from-cyan-950/35 via-slate-900/60 to-slate-950/80',
      borderAccent: 'border-cyan-500/30',
      accentColor: 'text-cyan-400',
      heroVisual: (
        <div className="relative w-28 h-32 rounded-2xl bg-gradient-to-b from-slate-900 via-slate-950 to-black border-2 border-cyan-500/40 p-2 flex flex-col items-center justify-between shadow-xl">
          <div className="w-full flex items-center justify-between border-b border-cyan-500/20 pb-1">
            <span className="text-[8px] font-black text-cyan-400 uppercase tracking-tighter">OPENSLUG FLYER</span>
            <Sparkles size={10} className="text-cyan-400" />
          </div>
          <div className="w-14 h-14 bg-white rounded-lg p-1 flex items-center justify-center shadow-inner">
            <QrCode size={48} className="text-slate-900" />
          </div>
          <span className="text-[9px] font-black text-emerald-400">SCAN TO ORDER</span>
        </div>
      )
    }
  ];

  // Auto-play interval (pauses when user hovers)
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused, slides.length]);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);

  const active = slides[currentSlide];
  const BadgeIcon = active.badgeIcon;

  return (
    <div 
      className="w-full max-w-3xl mx-auto flex flex-col items-center"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* 3 Graphic Slide Cards Container */}
      <div className="relative w-full overflow-hidden rounded-3xl">
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, x: 25, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: -25, scale: 0.98 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className={`w-full p-6 sm:p-8 rounded-3xl bg-gradient-to-br ${active.bgGradient} border ${active.borderAccent} shadow-2xl backdrop-blur-xl relative overflow-hidden flex flex-col md:flex-row items-center gap-6 text-left min-h-[310px]`}
          >
            {/* Ambient Background Glow */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

            {/* Left: Graphic Visual Mockup */}
            <div className="shrink-0 flex items-center justify-center p-3 rounded-2xl bg-black/30 border border-white/10 shadow-inner">
              {active.heroVisual}
            </div>

            {/* Right: Content & Perks */}
            <div className="flex-1 min-w-0">
              {/* Category Badge */}
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-[11px] font-black uppercase tracking-wider mb-2.5 shadow-xs bg-black/40">
                <BadgeIcon size={13} className={active.accentColor} />
                <span className={active.accentColor}>{active.badge}</span>
              </div>

              {/* Title & Highlight */}
              <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-snug mb-1">
                {active.title}
              </h2>
              <p className={`text-xs sm:text-sm font-bold ${active.accentColor} mb-2.5`}>
                {active.highlight}
              </p>

              {/* Description */}
              <p className="text-xs text-slate-300 leading-relaxed mb-4">
                {active.description}
              </p>

              {/* Perks List */}
              <ul className="space-y-1.5">
                {active.perks.map((perk, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-xs text-slate-200 font-medium">
                    <CheckCircle2 size={13} className={`shrink-0 ${active.accentColor}`} />
                    <span className="truncate">{perk}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Carousel Arrow Controls */}
        <button
          type="button"
          onClick={prevSlide}
          className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center border border-white/10 backdrop-blur-md transition-all cursor-pointer z-10"
          aria-label="Previous Slide"
        >
          <ChevronLeft size={18} />
        </button>
        <button
          type="button"
          onClick={nextSlide}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center border border-white/10 backdrop-blur-md transition-all cursor-pointer z-10"
          aria-label="Next Slide"
        >
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Slide Pagination Dots */}
      <div className="flex items-center gap-2 mt-4 mb-6">
        {slides.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setCurrentSlide(idx)}
            className={`h-2 rounded-full transition-all cursor-pointer ${
              currentSlide === idx 
                ? 'w-7 bg-emerald-500' 
                : 'w-2 bg-slate-400/40 hover:bg-slate-400/80'
            }`}
            aria-label={`Go to slide ${idx + 1}`}
          />
        ))}
      </div>

      {/* Prominent Login / Signup Action Buttons below the 3 graphic slide cards */}
      <div className="w-full max-w-md flex flex-col sm:flex-row items-center justify-center gap-3">
        {isAuthenticated ? (
          <>
            <Link
              to="/seller/dashboard"
              className="w-full sm:w-1/2 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-sm shadow-lg hover:shadow-emerald-500/25 active:scale-95 transition-all cursor-pointer"
            >
              <Store size={17} />
              <span>Go to Seller Dashboard</span>
            </Link>
            {isAdmin ? (
              <Link
                to="/admin/dashboard"
                className="w-full sm:w-1/2 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-purple-700 hover:bg-purple-800 text-white font-black text-sm shadow-md active:scale-95 transition-all cursor-pointer"
              >
                <ShieldCheck size={17} />
                <span>Admin Hub</span>
              </Link>
            ) : (
              <Link
                to="/signup?role=seller"
                className="w-full sm:w-1/2 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-slate-900 hover:bg-black text-white border border-slate-700/80 font-black text-sm shadow-md active:scale-95 transition-all cursor-pointer"
              >
                <Store size={17} />
                <span>Open New Store</span>
              </Link>
            )}
          </>
        ) : (
          <>
            <Link
              to="/signup?role=seller"
              className="w-full sm:w-1/2 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-sm shadow-lg hover:shadow-emerald-500/25 active:scale-95 transition-all cursor-pointer"
            >
              <Store size={17} />
              <span>Open Free Store (Sign Up)</span>
            </Link>

            <Link
              to="/login"
              className="w-full sm:w-1/2 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-2xl bg-slate-900 hover:bg-black text-white border border-slate-700/80 font-black text-sm shadow-md active:scale-95 transition-all cursor-pointer"
            >
              <span>Seller Log In</span>
              <ArrowRight size={16} className="text-emerald-400" />
            </Link>
          </>
        )}
      </div>
    </div>
  );
}
