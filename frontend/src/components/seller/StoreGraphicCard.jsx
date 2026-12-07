import React from 'react';
import QRCode from 'react-qr-code';
import { 
  ShieldCheck, Zap, Headphones, Star, Truck, Award, 
  ExternalLink, ShoppingBag, Globe, Phone, Heart, Utensils
} from 'lucide-react';

/**
 * Trust icon resolver
 */
function renderTrustIcon(iconName, color = '#fbbf24') {
  const props = { size: 16, strokeWidth: 2.2, style: { color } };
  switch (iconName) {
    case 'shield': return <ShieldCheck {...props} />;
    case 'zap': return <Zap {...props} />;
    case 'headphones': return <Headphones {...props} />;
    case 'star': return <Star {...props} />;
    case 'truck': return <Truck {...props} />;
    case 'chef': return <Utensils {...props} />;
    default: return <Award {...props} />;
  }
}

/**
 * StoreGraphicCard
 * Live 1:1 social card preview component matching real-world marketing flyers.
 */
export default function StoreGraphicCard({
  storeName = 'World-Commerce',
  storeTagline = 'Delicious Food, Great Service!',
  headline = 'Your One-Stop Online Store',
  subheadline = 'for Quality Products & Personal Chef Services',
  pitch = 'Shop • Order • Enjoy',
  promoBadge = 'UP TO 50% OFF',
  storeUrl = 'https://world-commerce.com',
  storePhone = '+234 800 000 0000',
  logoUrl = null,
  customBannerUrl = null,
  template,
  shelfProducts = null,
  shelfCount = 5,
  qrId = 'store-flyer-qr-svg',
  scale = 1
}) {
  const currentTemplate = template || {};
  const themeColor = currentTemplate.themeColor || '#e11d48';
  const accentColor = currentTemplate.accentColor || '#fbbf24';
  const bgUrl = customBannerUrl || currentTemplate.bgUrl || '/flyers/flyer-food-chef-1.jpg';
  
  // Resolve shelf products (4, 5, or 6 items)
  const resolvedShelf = (shelfProducts && shelfProducts.length > 0)
    ? shelfProducts.slice(0, shelfCount || 5)
    : (currentTemplate.categories || []).slice(0, shelfCount || 5);

  const trustBadges = currentTemplate.trustBadges || [
    { icon: 'shield', label: 'Secure Shopping' },
    { icon: 'zap', label: 'Fast Delivery' },
    { icon: 'headphones', label: '24/7 Support' },
    { icon: 'star', label: 'Premium Quality' }
  ];
  const tagline = currentTemplate.tagline || 'Your Satisfaction, Our Priority!';

  // Clean formatted store URL for display
  const displayUrl = storeUrl ? storeUrl.replace(/^https?:\/\//, '').replace(/\/$/, '') : 'world-commerce.com';

  // Dynamic grid column class based on product count
  const count = resolvedShelf.length;
  const gridColClass = count === 4 
    ? 'grid-cols-4' 
    : count === 6 
      ? 'grid-cols-6' 
      : 'grid-cols-5';

  return (
    <div 
      className="relative w-full aspect-square max-w-[620px] mx-auto rounded-3xl overflow-hidden shadow-2xl border border-white/10 select-none bg-black text-white flex flex-col justify-between"
      style={{
        boxShadow: `0 25px 50px -12px rgba(0, 0, 0, 0.9), 0 0 40px ${themeColor}22`
      }}
    >
      {/* Background Graphic Layer */}
      <div className="absolute inset-0 z-0">
        <img 
          src={bgUrl} 
          alt="Flyer Background" 
          className="w-full h-full object-cover object-center"
          onError={(e) => {
            e.target.src = currentTemplate.fallbackHero || 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&h=1200&q=80';
          }}
        />
        {/* Subtle dynamic overlays to enhance typography contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/70 pointer-events-none" />
      </div>

      {/* TOP HEADER SECTION */}
      <div className="relative z-10 px-5 pt-4 flex items-start justify-between">
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-white flex items-center justify-center p-1 shadow-lg border border-white/20 overflow-hidden shrink-0">
            {logoUrl ? (
              <img 
                src={logoUrl} 
                alt={storeName} 
                className="w-full h-full object-contain"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
            ) : (
              <ShoppingBag className="w-6 h-6 text-red-600" />
            )}
          </div>
          <div className="flex flex-col">
            <span className="font-black text-base sm:text-lg tracking-tight leading-tight text-white drop-shadow-md truncate max-w-[180px] sm:max-w-[240px]">
              {storeName}
            </span>
            <span className="text-[10px] sm:text-xs text-white/80 font-medium">
              Shop Smart. Live Better.
            </span>
          </div>
        </div>

        {/* Script Top Callout */}
        <div className="text-right">
          <span 
            className="text-xs sm:text-sm font-bold italic tracking-wide drop-shadow-lg"
            style={{ color: accentColor, fontFamily: 'Georgia, serif' }}
          >
            {storeTagline}
          </span>
        </div>
      </div>

      {/* HERO MIDDLE SECTION (Headline + Interactive QR Box) */}
      <div className="relative z-10 px-5 py-2 flex items-center justify-between gap-3">
        {/* Left Side: Pitch & Headlines */}
        <div className="flex-1 max-w-[58%] flex flex-col justify-center">
          <span className="text-xs sm:text-sm font-semibold tracking-wide text-white/90 drop-shadow">
            Your One-Stop
          </span>
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold leading-tight tracking-tight drop-shadow-md">
            Online <span style={{ color: themeColor }}>Store</span>
          </h2>
          <p className="text-[10px] sm:text-xs text-white/80 font-medium mt-1 line-clamp-2 leading-relaxed drop-shadow">
            {subheadline}
          </p>

          <div className="mt-2.5 flex items-center gap-2">
            <span 
              className="text-xs sm:text-sm italic font-bold tracking-wider drop-shadow"
              style={{ color: accentColor, fontFamily: 'Georgia, serif' }}
            >
              {pitch}
            </span>
          </div>

          {/* Discount Badge Pill */}
          {promoBadge && (
            <div className="mt-2.5 inline-flex items-center gap-1.5 self-start bg-gradient-to-r from-red-600 to-amber-500 text-white px-3 py-1 rounded-full text-[10px] sm:text-xs font-black shadow-lg border border-amber-300/40 animate-pulse">
              <span>🔥</span>
              <span>{promoBadge}</span>
            </div>
          )}
        </div>

        {/* Right Side: QR Code Card Plate - 100% Intact & Clickable */}
        <div className="shrink-0 flex flex-col items-center">
          <div 
            onClick={(e) => {
              e.stopPropagation();
              if (typeof window !== 'undefined' && storeUrl) {
                window.open(storeUrl, '_blank', 'noopener,noreferrer');
              }
            }}
            className="bg-white rounded-2xl p-2.5 sm:p-3 shadow-2xl border-2 border-red-500 flex flex-col items-center max-w-[130px] sm:max-w-[155px] cursor-pointer group hover:border-amber-400 hover:shadow-red-500/30 transition-all"
            title="Scan or Click to visit live store"
          >
            {/* QR Header Banner */}
            <div className="bg-red-600 text-white w-full py-1 px-1 rounded-lg text-center text-[9px] sm:text-[10px] font-black tracking-wider uppercase mb-1.5 shadow-inner group-hover:bg-red-500 transition-colors">
              Scan QR Code<br/><span className="text-[7.5px] sm:text-[8px] font-bold opacity-90">to Visit Store</span>
            </div>

            {/* QR Code Graphic (Crisp Quiet Zone, Level Q for 100% camera scanning) */}
            <div className="bg-white p-1 rounded-lg block group-hover:scale-105 transition-transform">
              <QRCode
                id={qrId}
                value={storeUrl}
                size={96}
                level="Q"
                style={{ height: "auto", maxWidth: "100%", width: "100%", display: "block" }}
              />
            </div>

            {/* Shop Now Button Badge - Directly Clickable */}
            <div
              className="mt-2 w-full bg-gradient-to-r from-red-600 to-red-700 group-hover:from-red-500 group-hover:to-red-600 text-white rounded-lg py-1 text-center font-black text-[9px] sm:text-[10px] flex items-center justify-center gap-1 shadow-md transition-all active:scale-95"
            >
              <ShoppingBag size={10} />
              <span>Shop Now</span>
              <ExternalLink size={8} className="opacity-80" />
            </div>
          </div>
        </div>
      </div>

      {/* TRUST BADGES ROW */}
      <div className="relative z-10 px-5 my-1">
        <div className="bg-black/80 backdrop-blur-md border border-white/10 rounded-2xl py-2 px-3 flex items-center justify-around shadow-xl">
          {trustBadges.map((tb, idx) => (
            <div key={idx} className="flex items-center gap-1.5 text-white/90">
              <div className="text-amber-400">
                {renderTrustIcon(tb.icon, accentColor)}
              </div>
              <span className="text-[9px] sm:text-[11px] font-bold tracking-tight">
                {tb.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* PRODUCTS & SERVICES SHELF TRAY (4-5 Products or more) */}
      <div className="relative z-10 px-5 my-1">
        <div className="flex items-center justify-between mb-1.5">
          <div className="inline-flex items-center gap-1 bg-red-600 text-white px-3 py-0.5 rounded-md text-[9px] sm:text-[11px] font-black uppercase tracking-wider shadow">
            <span>Our Products & Services</span>
          </div>

          <a 
            href={storeUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              e.stopPropagation();
              if (typeof window !== 'undefined' && storeUrl) {
                window.open(storeUrl, '_blank', 'noopener,noreferrer');
              }
            }}
            className="bg-red-600/90 hover:bg-red-600 text-white px-2.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-bold shadow-md flex items-center gap-1 transition-all cursor-pointer"
          >
            <span>Visit Store Today!</span>
            <ExternalLink size={9} />
          </a>
        </div>

        {/* Dynamic Product Mini-Cards */}
        <div className={`grid ${gridColClass} gap-1.5 sm:gap-2`}>
          {resolvedShelf.map((prod, idx) => {
            const imgUrl = prod.imageUrl || prod.coverUrl || prod.img || prod.url || (prod.images && prod.images[0]?.url);
            const title = prod.title || prod.name || `Item ${idx + 1}`;
            const price = prod.price;

            return (
              <div 
                key={idx}
                className="bg-zinc-900/90 border border-white/10 rounded-xl p-1 flex flex-col items-center text-center shadow-lg group hover:border-amber-400 transition-all"
              >
                <div className="w-full aspect-square rounded-lg overflow-hidden bg-black/40 mb-1 relative">
                  <img 
                    src={imgUrl} 
                    alt={title} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=120&h=120&fit=crop';
                    }}
                  />
                  {price !== undefined && price !== null && (
                    <span className="absolute bottom-0.5 right-0.5 bg-black/85 backdrop-blur-xs text-[7px] sm:text-[8px] font-black text-amber-300 px-1 rounded">
                      ₦{Number(price).toLocaleString()}
                    </span>
                  )}
                </div>
                <span className="text-[7.5px] sm:text-[9px] font-bold text-white/90 truncate w-full" title={title}>
                  {title}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* BOTTOM FOOTER SECTION (Intact Clickable Store Link) */}
      <div className="relative z-10 bg-black/90 border-t border-white/10 px-5 py-2.5 flex items-center justify-between text-[9px] sm:text-[11px]">
        {/* Domain URL - Clickable */}
        <a 
          href={storeUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => {
            e.stopPropagation();
            if (typeof window !== 'undefined' && storeUrl) {
              window.open(storeUrl, '_blank', 'noopener,noreferrer');
            }
          }}
          className="flex items-center gap-1.5 text-white/90 hover:text-amber-300 font-semibold transition-colors cursor-pointer group"
          title={`Visit ${storeUrl}`}
        >
          <Globe size={11} className="text-amber-400 shrink-0 group-hover:scale-110 transition-transform" />
          <span className="truncate max-w-[130px] sm:max-w-[200px] group-hover:underline">
            {displayUrl}
          </span>
          <ExternalLink size={9} className="opacity-70 group-hover:opacity-100" />
        </a>

        {/* Social Media Pills */}
        <div className="flex items-center gap-1 sm:gap-1.5">
          <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#1877F2] text-white flex items-center justify-center font-bold text-[8px] sm:text-[9px]">f</span>
          <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-gradient-to-tr from-amber-500 via-rose-500 to-purple-600 text-white flex items-center justify-center font-bold text-[8px] sm:text-[9px]">ig</span>
          <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-black border border-white/30 text-white flex items-center justify-center font-bold text-[8px] sm:text-[9px]">𝕏</span>
          <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#25D366] text-white flex items-center justify-center font-bold text-[8px] sm:text-[9px]">wa</span>
        </div>

        {/* Satisfaction Slogan */}
        <div className="text-right text-[8px] sm:text-[10px] text-white/70 italic font-semibold">
          {tagline}
        </div>
      </div>
    </div>
  );
}
