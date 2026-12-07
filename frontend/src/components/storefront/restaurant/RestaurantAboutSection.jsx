import React from 'react';
import { motion } from 'framer-motion';
import { Award, Heart, CheckCircle2, Sparkles, ChefHat, Flame, Users } from 'lucide-react';
import { RESTAURANT_STATS } from './restaurantFoodData';

const RestaurantAboutSection = ({
  storeName = 'RESHT',
  themeColor = '#f34761',
  isDark = true,
  store
}) => {
  const stats = [
    { label: 'Quality Guarantee', value: '100%' },
    { label: 'Menu Offerings', value: store?.products?.length ? `${store.products.length}+` : 'Curated' },
    { label: 'Verified Service', value: store?.isVerified !== false ? 'Verified' : 'Direct' },
    { 
      label: (store?.totalReviews > 0) ? 'Buyer Rating' : 'Kitchen Standard', 
      value: (store?.totalReviews > 0) ? `${Number(store.averageRating || 5).toFixed(1)} ★` : 'Excellence' 
    }
  ];

  return (
    <section className="relative w-full py-12 md:py-16 overflow-hidden" id="restaurant-about">
      <div className="max-w-6xl mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          
          {/* Left Column: Overlapping Visual Gallery with 12+ Years Badge */}
          <div className="lg:col-span-6 relative">
            <div className="relative mx-auto max-w-md lg:max-w-none">
              
              {/* Radiant Glow Behind Gallery */}
              <div className="absolute -inset-4 bg-gradient-to-r from-[#f34761]/20 via-[#f3c16b]/15 to-transparent rounded-[3rem] blur-2xl pointer-events-none" />

              {/* Main Large Image */}
              <div className="relative rounded-3xl overflow-hidden border-2 border-white/10 shadow-2xl aspect-[4/3] bg-black/40">
                <img
                  src="https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=900&q=80"
                  alt="Restaurant kitchen craft"
                  className="w-full h-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              </div>

              {/* Secondary Overlapping Image (Bottom Right) */}
              <div className="absolute -bottom-6 -right-3 sm:-bottom-8 sm:-right-6 w-48 sm:w-56 aspect-[4/3] rounded-2xl overflow-hidden border-4 border-[#151919] shadow-2xl z-10 hidden xs:block">
                <img
                  src="https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=500&q=80"
                  alt="Wood-fired artisanal pizza"
                  className="w-full h-full object-cover object-center"
                />
              </div>

              {/* Floating Badge: Culinary Craft */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
                className="absolute -top-4 -left-3 sm:-top-6 sm:-left-6 z-20 bg-[#1e2424]/95 backdrop-blur-xl border border-white/15 px-4 py-3 rounded-2xl shadow-[0_15px_35px_rgba(0,0,0,0.6)] flex items-center gap-3"
              >
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#f34761] to-[#ff647b] flex items-center justify-center text-white shadow-md">
                  <Award size={22} />
                </div>
                <div>
                  <div className="text-sm font-black text-white tracking-tight">Artisanal</div>
                  <div className="text-[10px] uppercase font-bold tracking-wider text-[#f3c16b]">
                    Culinary Craft
                  </div>
                </div>
              </motion.div>
            </div>
          </div>

          {/* Right Column: Story Copy, Core Pillars & Stats */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#ff647b] mb-3">
                <Sparkles size={13} className="text-[#f34761]" />
                <span>Our Philosophy & Heritage</span>
              </div>
              <h2 className={`text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight leading-tight ${isDark ? 'text-[#f7f4ef]' : 'text-gray-900'}`}>
                Every Dish Tells a <span className="font-serif italic font-normal text-[#ff647b]">Story</span> of Craft
              </h2>
            </div>

            <p className={`text-sm sm:text-base leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
              Built upon an uncompromising passion for authentic culinary art, {storeName} crafts every dish with fresh ingredients, time-honored techniques, and genuine care. From slow-fermented doughs to hand-rolled pastas and charcoal-grilled specialties, we take zero shortcuts.
            </p>

            <p className={`text-sm leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              We work closely with local farms and certified suppliers to deliver farm-to-table freshness right to your plate. Whether dining with family or ordering directly to your door, excellence is our promise.
            </p>

            {/* Core Values Checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {[
                { title: '100% Fresh Daily', desc: 'Sourced every morning from trusted local markets' },
                { title: '48-Hour Fermentation', desc: 'Light, digestible, and blistered crusts' },
                { title: 'Master Chef Recipes', desc: 'Curated by award-winning culinary artisans' },
                { title: 'Direct WhatsApp Concierge', desc: 'Personalized service & lightning delivery' }
              ].map((item, idx) => (
                <div key={idx} className="flex items-start gap-2.5">
                  <div className="mt-0.5 w-5 h-5 rounded-full bg-[#f34761]/20 flex items-center justify-center shrink-0">
                    <CheckCircle2 size={13} className="text-[#f34761]" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-white tracking-tight">{item.title}</div>
                    <div className="text-[11px] text-gray-400 mt-0.5">{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Key Stats Bar */}
            <div className="pt-6 border-t border-white/10 grid grid-cols-2 sm:grid-cols-4 gap-4">
              {stats.map((stat, i) => (
                <div key={i} className="text-center sm:text-left">
                  <div className="text-2xl sm:text-3xl font-black text-[#f34761] tracking-tight">
                    {stat.value}
                  </div>
                  <div className="text-[11px] font-semibold text-gray-400 uppercase tracking-wider mt-0.5">
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default RestaurantAboutSection;
