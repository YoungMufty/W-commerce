import React from 'react';
import { motion } from 'framer-motion';
import { Star, ArrowRight, ShieldCheck, Clock, Flame, Sparkles } from 'lucide-react';

const RestaurantHeroSpecials = ({
  storeName = 'RESHT',
  onExploreMenu,
  onOpenWhatsApp,
  phone = '2348000000000',
  themeColor = '#f34761',
  isDark = true,
  rating,
  totalReviews,
  store
}) => {
  const cleanPhone = (phone || '2348000000000').replace(/\D/g, '');

  const handleWhatsApp = () => {
    if (onOpenWhatsApp) {
      onOpenWhatsApp();
    } else {
      const msg = encodeURIComponent(`Hello ${storeName}! 👋 I am browsing your restaurant menu and would like to order.`);
      window.open(`https://wa.me/${cleanPhone}?text=${msg}`, '_blank');
    }
  };

  return (
    <section className="relative w-full py-8 md:py-16 overflow-hidden">
      {/* Background Radial Glow Spots matching RESHT style */}
      <div className="absolute top-1/4 -left-20 w-80 h-80 bg-[#f34761]/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-1/3 -right-20 w-96 h-96 bg-[#e7854c]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          
          {/* Left Column: Hero Copy */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            
            {/* Eyebrow */}
            <motion.div
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-[11px] font-extrabold uppercase tracking-[0.2em] bg-[#f34761]/15 text-[#ff647b] border border-[#f34761]/30"
            >
              <Sparkles size={13} className="text-[#f34761]" />
              <span>Artisanal Taste • Handcrafted Daily</span>
            </motion.div>

            {/* Title with Playfair Display italic word */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className={`text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] ${
                isDark ? 'text-[#f7f4ef]' : 'text-gray-900'
              }`}
            >
              Savor Every Bite of{' '}
              <span className="font-serif italic font-normal text-[#ff647b]">
                Artisanal
              </span>{' '}
              Cuisine
            </motion.h1>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className={`text-sm sm:text-base max-w-xl mx-auto lg:mx-0 leading-relaxed ${
                isDark ? 'text-gray-300' : 'text-gray-600'
              }`}
            >
              Fresh heritage recipes, slow-simmered sauces, and authentic open-flame cooking.
              Order straight to your door or reserve an unforgettable dining experience in seconds.
            </motion.p>

            {/* CTA Buttons */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex items-center justify-center lg:justify-start gap-3.5 flex-wrap pt-2"
            >
              <button
                type="button"
                onClick={onExploreMenu}
                className="px-6 py-3.5 rounded-xl font-black text-xs uppercase tracking-wider bg-[#f34761] hover:bg-[#ff647b] text-white flex items-center gap-2 shadow-[0_12px_28px_rgba(243,71,97,0.35)] transition-all hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
              >
                <span>Explore Full Menu</span>
                <ArrowRight size={15} />
              </button>

              <button
                type="button"
                onClick={handleWhatsApp}
                className={`px-6 py-3.5 rounded-xl font-black text-xs uppercase tracking-wider border transition-all hover:-translate-y-0.5 active:translate-y-0 flex items-center gap-2 cursor-pointer ${
                  isDark
                    ? 'bg-white/5 hover:bg-white/10 text-white border-white/15'
                    : 'bg-white hover:bg-gray-100 text-gray-800 border-gray-300 shadow-sm'
                }`}
              >
                <span>💬 Order on WhatsApp</span>
              </button>
            </motion.div>

            {/* Value Props Checkmarks */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="pt-4 flex items-center justify-center lg:justify-start gap-5 sm:gap-7 text-xs font-semibold text-gray-400 flex-wrap"
            >
              <div className="flex items-center gap-1.5">
                <span className="text-[#ff647b] font-bold">✓</span>
                <span>100% Fresh Daily</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[#ff647b] font-bold">✓</span>
                <span>Under 30 Min Delivery</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[#ff647b] font-bold">✓</span>
                <span>Top Rated Kitchen</span>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Circular Floating Food Visuals (from RESHT template) */}
          <div className="lg:col-span-5 relative flex items-center justify-center min-h-[380px] sm:min-h-[460px]">
            
            {/* Glowing Orb Behind Plates */}
            <div className="absolute w-72 h-72 sm:w-80 sm:h-80 rounded-full bg-gradient-to-tr from-[#f34761]/35 to-[#e7854c]/30 blur-2xl pointer-events-none" />

            {/* Main Floating Dish Circle (Burger / Pizza) */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="relative w-64 h-64 sm:w-80 sm:h-80 rounded-full overflow-hidden border-[6px] border-white/10 shadow-[0_30px_70px_rgba(0,0,0,0.6)] z-10"
            >
              <img
                src="https://images.unsplash.com/photo-1574071318508-1cdbab80d002?auto=format&fit=crop&w=700&q=80"
                alt="Signature Dish"
                className="w-full h-full object-cover object-center"
              />
            </motion.div>

            {/* Small Floating Dish Circle (Top Left) */}
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
              className="absolute -top-2 left-2 sm:top-2 sm:left-4 w-28 h-28 sm:w-36 sm:h-36 rounded-full overflow-hidden border-[4px] border-[#151919] shadow-2xl z-20"
            >
              <img
                src="https://images.unsplash.com/photo-1621996346565-e3d5d6281699?auto=format&fit=crop&w=400&q=80"
                alt="Handcrafted Pasta"
                className="w-full h-full object-cover object-center"
              />
            </motion.div>

            {/* Small Floating Dish Circle (Bottom Right) */}
            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
              className="absolute -bottom-4 right-2 sm:bottom-0 sm:right-4 w-32 h-32 sm:w-40 sm:h-40 rounded-full overflow-hidden border-[5px] border-[#151919] shadow-2xl z-20"
            >
              <img
                src="https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=400&q=80"
                alt="Wagyu Smash Burger"
                className="w-full h-full object-cover object-center"
              />
            </motion.div>

            {/* Floating Quality / Rating Card */}
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="absolute top-4 right-0 sm:top-6 sm:-right-4 z-30 bg-[#1e2424]/95 backdrop-blur-xl border border-white/15 px-3.5 py-2.5 rounded-2xl shadow-[0_15px_30px_rgba(0,0,0,0.6)] text-left"
            >
              {(totalReviews || store?.totalReviews) > 0 ? (
                <>
                  <div className="flex items-center gap-1 text-[#f3c16b] text-xs">
                    {'★'.repeat(Math.min(5, Math.round(Number(rating || store?.averageRating || 5))))}
                  </div>
                  <div className="text-sm font-extrabold text-white mt-0.5 tracking-tight">
                    {Number(rating || store?.averageRating || 5).toFixed(1)} / 5.0
                  </div>
                  <div className="text-[10px] text-gray-400">
                    From {totalReviews || store?.totalReviews} verified {((totalReviews || store?.totalReviews) === 1) ? 'review' : 'reviews'}
                  </div>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-1 text-[#ff647b] text-xs font-bold">
                    <Sparkles size={12} />
                    <span>Kitchen Quality</span>
                  </div>
                  <div className="text-sm font-extrabold text-white mt-0.5 tracking-tight">
                    Artisanal Fresh
                  </div>
                  <div className="text-[10px] text-gray-400">
                    Handcrafted Daily
                  </div>
                </>
              )}
            </motion.div>

          </div>

        </div>
      </div>
    </section>
  );
};

export default RestaurantHeroSpecials;
