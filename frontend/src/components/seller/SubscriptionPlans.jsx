import React, { useState, useEffect, useRef } from 'react';
import {
  Check, Loader2, Shield, ShoppingBag, Store, BarChart3,
  MessageCircle, Sparkles, Lock, AlertTriangle, ArrowLeft,
  ArrowRight, Calendar, CheckCircle2, CreditCard, RefreshCw,
  X, Receipt, Palette, Download, Share2
} from 'lucide-react';
import { apiClient as axios } from '@/utils/apiClient';
import { toast } from 'react-hot-toast';
import { useAuthStore } from '../../store/authStore';
import { useSellerStore } from '../../store/sellerStore';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { celebrate } from '../visual/CelebrationController';
import { getSellerStorePath } from '../../utils/sellerAccess';
import {
  createSubscriptionReceiptBlob,
  formatSubscriptionReceiptText
} from '../../utils/subscriptionReceipt';

const MONTHLY_PRICE_NGN = 500;
const SUB_SUCCESS_STORAGE_KEY = 'openslug_last_sub_success';

const PLAN_FEATURES = [
  {
    icon: Store,
    title: 'Live Public Storefront',
    desc: 'Your own branded /store link unblocked and open to buyers with customizable themes & banners.',
    actionLabel: 'Open Storefront',
    toKey: 'store'
  },
  {
    icon: ShoppingBag,
    title: 'Unlimited Products & Inventory',
    desc: 'Publish unlimited catalog products, multiple gallery photos, stock tracking, and flash deals.',
    actionLabel: 'Add Products',
    to: '/seller/dashboard?tab=products'
  },
  {
    icon: MessageCircle,
    title: 'WhatsApp 1-Click & Bank Payouts',
    desc: 'Receive direct WhatsApp orders and configure multi-bank transfer checkout accounts.',
    actionLabel: 'Payout Settings',
    to: '/seller/dashboard?tab=payments'
  },
  {
    icon: Receipt,
    title: 'Digital Order Receipts & Slips',
    desc: 'Generate verified Payment Successful customer order receipts and manage order fulfillment.',
    actionLabel: 'Manage Orders',
    to: '/seller/dashboard?tab=orders'
  },
  {
    icon: Palette,
    title: 'Promo Flyers, QR & Design Studio',
    desc: 'Design viral shareable store flyers, store QR cards, and customize your storefront layout.',
    actionLabel: 'Design Studio',
    to: '/seller/dashboard?tab=design-studio'
  },
  {
    icon: BarChart3,
    title: 'Live Feed & Analytics Control',
    desc: 'Track real-time product clicks, store views, conversion value, and publish Feed drops.',
    actionLabel: 'View Analytics',
    to: '/seller/dashboard?tab=analytics'
  }
];

const PaymentSuccessView = ({
  successData,
  monthlyPrice,
  expiryDate,
  myStorePath,
  sellerName,
  sellerEmail,
  storeName,
  onCloseToPlans,
}) => {
  const [isExporting, setIsExporting] = useState(false);
  const displayAmount = Number(successData?.amountNgn || monthlyPrice || MONTHLY_PRICE_NGN);
  const validUntil = successData?.accessExpiry
    ? new Date(successData.accessExpiry)
    : expiryDate;
  const reference = successData?.reference || 'PAYSTACK-OK';

  const receiptPayload = {
    sellerName: sellerName || 'Verified Seller',
    sellerEmail: sellerEmail || '',
    storeName: storeName || 'OpenSlug Store',
    amountNgn: displayAmount,
    reference,
    validUntil: validUntil ? validUntil.toISOString() : null,
    paidAt: successData?.paidAt || new Date().toISOString(),
    features: PLAN_FEATURES,
  };

  const handleDownloadReceipt = async () => {
    setIsExporting(true);
    try {
      const blob = await createSubscriptionReceiptBlob(receiptPayload);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `openslug-subscription-receipt-${String(reference).replace(/[^a-zA-Z0-9_-]/g, '').slice(-10) || '500ngn'}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      toast.success('Subscription receipt downloaded!');
    } catch {
      // Fallback to text receipt download
      const text = formatSubscriptionReceiptText(receiptPayload);
      const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `openslug-subscription-receipt.txt`;
      a.click();
      URL.revokeObjectURL(url);
      toast.success('Receipt downloaded!');
    } finally {
      setIsExporting(false);
    }
  };

  const handleShareReceipt = async () => {
    const receiptText = formatSubscriptionReceiptText(receiptPayload);
    try {
      const blob = await createSubscriptionReceiptBlob(receiptPayload).catch(() => null);
      const file = blob ? new File([blob], 'openslug-subscription-receipt.png', { type: 'image/png' }) : null;
      if (navigator.share && file && navigator.canShare?.({ files: [file] })) {
        await navigator.share({
          title: 'OpenSlug Merchant Pass Receipt',
          text: receiptText,
          files: [file],
        });
        toast.success('Receipt shared!');
        return;
      }
      if (navigator.share) {
        await navigator.share({
          title: 'OpenSlug Merchant Pass Receipt',
          text: receiptText,
          url: window.location.href,
        });
        toast.success('Receipt shared!');
        return;
      }
      await navigator.clipboard.writeText(receiptText);
      toast.success('Receipt copied to clipboard for sharing!');
    } catch (err) {
      if (err?.name !== 'AbortError') {
        try {
          await navigator.clipboard.writeText(receiptText);
          toast.success('Receipt copied to clipboard!');
        } catch {
          toast.error('Unable to share receipt');
        }
      }
    }
  };

  return (
    <div className="min-h-screen app-dark-canvas bg-[var(--bg-primary)] text-[var(--text-main)] py-8 sm:py-12 px-4 sm:px-6 font-sans transition-colors duration-300">
      <div className="max-w-3xl mx-auto space-y-6 sm:space-y-8">

        {/* Top Emerald Checkmark Celebration Card */}
        <div className="nue-glass-card rounded-3xl p-7 sm:p-10 text-center relative overflow-hidden border border-emerald-500/25 shadow-[0_24px_60px_-20px_rgba(16,185,129,0.22)]">
          {/* Soft Radial Emerald Header Glow */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-52 bg-gradient-to-b from-emerald-500/18 via-emerald-500/5 to-transparent" />

          {/* Close button */}
          <button
            type="button"
            onClick={onCloseToPlans}
            aria-label="Back to subscription details"
            className="absolute top-5 right-5 w-9 h-9 rounded-full nue-glass-btn flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer z-10"
          >
            <X size={17} />
          </button>

          <div className="relative z-10 flex flex-col items-center">
            {/* 3D Glossy Green Checkmark Circle */}
            <div className="w-20 h-20 rounded-full bg-gradient-to-b from-emerald-400 via-emerald-500 to-green-600 shadow-[0_16px_34px_rgba(16,185,129,0.45),inset_0_2px_5px_rgba(255,255,255,0.65)] flex items-center justify-center text-white mb-6">
              <Check size={38} strokeWidth={3.5} />
            </div>

            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-[var(--text-main)]">
              Payment Successful 🎉
            </h1>
            <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-2.5 max-w-md leading-relaxed">
              Your ₦{displayAmount.toLocaleString()} monthly merchant payment has been processed. Your store is live and all package features below are unlocked.
            </p>

            {/* Billing Summary Pills */}
            <div className="mt-6 w-full grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-left">
              <div className="neu-card p-3 rounded-2xl">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Plan</p>
                <p className="text-xs font-black text-[var(--text-main)] mt-0.5 truncate">Merchant Pass</p>
              </div>
              <div className="neu-card p-3 rounded-2xl">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Amount Paid</p>
                <p className="text-xs font-black text-emerald-600 dark:text-emerald-400 mt-0.5">₦{displayAmount.toLocaleString()} / mo</p>
              </div>
              <div className="neu-card p-3 rounded-2xl">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Valid Until</p>
                <p className="text-xs font-black text-[var(--text-main)] mt-0.5 truncate">
                  {validUntil ? validUntil.toLocaleDateString() : '30 Days Active'}
                </p>
              </div>
              <div className="neu-card p-3 rounded-2xl">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Reference</p>
                <p className="text-[11px] font-mono font-bold text-[var(--text-main)] mt-0.5 truncate" title={successData?.reference || 'Verified'}>
                  {successData?.reference ? `${successData.reference.slice(0, 12)}…` : 'PAYSTACK-OK'}
                </p>
              </div>
            </div>

            {/* Primary & Secondary CTAs */}
            <div className="mt-7 w-full max-w-lg flex flex-col sm:flex-row gap-3">
              <Link
                to="/seller/dashboard"
                className="flex-1 py-3.5 px-6 rounded-full bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-400 hover:to-green-500 text-white font-black text-sm shadow-[0_10px_26px_rgba(16,185,129,0.35)] flex items-center justify-center gap-2 transition-all"
              >
                <span>Go to Seller Dashboard</span>
                <ArrowRight size={16} />
              </Link>
              <Link
                to={myStorePath}
                className="py-3.5 px-5 rounded-full nue-glass-btn font-bold text-xs flex items-center justify-center gap-2"
              >
                <Store size={15} />
                <span>Open Storefront</span>
              </Link>
            </div>

            {/* Download & Share Receipt Actions */}
            <div className="mt-3 w-full max-w-lg grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={isExporting}
                onClick={handleDownloadReceipt}
                className="py-3 px-4 rounded-2xl nue-glass-btn font-bold text-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isExporting ? <Loader2 size={14} className="animate-spin" /> : <Download size={14} />}
                <span>Download Receipt</span>
              </button>
              <button
                type="button"
                onClick={handleShareReceipt}
                className="py-3 px-4 rounded-2xl nue-glass-btn font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Share2 size={14} />
                <span>Share Receipt</span>
              </button>
            </div>
          </div>
        </div>

        {/* Unlocked Package Access List Below */}
        <div className="nue-glass-card rounded-3xl p-6 sm:p-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-color)] pb-4">
            <div>
              <h2 className="text-base sm:text-lg font-black tracking-tight text-[var(--text-main)]">
                Package Access Included (Active)
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Every tool unlocked with your ₦{displayAmount.toLocaleString()}/month OpenSlug Merchant Pass.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 text-[10px] font-black uppercase tracking-wider">
              <CheckCircle2 size={12} />
              <span>All 6 Modules Unlocked</span>
            </span>
          </div>

          <div className="divide-y divide-[var(--border-color)]">
            {PLAN_FEATURES.map((item, idx) => {
              const Icon = item.icon;
              const targetHref = item.toKey === 'store' ? myStorePath : item.to;
              return (
                <div
                  key={idx}
                  className="py-3.5 first:pt-1 last:pb-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/12 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                      <Icon size={18} />
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-extrabold text-[var(--text-main)]">{item.title}</h3>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 text-[10px] font-bold">
                          <Check size={10} strokeWidth={3} /> Unlocked
                        </span>
                      </div>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5 leading-relaxed">{item.desc}</p>
                    </div>
                  </div>

                  {targetHref && (
                    <Link
                      to={targetHref}
                      className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl nue-glass-btn text-[11px] font-bold shrink-0 self-start sm:self-center"
                    >
                      <span>{item.actionLabel}</span>
                      <ArrowRight size={12} />
                    </Link>
                  )}
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
};

const SubscriptionPlans = () => {
  const [loading, setLoading] = useState(true);
  const [isInitiating, setIsInitiating] = useState(false);
  const [monthlyPrice, setMonthlyPrice] = useState(MONTHLY_PRICE_NGN);
  const [planMeta, setPlanMeta] = useState(null);
  const [paymentSuccessData, setPaymentSuccessData] = useState(() => {
    try {
      const raw = sessionStorage.getItem(SUB_SUCCESS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  const user = useAuthStore((s) => s.user);
  const storeConfig = useSellerStore((s) => s.storeConfig);
  const navigate = useNavigate();
  const location = useLocation();
  const verifiedRef = useRef(null);

  const isSuccessRoute = location.pathname.endsWith('/subscription/success');

  const now = new Date();
  const expiryDate = user?.accessExpiry ? new Date(user.accessExpiry) : null;
  const isTrialValid = Boolean(
    user?.isTrialActive &&
      String(user?.trialStatus || '').toUpperCase() === 'ACTIVE' &&
      (!user?.trialEndDate || new Date(user.trialEndDate) > now)
  );
  const isPaidValid = Boolean(user?.hasPaidAccess && (!expiryDate || expiryDate > now));
  const isPlanActive = String(user?.role || '').toUpperCase() === 'ADMIN' || isPaidValid || isTrialValid;
  const isPlanExpired = !isPlanActive;

  const daysRemaining =
    isPlanActive && expiryDate
      ? Math.max(0, Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)))
      : 0;

  const myStorePath = getSellerStorePath(user, storeConfig);

  useEffect(() => {
    const fetchPlanAndStatus = async () => {
      try {
        const res = await axios.get('/api/v1/seller-plans');
        if (res.data?.success) {
          const serverPrice = Number(res.data.monthlyPriceNgn || res.data.plans?.[0]?.monthlyPriceGong || MONTHLY_PRICE_NGN);
          setMonthlyPrice(serverPrice > 0 ? serverPrice : MONTHLY_PRICE_NGN);
          if (res.data.plans?.[0]) setPlanMeta(res.data.plans[0]);
        }
      } catch {
        // Default safely to ₦500/month
      } finally {
        setLoading(false);
      }
    };
    fetchPlanAndStatus();
  }, []);

  // Verify Paystack return callback (?reference=... or ?trxref=...) and open Payment Successful page
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const reference = params.get('reference') || params.get('trxref');
    if (!reference || verifiedRef.current === reference) return;

    verifiedRef.current = reference;
    const verifyPayment = async () => {
      const loadingToast = toast.loading('Verifying your ₦500 monthly payment...');
      try {
        const res = await axios.get(`/api/v1/seller-plans/verify-payment/${encodeURIComponent(reference)}`);
        toast.dismiss(loadingToast);
        if (res.data?.success) {
          await useAuthStore.getState().checkAuth();
          celebrate('major');
          const successPayload = {
            reference,
            amountNgn: MONTHLY_PRICE_NGN,
            planTier: res.data.planTier || 'MONTHLY',
            accessExpiry: res.data.accessExpiry || null,
            paidAt: new Date().toISOString()
          };
          setPaymentSuccessData(successPayload);
          try {
            sessionStorage.setItem(SUB_SUCCESS_STORAGE_KEY, JSON.stringify(successPayload));
          } catch {}
          navigate('/seller/subscription/success', { replace: true });
        } else {
          toast.error(res.data?.message || 'Payment verification failed.');
          navigate('/seller/subscription', { replace: true });
        }
      } catch (error) {
        toast.dismiss(loadingToast);
        toast.error(error.response?.data?.message || 'Could not verify Paystack payment.');
        navigate('/seller/subscription', { replace: true });
      }
    };

    verifyPayment();
  }, [navigate]);

  const handlePayMonthlyPlan = async () => {
    setIsInitiating(true);
    const loadingToast = toast.loading(`Initializing ₦${monthlyPrice.toLocaleString()} Paystack checkout...`);
    try {
      const res = await axios.post('/api/v1/seller-plans/initiate-payment', {
        planId: planMeta?.id,
        planName: 'MONTHLY',
        callback_url: `${window.location.origin}/seller/subscription`
      });
      toast.dismiss(loadingToast);

      if (res.data?.success && res.data?.authorization_url) {
        window.location.href = res.data.authorization_url;
        return;
      }
      toast.error(res.data?.message || 'Unable to start Paystack payment');
    } catch (error) {
      toast.dismiss(loadingToast);
      toast.error(error.response?.data?.message || 'Payment gateway unavailable. Please try again.');
    } finally {
      setIsInitiating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen app-dark-canvas bg-[var(--bg-primary)] flex items-center justify-center">
        <Loader2 className="w-9 h-9 text-[var(--text-main)] animate-spin" />
      </div>
    );
  }

  if (isSuccessRoute && (paymentSuccessData || isPlanActive)) {
    return (
      <PaymentSuccessView
        successData={paymentSuccessData || { amountNgn: monthlyPrice, accessExpiry: expiryDate?.toISOString() }}
        monthlyPrice={monthlyPrice}
        expiryDate={expiryDate}
        myStorePath={myStorePath}
        sellerName={user?.fullName || 'Verified Seller'}
        sellerEmail={user?.email || ''}
        storeName={storeConfig?.storeName || user?.storeName || 'OpenSlug Store'}
        onCloseToPlans={() => {
          setPaymentSuccessData(null);
          try {
            sessionStorage.removeItem(SUB_SUCCESS_STORAGE_KEY);
          } catch {}
          navigate('/seller/subscription', { replace: true });
        }}
      />
    );
  }

  return (
    <div className="min-h-screen app-dark-canvas bg-[var(--bg-primary)] text-[var(--text-main)] py-8 sm:py-12 px-4 sm:px-6 font-sans transition-colors duration-300">
      <div className="max-w-5xl mx-auto space-y-6 sm:space-y-8">

        {/* Top Back Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/seller/dashboard"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl nue-glass-btn text-xs font-bold transition-all"
          >
            <ArrowLeft size={15} />
            <span>Back to Seller Dashboard</span>
          </Link>

          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full nue-glass-pill text-[11px] font-black tracking-wider uppercase">
            <span className={`w-2 h-2 rounded-full ${isPlanActive ? 'bg-lime-500 animate-pulse' : 'bg-rose-500 animate-pulse'}`} />
            <span>{isPlanActive ? 'Store Live · Active Plan' : 'Store Blocked · Plan Expired'}</span>
          </div>
        </div>

        {/* Expired Store Alert Banner */}
        {isPlanExpired && (
          <div className="nue-glass-card p-5 sm:p-6 border border-rose-500/40 bg-rose-500/10 dark:bg-rose-950/35 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-rose-500/20 border border-rose-500/35 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
                <Lock size={20} />
              </div>
              <div>
                <h2 className="text-sm sm:text-base font-black text-rose-700 dark:text-rose-300">
                  Your Storefront Is Blocked (Subscription Expired)
                </h2>
                <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-0.5 leading-relaxed">
                  Buyers cannot open your store or view your products in search until you activate your <strong>₦{monthlyPrice.toLocaleString()}/month</strong> merchant plan.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={isInitiating}
              onClick={handlePayMonthlyPlan}
              className="px-5 py-3 rounded-2xl nue-glass-primary font-black text-xs flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-50"
            >
              {isInitiating ? <Loader2 size={15} className="animate-spin" /> : <CreditCard size={15} />}
              <span>Pay ₦{monthlyPrice.toLocaleString()} &amp; Unlock Store</span>
            </button>
          </div>
        )}

        {/* Hero Subscription Card (60% Black / 40% Chrome Gradient System) */}
        <div className="nue-glass-card p-6 sm:p-10 relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Info */}
            <div className="lg:col-span-7 space-y-5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full nue-glass-pill text-[10px] font-black uppercase tracking-widest">
                <Shield size={12} className="text-lime-600 dark:text-lime-400" />
                <span>Paystack Secured · Monthly Merchant Plan</span>
              </div>

              <div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.1] text-[var(--text-main)]">
                  OpenSlug Merchant Pass
                </h1>
                <p className="text-sm sm:text-base text-[var(--text-muted)] mt-3 max-w-xl leading-relaxed">
                  One transparent monthly subscription that keeps your storefront online, enables unlimited products, WhatsApp 1-click orders, and live feed discovery.
                </p>
              </div>

              {/* Current Status Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div className="neu-card p-3.5 rounded-2xl">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Store Access</p>
                  <div className="flex items-center gap-1.5 mt-1">
                    {isPlanActive ? (
                      <CheckCircle2 size={15} className="text-lime-600 dark:text-lime-400 shrink-0" />
                    ) : (
                      <AlertTriangle size={15} className="text-rose-500 shrink-0" />
                    )}
                    <span className={`text-xs font-black ${isPlanActive ? 'text-lime-700 dark:text-lime-400' : 'text-rose-600 dark:text-rose-400'}`}>
                      {isPlanActive ? 'Active & Live' : 'Blocked'}
                    </span>
                  </div>
                </div>

                <div className="neu-card p-3.5 rounded-2xl">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">Monthly Rate</p>
                  <p className="text-sm font-black text-[var(--text-main)] mt-1">
                    ₦{monthlyPrice.toLocaleString()} <span className="text-[11px] font-semibold text-[var(--text-muted)]">/ 30 days</span>
                  </p>
                </div>

                <div className="neu-card p-3.5 rounded-2xl">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                    {isPlanActive ? 'Valid Until' : 'Status'}
                  </p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <Calendar size={14} className="text-[var(--text-muted)] shrink-0" />
                    <span className="text-xs font-bold text-[var(--text-main)] truncate">
                      {expiryDate
                        ? `${expiryDate.toLocaleDateString()}${isPlanActive && daysRemaining > 0 ? ` (${daysRemaining}d)` : ''}`
                        : isPlanActive
                          ? 'Active Subscription'
                          : 'Renewal Required'}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Pricing CTA Panel */}
            <div className="lg:col-span-5">
              <div className="neu-panel p-6 sm:p-7 rounded-3xl space-y-5 border border-[var(--border-color)]">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-black uppercase tracking-wider text-[var(--text-muted)]">
                    Monthly Store License
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase nue-glass-pill">
                    {isPlanActive ? 'Active' : 'Required'}
                  </span>
                </div>

                <div className="flex items-baseline gap-1.5">
                  <span className="text-4xl sm:text-5xl font-black tracking-tight text-[var(--text-main)]">
                    ₦{monthlyPrice.toLocaleString()}
                  </span>
                  <span className="text-sm font-bold text-[var(--text-muted)]">/ month</span>
                </div>

                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  Unlocks your storefront for <strong>30 days</strong>. Stores automatically pause and block public access if not renewed upon expiry.
                </p>

                <ul className="space-y-2.5 pt-1 border-t border-[var(--border-color)]">
                  {[
                    'Unlocks / keeps your public /store online',
                    'Unlimited products & gallery photos',
                    'WhatsApp checkout + Bank transfer payout setup',
                    'Live Feed drops, promo flyers & analytics'
                  ].map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-xs font-semibold text-[var(--text-main)]">
                      <span className="w-5 h-5 rounded-full bg-lime-500/15 dark:bg-white/15 text-lime-700 dark:text-white flex items-center justify-center shrink-0 mt-0.5">
                        <Check size={12} strokeWidth={3} />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  disabled={isInitiating}
                  onClick={handlePayMonthlyPlan}
                  className="w-full py-3.5 px-5 rounded-2xl nue-glass-primary font-black text-sm flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-50"
                >
                  {isInitiating ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      <span>Redirecting to Paystack...</span>
                    </>
                  ) : (
                    <>
                      <span>
                        {isPlanActive
                          ? `Extend +30 Days — ₦${monthlyPrice.toLocaleString()}`
                          : `Pay ₦${monthlyPrice.toLocaleString()} Monthly Plan`}
                      </span>
                      <ArrowRight size={16} />
                    </>
                  )}
                </button>

                {isPlanActive && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <Link
                      to={myStorePath}
                      className="py-2.5 px-3 rounded-xl nue-glass-btn font-bold text-xs flex items-center justify-center gap-1.5"
                    >
                      <Store size={14} />
                      <span>Open Storefront</span>
                    </Link>
                    <Link
                      to="/seller/subscription/success"
                      className="py-2.5 px-3 rounded-xl nue-glass-btn font-bold text-xs flex items-center justify-center gap-1.5"
                    >
                      <Receipt size={14} />
                      <span>Download / Share Receipt</span>
                    </Link>
                  </div>
                )}

                <div className="flex items-center justify-between text-[11px] text-[var(--text-muted)] pt-1">
                  <span>Billed in Nigerian Naira (₦)</span>
                  <button
                    type="button"
                    onClick={() => useAuthStore.getState().checkAuth().then(() => toast.success('Subscription status synced'))}
                    className="inline-flex items-center gap-1 font-bold hover:text-[var(--text-main)] cursor-pointer"
                  >
                    <RefreshCw size={11} />
                    <span>Refresh Status</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Included Platform Capabilities */}
        <div className="nue-glass-card p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[var(--border-color)] pb-4">
            <div>
              <h2 className="text-lg sm:text-xl font-black tracking-tight text-[var(--text-main)]">
                Everything Included for ₦{monthlyPrice.toLocaleString()}/Month
              </h2>
              <p className="text-xs text-[var(--text-muted)] mt-1">
                No hidden tiers or locked tools — one flat merchant pass unlocks the complete platform.
              </p>
            </div>
            <span className="text-[11px] font-bold text-[var(--text-muted)]">
              Auto-blocks expired storefronts cleanly
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {PLAN_FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <div key={idx} className="neu-card p-4 sm:p-5 rounded-2xl flex flex-col gap-2.5">
                  <div className="w-10 h-10 rounded-xl nue-glass-pill flex items-center justify-center shrink-0">
                    <Icon size={18} />
                  </div>
                  <h3 className="text-sm font-black text-[var(--text-main)]">{feat.title}</h3>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </div>
  );
};

export default SubscriptionPlans;
