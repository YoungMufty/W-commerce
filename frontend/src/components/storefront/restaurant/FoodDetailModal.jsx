import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Star, Plus, Minus, ShoppingBag, Heart, Clock, Flame, Check, Share2, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';

const FoodDetailModal = ({
  isOpen = false,
  onClose,
  food,
  onAddToCart,
  storeName = 'Our Restaurant',
  storePhone = '2348000000000',
  themeColor = '#f34761',
  isDark = true
}) => {
  const [quantity, setQuantity] = useState(1);
  const [isFavorite, setIsFavorite] = useState(false);
  const [activeTab, setActiveTab] = useState('details'); // 'details' | 'ingredients'

  // Reset quantity on food change or modal open
  useEffect(() => {
    if (isOpen) {
      setQuantity(1);
    }
  }, [isOpen, food]);

  // Handle ESC key to close modal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && isOpen && onClose) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !food) return null;

  const unitPrice = Number(food.price) || 0;
  const totalPrice = unitPrice * quantity;

  const handleIncrement = () => setQuantity(q => q + 1);
  const handleDecrement = () => setQuantity(q => (q > 1 ? q - 1 : 1));

  const handleAdd = (e) => {
    e.stopPropagation();
    if (onAddToCart) {
      // Pass the product and the quantity
      for (let i = 0; i < quantity; i++) {
        onAddToCart(e, food.originalProduct || food);
      }
      toast.success(`Added ${quantity}x ${food.title} to your bag!`);
    }
    if (onClose) onClose();
  };

  const handleWhatsAppOrder = () => {
    const cleanPhone = (storePhone || '2348000000000').replace(/\D/g, '');
    const message = encodeURIComponent(
      `Hello ${storeName}! 👋\n\nI would like to order:\n• ${quantity}x *${food.title}* (₦${totalPrice.toLocaleString()})\n\nCategory: ${food.category || 'Gourmet'}\nTotal: *₦${totalPrice.toLocaleString()}*\n\nPlease confirm availability and delivery time. Thank you!`
    );
    window.open(`https://wa.me/${cleanPhone}?text=${message}`, '_blank');
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[99999] flex items-center justify-center p-3 sm:p-5 md:p-8 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/85 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          onClick={(e) => e.stopPropagation()}
          className={`relative w-full max-w-3xl rounded-[2rem] overflow-hidden shadow-[0_25px_60px_rgba(0,0,0,0.7)] border z-10 my-auto ${
            isDark
              ? 'bg-[#1e2424] text-white border-white/10'
              : 'bg-white text-gray-900 border-gray-200'
          }`}
        >
          {/* Close button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full bg-black/60 hover:bg-black/90 text-white/90 hover:text-white backdrop-blur-md flex items-center justify-center transition-transform hover:scale-110 border border-white/15"
          >
            <X size={18} />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2">
            {/* Left: Image & Quick Badges */}
            <div className="relative min-h-[260px] sm:min-h-[320px] md:min-h-[460px] bg-black/50 overflow-hidden flex flex-col justify-between p-5">
              <img
                src={food.image}
                alt={food.title}
                className="absolute inset-0 w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#151919] via-black/20 to-black/40" />

              {/* Top Tags */}
              <div className="relative z-10 flex items-center gap-2 flex-wrap">
                {food.badge && (
                  <span className="px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider bg-[#f34761] text-white shadow-lg flex items-center gap-1.5">
                    <Flame size={12} />
                    <span>{food.badge}</span>
                  </span>
                )}
                {food.calories && (
                  <span className="px-3 py-1 rounded-full text-xs font-semibold bg-black/60 backdrop-blur-md text-white border border-white/15">
                    🔥 {food.calories}
                  </span>
                )}
              </div>

              {/* Bottom Meta on Image */}
              <div className="relative z-10 flex items-center justify-between text-xs text-white/90 bg-black/60 backdrop-blur-md p-3 rounded-2xl border border-white/10">
                <div className="flex items-center gap-1.5 font-bold">
                  <Star size={14} className="fill-[#f3c16b] text-[#f3c16b]" />
                  <span>{food.rating}</span>
                  <span className="text-gray-300 font-normal">({food.reviewsCount} reviews)</span>
                </div>
                {food.prepTime && (
                  <div className="flex items-center gap-1 text-gray-300">
                    <Clock size={13} className="text-[#ff647b]" />
                    <span>{food.prepTime}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Details & Order Controls */}
            <div className="p-6 sm:p-8 flex flex-col justify-between">
              <div>
                {/* Category & Favorite Header */}
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#ff647b]">
                    ✦ {food.category?.toUpperCase() || 'SIGNATURE RECIPE'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsFavorite(!isFavorite)}
                    aria-label="Add to favorites"
                    className="w-8 h-8 rounded-full flex items-center justify-center text-gray-400 hover:text-[#f34761] transition-colors"
                  >
                    <Heart size={18} className={isFavorite ? 'fill-[#f34761] text-[#f34761]' : ''} />
                  </button>
                </div>

                {/* Title */}
                <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-3">
                  {food.title}
                </h2>

                {/* Description */}
                <p className={`text-sm leading-relaxed mb-5 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                  {food.description}
                </p>

                {/* Fresh Ingredients */}
                {food.ingredients && food.ingredients.length > 0 && (
                  <div className="mb-6">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 mb-2">
                      Key Ingredients
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {food.ingredients.map((item, idx) => (
                        <span
                          key={idx}
                          className={`text-xs px-2.5 py-1 rounded-full font-medium ${
                            isDark
                              ? 'bg-white/5 text-gray-200 border border-white/10'
                              : 'bg-gray-100 text-gray-700 border border-gray-200'
                          }`}
                        >
                          ✓ {item}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Price, Quantity, & Ordering Row */}
              <div className="pt-4 border-t border-white/10 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[11px] uppercase tracking-wider text-gray-400 block font-semibold">
                      Total Price
                    </span>
                    <span className="text-2xl sm:text-3xl font-black text-[#f34761] tracking-tight">
                      ₦{totalPrice.toLocaleString()}
                    </span>
                  </div>

                  {/* Quantity Counter */}
                  <div className={`flex items-center gap-3 p-1 rounded-full border ${
                    isDark ? 'bg-white/5 border-white/10' : 'bg-gray-100 border-gray-200'
                  }`}>
                    <button
                      type="button"
                      onClick={handleDecrement}
                      disabled={quantity <= 1}
                      className="w-8 h-8 rounded-full flex items-center justify-center transition-colors hover:bg-white/10 disabled:opacity-30 disabled:hover:bg-transparent"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="w-6 text-center text-sm font-black">{quantity}</span>
                    <button
                      type="button"
                      onClick={handleIncrement}
                      className="w-8 h-8 rounded-full flex items-center justify-center transition-colors hover:bg-white/10"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {/* Add to Cart */}
                  <button
                    type="button"
                    onClick={handleAdd}
                    className="w-full py-3.5 px-4 rounded-xl font-bold text-xs uppercase tracking-wider bg-[#f34761] hover:bg-[#ff647b] text-white flex items-center justify-center gap-2 shadow-[0_10px_25px_rgba(243,71,97,0.3)] transition-all hover:translate-y-[-2px] active:translate-y-0 cursor-pointer"
                  >
                    <ShoppingBag size={16} />
                    <span>Add to Bag</span>
                  </button>

                  {/* Order on WhatsApp */}
                  <button
                    type="button"
                    onClick={handleWhatsAppOrder}
                    className="w-full py-3.5 px-4 rounded-xl font-bold text-xs uppercase tracking-wider bg-emerald-600 hover:bg-emerald-500 text-white flex items-center justify-center gap-2 shadow-[0_10px_25px_rgba(16,185,129,0.25)] transition-all hover:translate-y-[-2px] active:translate-y-0 cursor-pointer"
                  >
                    <span>💬 WhatsApp Order</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default FoodDetailModal;
