import React, { useRef, useState } from 'react';
import { Download, Check, Edit3, Eye, Sparkles, ExternalLink } from 'lucide-react';
import toast from 'react-hot-toast';

export default function GraphicBannerCard({
  banner,
  storeName,
  storeLogo,
  isCurrentlyActive,
  onApply,
  onCustomize
}) {
  const [isHovered, setIsHovered] = useState(false);

  // Theme color maps for graphic banner badges & overlays
  const themeStyles = {
    'fire-red': {
      gradient: 'from-red-950/80 via-black/40 to-transparent',
      badgeBg: 'bg-gradient-to-r from-red-600 to-amber-500 text-white',
      badgeBorder: 'border-amber-400',
      titleColor: 'text-amber-400',
      accentColor: 'text-red-400'
    },
    'amber-wood': {
      gradient: 'from-amber-950/85 via-black/40 to-transparent',
      badgeBg: 'bg-gradient-to-r from-amber-500 to-orange-600 text-white',
      badgeBorder: 'border-yellow-300',
      titleColor: 'text-yellow-400',
      accentColor: 'text-orange-400'
    },
    'sunset-orange': {
      gradient: 'from-orange-950/80 via-black/40 to-transparent',
      badgeBg: 'bg-gradient-to-r from-orange-500 to-rose-600 text-white',
      badgeBorder: 'border-orange-300',
      titleColor: 'text-orange-300',
      accentColor: 'text-rose-400'
    },
    'dark-gold': {
      gradient: 'from-yellow-950/85 via-black/50 to-transparent',
      badgeBg: 'bg-gradient-to-r from-yellow-500 to-amber-600 text-black font-black',
      badgeBorder: 'border-yellow-200',
      titleColor: 'text-yellow-300',
      accentColor: 'text-amber-300'
    },
    'cyber-neon': {
      gradient: 'from-purple-950/85 via-black/40 to-transparent',
      badgeBg: 'bg-gradient-to-r from-cyan-500 to-fuchsia-600 text-white',
      badgeBorder: 'border-cyan-300',
      titleColor: 'text-cyan-400',
      accentColor: 'text-fuchsia-400'
    },
    'emerald-fresh': {
      gradient: 'from-emerald-950/80 via-black/40 to-transparent',
      badgeBg: 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white',
      badgeBorder: 'border-emerald-300',
      titleColor: 'text-emerald-300',
      accentColor: 'text-teal-300'
    },
    'minimal-clean': {
      gradient: 'from-slate-950/85 via-black/40 to-transparent',
      badgeBg: 'bg-white text-slate-900 font-extrabold',
      badgeBorder: 'border-slate-300',
      titleColor: 'text-white',
      accentColor: 'text-slate-300'
    }
  };

  const style = themeStyles[banner.theme] || themeStyles['fire-red'];

  return (
    <div 
      className={`group relative bg-slate-900 rounded-2xl overflow-hidden border transition-all duration-300 ${
        isCurrentlyActive 
          ? 'border-emerald-500 ring-2 ring-emerald-500/50 shadow-[0_0_25px_rgba(16,185,129,0.25)]' 
          : 'border-slate-800 hover:border-orange-500/60 hover:shadow-2xl hover:shadow-orange-500/10'
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 2.66 : 1 Banner Aspect Ratio Graphic Canvas Box */}
      <div className="relative aspect-[2.66/1] w-full overflow-hidden bg-slate-950 select-none">
        {/* Background Image */}
        <img
          src={banner.localUrl}
          alt={banner.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          onError={(e) => {
            // Fallback to high-res online source if local file is missing
            e.target.src = 'https://images.unsplash.com/photo-1550547660-d9450f859349?auto=format&fit=crop&w=1200&h=450&q=80';
          }}
        />

        {/* Dynamic Graphic Overlay with Radial & Linear Vignettes */}
        <div className={`absolute inset-0 bg-gradient-to-r ${style.gradient}`} />
        <div className="absolute inset-0 bg-radial from-transparent via-black/20 to-black/70 pointer-events-none" />

        {/* Graphic Typography & Badges Overlay (Like the Freepik/Magnific Screenshot) */}
        <div className="absolute inset-0 p-3.5 sm:p-5 flex flex-col justify-between pointer-events-none">
          {/* Top Bar: Brand tag & Promo Badge */}
          <div className="flex items-start justify-between gap-2">
            <div className="bg-black/60 backdrop-blur-md border border-white/10 px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase tracking-widest text-slate-200">
              {storeName || 'YOUR STORE'}
            </div>

            {/* Discount Starburst / Circular Badge */}
            <div className={`px-3 py-1 rounded-full text-xs font-black shadow-lg border ${style.badgeBg} ${style.badgeBorder} tracking-wider animate-pulse`}>
              {banner.badge}
            </div>
          </div>

          {/* Center / Left Headline */}
          <div className="max-w-[70%] space-y-1">
            <h4 className="text-sm sm:text-lg md:text-xl font-black text-white tracking-tight uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.9)] leading-tight">
              {banner.headline}
            </h4>
            <p className="text-[10px] sm:text-xs text-slate-200 font-medium line-clamp-1 drop-shadow-md">
              {banner.subtitle}
            </p>
          </div>

          {/* Bottom Bar: CTA & Website / Delivery tag */}
          <div className="flex items-center justify-between text-[10px] pt-1 border-t border-white/15">
            <div className="flex items-center gap-1.5 font-bold text-slate-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              <span>{banner.cta}</span>
              <span className="text-slate-500">•</span>
              <span className="text-amber-400">Limited Offer</span>
            </div>

            <div className="bg-black/50 px-2 py-0.5 rounded text-[9px] text-slate-300 font-mono">
              ★ 4.9 RATED
            </div>
          </div>
        </div>

        {/* Hover Action Overlay */}
        <div className="absolute inset-0 bg-black/75 backdrop-blur-xs opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-4">
          <button
            onClick={() => onCustomize(banner)}
            className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-md"
          >
            <Edit3 size={14} /> Customize
          </button>

          <button
            onClick={() => onApply(banner.localUrl, banner)}
            className="px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all shadow-lg shadow-orange-500/30 scale-100 hover:scale-105"
          >
            <Check size={14} /> Select as Banner
          </button>

          <a
            href={banner.localUrl}
            download={`${banner.id}.jpg`}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl text-xs transition-colors"
            title="Download banner image file"
          >
            <Download size={15} />
          </a>
        </div>
      </div>

      {/* Card Info Footer */}
      <div className="p-3.5 flex items-center justify-between gap-3 bg-slate-900">
        <div>
          <h5 className="font-bold text-xs sm:text-sm text-slate-100 line-clamp-1">{banner.title}</h5>
          <div className="flex items-center gap-1.5 mt-1">
            <span className="text-[10px] font-bold text-orange-400 bg-orange-500/10 border border-orange-500/20 px-2 py-0.5 rounded">
              {banner.category.toUpperCase()}
            </span>
            <span className="text-[10px] text-slate-400">1200 x 450 Graphic</span>
          </div>
        </div>

        <button
          onClick={() => onApply(banner.localUrl, banner)}
          className="shrink-0 px-3 py-1.5 bg-orange-600/20 hover:bg-orange-600 text-orange-400 hover:text-white border border-orange-500/30 rounded-xl text-xs font-bold transition-all flex items-center gap-1"
        >
          <Check size={13} /> Select
        </button>
      </div>
    </div>
  );
}
