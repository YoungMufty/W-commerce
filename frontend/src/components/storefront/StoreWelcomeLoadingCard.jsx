import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Loader2, Search, ShieldCheck, Sparkles, Store } from 'lucide-react';
import { getImageUrl } from '../../utils/imageHelpers';

export default function StoreWelcomeLoadingCard({ store, slug, isLoading, onFinish }) {
  const [searchQuery, setSearchQuery] = useState('');

  const displayName =
    store?.storeName ||
    String(slug || 'OpenSlug Store')
      .replace(/[-_]+/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());

  const description =
    store?.description ||
    'Verified storefront on OpenSlug. Browse products, order directly, and track delivery in real time.';

  const logoSrc = store?.logoUrl ? getImageUrl(store.logoUrl) : null;
  const bannerSrc = store?.bannerUrl ? getImageUrl(store.bannerUrl) : null;

  const handleEnter = (e) => {
    if (e) e.preventDefault();
    onFinish?.('home', searchQuery.trim());
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 text-white flex items-center justify-center p-4 sm:p-6 relative overflow-hidden">
      {bannerSrc && (
        <div
          className="absolute inset-0 bg-cover bg-center opacity-20 blur-xl scale-110 pointer-events-none"
          style={{ backgroundImage: `url(${bannerSrc})` }}
        />
      )}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-950/70 via-slate-950/85 to-slate-950 pointer-events-none" />

      <div className="relative z-10 w-full max-w-lg rounded-3xl border border-white/10 bg-slate-900/90 backdrop-blur-xl shadow-2xl overflow-hidden">
        {bannerSrc ? (
          <div className="h-36 w-full relative overflow-hidden bg-slate-800">
            <img src={bannerSrc} alt={displayName} className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900 via-slate-900/30 to-transparent" />
          </div>
        ) : (
          <div className="h-28 w-full bg-gradient-to-r from-lime-500/20 via-emerald-500/15 to-cyan-500/20" />
        )}

        <div className="px-6 pb-7 -mt-10 relative">
          <div className="flex items-end justify-between gap-4 mb-4">
            <div className="w-20 h-20 rounded-2xl border-4 border-slate-900 bg-slate-800 overflow-hidden flex items-center justify-center shadow-lg shrink-0">
              {logoSrc ? (
                <img src={logoSrc} alt={displayName} className="w-full h-full object-cover" />
              ) : (
                <Store size={32} className="text-lime-400" />
              )}
            </div>
            {store?.isVerified && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-lime-500/15 text-lime-300 border border-lime-500/30 mb-1">
                <CheckCircle2 size={14} /> Verified Store
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white mb-2">
            {displayName}
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed mb-5 line-clamp-3">
            {description}
          </p>

          <form onSubmit={handleEnter} className="space-y-3">
            <div className="relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search items in ${displayName}...`}
                className="w-full pl-10 pr-4 py-3 rounded-2xl bg-white/5 border border-white/10 text-sm text-white placeholder-slate-400 outline-none focus:border-lime-400 transition"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="submit"
                disabled={isLoading && !store}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl bg-lime-400 hover:bg-lime-300 text-slate-950 font-black text-sm transition cursor-pointer disabled:opacity-60"
              >
                {isLoading && !store ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Loading Storefront...
                  </>
                ) : (
                  <>
                    Enter Storefront
                    <ArrowRight size={16} />
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onFinish?.('steps', '')}
                className="inline-flex items-center justify-center gap-1.5 py-3.5 px-4 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-bold text-sm transition cursor-pointer"
              >
                <Sparkles size={15} className="text-lime-400" />
                Quick Guide
              </button>
            </div>
          </form>

          <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck size={14} className="text-lime-400" /> Protected Direct Checkout
            </span>
            <span>{Array.isArray(store?.products) ? `${store.products.length} items ready` : 'OpenSlug Market'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
