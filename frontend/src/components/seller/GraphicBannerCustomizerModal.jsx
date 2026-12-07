import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, Check, Download, Sparkles, RefreshCw, Palette, Type, 
  Tag, Sliders, Eye, Wand2
} from 'lucide-react';
import toast from 'react-hot-toast';

const PRESET_BADGES = [
  'SAVE 50%',
  '50% OFF',
  '30% OFF',
  'BUY 1 GET 1',
  'LIMITED OFFER',
  'HOT DEAL',
  'WEEKEND SPECIAL',
  'FRESH TODAY',
  'FLAT 40% OFF'
];

const THEMES = [
  { id: 'fire-red', name: 'Fire Red', primary: '#ef4444', secondary: '#f59e0b', text: '#ffffff' },
  { id: 'amber-wood', name: 'Amber Wood', primary: '#f59e0b', secondary: '#ea580c', text: '#ffffff' },
  { id: 'sunset-orange', name: 'Sunset Orange', primary: '#f97316', secondary: '#e11d48', text: '#ffffff' },
  { id: 'dark-gold', name: 'Golden Luxury', primary: '#eab308', secondary: '#ca8a04', text: '#000000' },
  { id: 'cyber-neon', name: 'Cyber Neon', primary: '#06b6d4', secondary: '#d946ef', text: '#ffffff' },
  { id: 'emerald-fresh', name: 'Emerald Fresh', primary: '#10b981', secondary: '#0d9488', text: '#ffffff' },
  { id: 'minimal-clean', name: 'Minimal Dark', primary: '#ffffff', secondary: '#94a3b8', text: '#0f172a' }
];

export default function GraphicBannerCustomizerModal({
  isOpen,
  onClose,
  banner,
  storeName = 'MY STORE',
  onApply
}) {
  const canvasRef = useRef(null);
  const [headline, setHeadline] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [badge, setBadge] = useState('SAVE 50%');
  const [brandTag, setBrandTag] = useState(storeName || 'MY STORE');
  const [ctaText, setCtaText] = useState('ORDER NOW');
  const [themeId, setThemeId] = useState('fire-red');
  const [isRendering, setIsRendering] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');

  // Sync initial banner values when banner opens
  useEffect(() => {
    if (banner) {
      setHeadline(banner.headline || 'DELICIOUS FOOD MENU');
      setSubtitle(banner.subtitle || 'Freshly made with secret family recipe & finest ingredients');
      setBadge(banner.badge || 'SAVE 50%');
      setBrandTag(storeName || 'MY STORE');
      setCtaText(banner.cta || 'ORDER NOW');
      setThemeId(banner.theme || 'fire-red');
    }
  }, [banner, storeName, isOpen]);

  // Render canvas whenever inputs or theme change
  useEffect(() => {
    if (!isOpen || !banner) return;
    renderBannerToCanvas();
  }, [isOpen, banner, headline, subtitle, badge, brandTag, ctaText, themeId]);

  const activeTheme = THEMES.find(t => t.id === themeId) || THEMES[0];

  const renderBannerToCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = 1200;
    const height = 450;
    canvas.width = width;
    canvas.height = height;

    setIsRendering(true);

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.src = banner.localUrl || banner.url;

    img.onload = () => {
      // 1. Draw Background Image cover
      const hRatio = width / img.width;
      const vRatio = height / img.height;
      const ratio = Math.max(hRatio, vRatio);
      const centerShiftX = (width - img.width * ratio) / 2;
      const centerShiftY = (height - img.height * ratio) / 2;

      ctx.clearRect(0, 0, width, height);
      ctx.drawImage(
        img,
        0, 0, img.width, img.height,
        centerShiftX, centerShiftY, img.width * ratio, img.height * ratio
      );

      // 2. Left-to-Right Dark Gradient for Text Legibility
      const grad = ctx.createLinearGradient(0, 0, width * 0.75, 0);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0.88)');
      grad.addColorStop(0.5, 'rgba(0, 0, 0, 0.65)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0.05)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // 3. Vignette Top and Bottom for depth
      const vGrad = ctx.createLinearGradient(0, 0, 0, height);
      vGrad.addColorStop(0, 'rgba(0, 0, 0, 0.45)');
      vGrad.addColorStop(0.5, 'rgba(0, 0, 0, 0)');
      vGrad.addColorStop(1, 'rgba(0, 0, 0, 0.65)');
      ctx.fillStyle = vGrad;
      ctx.fillRect(0, 0, width, height);

      // 4. Brand Tag Pill (Top Left)
      if (brandTag) {
        ctx.save();
        ctx.font = '900 15px system-ui, -apple-system, sans-serif';
        const brandText = brandTag.toUpperCase();
        const brandWidth = ctx.measureText(brandText).width;
        
        ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
        ctx.lineWidth = 1.5;
        
        const pillX = 45;
        const pillY = 40;
        const pillW = brandWidth + 30;
        const pillH = 34;
        const pillRadius = 8;
        
        ctx.beginPath();
        ctx.roundRect(pillX, pillY, pillW, pillH, pillRadius);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#f8fafc';
        ctx.textBaseline = 'middle';
        ctx.fillText(brandText, pillX + 15, pillY + pillH / 2);
        ctx.restore();
      }

      // 5. Discount Badge Pill / Starburst (Top Right)
      if (badge) {
        ctx.save();
        ctx.font = '900 20px system-ui, -apple-system, sans-serif';
        const badgeText = badge.toUpperCase();
        const badgeWidth = ctx.measureText(badgeText).width;

        const badgeW = badgeWidth + 40;
        const badgeH = 46;
        const badgeX = width - badgeW - 45;
        const badgeY = 35;

        // Gradient for badge
        const badgeGrad = ctx.createLinearGradient(badgeX, badgeY, badgeX + badgeW, badgeY + badgeH);
        badgeGrad.addColorStop(0, activeTheme.primary);
        badgeGrad.addColorStop(1, activeTheme.secondary);

        // Shadow
        ctx.shadowColor = 'rgba(0,0,0,0.5)';
        ctx.shadowBlur = 15;
        ctx.shadowOffsetY = 4;

        ctx.fillStyle = badgeGrad;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 23);
        ctx.fill();
        ctx.stroke();

        ctx.shadowColor = 'transparent';
        ctx.fillStyle = activeTheme.text;
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'center';
        ctx.fillText(badgeText, badgeX + badgeW / 2, badgeY + badgeH / 2 + 1);
        ctx.restore();
      }

      // 6. Main Headline (Split lines if long)
      ctx.save();
      ctx.font = '900 52px system-ui, -apple-system, sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.95)';
      ctx.shadowBlur = 18;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 4;
      ctx.textBaseline = 'top';

      const maxTextWidth = 720;
      const words = (headline || '').toUpperCase().split(' ');
      let line = '';
      let currentY = 135;
      const lineHeight = 58;

      for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + ' ';
        const metrics = ctx.measureText(testLine);
        const testWidth = metrics.width;
        if (testWidth > maxTextWidth && n > 0) {
          ctx.fillText(line.trim(), 45, currentY);
          line = words[n] + ' ';
          currentY += lineHeight;
        } else {
          line = testLine;
        }
      }
      ctx.fillText(line.trim(), 45, currentY);
      currentY += lineHeight + 8;
      ctx.restore();

      // 7. Subtitle Text
      if (subtitle) {
        ctx.save();
        ctx.font = '500 20px system-ui, -apple-system, sans-serif';
        ctx.fillStyle = '#cbd5e1';
        ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
        ctx.shadowBlur = 8;
        ctx.shadowOffsetY = 2;
        ctx.textBaseline = 'top';

        // Wrap subtitle
        const subWords = subtitle.split(' ');
        let subLine = '';
        for (let s = 0; s < subWords.length; s++) {
          const testSub = subLine + subWords[s] + ' ';
          if (ctx.measureText(testSub).width > 680 && s > 0) {
            ctx.fillText(subLine.trim(), 45, currentY);
            subLine = subWords[s] + ' ';
            currentY += 28;
            break; // max 2 lines
          } else {
            subLine = testSub;
          }
        }
        ctx.fillText(subLine.trim(), 45, currentY);
        ctx.restore();
      }

      // 8. Bottom CTA Button & Features Bar
      ctx.save();
      const ctaY = height - 75;

      // CTA Button
      ctx.font = '900 16px system-ui, -apple-system, sans-serif';
      const ctaW = ctx.measureText(ctaText.toUpperCase()).width + 44;
      const ctaH = 42;
      
      const ctaGrad = ctx.createLinearGradient(45, ctaY, 45 + ctaW, ctaY);
      ctaGrad.addColorStop(0, activeTheme.primary);
      ctaGrad.addColorStop(1, activeTheme.secondary);

      ctx.shadowColor = 'rgba(0, 0, 0, 0.5)';
      ctx.shadowBlur = 10;
      ctx.fillStyle = ctaGrad;
      ctx.beginPath();
      ctx.roundRect(45, ctaY, ctaW, ctaH, 10);
      ctx.fill();

      ctx.fillStyle = activeTheme.text;
      ctx.textBaseline = 'middle';
      ctx.textAlign = 'center';
      ctx.shadowColor = 'transparent';
      ctx.fillText(ctaText.toUpperCase(), 45 + ctaW / 2, ctaY + ctaH / 2);

      // Meta text alongside CTA
      ctx.font = '700 15px system-ui, -apple-system, sans-serif';
      ctx.fillStyle = '#e2e8f0';
      ctx.textAlign = 'left';
      ctx.fillText('• Fast Delivery • Quality Guaranteed ★ 4.9', 45 + ctaW + 20, ctaY + ctaH / 2);
      ctx.restore();

      // Update data URL preview
      try {
        const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
        setPreviewUrl(dataUrl);
      } catch (err) {
        console.error('Error generating preview dataUrl:', err);
      }
      setIsRendering(false);
    };

    img.onerror = () => {
      setIsRendering(false);
      toast.error('Failed to load base graphic image');
    };
  };

  const handleApplyBanner = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
      onApply(dataUrl, {
        ...banner,
        headline,
        subtitle,
        badge,
        cta: ctaText
      });
      toast.success('Custom graphic banner applied to store!');
      onClose();
    } catch (e) {
      toast.error('Failed to export banner. Please try again.');
    }
  };

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    try {
      const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
      const link = document.createElement('a');
      link.download = `${banner.id || 'store-banner'}-custom.jpg`;
      link.href = dataUrl;
      link.click();
      toast.success('Banner downloaded in high resolution (1200x450)!');
    } catch (e) {
      toast.error('Failed to download image.');
    }
  };

  // Lock body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [isOpen]);

  if (!isOpen || !banner || typeof document === 'undefined') return null;

  const modalContent = (
    <AnimatePresence>
      <div className="fixed inset-0 z-[99999] flex items-center justify-center p-2 sm:p-4 md:p-6 overflow-hidden">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/90 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="relative w-full max-w-5xl max-h-[92dvh] bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl flex flex-col overflow-hidden text-white z-10"
        >
          {/* Header */}
          <div className="p-4 md:px-6 border-b border-slate-800 bg-slate-900/90 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-orange-500 to-amber-500 flex items-center justify-center shadow-lg shadow-orange-500/20 text-white">
                <Wand2 size={20} />
              </div>
              <div>
                <h3 className="font-extrabold text-base md:text-lg text-white">Customize Graphic Banner</h3>
                <p className="text-xs text-slate-400">Edit headlines, promo badges, colors, and export in 1200x450 HD</p>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
            >
              <X size={18} />
            </button>
          </div>

          {/* Body: Split View - Live Canvas Preview on Top, Controls on Bottom */}
          <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
            {/* Live Canvas / Preview Screen */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-400 font-medium">
                <span className="flex items-center gap-1.5">
                  <Eye size={14} className="text-orange-400" /> Live Storefront Banner Preview
                </span>
                <span className="font-mono text-[11px] bg-slate-800 px-2 py-0.5 rounded text-slate-300">
                  1200 × 450 px
                </span>
              </div>

              {/* Hidden Canvas for rendering high resolution */}
              <canvas ref={canvasRef} className="hidden" />

              {/* Responsive Display Canvas Box */}
              <div className="relative aspect-[2.66/1] w-full rounded-2xl overflow-hidden border-2 border-slate-700 shadow-2xl bg-black">
                {previewUrl ? (
                  <img src={previewUrl} alt="Customized Graphic Banner" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-500 text-sm">
                    <RefreshCw className="animate-spin mr-2" size={18} /> Generating Graphic...
                  </div>
                )}
              </div>
            </div>

            {/* Editing Controls Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 bg-slate-950/70 border border-slate-800 rounded-2xl p-4 md:p-5">
              {/* Left Column: Headlines & Subtitles */}
              <div className="space-y-4">
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-slate-300 mb-1.5">
                    <Type size={14} className="text-orange-400" /> Promotional Headline
                  </label>
                  <input
                    type="text"
                    value={headline}
                    onChange={e => setHeadline(e.target.value)}
                    placeholder="e.g. DELICIOUS FOOD MENU"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white font-bold placeholder-slate-500 focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-300 mb-1.5 block">
                    Subtitle / Description
                  </label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={e => setSubtitle(e.target.value)}
                    placeholder="e.g. Freshly made with secret family recipe & finest ingredients"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-orange-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-300 mb-1.5 block">
                      Store Brand Tag
                    </label>
                    <input
                      type="text"
                      value={brandTag}
                      onChange={e => setBrandTag(e.target.value)}
                      placeholder="MY STORE"
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-semibold focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-300 mb-1.5 block">
                      Call-To-Action (CTA)
                    </label>
                    <input
                      type="text"
                      value={ctaText}
                      onChange={e => setCtaText(e.target.value)}
                      placeholder="ORDER NOW"
                      className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white font-semibold focus:outline-none focus:border-orange-500"
                    />
                  </div>
                </div>
              </div>

              {/* Right Column: Badges & Color Themes */}
              <div className="space-y-4">
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-slate-300 mb-1.5">
                    <Tag size={14} className="text-orange-400" /> Promo Badge Text
                  </label>
                  <input
                    type="text"
                    value={badge}
                    onChange={e => setBadge(e.target.value)}
                    placeholder="e.g. SAVE 50%"
                    className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-white font-black placeholder-slate-500 focus:outline-none focus:border-orange-500"
                  />

                  {/* Preset Badge Pills */}
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {PRESET_BADGES.map(p => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setBadge(p)}
                        className={`text-[10px] px-2 py-1 rounded-lg font-bold transition-all ${
                          badge === p 
                            ? 'bg-orange-500 text-white shadow-md' 
                            : 'bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700'
                        }`}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-bold text-slate-300 mb-1.5">
                    <Palette size={14} className="text-orange-400" /> Badge & Accent Color Theme
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {THEMES.map(t => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setThemeId(t.id)}
                        className={`flex items-center gap-2 p-2 rounded-xl border text-left text-xs font-bold transition-all ${
                          themeId === t.id
                            ? 'border-orange-500 bg-orange-500/10 text-white ring-1 ring-orange-500'
                            : 'border-slate-800 bg-slate-900/80 hover:bg-slate-800 text-slate-300'
                        }`}
                      >
                        <span 
                          className="w-4 h-4 rounded-full border border-white/20 shrink-0 shadow"
                          style={{ background: `linear-gradient(135deg, ${t.primary}, ${t.secondary})` }}
                        />
                        <span className="truncate">{t.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="p-4 md:px-6 border-t border-slate-800 bg-slate-900/95 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl text-xs font-bold transition"
            >
              Cancel
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={handleDownload}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition border border-slate-700"
              >
                <Download size={14} /> Download JPG
              </button>

              <button
                onClick={handleApplyBanner}
                className="px-5 py-2.5 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all shadow-lg shadow-orange-500/25 scale-100 hover:scale-102"
              >
                <Check size={15} /> Apply as Store Banner
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );

  return createPortal(modalContent, document.body);
}