import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { RESTAURANT_CATEGORIES } from './restaurantFoodData';

const RestaurantCategoryNav = ({
  categories = RESTAURANT_CATEGORIES,
  selectedCategory = 'all',
  onSelectCategory,
  themeColor = '#f34761',
  isDark = true
}) => {
  const scrollContainerRef = useRef(null);

  const scroll = (direction) => {
    if (scrollContainerRef.current) {
      const scrollAmount = direction === 'left' ? -260 : 260;
      scrollContainerRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <section className="relative w-full py-6 md:py-8">
      {/* Header with Title and Scroll Controls */}
      <div className="flex items-end justify-between mb-8 px-1">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#ff647b] mb-1.5">
            <Sparkles size={12} className="text-[#f34761] animate-pulse" />
            <span>Curated Categories</span>
          </div>
          <h3 className={`text-2xl md:text-3xl font-extrabold tracking-tight ${isDark ? 'text-[#f7f4ef]' : 'text-gray-900'}`}>
            Explore by <span className="font-serif italic font-normal text-[#ff647b]">Specialty</span>
          </h3>
        </div>

        {/* Scroll Arrows */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => scroll('left')}
            aria-label="Scroll categories left"
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
              isDark 
                ? 'bg-white/5 hover:bg-white/10 text-white/80 border border-white/10' 
                : 'bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-200'
            }`}
          >
            <ChevronLeft size={18} />
          </button>
          <button
            type="button"
            onClick={() => scroll('right')}
            aria-label="Scroll categories right"
            className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
              isDark 
                ? 'bg-white/5 hover:bg-white/10 text-white/80 border border-white/10' 
                : 'bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-200'
            }`}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      {/* Horizontal Scrollable Carousel of Circular Gemini Category Cards */}
      <div
        ref={scrollContainerRef}
        className="flex items-stretch gap-4 md:gap-5 overflow-x-auto no-scrollbar pt-7 pb-4 px-2 snap-x snap-mandatory"
        style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
      >
        {categories.map((cat) => {
          const isSelected = selectedCategory === cat.id;

          return (
            <motion.button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory && onSelectCategory(cat.id)}
              whileHover={{ y: -6 }}
              whileTap={{ scale: 0.97 }}
              className={`relative flex-shrink-0 w-36 sm:w-40 snap-start text-left rounded-2xl p-3.5 pt-0 transition-all duration-300 group cursor-pointer ${
                isSelected
                  ? 'bg-gradient-to-b from-[#f34761]/25 via-white/[0.07] to-white/[0.03] border-2 border-[#f34761] shadow-[0_12px_30px_rgba(243,71,97,0.28)]'
                  : isDark
                  ? 'bg-gradient-to-b from-white/[0.06] to-white/[0.02] border border-white/10 hover:border-[#f34761]/50 hover:shadow-[0_10px_25px_rgba(0,0,0,0.4)]'
                  : 'bg-white border border-gray-200 hover:border-[#f34761]/50 hover:shadow-lg'
              }`}
            >
              {/* Gemini Circular Food Avatar Floating on Top */}
              <div className="relative -mt-6 mx-auto w-20 h-20 sm:w-22 sm:h-22 mb-3">
                {/* Gemini Pulsing / Glowing Radial Halo for Selected State */}
                <div
                  className={`absolute -inset-1 rounded-full transition-opacity duration-300 ${
                    isSelected
                      ? 'opacity-100 blur-sm bg-gradient-to-tr from-[#f34761] via-[#f3c16b] to-[#ff647b]'
                      : 'opacity-0 group-hover:opacity-40 blur-xs bg-[#f34761]'
                  }`}
                />

                {/* Circular Image Container */}
                <div
                  className={`relative w-full h-full rounded-full overflow-hidden border-[3.5px] transition-transform duration-300 group-hover:scale-105 ${
                    isSelected
                      ? 'border-[#f34761] ring-2 ring-white/30'
                      : isDark
                      ? 'border-[#222827]'
                      : 'border-white shadow-md'
                  }`}
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover object-center group-hover:rotate-3 transition-transform duration-500"
                    loading="lazy"
                  />
                </div>

                {/* Category Emoji Badge */}
                <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#1e2424] border border-white/15 flex items-center justify-center text-xs shadow-md">
                  {cat.icon}
                </div>
              </div>

              {/* Title & Count */}
              <div className="text-center">
                <div
                  className={`font-bold text-sm tracking-tight truncate ${
                    isSelected
                      ? 'text-[#ff647b]'
                      : isDark
                      ? 'text-white group-hover:text-[#ff647b]'
                      : 'text-gray-900 group-hover:text-[#f34761]'
                  }`}
                >
                  {cat.name}
                </div>
                <div className="text-[11px] text-gray-400 mt-0.5">
                  {cat.count} items
                </div>
              </div>

              {/* Explore indicator */}
              <div className="mt-3 pt-2 border-t border-white/5 flex items-center justify-center gap-1 text-[10px] font-semibold text-gray-400 group-hover:text-[#ff647b] transition-colors">
                <span>{isSelected ? 'Selected' : 'Explore'}</span>
                <span className="group-hover:translate-x-0.5 transition-transform">→</span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </section>
  );
};

export default RestaurantCategoryNav;
