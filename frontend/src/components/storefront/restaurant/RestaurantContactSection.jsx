import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone, Clock, MessageSquare, Send, CheckCircle, Sparkles, Navigation } from 'lucide-react';
import toast from 'react-hot-toast';

const RestaurantContactSection = ({
  storeName = 'Store',
  phone = '',
  address = '',
  openingHours = '',
  openStatusLabel = '',
  email = '',
  title = '',
  subtitle = '',
  themeColor = '#f34761',
  isDark = true
}) => {
  const [formData, setFormData] = useState({
    name: '',
    contact: '',
    guests: '2 Guests',
    date: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const cleanPhone = (phone || '2348000000000').replace(/\D/g, '');

  const formatHours = (val) => {
    if (!val) return 'Monday – Sunday: 9:00 AM – 9:00 PM';
    if (typeof val === 'string') return val.trim();
    if (typeof val === 'object') {
      return val.display || (val.openTime && val.closeTime ? `${val.openTime} – ${val.closeTime}` : 'Monday – Sunday: 9:00 AM – 9:00 PM');
    }
    return String(val);
  };
  const displayHours = formatHours(openingHours);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name || !formData.contact) {
      toast.error('Please enter your name and phone number or email.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      toast.success('Thank you! Your table inquiry has been received. Our team will contact you on WhatsApp.');

      // Also generate direct WhatsApp message if user wishes to send it directly
      const msg = encodeURIComponent(
        `Hello ${storeName}! 👋\n\nI submitted an inquiry/reservation:\n• Name: ${formData.name}\n• Contact: ${formData.contact}\n• Party Size: ${formData.guests}\n• Preferred Date & Time: ${formData.date || 'Flexible'}\n• Notes: ${formData.message || 'None'}\n\nPlease let me know your availability!`
      );
      window.open(`https://wa.me/${cleanPhone}?text=${msg}`, '_blank');

      setFormData({ name: '', contact: '', guests: '2 Guests', date: '', message: '' });
    }, 600);
  };

  return (
    <section className="relative w-full py-12 md:py-16" id="restaurant-contact">
      <div className="max-w-6xl mx-auto px-4">
        
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-12">
          <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#ff647b] mb-3">
            <Sparkles size={13} className="text-[#f34761]" />
            <span>Connect & Reserve</span>
          </div>
          <h2 className={`text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight ${isDark ? 'text-[#f7f4ef]' : 'text-gray-900'}`}>
            {title || <>Visit Us or <span className="font-serif italic font-normal text-[#ff647b]">Order</span> Ahead</>}
          </h2>
          <p className={`mt-3 text-sm leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            {subtitle || 'Whether you want to reserve a table, book a private dining experience, or inquire about catering, our host team is ready.'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* Left Column: Info Cards & WhatsApp Concierge */}
          <div className="lg:col-span-5 space-y-4">
            
            {/* Location Card */}
            <div className={`p-6 rounded-3xl border transition-all ${
              isDark ? 'bg-[#1e2424]/90 border-white/10 hover:border-white/20' : 'bg-white border-gray-200'
            }`}>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#f34761]/20 text-[#f34761] flex items-center justify-center shrink-0">
                  <MapPin size={22} />
                </div>
                <div>
                  <h4 className="text-sm font-bold uppercase tracking-wider text-gray-400">Our Location</h4>
                  <p className={`text-base font-semibold mt-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {address || 'Online Store • Delivery Available'}
                  </p>
                  {address && (
                    <a
                      href={`https://maps.google.com/?q=${encodeURIComponent(address)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[#ff647b] hover:underline mt-2"
                    >
                      <Navigation size={12} />
                      <span>Get Directions</span>
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Hours Card */}
            <div className={`p-6 rounded-3xl border transition-all ${
              isDark ? 'bg-[#1e2424]/90 border-white/10 hover:border-white/20' : 'bg-white border-gray-200'
            }`}>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#f3c16b]/20 text-[#f3c16b] flex items-center justify-center shrink-0">
                  <Clock size={22} />
                </div>
                <div>
                  <h4 className="text-sm font-bold uppercase tracking-wider text-gray-400">Kitchen & Dining Hours</h4>
                  <p className={`text-base font-semibold mt-1 ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {displayHours}
                  </p>
                  <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-semibold mt-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    <span>{openStatusLabel || 'Open Now for Dine-In & Delivery'}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Direct Phone & WhatsApp Concierge */}
            <div className={`p-6 rounded-3xl border transition-all ${
              isDark ? 'bg-[#1e2424]/90 border-white/10 hover:border-white/20' : 'bg-white border-gray-200'
            }`}>
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                  <MessageSquare size={22} />
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-bold uppercase tracking-wider text-gray-400">Direct WhatsApp Concierge</h4>
                  <p className={`text-sm mt-1 ${isDark ? 'text-gray-300' : 'text-gray-600'}`}>
                    Speak directly with our head host for instant reservations and custom catering menus.
                  </p>
                  <a
                    href={`https://wa.me/${cleanPhone}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 mt-3 px-4 py-2.5 rounded-full text-xs font-black bg-emerald-600 hover:bg-emerald-500 text-white transition-all shadow-md"
                  >
                    <span>💬 Chat on WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Interactive Reservation / Message Form */}
          <div className={`lg:col-span-7 p-6 sm:p-8 rounded-3xl border ${
            isDark ? 'bg-[#1e2424]/95 border-white/10 shadow-2xl' : 'bg-white border-gray-200 shadow-xl'
          }`}>
            <h3 className={`text-xl sm:text-2xl font-bold tracking-tight mb-2 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Book a Table or Send an Inquiry
            </h3>
            <p className={`text-xs sm:text-sm mb-6 ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
              Fill in your details below and our reservations team will confirm your table promptly.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Adebayo Adeleke"
                    className={`w-full px-4 py-3 rounded-xl text-sm outline-none border transition-all ${
                      isDark
                        ? 'bg-black/40 text-white border-white/10 focus:border-[#f34761]'
                        : 'bg-gray-50 text-gray-900 border-gray-200 focus:border-[#f34761]'
                    }`}
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                    WhatsApp / Phone Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.contact}
                    onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                    placeholder="e.g. +234 801 234 5678"
                    className={`w-full px-4 py-3 rounded-xl text-sm outline-none border transition-all ${
                      isDark
                        ? 'bg-black/40 text-white border-white/10 focus:border-[#f34761]'
                        : 'bg-gray-50 text-gray-900 border-gray-200 focus:border-[#f34761]'
                    }`}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                    Party Size
                  </label>
                  <select
                    value={formData.guests}
                    onChange={(e) => setFormData({ ...formData, guests: e.target.value })}
                    className={`w-full px-4 py-3 rounded-xl text-sm outline-none border transition-all ${
                      isDark
                        ? 'bg-[#151919] text-white border-white/10 focus:border-[#f34761]'
                        : 'bg-gray-50 text-gray-900 border-gray-200 focus:border-[#f34761]'
                    }`}
                  >
                    <option value="1 Guest">1 Guest</option>
                    <option value="2 Guests">2 Guests (Couple / Intimate)</option>
                    <option value="3-4 Guests">3-4 Guests (Small Group)</option>
                    <option value="5-8 Guests">5-8 Guests (Celebration Table)</option>
                    <option value="10+ Guests">10+ Guests (Private Event)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                    Preferred Date & Time
                  </label>
                  <input
                    type="text"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    placeholder="e.g. Tonight at 8:00 PM"
                    className={`w-full px-4 py-3 rounded-xl text-sm outline-none border transition-all ${
                      isDark
                        ? 'bg-black/40 text-white border-white/10 focus:border-[#f34761]'
                        : 'bg-gray-50 text-gray-900 border-gray-200 focus:border-[#f34761]'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-400 mb-1.5">
                  Special Notes / Dietary Requirements
                </label>
                <textarea
                  rows={3}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Anniversary, birthday cake request, allergy notes, or specific seating..."
                  className={`w-full px-4 py-3 rounded-xl text-sm outline-none border transition-all resize-none ${
                    isDark
                      ? 'bg-black/40 text-white border-white/10 focus:border-[#f34761]'
                      : 'bg-gray-50 text-gray-900 border-gray-200 focus:border-[#f34761]'
                  }`}
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-6 rounded-xl font-black text-xs uppercase tracking-wider bg-[#f34761] hover:bg-[#ff647b] text-white flex items-center justify-center gap-2 shadow-[0_10px_25px_rgba(243,71,97,0.35)] transition-all hover:translate-y-[-2px] active:translate-y-0 cursor-pointer disabled:opacity-50"
              >
                <Send size={16} />
                <span>{isSubmitting ? 'Sending Reservation...' : 'Submit Table Reservation'}</span>
              </button>
            </form>
          </div>

        </div>

      </div>
    </section>
  );
};

export default RestaurantContactSection;
