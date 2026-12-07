import React from 'react';
import { Star, Quote, Sparkles } from 'lucide-react';
import { RESTAURANT_TESTIMONIALS } from './restaurantFoodData';

const RestaurantTestimonials = ({
  testimonials = RESTAURANT_TESTIMONIALS,
  themeColor = '#f34761',
  isDark = true
}) => {
  return (
    <section className="relative w-full py-12 md:py-16" id="restaurant-reviews">
      <div className="max-w-6xl mx-auto px-4">
        
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#ff647b] mb-3">
            <Sparkles size={13} className="text-[#f34761]" />
            <span>Guest Praise & Reviews</span>
          </div>
          <h2 className={`text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight ${isDark ? 'text-[#f7f4ef]' : 'text-gray-900'}`}>
            Loved by Foodies, <span className="font-serif italic font-normal text-[#ff647b]">Celebrated</span> Daily
          </h2>
          <p className={`mt-3 text-sm leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            Over 25,000+ happy diners have savored our dishes across Lagos. Here is what they have to say.
          </p>
        </div>

        {/* 3 Review Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((rev) => (
            <div
              key={rev.id}
              className={`relative p-6 sm:p-7 rounded-3xl border flex flex-col justify-between transition-all duration-300 hover:-translate-y-1 ${
                isDark
                  ? 'bg-[#1e2424]/90 border-white/10 hover:border-[#f34761]/40 shadow-[0_15px_35px_rgba(0,0,0,0.4)]'
                  : 'bg-white border-gray-200 hover:border-[#f34761]/40 shadow-lg'
              }`}
            >
              <div>
                {/* Top: Stars & Dish Tag */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-1 text-[#f3c16b]">
                    {[...Array(rev.rating || 5)].map((_, i) => (
                      <Star key={i} size={15} className="fill-[#f3c16b]" />
                    ))}
                  </div>
                  {rev.dish && (
                    <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#f34761]/15 text-[#ff647b] border border-[#f34761]/30">
                      {rev.dish}
                    </span>
                  )}
                </div>

                {/* Comment */}
                <p className={`text-sm leading-relaxed italic mb-6 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  "{rev.comment}"
                </p>
              </div>

              {/* Reviewer Profile */}
              <div className="flex items-center gap-3 pt-4 border-t border-white/5">
                <img
                  src={rev.avatar}
                  alt={rev.name}
                  className="w-11 h-11 rounded-full object-cover border-2 border-[#f34761]/40"
                />
                <div>
                  <h4 className={`text-sm font-bold tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {rev.name}
                  </h4>
                  <p className="text-[11px] font-semibold text-gray-400">
                    {rev.role}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};

export default RestaurantTestimonials;
