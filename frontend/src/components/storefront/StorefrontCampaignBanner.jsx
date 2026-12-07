import React, { useState } from 'react';
import { Copy, Check, Clock, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { getCampaignCountdown, getCampaignPreset } from '../../data/campaignPromos';

/**
 * Renders the seller's active Promotional Campaign card (`BLACK FRIDAY`, `FREE DELIVERY 🚚`,
 * `HAPPY NEW YEAR`, `TODAY OFFER`) on the public Storefront (`/store/:slug`).
 */
export default function StorefrontCampaignBanner({
  campaign,
  storeName,
  onShopOffer,
}) {
  const [copied, setCopied] = useState(false);

  if (!campaign || !campaign.isActive) return null;

  const preset = getCampaignPreset(campaign.id);
  const remaining = getCampaignCountdown(campaign.endsAt);
  if (campaign.endsAt && !remaining) return null;

  const promoCode = (campaign.promoCode || preset.defaultCode || '').toUpperCase();
  const headline = campaign.headline || preset.headline;
  const badgeText = campaign.badgeText || preset.badgeText;
  const subtitle = campaign.subtitle || preset.subtitle;
  const thumbUrl = campaign.imageUrl || preset.imageUrl;

  const handleCopyCode = async () => {
    if (!promoCode) return;
    try {
      sessionStorage.setItem('auto_apply_promo', promoCode);
      await navigator.clipboard?.writeText(promoCode);
      setCopied(true);
      toast.success(`Promo code ${promoCode} copied & ready for checkout!`);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.success(`Use code: ${promoCode}`);
    }
  };

  const bgThemes = {
    'black-friday': 'from-[#7f000a] via-[#ce0a1b] to-[#4a0005] text-white border-red-400/35',
    'free-delivery': 'from-[#7a0408] via-[#b80c14] to-[#460205] text-white border-amber-400/35',
    'happy-new-year': 'from-[#090b10] via-[#1c1a13] to-[#3d2e08] text-white border-amber-300/35',
    'today-offer': 'from-[#070a0f] via-[#111925] to-[#1a2e05] text-white border-lime-400/35',
  };

  const themeClass = bgThemes[preset.id] || bgThemes['today-offer'];

  return (
    <div className="max-w-5xl mx-auto px-4 pt-3 z-40 relative">
      <div
        data-testid="storefront-campaign-banner"
        className={`relative rounded-3xl overflow-hidden border bg-gradient-to-r ${themeClass} p-4 sm:p-5 shadow-xl`}
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="flex items-start sm:items-center gap-3.5 min-w-0">
            <div className="w-14 h-14 rounded-2xl overflow-hidden bg-white/10 border border-white/25 shrink-0 shadow-md flex items-center justify-center">
              <img
                src={thumbUrl}
                alt={headline}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2 mb-1">
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider ${preset.pillBg}`}
                >
                  {badgeText}
                </span>
                {remaining && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-black/35 border border-white/15 text-[10px] font-bold text-white/90">
                    <Clock size={10} />
                    <span>{remaining}</span>
                  </span>
                )}
              </div>
              <h3 className="text-lg sm:text-xl font-black tracking-tight leading-tight">
                {headline}
              </h3>
              <p className="text-xs text-white/85 mt-0.5 line-clamp-2">
                {subtitle}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {promoCode && (
              <button
                type="button"
                onClick={handleCopyCode}
                className="px-3.5 py-2 rounded-xl bg-black/40 hover:bg-black/55 border border-white/25 text-xs font-mono font-black tracking-wider flex items-center gap-1.5 cursor-pointer transition"
                title="Copy promo code"
              >
                <span>{promoCode}</span>
                {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (promoCode) {
                  try { sessionStorage.setItem('auto_apply_promo', promoCode); } catch {}
                }
                onShopOffer?.();
              }}
              className="px-4 py-2 rounded-xl bg-white text-slate-950 hover:bg-slate-100 text-xs font-black flex items-center gap-1.5 cursor-pointer transition shadow-md"
            >
              <span>{preset.ctaLabel || `Shop ${storeName}`}</span>
              <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
