import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, Download, Share2, Copy, Check, Sparkles, RefreshCw, 
  Palette, Sliders, Printer, MessageCircle, ExternalLink, 
  Image as ImageIcon, Upload, Plus, Trash2, CheckSquare, Square,
  ShoppingBag, Shield, Globe, Eye
} from 'lucide-react';
import toast from 'react-hot-toast';
import { apiClient as axios } from '@/utils/apiClient';
import StoreGraphicCard from './StoreGraphicCard';
import { FLYER_TEMPLATES } from '../../config/storeFlyerTemplates';

/**
 * Ensures a string is a valid absolute URL for QR scanning & clicking
 */
function ensureAbsoluteUrl(rawUrl) {
  if (!rawUrl) return window.location.origin;
  const trimmed = rawUrl.trim();
  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return `${window.location.origin}${trimmed}`;
  }
  return `https://${trimmed}`;
}

export default function StoreGraphicCardModal({
  isOpen,
  onClose,
  store = {},
  storeConfig = {},
  storeUrl: propStoreUrl = '',
  initialTemplateId = 'gourmet-chef-1'
}) {
  const [selectedTemplateId, setSelectedTemplateId] = useState(initialTemplateId);
  const [activeTab, setActiveTab] = useState('media'); // 'media' | 'customize' | 'templates'
  const [isExporting, setIsExporting] = useState(false);
  const [copied, setCopied] = useState(false);

  // File input refs
  const bannerFileInputRef = useRef(null);
  const logoFileInputRef = useRef(null);
  const customProdFileInputRef = useRef(null);

  // Template selection
  const template = useMemo(() => {
    return FLYER_TEMPLATES.find(t => t.id === selectedTemplateId) || FLYER_TEMPLATES[0];
  }, [selectedTemplateId]);

  // Mode: Use Store Live Design vs Custom / Template Design
  const [useStoreDefault, setUseStoreDefault] = useState(false);

  // Media States (Banner & Logo)
  const [customBannerUrl, setCustomBannerUrl] = useState('');
  const [customLogoUrl, setCustomLogoUrl] = useState('');

  // Products & Shelf States (4-5 maximum or 6)
  const [shelfCount, setShelfCount] = useState(5); // 4 | 5 | 6
  const [availableProducts, setAvailableProducts] = useState([]);
  const [selectedProductIds, setSelectedProductIds] = useState([]);
  const [customShelfItems, setCustomShelfItems] = useState([]);

  // New Custom Product Form State
  const [newProdTitle, setNewProdTitle] = useState('');
  const [newProdPrice, setNewProdPrice] = useState('');
  const [newProdImage, setNewProdImage] = useState('');
  const [showAddProductForm, setShowAddProductForm] = useState(false);

  // Customizable Text Fields
  const [storeName, setStoreName] = useState('');
  const [storeTagline, setStoreTagline] = useState('');
  const [headline, setHeadline] = useState('');
  const [subheadline, setSubheadline] = useState('');
  const [pitch, setPitch] = useState('');
  const [promoBadge, setPromoBadge] = useState('');
  const [storeUrl, setStoreUrl] = useState('');
  const [storePhone, setStorePhone] = useState('');

  // Sync initial store and template data on open
  useEffect(() => {
    if (!isOpen) return;

    const baseDomain = typeof window !== 'undefined' ? window.location.origin : 'https://world-commerce.com';
    
    // Detect if current page is already a store route (/store/:slug)
    let currentPathSlug = '';
    if (typeof window !== 'undefined') {
      const match = window.location.pathname.match(/\/store\/([^/?#]+)/i);
      if (match && match[1]) {
        currentPathSlug = match[1];
      }
    }

    const explicitUrl = propStoreUrl || store?.storeUrl || storeConfig?.storeUrl || '';
    const slug = currentPathSlug || store?.slug || store?.portfolioSlug || store?.username || store?.id || '';
    
    let resolvedUrl = '';
    if (explicitUrl) {
      resolvedUrl = explicitUrl;
    } else if (slug) {
      resolvedUrl = `${baseDomain}/store/${slug}`;
    } else if (typeof window !== 'undefined' && window.location.pathname.startsWith('/store/')) {
      resolvedUrl = window.location.href;
    } else {
      resolvedUrl = baseDomain;
    }

    const liveStoreName = storeConfig?.storeName || store?.storeName || store?.name || 'World-Commerce';
    const liveTagline = store?.tagline || storeConfig?.tagline || template.subtitle || 'Delicious Food, Great Service!';
    const liveBanner = store?.bannerUrl || storeConfig?.bannerUrl || store?.bgImage || '';
    const liveLogo = store?.logoUrl || storeConfig?.logoUrl || store?.avatarUrl || '';

    setStoreName(liveStoreName);
    setStoreTagline(liveTagline);
    setHeadline(template.headline || 'Your One-Stop Online Store');
    setSubheadline(template.subheadline || 'for Quality Products & Personal Chef Services');
    setPitch(template.pitch || 'Shop • Order • Enjoy');
    setPromoBadge(template.promoBadge || 'UP TO 50% OFF');
    setStoreUrl(resolvedUrl);
    setStorePhone(storeConfig?.whatsappNumber || store?.phone || '+234 800 000 0000');

    // Store defaults
    if (liveBanner) {
      setCustomBannerUrl(liveBanner);
    }
    if (liveLogo) {
      setCustomLogoUrl(liveLogo);
    }

    // Load available products from store prop or fetch
    if (Array.isArray(store?.products) && store.products.length > 0) {
      setAvailableProducts(store.products);
      setSelectedProductIds(store.products.slice(0, 5).map(p => p.id || p._id));
    } else {
      // Try to fetch seller's live products
      axios.get('/api/v1/products/my-products', { withCredentials: true })
        .then(res => {
          if (res.data?.success && Array.isArray(res.data.products) && res.data.products.length > 0) {
            setAvailableProducts(res.data.products);
            setSelectedProductIds(res.data.products.slice(0, 5).map(p => p.id || p._id));
          } else {
            // Fallback to template categories as items
            setAvailableProducts([]);
          }
        })
        .catch(() => {
          setAvailableProducts([]);
        });
    }
  }, [isOpen, store, storeConfig, template]);

  // Handle template selection
  const handleSelectTemplate = (tplId) => {
    setSelectedTemplateId(tplId);
    const chosen = FLYER_TEMPLATES.find(t => t.id === tplId);
    if (chosen) {
      setStoreTagline(chosen.subtitle);
      setHeadline(chosen.headline);
      setSubheadline(chosen.subheadline);
      setPitch(chosen.pitch);
      setPromoBadge(chosen.promoBadge);
      if (!useStoreDefault) {
        setCustomBannerUrl(chosen.bgUrl);
      }
    }
  };

  // Toggle "Use Store Default Design"
  const handleToggleStoreDefault = () => {
    const nextState = !useStoreDefault;
    setUseStoreDefault(nextState);

    if (nextState) {
      // Apply store live details
      const liveBanner = store?.bannerUrl || storeConfig?.bannerUrl || store?.bgImage;
      const liveLogo = store?.logoUrl || storeConfig?.logoUrl || store?.avatarUrl;
      const liveStoreName = storeConfig?.storeName || store?.storeName || store?.name || 'My Store';
      const liveTagline = store?.tagline || storeConfig?.tagline || 'Shop Smart. Live Better.';

      if (liveBanner) setCustomBannerUrl(liveBanner);
      if (liveLogo) setCustomLogoUrl(liveLogo);
      if (liveStoreName) setStoreName(liveStoreName);
      if (liveTagline) setStoreTagline(liveTagline);

      if (availableProducts.length > 0) {
        setSelectedProductIds(availableProducts.slice(0, shelfCount).map(p => p.id || p._id));
      }
      toast.success('Applied Store Live Design (Banner, Logo & Products)');
    } else {
      toast('Switched to Custom Design Mode', { icon: '🎨' });
    }
  };

  // Banner file upload handler
  const handleBannerFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (PNG, JPG, WebP)');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setCustomBannerUrl(reader.result);
      setUseStoreDefault(false);
      toast.success('Custom banner uploaded successfully!');
    };
    reader.readAsDataURL(file);
  };

  // Logo file upload handler
  const handleLogoFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file (PNG, JPG, WebP)');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setCustomLogoUrl(reader.result);
      setUseStoreDefault(false);
      toast.success('Custom logo uploaded successfully!');
    };
    reader.readAsDataURL(file);
  };

  // Custom product image file upload handler
  const handleCustomProdImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      setNewProdImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  // Add custom product to shelf
  const handleAddCustomProduct = () => {
    if (!newProdTitle.trim()) {
      toast.error('Please enter a product title');
      return;
    }
    const newProd = {
      id: `custom-p-${Date.now()}`,
      title: newProdTitle.trim(),
      price: newProdPrice ? Number(newProdPrice) : undefined,
      imageUrl: newProdImage || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&h=200&fit=crop'
    };

    setCustomShelfItems(prev => [newProd, ...prev]);
    setSelectedProductIds(prev => [newProd.id, ...prev].slice(0, shelfCount));
    setNewProdTitle('');
    setNewProdPrice('');
    setNewProdImage('');
    setShowAddProductForm(false);
    toast.success('Custom product added to flyer shelf!');
  };

  // Toggle selection of a product for the shelf
  const toggleProductSelection = (productId) => {
    setSelectedProductIds(prev => {
      if (prev.includes(productId)) {
        return prev.filter(id => id !== productId);
      } else {
        if (prev.length >= shelfCount) {
          toast.error(`You have selected the maximum (${shelfCount}) products for this shelf size.`);
          return prev;
        }
        return [...prev, productId];
      }
    });
  };

  // Compile the active 4-6 products for the shelf
  const activeShelfProducts = useMemo(() => {
    const allCandidates = [...customShelfItems, ...availableProducts];
    
    // If user has chosen specific product IDs
    if (selectedProductIds.length > 0 && allCandidates.length > 0) {
      const selected = allCandidates.filter(p => selectedProductIds.includes(p.id || p._id));
      if (selected.length > 0) {
        // If selected is fewer than shelfCount, pad with template categories
        if (selected.length < shelfCount) {
          const pads = (template.categories || []).slice(0, shelfCount - selected.length).map((c, i) => ({
            id: `pad-${i}`,
            title: c.name,
            imageUrl: c.img
          }));
          return [...selected, ...pads].slice(0, shelfCount);
        }
        return selected.slice(0, shelfCount);
      }
    }

    // If available products exist but none selected, use top N
    if (availableProducts.length > 0) {
      return availableProducts.slice(0, shelfCount);
    }

    // Default to template categories
    return (template.categories || []).slice(0, shelfCount).map((c, i) => ({
      id: `cat-${i}`,
      title: c.name,
      imageUrl: c.img
    }));
  }, [availableProducts, customShelfItems, selectedProductIds, shelfCount, template]);

  // Absolute, scannable store URL
  const verifiedStoreUrl = useMemo(() => {
    return ensureAbsoluteUrl(storeUrl);
  }, [storeUrl]);

  // Copy link
  const handleCopyLink = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(verifiedStoreUrl);
      setCopied(true);
      toast.success('Direct store link copied!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // WhatsApp share
  const handleShareWhatsApp = () => {
    const text = `🛍️ *Visit ${storeName} Online Store!*\n\n${headline}\n✨ ${subheadline}\n🔥 Special Offer: *${promoBadge}*\n\n👉 Click here to order directly:\n${verifiedStoreUrl}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(text)}`;
    window.open(waUrl, '_blank');
  };

  /**
   * HIGH-RESOLUTION 1200x1200px CANVAS EXPORT ENGINE
   */
  const handleDownloadFlyer = async () => {
    try {
      setIsExporting(true);
      toast.loading('Generating high-resolution 1200x1200px graphic flyer...', { id: 'flyer-export' });

      const qrSvg = document.getElementById('store-flyer-modal-qr');
      if (!qrSvg) {
        throw new Error('QR Code element not found');
      }

      // 1. Convert QR SVG to image data URL with explicit dimensions & xmlns
      let svgString = new XMLSerializer().serializeToString(qrSvg);
      if (!svgString.includes('xmlns=')) {
        svgString = svgString.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
      }
      if (!svgString.includes('width=')) {
        svgString = svgString.replace('<svg', '<svg width="240" height="240"');
      }

      const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
      const URLObj = window.URL || window.webkitURL || window;
      const qrBlobUrl = URLObj.createObjectURL(svgBlob);

      const qrImage = new Image();
      await new Promise((resolve, reject) => {
        qrImage.onload = resolve;
        qrImage.onerror = reject;
        qrImage.src = qrBlobUrl;
      });

      // 2. Load Effective Background Image
      const bgImg = new Image();
      bgImg.crossOrigin = 'anonymous';
      const effectiveBg = customBannerUrl || template.bgUrl || template.fallbackHero;
      
      await new Promise((resolve) => {
        bgImg.onload = resolve;
        bgImg.onerror = () => {
          bgImg.src = template.fallbackHero;
          bgImg.onload = resolve;
          bgImg.onerror = resolve;
        };
        bgImg.src = effectiveBg;
      });

      // 3. Load Logo Image if available
      let logoImg = null;
      if (customLogoUrl) {
        logoImg = new Image();
        logoImg.crossOrigin = 'anonymous';
        await new Promise((resolve) => {
          logoImg.onload = resolve;
          logoImg.onerror = resolve;
          logoImg.src = customLogoUrl;
        });
      }

      // 4. Preload Product Images for the Shelf
      const loadedShelfImages = await Promise.all(activeShelfProducts.map(async (prod) => {
        const rawUrl = prod.imageUrl || 
                       (typeof prod.images?.[0] === 'string' ? prod.images[0] : prod.images?.[0]?.url) || 
                       prod.coverUrl || 
                       prod.img || 
                       prod.image;
        if (!rawUrl) return null;
        const img = new Image();
        img.crossOrigin = 'anonymous';
        return new Promise((resolve) => {
          img.onload = () => resolve(img);
          img.onerror = () => resolve(null);
          img.src = rawUrl;
        });
      }));

      // 5. Setup 1200x1200px Canvas
      const canvas = document.createElement('canvas');
      const size = 1200;
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');

      // Helper function: always call beginPath() to avoid path accumulation bugs!
      const drawRoundRect = (x, y, w, h, r, fillStyle = null, strokeStyle = null, lineWidth = 1) => {
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(x, y, w, h, r);
        } else {
          ctx.rect(x, y, w, h);
        }
        if (fillStyle) {
          ctx.fillStyle = fillStyle;
          ctx.fill();
        }
        if (strokeStyle) {
          ctx.strokeStyle = strokeStyle;
          ctx.lineWidth = lineWidth;
          ctx.stroke();
        }
      };

      // Base Background
      ctx.fillStyle = '#0a0a0a';
      ctx.fillRect(0, 0, size, size);

      if (bgImg.complete && bgImg.naturalWidth > 0) {
        ctx.drawImage(bgImg, 0, 0, size, size);
      }

      // Gradient overlay for readability
      const gradient = ctx.createLinearGradient(0, 0, 0, size);
      gradient.addColorStop(0, 'rgba(0, 0, 0, 0.75)');
      gradient.addColorStop(0.35, 'rgba(0, 0, 0, 0.45)');
      gradient.addColorStop(0.70, 'rgba(0, 0, 0, 0.70)');
      gradient.addColorStop(1, 'rgba(0, 0, 0, 0.98)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, size, size);

      // --- HEADER ---
      // Logo Plate Container (White rounded card)
      drawRoundRect(45, 45, 72, 72, 16, '#ffffff', 'rgba(255,255,255,0.25)', 2);

      if (logoImg && logoImg.complete && logoImg.naturalWidth > 0) {
        ctx.save();
        ctx.beginPath();
        if (ctx.roundRect) {
          ctx.roundRect(47, 47, 68, 68, 14);
        } else {
          ctx.rect(47, 47, 68, 68);
        }
        ctx.clip();
        ctx.drawImage(logoImg, 47, 47, 68, 68);
        ctx.restore();
      } else {
        ctx.beginPath();
        ctx.fillStyle = template.themeColor || '#e11d48';
        ctx.arc(81, 81, 24, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 24px "Inter", "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(storeName ? storeName.charAt(0).toUpperCase() : 'S', 81, 89);
      }

      // Store Name
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 36px "Inter", "Segoe UI", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(storeName.slice(0, 26), 135, 82);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
      ctx.font = '500 20px "Inter", "Segoe UI", sans-serif';
      ctx.fillText('Shop Smart. Live Better.', 135, 110);

      // Top Right Slogan / Tagline
      ctx.fillStyle = template.accentColor || '#fbbf24';
      ctx.font = 'italic bold 28px Georgia, serif';
      ctx.textAlign = 'right';
      ctx.fillText(storeTagline, size - 45, 85);

      // --- HERO TEXT (Left) ---
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.font = '600 26px "Inter", sans-serif';
      ctx.fillText('Your One-Stop', 45, 210);

      ctx.fillStyle = '#ffffff';
      ctx.font = '900 52px "Inter", sans-serif';
      ctx.fillText('Online ', 45, 268);
      const onlineWidth = ctx.measureText('Online ').width;
      ctx.fillStyle = template.themeColor || '#e11d48';
      ctx.fillText('Store', 45 + onlineWidth, 268);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      ctx.font = '500 24px "Inter", sans-serif';
      ctx.fillText(subheadline.slice(0, 44), 45, 318);

      ctx.fillStyle = template.accentColor || '#fbbf24';
      ctx.font = 'italic bold 28px Georgia, serif';
      ctx.fillText(pitch, 45, 368);

      // Promo Badge Pill (Dynamic width based on text length)
      if (promoBadge) {
        ctx.font = 'bold 20px "Inter", sans-serif';
        const badgeLabel = `🔥  ${promoBadge}`;
        const measuredW = ctx.measureText(badgeLabel).width;
        const pillW = Math.max(220, measuredW + 40);
        drawRoundRect(45, 405, pillW, 48, 24, template.themeColor || '#e11d48', 'rgba(255, 255, 255, 0.2)', 1.5);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 20px "Inter", sans-serif';
        ctx.textAlign = 'left';
        ctx.fillText(badgeLabel, 65, 436);
      }

      // --- QR CODE CONTAINER (Right - Clean White Card Plate) ---
      const qrBoxX = size - 365;
      const qrBoxY = 150;
      const qrBoxW = 320;
      const qrBoxH = 395;

      // Outer White Card Plate with red border
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 8;
      drawRoundRect(qrBoxX, qrBoxY, qrBoxW, qrBoxH, 26, '#ffffff', template.themeColor || '#e11d48', 4);
      ctx.restore();

      // Top Red Banner on QR Card
      drawRoundRect(qrBoxX + 16, qrBoxY + 16, qrBoxW - 32, 52, 12, template.themeColor || '#e11d48');

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 19px "Inter", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('SCAN QR CODE', qrBoxX + qrBoxW / 2, qrBoxY + 40);
      ctx.font = '600 12px "Inter", sans-serif';
      ctx.fillText('TO VISIT OUR STORE', qrBoxX + qrBoxW / 2, qrBoxY + 58);

      // Draw QR Image with crisp quiet zone
      const qrDrawSize = 220;
      const qrDrawX = qrBoxX + (qrBoxW - qrDrawSize) / 2;
      const qrDrawY = qrBoxY + 80;
      if (qrImage.complete && qrImage.naturalWidth > 0) {
        ctx.drawImage(qrImage, qrDrawX, qrDrawY, qrDrawSize, qrDrawSize);
      }

      // Bottom "Shop Now" Button on QR Card
      drawRoundRect(qrBoxX + 16, qrBoxY + qrBoxH - 60, qrBoxW - 32, 44, 12, template.themeColor || '#e11d48');

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 18px "Inter", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('🛍️  Shop Now', qrBoxX + qrBoxW / 2, qrBoxY + qrBoxH - 32);

      // --- TRUST BADGES BAR ---
      drawRoundRect(40, 580, size - 80, 75, 20, 'rgba(15, 23, 42, 0.90)', 'rgba(255, 255, 255, 0.18)', 1.5);

      const trustItems = template.trustBadges || [
        { label: 'Secure Shopping' },
        { label: 'Fast Delivery' },
        { label: '24/7 Support' },
        { label: 'Premium Quality' }
      ];
      const colStep = (size - 80) / trustItems.length;
      trustItems.forEach((t, i) => {
        const xPos = 40 + (i * colStep) + colStep / 2;
        ctx.fillStyle = template.accentColor || '#fbbf24';
        ctx.font = 'bold 20px "Inter", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('★', xPos - ctx.measureText(t.label).width / 2 - 12, 625);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 19px "Inter", sans-serif';
        ctx.fillText(t.label, xPos + 8, 625);
      });

      // --- OUR PRODUCTS & SERVICES SHELF HEADER ---
      drawRoundRect(40, 680, 290, 42, 10, template.themeColor || '#e11d48');
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 17px "Inter", sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('OUR PRODUCTS & SERVICES', 56, 707);

      drawRoundRect(size - 280, 680, 240, 42, 21, template.themeColor || '#e11d48');
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 17px "Inter", sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('Visit Our Store Today! >', size - 62, 707);

      // --- SHELF CARDS WITH REAL IMAGES ---
      const shelfY = 740;
      const totalWidth = size - 80;
      const count = activeShelfProducts.length;
      const cardGap = 12;
      const cardW = (totalWidth - (count - 1) * cardGap) / count;
      const cardH = 320;
      const shelfStartX = 40;

      activeShelfProducts.forEach((prod, idx) => {
        const cX = shelfStartX + idx * (cardW + cardGap);

        // 1. Card Background
        drawRoundRect(cX, shelfY, cardW, cardH, 20, 'rgba(24, 24, 27, 0.94)', 'rgba(255, 255, 255, 0.14)', 1.5);

        // 2. Thumbnail Box
        const thumbX = cX + 10;
        const thumbY = shelfY + 10;
        const thumbW = cardW - 20;
        const thumbH = 210;

        drawRoundRect(thumbX, thumbY, thumbW, thumbH, 14, '#0f172a');

        // Draw preloaded product image
        const prodImg = loadedShelfImages[idx];
        if (prodImg && prodImg.complete && prodImg.naturalWidth > 0) {
          ctx.save();
          ctx.beginPath();
          if (ctx.roundRect) {
            ctx.roundRect(thumbX, thumbY, thumbW, thumbH, 14);
          } else {
            ctx.rect(thumbX, thumbY, thumbW, thumbH);
          }
          ctx.clip();

          // Cover crop
          const sW = prodImg.naturalWidth;
          const sH = prodImg.naturalHeight;
          const ratio = Math.max(thumbW / sW, thumbH / sH);
          const dW = sW * ratio;
          const dH = sH * ratio;
          const dX = thumbX + (thumbW - dW) / 2;
          const dY = thumbY + (thumbH - dH) / 2;
          ctx.drawImage(prodImg, dX, dY, dW, dH);
          ctx.restore();
        } else {
          ctx.fillStyle = '#64748b';
          ctx.font = 'bold 44px "Inter", sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('🛍️', thumbX + thumbW / 2, thumbY + thumbH / 2 + 16);
        }

        // Product Title
        ctx.textAlign = 'center';
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 18px "Inter", "Segoe UI", sans-serif';
        const pTitle = prod.title || prod.name || `Item ${idx + 1}`;
        ctx.fillText(pTitle.slice(0, 18), cX + cardW / 2, shelfY + 255);

        // Price Tag
        if (prod.price !== undefined && prod.price !== null && prod.price !== '') {
          ctx.fillStyle = template.accentColor || '#fbbf24';
          ctx.font = 'bold 17px "Inter", "Segoe UI", sans-serif';
          ctx.fillText(`₦${Number(prod.price).toLocaleString()}`, cX + cardW / 2, shelfY + 288);
        }
      });

      // --- FOOTER BAR ---
      ctx.fillStyle = '#09090b';
      ctx.fillRect(0, size - 110, size, 110);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, size - 110);
      ctx.lineTo(size, size - 110);
      ctx.stroke();

      // Website URL (Left)
      ctx.textAlign = 'left';
      ctx.fillStyle = '#ffffff';
      ctx.font = '600 24px "Inter", sans-serif';
      const cleanUrl = verifiedStoreUrl.replace(/^https?:\/\//, '').replace(/\/$/, '');
      ctx.fillText(`🌐  ${cleanUrl}`, 45, size - 50);

      // Closing Tagline (Right)
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
      ctx.font = 'italic bold 22px Georgia, serif';
      ctx.fillText(template.tagline || 'Your Satisfaction, Our Priority!', size - 45, size - 50);

      // Download file
      const pngUrl = canvas.toDataURL('image/png');
      const safeStoreName = storeName.toLowerCase().replace(/[^a-z0-9]/g, '-');
      const downloadLink = document.createElement('a');
      downloadLink.download = `${safeStoreName || 'store'}-graphic-flyer.png`;
      downloadLink.href = pngUrl;
      downloadLink.click();

      URLObj.revokeObjectURL(qrBlobUrl);
      toast.dismiss('flyer-export');
      toast.success('High-Resolution Graphic Flyer downloaded!');
      setIsExporting(false);
    } catch (err) {
      console.error('Failed to export graphic flyer:', err);
      toast.dismiss('flyer-export');
      toast.error('Failed to export flyer. Please try again.');
      setIsExporting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[150] flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/85 backdrop-blur-md"
        />

        {/* Modal Window */}
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="relative w-full max-w-6xl bg-zinc-950 border border-white/10 rounded-3xl shadow-2xl overflow-hidden z-10 text-white flex flex-col max-h-[94vh]"
        >
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between bg-zinc-900/60">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-red-600 to-amber-500 flex items-center justify-center text-white shadow-lg">
                <Sparkles size={20} />
              </div>
              <div>
                <h3 className="text-lg font-black tracking-tight text-white flex items-center gap-2">
                  Professional Store Graphic Card
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 border border-red-500/30">
                    Social Flyer
                  </span>
                </h3>
                <p className="text-xs text-zinc-400">
                  Fully customizable 1:1 promo card with live QR Code, store link, and custom banner, logo & products.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {/* Store Live Design One-Click Switch */}
              <button
                type="button"
                onClick={handleToggleStoreDefault}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border ${
                  useStoreDefault
                    ? 'bg-emerald-600 text-white border-emerald-400 shadow-md ring-2 ring-emerald-500/30'
                    : 'bg-zinc-800 text-zinc-300 border-white/10 hover:border-white/20'
                }`}
                title="Toggle between store live configuration and custom edits"
              >
                <Sparkles size={14} className={useStoreDefault ? 'text-amber-300 animate-spin' : ''} />
                <span>{useStoreDefault ? '✓ Using Store Design' : 'Use Store Default Design'}</span>
              </button>

              <button
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-zinc-300 hover:text-white flex items-center justify-center transition"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left 6-7 Columns: Real-Time Live Preview */}
            <div className="lg:col-span-6 xl:col-span-7 flex flex-col items-center justify-start">
              <div className="w-full max-w-[540px]">
                <StoreGraphicCard
                  storeName={storeName}
                  storeTagline={storeTagline}
                  headline={headline}
                  subheadline={subheadline}
                  pitch={pitch}
                  promoBadge={promoBadge}
                  storeUrl={verifiedStoreUrl}
                  storePhone={storePhone}
                  logoUrl={customLogoUrl}
                  customBannerUrl={customBannerUrl}
                  template={template}
                  shelfProducts={activeShelfProducts}
                  shelfCount={shelfCount}
                  qrId="store-flyer-modal-qr"
                />
              </div>

              {/* Direct Link Indicator & Test Action */}
              <div className="mt-3 w-full max-w-[540px] bg-zinc-900/80 border border-white/10 rounded-xl px-3.5 py-2 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 truncate max-w-[320px]">
                  <Globe size={14} className="text-amber-400 shrink-0" />
                  <span className="text-zinc-400">Target Link:</span>
                  <a 
                    href={verifiedStoreUrl} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="font-mono text-zinc-200 hover:text-amber-400 underline truncate"
                  >
                    {verifiedStoreUrl}
                  </a>
                </div>
                <a
                  href={verifiedStoreUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-amber-300 font-bold text-[11px] flex items-center gap-1 shrink-0 border border-amber-400/30"
                >
                  <ExternalLink size={12} />
                  <span>Test Link</span>
                </a>
              </div>

              {/* Action Buttons Under Preview */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3 w-full max-w-[540px]">
                <button
                  type="button"
                  onClick={handleDownloadFlyer}
                  disabled={isExporting}
                  className="flex-1 min-w-[200px] h-11 px-5 rounded-xl bg-gradient-to-r from-red-600 to-amber-500 hover:from-red-500 hover:to-amber-400 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-xl hover:scale-[1.02] active:scale-[0.98] transition cursor-pointer"
                >
                  <Download size={16} />
                  <span>{isExporting ? 'Exporting 1200x1200px...' : 'Download High-Res Flyer (PNG)'}</span>
                </button>

                <button
                  type="button"
                  onClick={handleShareWhatsApp}
                  className="h-11 px-4 rounded-xl bg-[#25D366] hover:bg-[#20ba59] text-black font-extrabold text-sm flex items-center justify-center gap-2 shadow-lg hover:scale-[1.02] active:scale-[0.98] transition cursor-pointer"
                  title="Share to WhatsApp"
                >
                  <MessageCircle size={16} className="fill-black" />
                  <span>Share on WhatsApp</span>
                </button>

                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="h-11 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-sm flex items-center justify-center gap-2 border border-white/10 transition cursor-pointer"
                  title="Copy Store Link"
                >
                  {copied ? <Check size={16} className="text-emerald-400" /> : <Copy size={16} />}
                  <span>{copied ? 'Copied!' : 'Copy Link'}</span>
                </button>
              </div>
            </div>

            {/* Right 6-5 Columns: Customizer Controls */}
            <div className="lg:col-span-6 xl:col-span-5 flex flex-col space-y-4">
              {/* Tab Navigation */}
              <div className="flex bg-zinc-900 p-1 rounded-xl border border-white/10">
                <button
                  type="button"
                  onClick={() => setActiveTab('media')}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1.5 ${
                    activeTab === 'media' ? 'bg-zinc-800 text-white shadow' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Upload size={14} />
                  <span>Uploads & Shelf</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('customize')}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1.5 ${
                    activeTab === 'customize' ? 'bg-zinc-800 text-white shadow' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Sliders size={14} />
                  <span>Text & Links</span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('templates')}
                  className={`flex-1 py-2 text-xs font-bold rounded-lg transition flex items-center justify-center gap-1.5 ${
                    activeTab === 'templates' ? 'bg-zinc-800 text-white shadow' : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  <Palette size={14} />
                  <span>Templates ({FLYER_TEMPLATES.length})</span>
                </button>
              </div>

              {/* TAB 1: MEDIA & SHELF PRODUCTS */}
              {activeTab === 'media' && (
                <div className="space-y-4 bg-zinc-900/50 p-4 rounded-2xl border border-white/5">
                  
                  {/* Banner Upload Section */}
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-extrabold text-white flex items-center gap-1.5">
                        <ImageIcon size={14} className="text-red-400" />
                        <span>Flyer Banner Image</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => bannerFileInputRef.current?.click()}
                        className="text-[11px] font-bold text-red-400 hover:text-red-300 flex items-center gap-1 bg-red-500/10 px-2 py-1 rounded-lg border border-red-500/20"
                      >
                        <Upload size={12} />
                        <span>Upload File</span>
                      </button>
                    </div>

                    <input
                      ref={bannerFileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleBannerFileChange}
                      className="hidden"
                    />

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={customBannerUrl}
                        onChange={(e) => {
                          setCustomBannerUrl(e.target.value);
                          setUseStoreDefault(false);
                        }}
                        placeholder="Paste banner image URL or upload above..."
                        className="flex-1 bg-zinc-800 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-red-500"
                      />
                      {customBannerUrl && (
                        <button
                          type="button"
                          onClick={() => setCustomBannerUrl('')}
                          className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white rounded-xl text-xs"
                          title="Reset to template banner"
                        >
                          Reset
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Logo Upload Section */}
                  <div className="space-y-2 pt-2 border-t border-white/5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-extrabold text-white flex items-center gap-1.5">
                        <ShoppingBag size={14} className="text-amber-400" />
                        <span>Store Logo / Avatar</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => logoFileInputRef.current?.click()}
                        className="text-[11px] font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1 bg-amber-500/10 px-2 py-1 rounded-lg border border-amber-500/20"
                      >
                        <Upload size={12} />
                        <span>Upload Logo</span>
                      </button>
                    </div>

                    <input
                      ref={logoFileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleLogoFileChange}
                      className="hidden"
                    />

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={customLogoUrl}
                        onChange={(e) => {
                          setCustomLogoUrl(e.target.value);
                          setUseStoreDefault(false);
                        }}
                        placeholder="Paste logo image URL or upload above..."
                        className="flex-1 bg-zinc-800 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-zinc-200 focus:outline-none focus:border-red-500"
                      />
                      {customLogoUrl && (
                        <button
                          type="button"
                          onClick={() => setCustomLogoUrl('')}
                          className="px-2 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white rounded-xl text-xs"
                          title="Reset to default icon"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Product Shelf Configuration (4-5 products maximum & more) */}
                  <div className="space-y-2 pt-2 border-t border-white/5">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-extrabold text-white">
                        Product Shelf Display
                      </label>
                      
                      {/* Shelf count selector (4, 5, or 6 items) */}
                      <div className="flex items-center gap-1 bg-zinc-800 p-0.5 rounded-lg border border-white/10">
                        {[4, 5, 6].map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => setShelfCount(num)}
                            className={`px-2 py-0.5 rounded text-[11px] font-extrabold transition ${
                              shelfCount === num
                                ? 'bg-red-600 text-white shadow'
                                : 'text-zinc-400 hover:text-white'
                            }`}
                          >
                            {num} Items
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] text-zinc-400">
                      <span>Showing {activeShelfProducts.length} items on flyer shelf</span>
                      <button
                        type="button"
                        onClick={() => setShowAddProductForm(!showAddProductForm)}
                        className="text-amber-400 hover:text-amber-300 font-bold flex items-center gap-1"
                      >
                        <Plus size={12} />
                        <span>Add Custom Item</span>
                      </button>
                    </div>

                    {/* Quick Add Custom Product Form */}
                    {showAddProductForm && (
                      <div className="p-3 bg-zinc-800/80 rounded-xl border border-amber-400/30 space-y-2">
                        <div className="text-[11px] font-bold text-amber-400">New Shelf Product Item:</div>
                        <div className="grid grid-cols-2 gap-2">
                          <input
                            type="text"
                            placeholder="Product Title *"
                            value={newProdTitle}
                            onChange={(e) => setNewProdTitle(e.target.value)}
                            className="bg-zinc-900 border border-white/10 rounded-lg px-2 py-1 text-xs"
                          />
                          <input
                            type="number"
                            placeholder="Price (₦) optional"
                            value={newProdPrice}
                            onChange={(e) => setNewProdPrice(e.target.value)}
                            className="bg-zinc-900 border border-white/10 rounded-lg px-2 py-1 text-xs"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            ref={customProdFileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleCustomProdImageChange}
                            className="hidden"
                          />
                          <button
                            type="button"
                            onClick={() => customProdFileInputRef.current?.click()}
                            className="px-2 py-1 bg-zinc-700 hover:bg-zinc-600 text-white rounded text-[11px] font-bold flex items-center gap-1"
                          >
                            <Upload size={11} />
                            <span>{newProdImage ? '✓ Photo Selected' : 'Upload Photo'}</span>
                          </button>
                          <input
                            type="text"
                            placeholder="or Image URL..."
                            value={newProdImage}
                            onChange={(e) => setNewProdImage(e.target.value)}
                            className="flex-1 bg-zinc-900 border border-white/10 rounded-lg px-2 py-1 text-xs"
                          />
                          <button
                            type="button"
                            onClick={handleAddCustomProduct}
                            className="px-3 py-1 bg-emerald-600 hover:bg-emerald-500 text-white rounded text-[11px] font-bold"
                          >
                            Add
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Available Products Picker / Checklist */}
                    <div className="max-h-[160px] overflow-y-auto space-y-1.5 pr-1">
                      {[...customShelfItems, ...availableProducts].map((item) => {
                        const itemId = item.id || item._id;
                        const isSelected = selectedProductIds.includes(itemId);
                        const itemImg = item.imageUrl || item.coverUrl || item.img || (item.images && item.images[0]?.url);

                        return (
                          <div
                            key={itemId}
                            onClick={() => toggleProductSelection(itemId)}
                            className={`p-2 rounded-xl border flex items-center justify-between gap-2 cursor-pointer transition ${
                              isSelected
                                ? 'bg-zinc-800 border-red-500/80 text-white'
                                : 'bg-zinc-900/60 border-white/5 text-zinc-400 hover:border-white/15'
                            }`}
                          >
                            <div className="flex items-center gap-2 truncate">
                              <div className="w-7 h-7 rounded-lg overflow-hidden bg-black shrink-0 border border-white/10">
                                <img
                                  src={itemImg}
                                  alt={item.title || item.name}
                                  className="w-full h-full object-cover"
                                  onError={(e) => {
                                    e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=60&h=60&fit=crop';
                                  }}
                                />
                              </div>
                              <span className="text-xs font-semibold truncate">{item.title || item.name}</span>
                              {item.price && (
                                <span className="text-[10px] text-amber-400 font-bold">
                                  ₦{Number(item.price).toLocaleString()}
                                </span>
                              )}
                            </div>

                            <div className="shrink-0 text-red-500">
                              {isSelected ? <CheckSquare size={16} /> : <Square size={16} className="text-zinc-600" />}
                            </div>
                          </div>
                        );
                      })}
                      {availableProducts.length === 0 && customShelfItems.length === 0 && (
                        <div className="p-3 text-center text-xs text-zinc-500 bg-zinc-900/40 rounded-xl">
                          No store products yet. Flyer is showing template category items. You can use "Add Custom Item" above to add products!
                        </div>
                      )}
                    </div>

                  </div>

                </div>
              )}

              {/* TAB 2: CUSTOMIZE COPY & STORE URL */}
              {activeTab === 'customize' && (
                <div className="space-y-3.5 bg-zinc-900/50 p-4 rounded-2xl border border-white/5">
                  <div>
                    <label className="text-[11px] font-bold text-zinc-400 block mb-1">Store / Brand Name</label>
                    <input
                      type="text"
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                      className="w-full bg-zinc-800 border border-white/10 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:border-red-500"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-zinc-400 block mb-1">Script Slogan (Top Right)</label>
                    <input
                      type="text"
                      value={storeTagline}
                      onChange={(e) => setStoreTagline(e.target.value)}
                      placeholder="Delicious Food, Great Service!"
                      className="w-full bg-zinc-800 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-red-500"
                    />
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-zinc-400 block mb-1">Hero Subheadline</label>
                    <input
                      type="text"
                      value={subheadline}
                      onChange={(e) => setSubheadline(e.target.value)}
                      placeholder="for Quality Products & Personal Chef Services"
                      className="w-full bg-zinc-800 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-red-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-[11px] font-bold text-zinc-400 block mb-1">Pitch Three-Word</label>
                      <input
                        type="text"
                        value={pitch}
                        onChange={(e) => setPitch(e.target.value)}
                        placeholder="Shop • Order • Enjoy"
                        className="w-full bg-zinc-800 border border-white/10 rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-red-500"
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-bold text-zinc-400 block mb-1">Discount Offer Badge</label>
                      <input
                        type="text"
                        value={promoBadge}
                        onChange={(e) => setPromoBadge(e.target.value)}
                        placeholder="UP TO 50% OFF"
                        className="w-full bg-zinc-800 border border-white/10 rounded-xl px-3 py-2 text-xs font-bold text-red-400 focus:outline-none focus:border-red-500"
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-bold text-zinc-400 block">
                        Store Direct Link (encoded into QR & Clickable)
                      </label>
                      <a 
                        href={verifiedStoreUrl} 
                        target="_blank" 
                        rel="noopener noreferrer" 
                        className="text-[11px] font-bold text-amber-400 hover:text-amber-300 flex items-center gap-1"
                      >
                        <ExternalLink size={11} />
                        <span>Test Link ↗</span>
                      </a>
                    </div>
                    <input
                      type="text"
                      value={storeUrl}
                      onChange={(e) => setStoreUrl(e.target.value)}
                      className="w-full bg-zinc-800 border border-white/10 rounded-xl px-3 py-2 text-xs font-mono text-zinc-200 focus:outline-none focus:border-red-500"
                    />
                  </div>

                  <div className="pt-2 text-center">
                    <p className="text-[11px] text-zinc-500">
                      💡 Tip: The QR code updates automatically with high error correction (level Q) for instant camera recognition!
                    </p>
                  </div>
                </div>
              )}

              {/* TAB 3: TEMPLATE SELECTION */}
              {activeTab === 'templates' && (
                <div className="space-y-2.5 overflow-y-auto max-h-[420px] pr-1">
                  {FLYER_TEMPLATES.map((tpl) => {
                    const isSelected = tpl.id === selectedTemplateId;
                    return (
                      <div
                        key={tpl.id}
                        onClick={() => handleSelectTemplate(tpl.id)}
                        className={`p-3 rounded-2xl border cursor-pointer transition-all flex items-center justify-between gap-3 ${
                          isSelected 
                            ? 'bg-zinc-800 border-red-500 shadow-md ring-1 ring-red-500/50' 
                            : 'bg-zinc-900/60 border-white/5 hover:border-white/20'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-white/10 bg-black"
                          >
                            <img 
                              src={tpl.bgUrl} 
                              alt={tpl.name}
                              className="w-full h-full object-cover"
                              onError={(e) => { e.target.src = tpl.fallbackHero; }}
                            />
                          </div>
                          <div>
                            <h4 className="text-xs font-extrabold text-white">{tpl.name}</h4>
                            <p className="text-[10px] text-zinc-400 line-clamp-1">{tpl.headline}</p>
                            <span 
                              className="text-[9px] font-bold italic"
                              style={{ color: tpl.accentColor }}
                            >
                              {tpl.subtitle}
                            </span>
                          </div>
                        </div>

                        {isSelected && (
                          <div className="w-6 h-6 rounded-full bg-red-500 text-white flex items-center justify-center shrink-0">
                            <Check size={14} />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

            </div>

          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
