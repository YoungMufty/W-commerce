import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Star, Plus, Heart, ShoppingBag, Flame, Sparkles } from 'lucide-react';
import { RESTAURANT_CATEGORIES, SIGNATURE_DISHES } from './restaurantFoodData';

const RestaurantMenuSection = ({
  foods = SIGNATURE_DISHES,
  selectedCategory = 'all',
  onSelectCategory,
  onOpenFoodModal,
  onAddToCart,
  themeColor = '#f34761',
  isDark = true
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState({});

  const toggleFavorite = (e, foodId) => {
    e.stopPropagation();
    setFavorites(prev => ({ ...prev, [foodId]: !prev[foodId] }));
  };

  const handleCardClick = (food) => {
    if (onOpenFoodModal) {
      onOpenFoodModal(food);
    }
  };

  const handleAddClick = (e, food) => {
    e.stopPropagation();
    if (onAddToCart) {
      onAddToCart(e, food.originalProduct || food);
    }
  };

  // Filter foods by selectedCategory and search query
  const filteredFoods = useMemo(() => {
    return foods.filter(food => {
      const matchesCategory = selectedCategory === 'all' || 
        food.category?.toLowerCase() === selectedCategory.toLowerCase();
      
      const query = searchQuery.trim().toLowerCase();
      if (!query) return matchesCategory;

      const titleMatch = food.title?.toLowerCase().includes(query);
      const descMatch = food.description?.toLowerCase().includes(query);
      const ingredMatch = food.ingredients?.some(i => i.toLowerCase().includes(query));

      return matchesCategory && (titleMatch || descMatch || ingredMatch);
    });
  }, [foods, selectedCategory, searchQuery]);

  return (
    <section className="relative w-full py-8 md:py-12" id="restaurant-menu">
      {/* Title & Section Eyebrow */}
      <div className="text-center max-w-2xl mx-auto mb-10 px-4">
        <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#ff647b] mb-3">
          <Sparkles size={13} className="text-[#f34761]" />
          <span>Full Menu & Specials</span>
        </div>
        <h2 className={`text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight ${isDark ? 'text-[#f7f4ef]' : 'text-gray-900'}`}>
          Crafted with <span className="font-serif italic font-normal text-[#ff647b]">Passion</span> & Freshness
        </h2>
        <p className={`mt-3 text-sm leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
          Every dish is prepared to order by our master chefs using authentic heritage techniques and seasonal ingredients.
        </p>
      </div>

      {/* Search Input & Category Filter Pills */}
      <div className="max-w-4xl mx-auto mb-10 px-2 space-y-5">
        {/* Search Input */}
        <div className="relative max-w-xl mx-auto">
          <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-400">
            <Search size={18} />
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search pizza, pasta, ingredients, wagyu..."
            className={`w-full pl-11 pr-11 py-3.5 rounded-full text-sm font-medium transition-all outline-none ${
              isDark
                ? 'bg-[#1e2424]/90 text-white placeholder-gray-500 border border-white/10 focus:border-[#f34761] focus:ring-2 focus:ring-[#f34761]/20 shadow-inner'
                : 'bg-gray-50 text-gray-900 placeholder-gray-400 border border-gray-200 focus:border-[#f34761] focus:ring-2 focus:ring-[#f34761]/20'
            }`}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-white"
            >
              <X size={16} />
            </button>
          )}
        </div>

        {/* Filter Pills */}
        <div className="flex items-center justify-center gap-2 flex-wrap pt-2">
          {RESTAURANT_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory && onSelectCategory(cat.id)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all duration-200 cursor-pointer flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-[#f34761] text-white shadow-[0_8px_20px_rgba(243,71,97,0.35)] scale-105'
                    : isDark
                    ? 'bg-white/5 hover:bg-white/10 text-gray-300 border border-white/10 hover:border-white/20'
                    : 'bg-gray-100 hover:bg-gray-200 text-gray-700 border border-gray-200'
                }`}
              >
                <span>{cat.icon}</span>
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Dishes Count / Search Summary */}
      <div className="flex items-center justify-between max-w-6xl mx-auto px-4 mb-6 text-xs text-gray-400">
        <div>
          Showing <span className="font-bold text-white">{filteredFoods.length}</span> dishes
          {searchQuery && <span> matching "<span className="text-[#ff647b]">{searchQuery}</span>"</span>}
        </div>
        <div className="hidden sm:flex items-center gap-2 text-[11px]">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Kitchen Active • Handcrafted to Order</span>
        </div>
      </div>

      {/* Food Cards Grid */}
      {filteredFoods.length === 0 ? (
        <div className="text-center py-16 px-4">
          <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white/5 flex items-center justify-center text-3xl">
            🍽️
          </div>
          <h4 className="text-lg font-bold text-white mb-1">No dishes found</h4>
          <p className="text-sm text-gray-400 max-w-sm mx-auto mb-4">
            We couldn't find any dish matching your search. Try resetting your search or exploring other categories.
          </p>
          <button
            type="button"
            onClick={() => { setSearchQuery(''); onSelectCategory && onSelectCategory('all'); }}
            className="px-5 py-2.5 rounded-full text-xs font-bold bg-[#f34761] text-white hover:bg-[#ff647b] transition-colors"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 md:gap-6 max-w-6xl mx-auto px-3 sm:px-4">
          <AnimatePresence mode="popLayout">
            {filteredFoods.map((dish, index) => {
              const isFav = Boolean(favorites[dish.id]);

              return (
                <motion.div
                  key={dish.id}
                  layout
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.3, delay: index * 0.03 }}
                  onClick={() => handleCardClick(dish)}
                  className={`group relative flex flex-col justify-between rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 ${
                    isDark
                      ? 'bg-[#1e2424]/80 hover:bg-[#252c2c] border border-white/10 hover:border-[#f34761]/40 hover:shadow-[0_16px_36px_rgba(0,0,0,0.5)]'
                      : 'bg-white hover:bg-gray-50 border border-gray-200 hover:border-[#f34761]/40 hover:shadow-xl'
                  }`}
                >
                  {/* Top Image Container */}
                  <div className="relative w-full aspect-[4/3] overflow-hidden bg-black/40">
                    <img
                      src={dish.image}
                      alt={dish.title}
                      className="w-full h-full object-cover object-center group-hover:scale-108 transition-transform duration-500 ease-out"
                      loading="lazy"
                    />

                    {/* Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#151919] via-transparent to-black/30 pointer-events-none" />

                    {/* Badge */}
                    {dish.badge && (
                      <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-black/70 backdrop-blur-md text-[#f3c16b] border border-[#f3c16b]/30 flex items-center gap-1 shadow-md">
                        <Flame size={11} className="text-[#f3c16b]" />
                        <span>{dish.badge}</span>
                      </div>
                    )}

                    {/* Favorite Heart Button */}
                    <button
                      type="button"
                      onClick={(e) => toggleFavorite(e, dish.id)}
                      aria-label="Add to favorites"
                      className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 hover:bg-black/90 backdrop-blur-md flex items-center justify-center transition-transform hover:scale-110 text-white/80 border border-white/15"
                    >
                      <Heart
                        size={15}
                        className={isFav ? 'fill-[#f34761] text-[#f34761]' : 'text-white'}
                      />
                    </button>

                    {/* Rating Banner on Image Bottom */}
                    <div className="absolute bottom-2.5 left-3 flex items-center gap-1.5 bg-black/70 backdrop-blur-md px-2 py-0.5 rounded-md text-[11px] font-bold text-white border border-white/10">
                      <Star size={12} className="fill-[#f3c16b] text-[#f3c16b]" />
                      <span>{dish.rating}</span>
                      <span className="text-gray-400 font-normal">({dish.reviewsCount})</span>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-4 sm:p-5 flex flex-col flex-1 justify-between">
                    <div>
                      {/* Dietary Badges */}
                      {dish.dietary && dish.dietary.length > 0 && (
                        <div className="flex items-center gap-1.5 mb-2 flex-wrap">
                          {dish.dietary.slice(0, 2).map((tag, i) => (
                            <span
                              key={i}
                              className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/5 text-gray-300 border border-white/10"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Dish Title */}
                      <h3 className={`font-bold text-base sm:text-lg tracking-tight group-hover:text-[#ff647b] transition-colors line-clamp-1 ${
                        isDark ? 'text-white' : 'text-gray-900'
                      }`}>
                        {dish.title}
                      </h3>

                      {/* Description */}
                      <p className={`mt-1.5 text-xs line-clamp-2 leading-relaxed ${
                        isDark ? 'text-gray-400' : 'text-gray-600'
                      }`}>
                        {dish.description}
                      </p>
                    </div>

                    {/* Price & Action Row */}
                    <div className="mt-5 pt-3.5 border-t border-white/5 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-gray-400 block">
                          Price
                        </span>
                        <span className="text-lg sm:text-xl font-extrabold text-[#f34761] tracking-tight">
                          ₦{dish.price?.toLocaleString()}
                        </span>
                      </div>

                      {/* Quick Add To Cart Button */}
                      <button
                        type="button"
                        onClick={(e) => handleAddClick(e, dish)}
                        aria-label={`Add ${dish.title} to cart`}
                        className="w-10 h-10 rounded-full bg-[#f34761] hover:bg-[#ff647b] text-white flex items-center justify-center transition-transform hover:scale-110 active:scale-95 shadow-[0_4px_16px_rgba(243,71,97,0.35)] cursor-pointer"
                        title="Add to cart"
                      >
                        <Plus size={18} strokeWidth={2.5} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}
    </section>
  );
};

export default RestaurantMenuSection;
