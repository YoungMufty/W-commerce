import React, { useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Download,
  Share2,
  Rocket,
  CheckCircle2,
  PauseCircle,
  X,
  Store,
  Package,
  Tag,
  Check,
  ShoppingCart,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { apiClient as axios } from '@/utils/apiClient';
import { useAuthStore } from '../../../store/authStore';
import { useSellerStore } from '../../../store/sellerStore';
import { getImageUrl } from '../../../utils/imageHelpers';
import {
  CAMPAIGN_PROMOS,
  cacheStoreCampaignPromos,
  getActiveCampaignsList,
  getCampaignCountdown,
  parsePortfolioConfig,
  serializeCampaignShareText,
} from '../../../data/campaignPromos';
import { createCampaignPosterBlob } from '../../../utils/campaignCanvas';

/**
 * Pure Visual Promotional Poster Card (4 bespoke campaign styles using Image 4 Cart, Image 5 Delivery, and Humanity Photos)
 */
function ProPromoPosterCard({ preset, campaign, isLive, selectedCount, storeName, onClick }) {
  const headline = campaign?.headline || preset.headline;
  const badgeText = campaign?.badgeText || preset.badgeText;
  const promoCode = (campaign?.promoCode || preset.defaultCode).toUpperCase();
  const countdown = isLive ? getCampaignCountdown(campaign?.endsAt) : null;

  return (
    <button
      type="button"
      onClick={onClick}
      data-campaign-card={preset.id}
      aria-label={`Edit and launch ${headline} promo card`}
      className={`group relative w-full min-w-full sm:w-[340px] sm:min-w-[340px] lg:w-[340px] lg:min-w-[340px] h-[252px] snap-center sm:snap-start shrink-0 rounded-3xl overflow-hidden text-left cursor-pointer select-none transition-all duration-300 hover:-translate-y-1 active:scale-[0.985] shadow-[0_18px_38px_-14px_rgba(0,0,0,0.65)] ${
        isLive
          ? 'ring-2 ring-emerald-400 shadow-[0_18px_40px_-10px_rgba(16,185,129,0.45)]'
          : 'border border-slate-200/80 dark:border-white/12 hover:ring-2 hover:ring-white/30'
      }`}
    >
      {/* Card 1: BLACK FRIDAY — Humanity Mall Shopper + Crimson Tag + Add To Cart Visual */}
      {preset.id === 'black-friday' && (
        <div className="relative w-full h-full bg-gradient-to-br from-[#2a0206] via-[#9e0815] to-[#110608] text-white">
          <img
            src={preset.imageUrl}
            alt="Black Friday Shopper"
            className="absolute right-0 top-0 w-[64%] h-full object-cover object-top opacity-90 group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#240206] via-[#7c0510]/88 to-transparent" />

          <div className="relative z-10 h-full p-5 flex flex-col justify-between">
            <div className="flex items-start justify-between gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-black/55 border border-white/20 text-[9px] font-black uppercase tracking-[0.18em] text-zinc-200 backdrop-blur-sm">
                {preset.eyebrow}
              </span>
              {isLive && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow-lg">
                  <CheckCircle2 size={10} />
                  <span>LIVE</span>
                </span>
              )}
            </div>

            <div className="max-w-[65%]">
              <h3 className="text-[28px] font-black leading-[0.95] tracking-tight drop-shadow-md">
                {headline}
              </h3>
              <span className="inline-block mt-2 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow">
                {badgeText}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-black/55 border border-white/20 font-mono text-[11px] font-black text-white backdrop-blur-sm">
                CODE: {promoCode}
              </span>

              {/* Image 4 Floating Cart Badge */}
              <div className="w-12 h-11 rounded-xl bg-white p-1 shadow-xl border border-white/40 flex items-center justify-center shrink-0">
                <img src={preset.cartImageUrl} alt="Add to cart" className="w-full h-full object-contain" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Card 2: FREE DELIVERY 🚚 — Image 5 Home Delivery Poster Visual */}
      {preset.id === 'free-delivery' && (
        <div className="relative w-full h-full bg-[#6d0409] text-white">
          <img
            src={preset.imageUrl}
            alt="Free Home Delivery"
            className="absolute inset-0 w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#3a0205]/92 via-[#7a050a]/75 to-black/25" />

          <div className="relative z-10 h-full p-5 flex flex-col justify-between">
            <div className="flex items-start justify-between gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-black/55 border border-white/20 text-[9px] font-black uppercase tracking-widest text-amber-200 backdrop-blur-sm truncate max-w-[175px]">
                {storeName}
              </span>
              {isLive && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow-lg">
                  <CheckCircle2 size={10} />
                  <span>LIVE</span>
                </span>
              )}
            </div>

            <div className="max-w-[75%]">
              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-amber-300 drop-shadow">
                {preset.eyebrow}
              </p>
              <h3 className="text-2xl font-black leading-tight tracking-tight mt-0.5 drop-shadow">
                {headline}
              </h3>
              <span className="inline-block mt-2 px-3 py-1 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow">
                {badgeText}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-white text-slate-950 font-mono text-[11px] font-black shadow">
                CODE: {promoCode}
              </span>
              <div className="w-12 h-11 rounded-xl bg-white p-1 shadow-xl border border-white/40 flex items-center justify-center shrink-0">
                <img src={preset.cartImageUrl} alt="Add to cart" className="w-full h-full object-contain" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Card 3: HAPPY NEW YEAR — Humanity Celebration Photo + Champagne Gold Noir */}
      {preset.id === 'happy-new-year' && (
        <div className="relative w-full h-full bg-gradient-to-br from-[#090b10] via-[#1c1a13] to-[#3d2c08] text-white">
          <img
            src={preset.imageUrl}
            alt="Happy New Year Celebration"
            className="absolute right-0 top-0 w-[66%] h-full object-cover object-center opacity-90 group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#090b10] via-[#14130f]/90 to-transparent" />

          <div className="relative z-10 h-full p-5 flex flex-col justify-between">
            <div className="flex items-start justify-between gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/40 text-[9px] font-black uppercase tracking-[0.18em] text-amber-200 backdrop-blur-sm">
                {preset.eyebrow}
              </span>
              {isLive && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow-lg">
                  <CheckCircle2 size={10} />
                  <span>LIVE</span>
                </span>
              )}
            </div>

            <div className="max-w-[66%]">
              <h3 className="text-[26px] font-black leading-[0.98] tracking-tight bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-400 bg-clip-text text-transparent drop-shadow">
                {headline}
              </h3>
              <span className="inline-block mt-2 px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow">
                {badgeText}
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-black/60 border border-amber-300/30 font-mono text-[11px] font-black text-amber-200 backdrop-blur-sm">
                CODE: {promoCode}
              </span>
              <div className="w-12 h-11 rounded-xl bg-white p-1 shadow-xl border border-white/40 flex items-center justify-center shrink-0">
                <img src={preset.cartImageUrl} alt="Add to cart" className="w-full h-full object-contain" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Card 4: TODAY OFFER — Prominent Image 4 Add-to-Cart Shopping Cart + Obsidian/Lime Spotlight */}
      {preset.id === 'today-offer' && (
        <div className="relative w-full h-full bg-gradient-to-br from-[#06090e] via-[#101824] to-[#1a2e05] text-white">
          <img
            src={preset.secondaryImageUrl}
            alt="Shopping bags"
            className="absolute inset-0 w-full h-full object-cover opacity-35 group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#06090e]/95 via-[#0f1722]/85 to-transparent" />

          <div className="relative z-10 h-full p-5 flex flex-col justify-between">
            <div className="flex items-start justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-lime-400/20 border border-lime-400/40 text-[9px] font-black uppercase tracking-[0.18em] text-lime-300">
                <span className="w-1.5 h-1.5 rounded-full bg-lime-400 animate-pulse" />
                <span>{preset.eyebrow}</span>
              </span>
              {isLive && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow-lg">
                  <CheckCircle2 size={10} />
                  <span>LIVE</span>
                </span>
              )}
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <h3 className="text-[27px] font-black leading-[0.95] tracking-tight text-white">
                  {headline}
                </h3>
                <span className="inline-block mt-2 px-3 py-1 rounded-full bg-lime-400 text-slate-950 text-[10px] font-black uppercase tracking-wider shadow">
                  {badgeText}
                </span>
              </div>

              {/* Prominent Image 4 Add-To-Cart Card Visual */}
              <div className="w-24 h-20 rounded-2xl bg-white p-1.5 shadow-2xl border-2 border-lime-400/50 flex items-center justify-center shrink-0 rotate-2 group-hover:rotate-0 transition-transform">
                <img src={preset.imageUrl} alt="Add To Cart" className="w-full h-full object-contain" />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 text-[10px]">
              <span className="px-2.5 py-1 rounded-lg bg-black/60 border border-lime-400/35 font-mono text-[11px] font-black text-lime-300">
                CODE: {promoCode}
              </span>
              <span className="font-bold text-zinc-300">
                {countdown ? `${countdown} • ` : ''}
                {selectedCount > 0 ? `${selectedCount} Selected Items` : 'Tap to Customize →'}
              </span>
            </div>
          </div>
        </div>
      )}
    </button>
  );
}

export default function CampaignPromotionalSystem({ products = [] }) {
  const { user } = useAuthStore();
  const { storeConfig, updateStoreConfig, createFlashDeal } = useSellerStore();
  const scrollRef = useRef(null);

  const [activeSlide, setActiveSlide] = useState(0);
  const [editingPreset, setEditingPreset] = useState(null);
  const [sheetTab, setSheetTab] = useState('configure'); // 'configure' | 'publish'
  const [isSaving, setIsSaving] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  const [draft, setDraft] = useState({
    id: '',
    headline: '',
    subtitle: '',
    badgeText: '',
    promoCode: '',
    benefitType: 'PERCENTAGE',
    discountValue: '25',
    durationHours: '48',
    selectedProductIds: [],
    alsoShowAnnouncement: true,
  });

  const parsedPortfolioConfig = useMemo(
    () => parsePortfolioConfig(storeConfig?.portfolioConfig),
    [storeConfig?.portfolioConfig]
  );

  const activeCampaignsList = useMemo(
    () => getActiveCampaignsList(parsedPortfolioConfig?.promoConfig || {}),
    [parsedPortfolioConfig]
  );

  const storeName =
    storeConfig?.storeName || user?.storeName || user?.fullName || 'OpenSlug Store';
  const sellerSlug =
    storeConfig?.portfolioSlug ||
    user?.store?.portfolioSlug ||
    user?.username ||
    user?.id ||
    '';
  const storeUrl =
    typeof window !== 'undefined'
      ? sellerSlug
        ? `${window.location.origin}/store/${sellerSlug}`
        : window.location.origin
      : 'https://openslug.com';

  const handleTrackScroll = () => {
    const container = scrollRef.current;
    if (!container || !container.children.length) return;
    const childWidth = container.children[0].offsetWidth + 16;
    if (childWidth > 0) {
      const idx = Math.round(container.scrollLeft / childWidth);
      setActiveSlide(Math.max(0, Math.min(CAMPAIGN_PROMOS.length - 1, idx)));
    }
  };

  const scrollToIndex = (index) => {
    const container = scrollRef.current;
    if (!container) return;
    const bounded = Math.max(0, Math.min(CAMPAIGN_PROMOS.length - 1, index));
    const targetChild = container.children[bounded];
    if (targetChild) {
      targetChild.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'start' });
      setActiveSlide(bounded);
    }
  };

  const openSlideUpEditor = (preset) => {
    const existing = activeCampaignsList.find((c) => c.id === preset.id);
    setEditingPreset(preset);
    setSheetTab('configure');
    setDraft({
      id: preset.id,
      headline: existing?.headline || preset.headline,
      subtitle: existing?.subtitle || preset.subtitle,
      badgeText: existing?.badgeText || preset.badgeText,
      promoCode: (existing?.promoCode || preset.defaultCode).toUpperCase(),
      benefitType: existing?.benefitType || preset.benefitType || 'PERCENTAGE',
      discountValue: String(existing?.discountPercent ?? existing?.discountValue ?? preset.discountValue ?? 25),
      durationHours: String(preset.durationHours || 48),
      selectedProductIds: Array.isArray(existing?.selectedProductIds)
        ? existing.selectedProductIds.map(String)
        : [],
      alsoShowAnnouncement: true,
    });
  };

  const toggleProductSelection = (productId) => {
    const pid = String(productId);
    setDraft((prev) => {
      const exists = prev.selectedProductIds.includes(pid);
      return {
        ...prev,
        selectedProductIds: exists
          ? prev.selectedProductIds.filter((id) => id !== pid)
          : [...prev.selectedProductIds, pid],
      };
    });
  };

  const persistCampaignsState = async (nextCampaigns, announcementText = null) => {
    const primaryActive = nextCampaigns.find((c) => c.isActive) || null;
    const nextConfig = {
      ...parsedPortfolioConfig,
      promoConfig: {
        ...(parsedPortfolioConfig?.promoConfig || {}),
        activeCampaigns: nextCampaigns,
        activeCampaign: primaryActive,
        ...(announcementText
          ? {
              announcementBar: true,
              announcementText,
            }
          : {}),
      },
    };

    cacheStoreCampaignPromos({
      sellerId: user?.id,
      storeId: storeConfig?.id,
      storeSlug: sellerSlug,
      storeName,
      campaigns: nextCampaigns,
    });

    return updateStoreConfig({ portfolioConfig: nextConfig });
  };

  const handlePublishCampaign = async (e) => {
    if (e) e.preventDefault();
    if (!editingPreset) return;

    setIsSaving(true);
    try {
      const hours = Math.max(1, Number(draft.durationHours) || 48);
      const startedAt = new Date();
      const endsAt = new Date(startedAt.getTime() + hours * 60 * 60 * 1000);
      const cleanCode = (draft.promoCode.trim() || editingPreset.defaultCode).toUpperCase();
      const numDiscount =
        draft.benefitType === 'FREE_DELIVERY'
          ? 0
          : Math.max(1, Number(draft.discountValue) || editingPreset.discountValue || 20);

      const newCampaign = {
        id: editingPreset.id,
        name: editingPreset.name,
        tabLabel: editingPreset.tabLabel,
        visualType: editingPreset.visualType,
        imageUrl: editingPreset.imageUrl,
        cartImageUrl: editingPreset.cartImageUrl,
        headline: draft.headline.trim() || editingPreset.headline,
        subtitle: draft.subtitle.trim() || editingPreset.subtitle,
        badgeText: draft.badgeText.trim() || editingPreset.badgeText,
        promoCode: cleanCode,
        benefitType: draft.benefitType,
        discountValue: numDiscount,
        discountPercent: draft.benefitType === 'PERCENTAGE' ? numDiscount : null,
        selectedProductIds: draft.selectedProductIds,
        productId: draft.selectedProductIds[0] || null,
        startedAt: startedAt.toISOString(),
        endsAt: endsAt.toISOString(),
        isActive: true,
      };

      const others = activeCampaignsList.filter((c) => c.id !== editingPreset.id);
      const nextCampaigns = [newCampaign, ...others];

      const announcementLine = draft.alsoShowAnnouncement
        ? `${newCampaign.headline} • ${newCampaign.badgeText} — Use code ${cleanCode}`
        : null;

      const updated = await persistCampaignsState(nextCampaigns, announcementLine);

      // Sync real backend PromoCode record best-effort so backend /api/v1/promo/validate works directly too
      try {
        await axios.post('/api/v1/promo', {
          code: cleanCode,
          description: `${newCampaign.headline} (${newCampaign.badgeText})`,
          discountType: draft.benefitType === 'FIXED' ? 'FIXED' : 'PERCENTAGE',
          discountValue: draft.benefitType === 'FREE_DELIVERY' ? 10 : Math.min(100, numDiscount),
          productId: draft.selectedProductIds.length === 1 ? draft.selectedProductIds[0] : undefined,
          expiresAt: endsAt.toISOString(),
        });
      } catch {
        // Ignore if promo code already exists — store campaign fallback handles updates cleanly
      }

      // Sync Flash Deal if percentage campaign has a selected product
      if (draft.selectedProductIds.length > 0 && draft.benefitType === 'PERCENTAGE' && numDiscount <= 95) {
        try {
          await createFlashDeal({
            productId: draft.selectedProductIds[0],
            discount: numDiscount,
            promoTitle: newCampaign.headline,
            promoType: editingPreset.id === 'black-friday' ? 'PLATFORM_CAMPAIGN' : 'WEEKEND_PROMO',
            startDate: startedAt.toISOString(),
            endDate: endsAt.toISOString(),
            isFeatured: true,
          });
        } catch {}
      }

      if (updated) {
        toast.success(`${newCampaign.headline} published to your Storefront!`);
        setEditingPreset(null);
      } else {
        toast.error(useSellerStore.getState().error || 'Could not save campaign right now.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handlePauseCampaign = async () => {
    if (!editingPreset) return;
    setIsSaving(true);
    try {
      const remaining = activeCampaignsList.filter((c) => c.id !== editingPreset.id);
      const ok = await persistCampaignsState(remaining);
      if (ok) {
        toast.success(`${editingPreset.name} paused and removed from live storefront tabs.`);
        setEditingPreset(null);
      } else {
        toast.error('Unable to pause campaign right now.');
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDownloadPoster = async () => {
    if (!editingPreset) return;
    setIsDownloading(true);
    try {
      const cardData = {
        ...editingPreset,
        headline: draft.headline || editingPreset.headline,
        badgeText: draft.badgeText || editingPreset.badgeText,
        subtitle: draft.subtitle || editingPreset.subtitle,
        promoCode: draft.promoCode || editingPreset.defaultCode,
      };
      const blob = await createCampaignPosterBlob({
        campaign: cardData,
        storeName,
        storeUrl,
      });
      if (!blob) {
        toast.error('Could not generate poster PNG.');
        return;
      }
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `openslug-campaign-${editingPreset.id}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      toast.success(`${editingPreset.name} poster downloaded!`);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleShareCampaign = async () => {
    if (!editingPreset) return;
    const cardData = {
      ...editingPreset,
      headline: draft.headline || editingPreset.headline,
      badgeText: draft.badgeText || editingPreset.badgeText,
      subtitle: draft.subtitle || editingPreset.subtitle,
      promoCode: draft.promoCode || editingPreset.defaultCode,
    };
    const shareText = serializeCampaignShareText({
      campaign: cardData,
      storeName,
      storeUrl,
    });

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        const blob = await createCampaignPosterBlob({
          campaign: cardData,
          storeName,
          storeUrl,
        });
        const file =
          blob && typeof File !== 'undefined'
            ? new File([blob], `openslug-${editingPreset.id}.png`, { type: 'image/png' })
            : null;
        if (file && (!navigator.canShare || navigator.canShare({ files: [file] }))) {
          await navigator.share({
            title: `${cardData.headline} — ${storeName}`,
            text: shareText,
            files: [file],
          });
          return;
        }
        await navigator.share({
          title: `${cardData.headline} — ${storeName}`,
          text: shareText,
          url: storeUrl,
        });
        return;
      } catch (err) {
        if (err?.name === 'AbortError') return;
      }
    }

    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(shareText);
      toast.success('Campaign promo text & store link copied!');
    }
  };

  const isEditingCardLive = Boolean(
    editingPreset && activeCampaignsList.some((c) => c.id === editingPreset.id)
  );

  return (
    <section aria-label="Promotional Cards" className="w-full mb-8">
      {/* Pure Promotional Cards Horizontal Scrollable Carousel — Full Size on Mobile */}
      <div
        ref={scrollRef}
        onScroll={handleTrackScroll}
        data-testid="campaign-carousel"
        className="flex items-stretch gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 hide-scrollbar"
      >
        {CAMPAIGN_PROMOS.map((preset) => {
          const liveCampaign = activeCampaignsList.find((c) => c.id === preset.id) || null;
          return (
            <ProPromoPosterCard
              key={preset.id}
              preset={preset}
              campaign={liveCampaign}
              isLive={Boolean(liveCampaign)}
              selectedCount={liveCampaign?.selectedProductIds?.length || 0}
              storeName={storeName}
              onClick={() => openSlideUpEditor(preset)}
            />
          );
        })}
      </div>

      {/* Minimal Dots Indicator */}
      <div className="flex items-center justify-center gap-1.5 mt-2">
        {CAMPAIGN_PROMOS.map((preset, idx) => (
          <button
            key={preset.id}
            type="button"
            aria-label={`View ${preset.name}`}
            onClick={() => scrollToIndex(idx)}
            className={`h-1.5 rounded-full transition-all cursor-pointer ${
              activeSlide === idx
                ? 'w-6 bg-slate-900 dark:bg-white'
                : 'w-1.5 bg-slate-300 dark:bg-white/25'
            }`}
          />
        ))}
      </div>

      {/* Slide-Up Edit Sheet Styled with OrdersView.jsx Order Tab Panel Card Aesthetic */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {editingPreset && (
              <div
                className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/75 backdrop-blur-sm"
                onClick={() => setEditingPreset(null)}
              >
                <motion.div
                  initial={{ y: '100%', opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: '100%', opacity: 0 }}
                  transition={{ type: 'spring', damping: 28, stiffness: 310 }}
                  onClick={(e) => e.stopPropagation()}
                  data-testid="campaign-slideup-editor"
                  className="relative w-full max-w-2xl max-h-[92dvh] overflow-y-auto rounded-t-[2rem] sm:rounded-3xl bg-gradient-to-r from-[#141416] via-[#1c1b1d] to-[#121214] text-white border border-white/10 shadow-[0_24px_60px_-14px_rgba(0,0,0,0.85)] p-5 sm:p-6 flex flex-col gap-4"
                >
                  {/* OrdersView Warm Coral-Amber Ambient Halo */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none fixed sm:absolute -right-8 -top-6 w-56 h-56 rounded-full bg-gradient-to-tr from-[#f84824]/30 via-amber-400/20 to-transparent blur-2xl"
                  />

                  {/* Drag Handle on Mobile */}
                  <div className="w-12 h-1 rounded-full bg-white/20 mx-auto sm:hidden -mt-1 mb-1 shrink-0" />

                  {/* Order-Style Card Header */}
                  <div className="relative z-10 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className="text-[11px] font-mono font-bold text-zinc-400 tracking-wider uppercase">
                          #{draft.promoCode || editingPreset.defaultCode}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-black border whitespace-nowrap uppercase tracking-wider ${
                            isEditingCardLive
                              ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                              : 'bg-amber-500/15 text-amber-300 border-amber-500/35'
                          }`}
                        >
                          {isEditingCardLive ? 'ACTIVE ON STORE' : 'READY TO LAUNCH'}
                        </span>
                      </div>
                      <p className="text-2xl sm:text-3xl font-black tracking-tight leading-none text-white">
                        {draft.badgeText || editingPreset.defaultDiscount}
                      </p>
                      <p className="text-sm font-bold text-zinc-100 mt-1 truncate">
                        {draft.headline || editingPreset.name}
                      </p>
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-orange-300 mt-1.5">
                        <Store className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{storeName}</span>
                      </div>
                    </div>

                    {/* Right Thumbnail & Close */}
                    <div className="flex items-start gap-2.5 shrink-0">
                      <div className="w-20 h-20 rounded-2xl overflow-hidden bg-white/[0.06] border border-white/15 shrink-0 shadow-lg">
                        <img
                          src={editingPreset.imageUrl}
                          alt={editingPreset.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setEditingPreset(null)}
                        aria-label="Close slide-up editor"
                        className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-zinc-200 cursor-pointer transition"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </div>

                  {/* OrdersView Exact 2-Tab System Switcher */}
                  <div
                    role="tablist"
                    aria-label="Campaign editor tabs"
                    className="relative z-10 grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-white/[0.06] border border-white/10"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={sheetTab === 'configure'}
                      onClick={() => setSheetTab('configure')}
                      className={`py-2.5 px-3 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                        sheetTab === 'configure'
                          ? 'bg-gradient-to-r from-[#e63717] via-[#f84824] to-[#ff7235] text-white shadow-md shadow-orange-600/30'
                          : 'text-zinc-300 hover:text-white hover:bg-white/[0.05]'
                      }`}
                    >
                      1. Promo &amp; Products
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={sheetTab === 'publish'}
                      onClick={() => setSheetTab('publish')}
                      className={`py-2.5 px-3 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                        sheetTab === 'publish'
                          ? 'bg-gradient-to-r from-[#e63717] via-[#f84824] to-[#ff7235] text-white shadow-md shadow-orange-600/30'
                          : 'text-zinc-300 hover:text-white hover:bg-white/[0.05]'
                      }`}
                    >
                      2. Publish &amp; Share
                    </button>
                  </div>

                  {/* Tab 1: Promo Code Config & Multi-Product Selection Cards */}
                  {sheetTab === 'configure' && (
                    <form onSubmit={handlePublishCampaign} className="relative z-10 space-y-4">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-white/[0.04] border border-white/10">
                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                            Campaign Title
                          </label>
                          <input
                            type="text"
                            value={draft.headline}
                            onChange={(e) => setDraft({ ...draft, headline: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs font-bold text-white outline-none focus:border-orange-400"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                            Promo Code (Active at Checkout)
                          </label>
                          <input
                            type="text"
                            value={draft.promoCode}
                            onChange={(e) => setDraft({ ...draft, promoCode: e.target.value.toUpperCase().replace(/\s+/g, '') })}
                            className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs font-mono font-bold text-orange-300 uppercase outline-none focus:border-orange-400"
                            required
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                            Benefit Type
                          </label>
                          <select
                            value={draft.benefitType}
                            onChange={(e) => setDraft({ ...draft, benefitType: e.target.value })}
                            className="w-full px-3 py-2 rounded-xl bg-[#18181b] border border-white/15 text-xs font-bold text-white outline-none focus:border-orange-400"
                          >
                            <option value="PERCENTAGE">Percentage Discount (%)</option>
                            <option value="FREE_DELIVERY">Free Delivery (₦0 Shipping)</option>
                            <option value="FIXED">Fixed Amount Off (₦)</option>
                          </select>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                              {draft.benefitType === 'FREE_DELIVERY'
                                ? 'Badge Label'
                                : draft.benefitType === 'FIXED'
                                  ? 'Amount (₦)'
                                  : 'Discount (%)'}
                            </label>
                            {draft.benefitType === 'FREE_DELIVERY' ? (
                              <input
                                type="text"
                                value={draft.badgeText}
                                onChange={(e) => setDraft({ ...draft, badgeText: e.target.value })}
                                className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs font-bold text-white outline-none focus:border-orange-400"
                              />
                            ) : (
                              <input
                                type="number"
                                min="1"
                                max={draft.benefitType === 'PERCENTAGE' ? '95' : '9999999'}
                                value={draft.discountValue}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  setDraft((prev) => ({
                                    ...prev,
                                    discountValue: v,
                                    badgeText:
                                      prev.benefitType === 'FIXED'
                                        ? `₦${Number(v || 0).toLocaleString()} OFF`
                                        : `${v || 0}% OFF`,
                                  }));
                                }}
                                className="w-full px-3 py-2 rounded-xl bg-black/50 border border-white/15 text-xs font-bold text-white outline-none focus:border-orange-400"
                              />
                            )}
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-zinc-400 mb-1">
                              Duration
                            </label>
                            <select
                              value={draft.durationHours}
                              onChange={(e) => setDraft({ ...draft, durationHours: e.target.value })}
                              className="w-full px-2.5 py-2 rounded-xl bg-[#18181b] border border-white/15 text-xs font-bold text-white outline-none focus:border-orange-400"
                            >
                              <option value="24">24 Hours</option>
                              <option value="48">48 Hours</option>
                              <option value="72">3 Days</option>
                              <option value="168">7 Days</option>
                              <option value="720">30 Days</option>
                            </select>
                          </div>
                        </div>
                      </div>

                      {/* Multi-Product Selector for Dedicated Storefront Tab */}
                      <div className="p-3.5 rounded-2xl bg-white/[0.04] border border-white/10">
                        <div className="flex items-center justify-between gap-2 mb-2.5">
                          <div className="flex items-center gap-1.5 text-xs font-black text-white">
                            <Package size={14} className="text-orange-400" />
                            <span>Select Products for Store Tab &amp; Promo Code</span>
                          </div>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/10 text-orange-300">
                            {draft.selectedProductIds.length > 0
                              ? `${draft.selectedProductIds.length} Selected`
                              : 'All Store Products'}
                          </span>
                        </div>

                        {Array.isArray(products) && products.length > 0 ? (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                            {products.map((p) => {
                              const pid = String(p.id);
                              const checked = draft.selectedProductIds.includes(pid);
                              const rawImg =
                                p.images?.[0]?.url ||
                                (typeof p.images?.[0] === 'string' ? p.images[0] : null) ||
                                p.imageUrl ||
                                p.image ||
                                null;
                              const thumb = rawImg ? getImageUrl(rawImg) : null;

                              return (
                                <button
                                  key={pid}
                                  type="button"
                                  onClick={() => toggleProductSelection(pid)}
                                  className={`flex items-center gap-2.5 p-2 rounded-2xl border text-left transition cursor-pointer ${
                                    checked
                                      ? 'bg-orange-500/15 border-orange-400/60'
                                      : 'bg-white/[0.04] border-white/10 hover:border-white/25'
                                  }`}
                                >
                                  <div className="w-10 h-10 rounded-xl overflow-hidden bg-black/40 border border-white/10 shrink-0 flex items-center justify-center">
                                    {thumb ? (
                                      <img src={thumb} alt={p.title || p.name} className="w-full h-full object-cover" />
                                    ) : (
                                      <ShoppingCart size={14} className="text-zinc-400" />
                                    )}
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <p className="text-xs font-bold text-white truncate">
                                      {p.title || p.name}
                                    </p>
                                    <p className="text-[10px] font-mono text-zinc-400">
                                      ₦{Number(p.price || 0).toLocaleString()}
                                    </p>
                                  </div>
                                  <span
                                    className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                                      checked
                                        ? 'bg-orange-500 border-orange-400 text-white'
                                        : 'border-white/25 bg-black/40'
                                    }`}
                                  >
                                    {checked && <Check size={12} />}
                                  </span>
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <p className="text-xs text-zinc-400 py-2">
                            No products added yet — campaign will apply across all products when listed.
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-end gap-2.5 pt-1">
                        <button
                          type="button"
                          onClick={() => setSheetTab('publish')}
                          className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white cursor-pointer"
                        >
                          Preview &amp; Download
                        </button>
                        <button
                          type="submit"
                          disabled={isSaving}
                          className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#e63717] via-[#f84824] to-[#ff7235] hover:brightness-110 text-white text-xs font-black flex items-center gap-1.5 shadow-lg shadow-orange-600/35 cursor-pointer disabled:opacity-50"
                        >
                          <Rocket size={14} />
                          <span>{isSaving ? 'Publishing...' : 'Publish Campaign Live'}</span>
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Tab 2: Publish Status, Poster Download & Share */}
                  {sheetTab === 'publish' && (
                    <div className="relative z-10 space-y-4">
                      <div className="p-4 rounded-2xl bg-white/[0.05] border border-white/10 space-y-2.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-400 flex items-center gap-1.5">
                            <Tag size={13} className="text-orange-400" />
                            <span>Checkout Promo Code</span>
                          </span>
                          <span className="font-mono font-black text-orange-300">
                            {draft.promoCode || editingPreset.defaultCode}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-400">Storefront Promo Tab</span>
                          <span className="font-bold text-white">{editingPreset.tabLabel}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-400">Selected Tab Products</span>
                          <span className="font-bold text-emerald-300">
                            {draft.selectedProductIds.length > 0
                              ? `${draft.selectedProductIds.length} Specific Item(s)`
                              : 'Entire Store Catalog'}
                          </span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-zinc-400">Buyer Receipt Badge</span>
                          <span className="font-bold text-zinc-200">
                            Shown on Official Order Receipt
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          disabled={isDownloading}
                          onClick={handleDownloadPoster}
                          className="py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-white flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-50"
                        >
                          <Download size={14} />
                          <span>{isDownloading ? 'Generating...' : 'Download PNG'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleShareCampaign}
                          className="py-3 px-4 rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 text-xs font-bold text-white flex items-center justify-center gap-2 cursor-pointer transition"
                        >
                          <Share2 size={14} />
                          <span>Share Campaign</span>
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-white/10">
                        {isEditingCardLive ? (
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={handlePauseCampaign}
                            className="px-4 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 text-rose-300 text-xs font-black flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                          >
                            <PauseCircle size={14} />
                            <span>Remove from Store</span>
                          </button>
                        ) : (
                          <span />
                        )}

                        <button
                          type="button"
                          disabled={isSaving}
                          onClick={handlePublishCampaign}
                          className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#e63717] via-[#f84824] to-[#ff7235] hover:brightness-110 text-white text-xs font-black flex items-center justify-center gap-1.5 shadow-lg shadow-orange-600/35 cursor-pointer disabled:opacity-50"
                        >
                          <Rocket size={14} />
                          <span>{isSaving ? 'Publishing...' : isEditingCardLive ? 'Save Live Changes' : 'Activate on Store'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </motion.div>
              </div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
}
