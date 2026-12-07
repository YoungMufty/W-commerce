import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, Heart, ShoppingBag, ShieldCheck, Store, Truck } from 'lucide-react';
import { getImageUrl } from '../../utils/imageHelpers';

export default function StoreOnboardingSteps({
  store,
  brandConfig = {},
  onComplete,
  onBackToLanding,
  onAddToCart,
  onFollow,
  isFollowing = false,
  followersCount = 0,
}) {
  const [step, setStep] = useState(0);
  const products = Array.isArray(store?.products) ? store.products.slice(0, 4) : [];
  const storeName = store?.storeName || brandConfig?.storeName || 'This Store';

  const steps = [
    {
      title: `Welcome to ${storeName}`,
      subtitle: 'Follow the store to unlock updates, flash deals, and new drops.',
      icon: Store,
    },
    {
      title: 'Featured Products',
      subtitle: 'Quickly add top items to your bag before browsing the full catalog.',
      icon: ShoppingBag,
    },
    {
      title: 'Fast Direct Checkout & Delivery',
      subtitle: 'Pay via verified bank transfer or instant checkout with real-time order tracking.',
      icon: Truck,
    },
  ];

  const current = steps[step] || steps[0];
  const Icon = current.icon;

  return (
    <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-2xl rounded-3xl border border-white/10 bg-slate-900/95 shadow-2xl p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => (step > 0 ? setStep(step - 1) : onBackToLanding?.())}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-300 hover:text-white transition cursor-pointer"
          >
            <ArrowLeft size={14} /> {step > 0 ? 'Previous' : 'Back'}
          </button>

          <div className="flex items-center gap-1.5">
            {steps.map((_, idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-all ${
                  idx === step ? 'w-8 bg-lime-400' : idx < step ? 'w-3 bg-lime-500/50' : 'w-3 bg-white/15'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => onComplete?.()}
            className="text-xs font-bold text-lime-400 hover:text-lime-300 transition cursor-pointer"
          >
            Skip
          </button>
        </div>

        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-lime-400/15 border border-lime-400/30 flex items-center justify-center text-lime-400 shrink-0">
            <Icon size={24} />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight">{current.title}</h2>
            <p className="text-sm text-slate-400">{current.subtitle}</p>
          </div>
        </div>

        {step === 0 && (
          <div className="rounded-2xl bg-white/5 border border-white/10 p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <p className="font-bold text-white text-base">{storeName}</p>
              <p className="text-xs text-slate-400 mt-1">
                {store?.description || 'Authentic catalog with direct checkout and buyer protection.'}
              </p>
              <p className="text-xs text-lime-400 font-bold mt-2">
                {Number(followersCount || 0).toLocaleString()} followers
              </p>
            </div>
            {typeof onFollow === 'function' && (
              <button
                type="button"
                onClick={onFollow}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold text-xs transition cursor-pointer shrink-0 ${
                  isFollowing
                    ? 'bg-lime-400/20 text-lime-300 border border-lime-400/40'
                    : 'bg-lime-400 text-slate-950 hover:bg-lime-300'
                }`}
              >
                <Heart size={14} className={isFollowing ? 'fill-lime-400' : ''} />
                {isFollowing ? 'Following' : 'Follow Store'}
              </button>
            )}
          </div>
        )}

        {step === 1 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {products.length > 0 ? (
              products.map((product) => {
                const rawImg = product.images?.[0]?.url || product.images?.[0] || product.image;
                return (
                  <div
                    key={product.id}
                    className="rounded-2xl bg-white/5 border border-white/10 p-3 flex items-center gap-3"
                  >
                    <div className="w-16 h-16 rounded-xl bg-slate-800 overflow-hidden shrink-0">
                      {rawImg && (
                        <img
                          src={getImageUrl(rawImg)}
                          alt={product.title}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-white truncate">{product.title}</p>
                      <p className="text-xs font-black text-lime-400 mt-0.5">
                        ₦{Number(product.price || 0).toLocaleString()}
                      </p>
                      {typeof onAddToCart === 'function' && (
                        <button
                          type="button"
                          onClick={() => onAddToCart(product)}
                          className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-lime-400 hover:text-slate-950 text-[11px] font-bold transition cursor-pointer"
                        >
                          <ShoppingBag size={12} /> Add
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="col-span-full rounded-2xl bg-white/5 border border-white/10 p-5 text-center text-sm text-slate-400">
                Explore the full catalog inside the storefront.
              </div>
            )}
          </div>
        )}

        {step === 2 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              { title: '1. Pick Items', desc: 'Add products to your store bag and review totals.' },
              { title: '2. Direct Pay', desc: 'Transfer securely or complete checkout with instant receipt.' },
              { title: '3. Track Live', desc: 'Confirm receipt once delivered to release seller payout.' },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl bg-white/5 border border-white/10 p-4 space-y-1.5">
                <CheckCircle2 size={16} className="text-lime-400" />
                <p className="font-bold text-sm text-white">{item.title}</p>
                <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        )}

        <div className="flex items-center justify-between pt-2 border-t border-white/10">
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
            <ShieldCheck size={14} className="text-lime-400" /> Escrow Protected
          </span>
          <button
            type="button"
            onClick={() => (step < steps.length - 1 ? setStep(step + 1) : onComplete?.())}
            className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl bg-lime-400 hover:bg-lime-300 text-slate-950 font-black text-sm transition cursor-pointer"
          >
            {step < steps.length - 1 ? 'Next Step' : 'Start Shopping'}
            <ArrowRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
