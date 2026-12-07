import React, { useState } from 'react';
import {
  MapPin, Phone, Clock, MessageSquare, Send, Sparkles,
  Navigation, Mail, Globe, ExternalLink
} from 'lucide-react';
import toast from 'react-hot-toast';

const StoreContactSection = ({
  storeName = 'Store',
  description = '',
  phone = '',
  whatsappNumber = '',
  email = '',
  address = '',
  country = '',
  openingHours = '',
  openStatusLabel = '',
  title = '',
  subtitle = '',
  socialLinks = {},
  themeColor = '#10b981',
  isDark = false
}) => {
  const [formData, setFormData] = useState({
    name: '',
    contact: '',
    topic: 'Product Inquiry',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const rawWhatsapp = whatsappNumber || phone || '';
  const cleanWhatsapp = String(rawWhatsapp).replace(/\D/g, '');
  const cleanPhone = String(phone || whatsappNumber || '').trim();
  const displayAddress = (address || '').trim();
  const fallbackLocation = (country || '').trim() || 'Online Store • Nationwide Delivery';
  const formatHours = (val) => {
    if (!val) return 'Mon – Sat: 9:00 AM – 6:00 PM';
    if (typeof val === 'string') return val.trim();
    if (typeof val === 'object') {
      return val.display || (val.openTime && val.closeTime ? `${val.openTime} – ${val.closeTime}` : 'Mon – Sat: 9:00 AM – 6:00 PM');
    }
    return String(val);
  };
  const displayHours = formatHours(openingHours);
  const displayStatus = (openStatusLabel || '').trim() || 'Open for Orders & Inquiries';

  const activeSocials = [
    socialLinks?.instagram && { label: 'Instagram', url: socialLinks.instagram.startsWith('http') ? socialLinks.instagram : `https://instagram.com/${socialLinks.instagram.replace(/^@/, '')}` },
    socialLinks?.tiktok && { label: 'TikTok', url: socialLinks.tiktok.startsWith('http') ? socialLinks.tiktok : `https://tiktok.com/@${socialLinks.tiktok.replace(/^@/, '')}` },
    socialLinks?.twitter && { label: 'X / Twitter', url: socialLinks.twitter.startsWith('http') ? socialLinks.twitter : `https://x.com/${socialLinks.twitter.replace(/^@/, '')}` },
    socialLinks?.website && { label: 'Website', url: socialLinks.website.startsWith('http') ? socialLinks.website : `https://${socialLinks.website}` }
  ].filter(Boolean);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.contact.trim()) {
      toast.error('Please enter your name and phone number or email.');
      return;
    }

    if (!cleanWhatsapp) {
      toast.error('Seller has not configured a WhatsApp number yet.');
      return;
    }

    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      toast.success(`Inquiry ready! Opening WhatsApp to message ${storeName}.`);

      const msg = encodeURIComponent(
        `Hello ${storeName}! 👋\n\nI have an inquiry:\n• Name: ${formData.name.trim()}\n• Contact: ${formData.contact.trim()}\n• Topic: ${formData.topic}\n• Message: ${formData.message.trim() || 'Please get back to me.'}`
      );
      window.open(`https://wa.me/${cleanWhatsapp}?text=${msg}`, '_blank');

      setFormData({ name: '', contact: '', topic: 'Product Inquiry', message: '' });
    }, 350);
  };

  return (
    <section className="relative w-full py-6 md:py-10" id="store-contact">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div
            className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.2em] mb-3"
            style={{ color: themeColor }}
          >
            <Sparkles size={13} />
            <span>Store Contact</span>
          </div>
          <h2 className={`text-3xl sm:text-4xl font-extrabold tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>
            {title || `Get in Touch with ${storeName}`}
          </h2>
          <p className={`mt-3 text-sm leading-relaxed ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
            {subtitle || description || `Have a question about products, sizing, pricing, or delivery from ${storeName}? Reach out directly below.`}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
          {/* Left Column: Real Store Info Cards */}
          <div className="lg:col-span-5 space-y-4">
            {/* Location / Address Card */}
            <div className={`p-5 sm:p-6 rounded-3xl border transition-all ${
              isDark ? 'bg-white/5 border-white/10 hover:border-white/20' : 'bg-white border-gray-200 shadow-sm'
            }`}>
              <div className="flex items-start gap-4">
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${themeColor}20`, color: themeColor }}
                >
                  <MapPin size={20} />
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">
                    {displayAddress ? 'Store Location' : 'Store Region'}
                  </h4>
                  <p className={`text-base font-semibold mt-1 break-words ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {displayAddress || fallbackLocation}
                  </p>
                  {displayAddress && (
                    <a
                      href={`https://maps.google.com/?q=${encodeURIComponent(displayAddress)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold hover:underline mt-2"
                      style={{ color: themeColor }}
                    >
                      <Navigation size={12} />
                      <span>Get Directions</span>
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Operating Hours Card */}
            <div className={`p-5 sm:p-6 rounded-3xl border transition-all ${
              isDark ? 'bg-white/5 border-white/10 hover:border-white/20' : 'bg-white border-gray-200 shadow-sm'
            }`}>
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-2xl bg-amber-500/15 text-amber-500 flex items-center justify-center shrink-0">
                  <Clock size={20} />
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Business Hours</h4>
                  <p className={`text-base font-semibold mt-1 break-words ${isDark ? 'text-white' : 'text-gray-900'}`}>
                    {displayHours}
                  </p>
                  <span className="inline-flex items-center gap-1.5 text-xs text-emerald-500 font-semibold mt-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span>{displayStatus}</span>
                  </span>
                </div>
              </div>
            </div>

            {/* Direct Contact Channels (WhatsApp, Phone, Email, Socials) */}
            <div className={`p-5 sm:p-6 rounded-3xl border transition-all ${
              isDark ? 'bg-white/5 border-white/10 hover:border-white/20' : 'bg-white border-gray-200 shadow-sm'
            }`}>
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-2xl bg-emerald-500/15 text-emerald-500 flex items-center justify-center shrink-0">
                  <MessageSquare size={20} />
                </div>
                <div className="min-w-0 flex-1 space-y-2.5">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400">Direct Contact</h4>

                  {cleanPhone && (
                    <a
                      href={`tel:${cleanPhone}`}
                      className={`flex items-center gap-2 text-sm font-semibold hover:underline ${isDark ? 'text-gray-200' : 'text-gray-800'}`}
                    >
                      <Phone size={14} className="text-emerald-500 shrink-0" />
                      <span>{cleanPhone}</span>
                    </a>
                  )}

                  {email && (
                    <a
                      href={`mailto:${email}`}
                      className={`flex items-center gap-2 text-sm font-semibold hover:underline break-all ${isDark ? 'text-gray-200' : 'text-gray-800'}`}
                    >
                      <Mail size={14} className="text-blue-500 shrink-0" />
                      <span>{email}</span>
                    </a>
                  )}

                  {cleanWhatsapp ? (
                    <a
                      href={`https://wa.me/${cleanWhatsapp}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-2 mt-1 px-4 py-2.5 rounded-full text-xs font-black bg-[#25D366] hover:bg-[#20ba59] text-black transition-all shadow-md"
                    >
                      <span>💬 Chat on WhatsApp</span>
                    </a>
                  ) : (
                    <p className={`text-xs ${isDark ? 'text-gray-400' : 'text-gray-500'}`}>
                      WhatsApp number not added yet.
                    </p>
                  )}

                  {activeSocials.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-200/20">
                      {activeSocials.map((soc) => (
                        <a
                          key={soc.label}
                          href={soc.url}
                          target="_blank"
                          rel="noreferrer"
                          className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                            isDark
                              ? 'bg-white/5 border-white/10 text-gray-200 hover:bg-white/10'
                              : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                          }`}
                        >
                          <Globe size={11} />
                          <span>{soc.label}</span>
                          <ExternalLink size={10} className="opacity-60" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Store Inquiry Form */}
          <div className={`lg:col-span-7 p-6 sm:p-8 rounded-3xl border ${
            isDark ? 'bg-white/5 border-white/10 shadow-2xl' : 'bg-white border-gray-200 shadow-lg'
          }`}>
            <h3 className={`text-xl sm:text-2xl font-bold tracking-tight mb-1.5 ${isDark ? 'text-white' : 'text-gray-900'}`}>
              Send a Message to {storeName}
            </h3>
            <p className={`text-xs sm:text-sm mb-6 ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Fill out your inquiry below and send it straight to the seller on WhatsApp.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Your Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Adaobi Okafor"
                    className={`w-full rounded-xl px-4 py-3 text-sm outline-none border transition-colors ${
                      isDark
                        ? 'bg-black/30 border-white/15 text-white placeholder-gray-500 focus:border-emerald-500'
                        : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400 focus:border-emerald-500'
                    }`}
                  />
                </div>
                <div>
                  <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                    Phone or Email *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.contact}
                    onChange={(e) => setFormData({ ...formData, contact: e.target.value })}
                    placeholder="e.g. +234 801 234 5678"
                    className={`w-full rounded-xl px-4 py-3 text-sm outline-none border transition-colors ${
                      isDark
                        ? 'bg-black/30 border-white/15 text-white placeholder-gray-500 focus:border-emerald-500'
                        : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400 focus:border-emerald-500'
                    }`}
                  />
                </div>
              </div>

              <div>
                <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Inquiry Topic
                </label>
                <select
                  value={formData.topic}
                  onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                  className={`w-full rounded-xl px-4 py-3 text-sm outline-none border transition-colors ${
                    isDark
                      ? 'bg-black/30 border-white/15 text-white focus:border-emerald-500'
                      : 'bg-gray-50 border-gray-200 text-gray-900 focus:border-emerald-500'
                  }`}
                >
                  <option value="Product Inquiry">Product Inquiry</option>
                  <option value="Order Status & Delivery">Order Status & Delivery</option>
                  <option value="Bulk / Wholesale Order">Bulk / Wholesale Order</option>
                  <option value="Custom Request">Custom Request</option>
                  <option value="General Support">General Support</option>
                </select>
              </div>

              <div>
                <label className={`block text-xs font-bold uppercase tracking-wider mb-1.5 ${isDark ? 'text-gray-300' : 'text-gray-700'}`}>
                  Message
                </label>
                <textarea
                  rows={4}
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  placeholder="Write your question or request here..."
                  className={`w-full rounded-xl px-4 py-3 text-sm outline-none border transition-colors ${
                    isDark
                      ? 'bg-black/30 border-white/15 text-white placeholder-gray-500 focus:border-emerald-500'
                      : 'bg-gray-50 border-gray-200 text-gray-900 placeholder-gray-400 focus:border-emerald-500'
                  }`}
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-6 rounded-xl font-black text-sm text-white shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 hover:opacity-95 active:scale-[0.99]"
                style={{ backgroundColor: themeColor }}
              >
                <Send size={16} />
                <span>{isSubmitting ? 'Opening WhatsApp...' : 'Send Inquiry via WhatsApp'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default StoreContactSection;
