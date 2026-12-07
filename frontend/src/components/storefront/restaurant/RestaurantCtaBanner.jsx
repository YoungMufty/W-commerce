import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ShoppingBag, MessageCircle, Sparkles } from 'lucide-react';

const RestaurantCtaBanner = ({
  storeName = 'RESHT',
  onExploreMenu,
  onOpenWhatsApp,
  phone = '2348000000000',
  themeColor = '#f34761',
  isDark = true
}) => {
  const cleanPhone = (phone || '2348000000000').replace(/\D/g, '');

  const handleWhatsApp = () => {
    if (onOpenWhatsApp) {
      onOpenWhatsApp();
    } else {
      const msg = encodeURIComponent(`Hello ${storeName}! 👋 I would like to place a food order from your menu.`);
      window.open(`https://wa.me/${cleanPhone}?text=${msg}`, '_blank');
    }
  };

  return (
    <section className="relative w-full py-10 md:py-14 my-6">
      <div className="max-w-5xl mx-auto px-4">
        <div className="relative rounded-[2.5rem] overflow-hidden p-8 sm:p-12 md:p-16 text-center bg-gradient-to-br from-[#222827] via-[#1a1f1f] to-[#151919] border border-white/10 shadow-[0_25px_60px_rgba(0,0,0,0.6)]">
          
          {/* Ambient Glows */}
          <div className="absolute top-0 left-1/4 w-72 h-72 bg-[#f34761]/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 right-1/4 w-72 h-72 bg-[#e7854c]/15 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 max-w-2xl mx-auto space-y-4">
            <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#ff647b]">
              <Sparkles size={13} className="text-[#f34761]" />
              <span>Fast & Fresh Kitchen</span>
            </div>

            <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight leading-tight">
              Delicious Food is Just <span className="font-serif italic font-normal text-[#ff647b]">One Click</span> Away
            </h2>

            <p className="text-sm sm:text-base text-gray-300 max-w-lg mx-auto leading-relaxed">
              Craving artisan pizza, hand-rolled pasta, or juicy smash burgers? We prepare every dish fresh to order.
            </p>

            <div className="flex items-center justify-center gap-3.5 flex-wrap pt-4">
              <button
                type="button"
                onClick={handleWhatsApp}
                className="px-6 py-3.5 rounded-xl font-black text-xs uppercase tracking-wider bg-[#f34761] hover:bg-[#ff647b] text-white flex items-center gap-2 shadow-[0_12px_30px_rgba(243,71,97,0.35)] transition-all hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
              >
                <MessageCircle size={16} />
                <span>Order on WhatsApp Now</span>
              </button>

              <button
                type="button"
                onClick={onExploreMenu}
                className="px-6 py-3.5 rounded-xl font-black text-xs uppercase tracking-wider bg-white/10 hover:bg-white/15 text-white border border-white/15 flex items-center gap-2 transition-all hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
              >
                <span>Browse Menu</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default RestaurantCtaBanner;
