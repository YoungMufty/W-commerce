import React, { useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, Search, Check, Sparkles, Sliders, Download, 
  RotateCcw, Palette, ArrowRight, Layers, Store, Wand2
} from 'lucide-react';
import toast from 'react-hot-toast';
import { 
  LOGO_CATEGORIES, 
  CATEGORY_LOGOS, 
  renderLogoSvg, 
  getLogoDataUrl 
} from '../../config/categoryLogos';

export default function FreeLogoPickerModal({
  isOpen,
  onClose,
  onSelectLogo,
  currentCategory = 'food',
  storeName = 'My Store',
  tagline = 'Fresh & Quality',
  activeLogoUrl = ''
}) {
  const [selectedCategory, setSelectedCategory] = useState(() => {
    const found = LOGO_CATEGORIES.find(c => c.id.toLowerCase() === (currentCategory || '').toLowerCase());
    return found ? found.id : 'food';
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [useCustomStoreName, setUseCustomStoreName] = useState(false);
  const [editingLogo, setEditingLogo] = useState(null);

  // Customizer state
  const [customTitle, setCustomTitle] = useState('');
  const [customTagline, setCustomTagline] = useState('');
  const [customPrimaryColor, setCustomPrimaryColor] = useState('#d63031');
  const [customSecondaryColor, setCustomSecondaryColor] = useState('#27ae60');

  // Sync category prop if updated
  useEffect(() => {
    if (currentCategory) {
      const found = LOGO_CATEGORIES.find(c => c.id.toLowerCase() === currentCategory.toLowerCase());
      if (found) setSelectedCategory(found.id);
    }
  }, [currentCategory, isOpen]);

  // Lock body scroll
  useEffect(() => {
    if (isOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isOpen]);

  // Filtered logos
  const filteredLogos = useMemo(() => {
    return CATEGORY_LOGOS.filter((logo) => {
      const matchesCategory = selectedCategory === 'all' || logo.category === selectedCategory;
      const query = searchQuery.trim().toLowerCase();
      const matchesSearch = !query || 
        logo.name.toLowerCase().includes(query) || 
        logo.tagline.toLowerCase().includes(query) || 
        logo.categoryName.toLowerCase().includes(query) ||
        logo.iconType.toLowerCase().includes(query);

      return matchesCategory && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  if (!isOpen || typeof document === 'undefined') return null;

  const handleApplyLogo = (logo, titleOverride = null, taglineOverride = null, colorOverride = null, secOverride = null) => {
    const finalTitle = titleOverride || (useCustomStoreName ? storeName : logo.name);
    const finalTagline = taglineOverride || logo.tagline;
    const finalPrim = colorOverride || logo.primaryColor;
    const finalSec = secOverride || logo.secondaryColor;

    const dataUrl = getLogoDataUrl(logo, finalTitle, finalTagline, finalPrim, finalSec);
    onSelectLogo(dataUrl, {
      ...logo,
      title: finalTitle,
      tagline: finalTagline,
      primaryColor: finalPrim,
      secondaryColor: finalSec
    });
    toast.success(`Updated store logo to "${finalTitle}"!`, { icon: '✨' });
    onClose();
  };

  const handleOpenCustomizer = (logo) => {
    setEditingLogo(logo);
    setCustomTitle(useCustomStoreName ? storeName : logo.name);
    setCustomTagline(logo.tagline);
    setCustomPrimaryColor(logo.primaryColor);
    setCustomSecondaryColor(logo.secondaryColor);
  };

  const handleDownloadSvg = (logo) => {
    const title = customTitle || logo.name;
    const tag = customTagline || logo.tagline;
    const svgString = renderLogoSvg(logo, title, tag, customPrimaryColor, customSecondaryColor);
    const blob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]/g, '-')}-logo.svg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Downloaded SVG logo file!');
  };

  const modalContent = (
    <div className="fixed inset-0 z-[99999] flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ type: 'spring', stiffness: 350, damping: 28 }}
        className="relative w-full max-w-6xl max-h-[92vh] bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl flex flex-col overflow-hidden border border-black/10 dark:border-white/10"
      >
        {/* Header */}
        <div className="p-4 sm:p-6 border-b border-gray-100 dark:border-zinc-800 flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Store size={20} />
              </span>
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white tracking-tight">
                Store Logo Catalog & Customizer
              </h2>
              <span className="hidden sm:inline-block px-2.5 py-0.5 rounded-full text-xs font-black bg-emerald-500 text-white shadow-xs">
                500+ Vector Logos (50 per Category)
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-zinc-400 mt-1">
              Select or personalize a distinctive brand emblem logo for your WhatsApp storefront
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2.5 rounded-full hover:bg-slate-100 dark:hover:bg-zinc-800 text-slate-400 hover:text-slate-700 dark:hover:text-white transition-colors cursor-pointer"
          >
            <X size={20} />
          </button>
        </div>

        {/* Search, Toggle & Category Navigation */}
        <div className="p-4 bg-slate-50 dark:bg-zinc-900/60 border-b border-gray-100 dark:border-zinc-800 space-y-3">
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {/* Search Bar */}
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, category, or style (e.g. Fresh, Luxe, Coffee, Tech)..."
                className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 rounded-2xl text-xs sm:text-sm font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Toggle: Use Store Name */}
            <div className="flex items-center gap-2 bg-white dark:bg-zinc-800 p-1.5 px-3 rounded-2xl border border-slate-200 dark:border-zinc-700 shrink-0 select-none">
              <Wand2 size={16} className={useCustomStoreName ? 'text-emerald-500' : 'text-slate-400'} />
              <span className="text-xs font-bold text-slate-700 dark:text-zinc-200">
                Preview with "{storeName}"
              </span>
              <button
                type="button"
                onClick={() => setUseCustomStoreName(!useCustomStoreName)}
                className={`w-9 h-5 rounded-full transition-colors relative cursor-pointer ${
                  useCustomStoreName ? 'bg-emerald-500' : 'bg-slate-300 dark:bg-zinc-600'
                }`}
              >
                <div
                  className={`w-4 h-4 rounded-full bg-white absolute top-0.5 transition-transform ${
                    useCustomStoreName ? 'left-4.5' : 'left-0.5'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Categories Pill Nav */}
          <div className="flex gap-2 overflow-x-auto pb-1 hide-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-black shrink-0 transition-all cursor-pointer ${
                selectedCategory === 'all'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-white dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-700'
              }`}
            >
              🌟 All Categories (500)
            </button>
            {LOGO_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-black shrink-0 transition-all cursor-pointer flex items-center gap-1.5 ${
                  selectedCategory === cat.id
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-white dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 hover:bg-slate-200 dark:hover:bg-zinc-700'
                }`}
              >
                <span>{cat.emoji}</span>
                <span>{cat.name} (50)</span>
              </button>
            ))}
          </div>
        </div>

        {/* Logos Grid */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 hide-scrollbar">
          {filteredLogos.length === 0 ? (
            <div className="py-16 text-center text-slate-400">
              <Store size={40} className="mx-auto mb-3 opacity-40" />
              <p className="text-sm font-bold">No logos found matching "{searchQuery}"</p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="mt-3 text-xs text-emerald-500 font-bold hover:underline"
              >
                Reset Search Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-4">
              {filteredLogos.map((logo) => {
                const title = useCustomStoreName ? storeName : logo.name;
                const dataUrl = getLogoDataUrl(logo, title, logo.tagline);
                const isCurrent = activeLogoUrl === dataUrl;

                return (
                  <motion.div
                    key={logo.id}
                    whileHover={{ y: -4, scale: 1.02 }}
                    className="group relative bg-slate-50 dark:bg-zinc-800/60 hover:bg-white dark:hover:bg-zinc-800 rounded-2xl p-3 border border-slate-200/80 dark:border-zinc-700/80 flex flex-col justify-between shadow-xs hover:shadow-xl transition-all"
                  >
                    {/* Badge Category Tag */}
                    <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 mb-2">
                      <span className="uppercase tracking-wider">{logo.category}</span>
                      <span className="font-mono text-[9px] opacity-60">#{logo.id}</span>
                    </div>

                    {/* Logo Preview Container */}
                    <div className="w-full aspect-square flex items-center justify-center p-2 rounded-xl bg-white dark:bg-zinc-900 border border-black/5 dark:border-white/5 overflow-hidden shadow-inner">
                      <img
                        src={dataUrl}
                        alt={title}
                        className="w-full h-full object-contain filter drop-shadow-md group-hover:scale-105 transition-transform duration-300"
                        loading="lazy"
                      />
                    </div>

                    {/* Title & Tagline Label */}
                    <div className="mt-2.5 text-center">
                      <h4 className="text-xs font-black text-slate-800 dark:text-white truncate">
                        {title}
                      </h4>
                      <p className="text-[10px] text-slate-500 dark:text-zinc-400 font-semibold uppercase tracking-wider">
                        {logo.tagline}
                      </p>
                    </div>

                    {/* Actions Hover Bar */}
                    <div className="mt-3 grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleApplyLogo(logo)}
                        className="w-full py-1.5 px-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-[11px] shadow-sm flex items-center justify-center gap-1 cursor-pointer transition-colors"
                        title="Set this as your store logo"
                      >
                        <Check size={12} strokeWidth={3} />
                        <span>Select</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenCustomizer(logo)}
                        className="w-full py-1.5 px-2 rounded-xl bg-slate-200 dark:bg-zinc-700 hover:bg-slate-300 dark:hover:bg-zinc-600 text-slate-700 dark:text-zinc-200 font-bold text-[11px] flex items-center justify-center gap-1 cursor-pointer transition-colors"
                        title="Customize text and colors"
                      >
                        <Sliders size={12} />
                        <span>Edit</span>
                      </button>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* In-Modal Customizer Drawer */}
        <AnimatePresence>
          {editingLogo && (
            <motion.div
              initial={{ opacity: 0, y: 100 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 100 }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="absolute inset-x-0 bottom-0 bg-white dark:bg-zinc-900 border-t border-slate-200 dark:border-zinc-800 shadow-2xl p-4 sm:p-6 z-30"
            >
              <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center gap-6">
                {/* Live Preview */}
                <div className="w-36 h-36 shrink-0 p-2 rounded-2xl bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 flex items-center justify-center shadow-md">
                  <img
                    src={getLogoDataUrl(editingLogo, customTitle, customTagline, customPrimaryColor, customSecondaryColor)}
                    alt="Customized Logo"
                    className="w-full h-full object-contain filter drop-shadow-lg"
                  />
                </div>

                {/* Controls */}
                <div className="flex-1 w-full grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="font-bold text-slate-700 dark:text-zinc-300 block mb-1">
                      Store Brand Title
                    </label>
                    <input
                      type="text"
                      value={customTitle}
                      onChange={(e) => setCustomTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 font-bold text-slate-900 dark:text-white"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 dark:text-zinc-300 block mb-1">
                      Ribbon Tagline / Subtitle
                    </label>
                    <input
                      type="text"
                      value={customTagline}
                      onChange={(e) => setCustomTagline(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700 font-bold text-slate-900 dark:text-white uppercase"
                    />
                  </div>

                  <div className="flex items-center gap-3">
                    <label className="font-bold text-slate-700 dark:text-zinc-300">
                      Badge Color:
                    </label>
                    <input
                      type="color"
                      value={customPrimaryColor}
                      onChange={(e) => setCustomPrimaryColor(e.target.value)}
                      className="w-9 h-9 rounded-xl cursor-pointer border-none bg-transparent"
                    />
                    <span className="font-mono text-slate-500">{customPrimaryColor}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <label className="font-bold text-slate-700 dark:text-zinc-300">
                      Ribbon Color:
                    </label>
                    <input
                      type="color"
                      value={customSecondaryColor}
                      onChange={(e) => setCustomSecondaryColor(e.target.value)}
                      className="w-9 h-9 rounded-xl cursor-pointer border-none bg-transparent"
                    />
                    <span className="font-mono text-slate-500">{customSecondaryColor}</span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-col gap-2 shrink-0 w-full md:w-auto">
                  <button
                    type="button"
                    onClick={() => handleApplyLogo(editingLogo, customTitle, customTagline, customPrimaryColor, customSecondaryColor)}
                    className="px-6 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-md flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <Check size={16} />
                    <span>Apply to Store</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDownloadSvg(editingLogo)}
                    className="px-6 py-2 rounded-2xl bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-200 font-bold text-xs flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <Download size={14} />
                    <span>Download SVG</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setEditingLogo(null)}
                    className="text-[11px] text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 text-center cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
