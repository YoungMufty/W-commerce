import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { 
  X, Printer, ShieldCheck, QrCode, CheckCircle2, Lock, Unlock, 
  Sparkles, AlertCircle, ShoppingBag, Check, Clock, ExternalLink, Image as ImageIcon,
  Download, Share2, Store, ArrowRight, ZoomIn
} from 'lucide-react';
import QRCode from 'react-qr-code';
import { toast } from 'react-hot-toast';
import { useQRStore } from '../../store/qrStore';
import { getImageUrl } from '../../utils/imageHelpers';
import { consolidateOrderItems } from '../../utils/orderItemUtils';
import { BankLogoBadge } from '../shared/BankLogoBadge';
import { getOrderPromoCardMeta } from '../../data/campaignPromos';

const PrintableReceiptModal = ({ isOpen, onClose, order }) => {
  const { openShare } = useQRStore();
  const [inspectingProofUrl, setInspectingProofUrl] = useState(null);
  const [proofLoadError, setProofLoadError] = useState(false);

  useEffect(() => {
    if (!isOpen) {
      setInspectingProofUrl(null);
      setProofLoadError(false);
      return;
    }
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (inspectingProofUrl) {
          setInspectingProofUrl(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose, inspectingProofUrl]);

  if (!isOpen || !order) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    const receiptEl = document.getElementById('printable-receipt-content');
    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>whats'app shop Receipt #${String(order?.id || '').slice(-6).toUpperCase()}</title>
  <style>
    body { font-family: system-ui, -apple-system, sans-serif; background: #f8fafc; color: #0f172a; padding: 24px; }
    .card { max-width: 640px; margin: 0 auto; background: #fff; border-radius: 16px; padding: 24px; border: 1px solid #e2e8f0; }
  </style>
</head>
<body>
  <div class="card">${receiptEl ? receiptEl.innerHTML : `<pre>${JSON.stringify(order, null, 2)}</pre>`}</div>
</body>
</html>`;
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `whatsapp-shop-receipt-${String(order?.id || 'order').slice(-6).toUpperCase()}.html`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Receipt downloaded!');
  };

  const handleShareReceipt = async () => {
    const shortId = String(order?.id || '').slice(-6).toUpperCase();
    const totalAmt = Number(order?.totalAmount || order?.total || 0).toLocaleString();
    const text = `whats'app shop Official Receipt #${shortId}\nTotal: ₦${totalAmt}\nStatus: ${order?.paymentStatus || 'PAID'}`;
    try {
      if (navigator.share) {
        await navigator.share({ title: `Receipt #${shortId}`, text, url: window.location.href });
      } else {
        await navigator.clipboard.writeText(`${text}\n${window.location.href}`);
        toast.success('Receipt details copied to clipboard!');
      }
    } catch {
      // User cancelled share
    }
  };

  // Safe receipt theme config
  let receiptConfig = {
    headerText: 'ORDER RECEIPT',
    footerText: "Thank you for your business! All orders verified and protected by whats'app shop.",
    themeColor: '#059669'
  };

  try {
    if (order.seller?.store?.portfolioConfig) {
      const config = typeof order.seller.store.portfolioConfig === 'string'
        ? JSON.parse(order.seller.store.portfolioConfig)
        : order.seller.store.portfolioConfig;
      if (config && config.receipt) {
        receiptConfig = { ...receiptConfig, ...config.receipt };
      }
    }
  } catch (e) {}

  // Safe buyer details parsing
  const buyerAddress = (() => {
    if (!order.shippingAddress || order.shippingAddress === 'null') return 'Standard Direct Delivery';
    try {
      const addr = typeof order.shippingAddress === 'string' && order.shippingAddress.trim().startsWith('{')
        ? JSON.parse(order.shippingAddress)
        : typeof order.shippingAddress === 'object' ? order.shippingAddress : null;
      if (addr && addr.street) {
        return [addr.street, addr.city, addr.state, addr.zipCode || addr.postalCode, addr.country].filter(Boolean).join(', ');
      }
      return typeof order.shippingAddress === 'string' ? order.shippingAddress : 'Standard Direct Delivery';
    } catch (e) {
      return typeof order.shippingAddress === 'string' ? order.shippingAddress : 'Standard Direct Delivery';
    }
  })();

  const buyerName = (() => {
    if (order.shippingAddress && typeof order.shippingAddress === 'string' && order.shippingAddress.trim().startsWith('{')) {
      try {
        const addr = JSON.parse(order.shippingAddress);
        if (addr && addr.fullName) return addr.fullName;
      } catch (e) {}
    } else if (order.shippingAddress && typeof order.shippingAddress === 'object' && order.shippingAddress.fullName) {
      return order.shippingAddress.fullName;
    }
    return order.buyer?.fullName || order.user?.name || order.user?.fullName || 'Customer';
  })();

  const buyerPhone = (() => {
    if (order.shippingAddress && typeof order.shippingAddress === 'string' && order.shippingAddress.trim().startsWith('{')) {
      try {
        const addr = JSON.parse(order.shippingAddress);
        if (addr && addr.phone) return addr.phone;
      } catch (e) {}
    } else if (order.shippingAddress && typeof order.shippingAddress === 'object' && order.shippingAddress.phone) {
      return order.shippingAddress.phone;
    }
    return order.buyer?.phoneNumber || order.user?.phone || null;
  })();

  // Safe items and total amounts calculation
  const rawItems = Array.isArray(order.items) && order.items.length > 0
    ? order.items
    : (Array.isArray(order.fulfillmentOrders) ? order.fulfillmentOrders.flatMap((fo) => fo.items || []) : []);
  const items = consolidateOrderItems(rawItems);
  const calculatedItemsTotal = items.reduce((sum, item) => {
    const unitPrice = Number(item.price ?? item.priceAtTime ?? item.product?.price ?? 0);
    const qty = Number(item.quantity ?? 1);
    return sum + (unitPrice * qty);
  }, 0);

  const totalAmountNum = Number(order.totalAmount ?? order.sellerAmount ?? calculatedItemsTotal) || calculatedItemsTotal || 0;
  const shippingCostNum = Number(order.shippingCost || 0);
  const subtotalNum = Math.max(0, totalAmountNum - shippingCostNum);
  const orderIdStr = String(order.id || order._id || 'ORDER');
  const orderIdShort = orderIdStr.slice(-8).toUpperCase();
  const dateFormatted = new Date(order.createdAt || order.updatedAt || Date.now()).toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  const storeName = items[0]?.product?.store?.storeName || 
                    order.seller?.store?.storeName || 
                    order.store?.storeName || 
                    'Official Merchant Store';

  // Fallback image helper
  const getProductImage = (item) => {
    const raw = item.product?.image || 
                item.product?.imageUrl || 
                item.product?.images?.[0]?.url ||
                (typeof item.product?.images?.[0] === 'string' ? item.product?.images?.[0] : null) || 
                item.image || 
                item.imageUrl;
    if (!raw) return 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=150&q=80';
    return getImageUrl(raw);
  };

  const isQRPaid = true;

  return createPortal(
    <div 
      className="fixed inset-0 z-[300] flex items-stretch justify-center p-0 bg-black/75 backdrop-blur-md overflow-hidden animate-in fade-in duration-200 print:bg-white print:p-0 print:backdrop-blur-none print:overflow-visible"
      onClick={onClose}
    >
      <div 
        className="modal-panel bg-white text-slate-900 w-full sm:max-w-2xl rounded-none shadow-2xl relative flex flex-col h-screen max-h-screen print:max-h-none print:shadow-none print:rounded-none border-0 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Floating Close Button (Hidden during physical print) */}
        <button 
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }} 
          className="absolute top-4 right-4 z-30 p-2 text-slate-500 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-full transition-colors cursor-pointer print:hidden"
          aria-label="Close modal"
        >
          <X size={20} />
        </button>
        {/* Printable Receipt Paper Container */}
        <div id="printable-receipt-content" className="p-6 sm:p-10 overflow-y-auto flex-1 print:overflow-visible relative bg-white">
          {/* Top Decorative Color Accent Bar */}
          <div className="absolute top-0 left-0 w-full h-2.5 print:h-2" style={{ backgroundColor: receiptConfig.themeColor }} />

          {/* Payment Successful Style Hero */}
          <div className="relative rounded-3xl bg-gradient-to-b from-emerald-500/12 via-emerald-500/5 to-transparent pt-6 pb-4 px-4 text-center mb-6 mt-1">
            <div className="mx-auto w-16 h-16 rounded-full bg-gradient-to-br from-emerald-400 via-emerald-500 to-green-600 shadow-[0_12px_26px_rgba(16,185,129,0.35),inset_0_2px_6px_rgba(255,255,255,0.45)] flex items-center justify-center text-white mb-3">
              <Check size={32} strokeWidth={3.2} />
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Payment Successful 🎉
            </h2>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Your order receipt from <span className="font-bold text-slate-700">{storeName}</span> is verified and ready.
            </p>
          </div>
          
          {/* Receipt Top Header */}
          <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-8 mt-2">
            <div>
              {['PENDING_VERIFICATION', 'PROOF_SUBMITTED'].includes(order.paymentStatus) ? (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-800 border border-amber-200 text-[10px] font-black uppercase tracking-wider mb-2">
                  <Clock size={12} /> Proof Uploaded &bull; Verification Pending
                </div>
              ) : (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-lime-50 text-lime-800 border border-lime-200 text-[10px] font-black uppercase tracking-wider mb-2">
                  <CheckCircle2 size={12} /> Confirmed Payment
                </div>
              )}
              <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-wider text-slate-900 mb-1" style={{ color: receiptConfig.themeColor }}>
                {receiptConfig.headerText}
              </h1>
              <p className="font-bold text-slate-800 text-base">{storeName}</p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-lime-800 bg-lime-50 px-2 py-0.5 rounded-md border border-lime-200">
                  <ShieldCheck size={11} className="text-lime-700" /> whats'app shop Verified Merchant
                </span>
              </div>
            </div>
            <div className="text-left sm:text-right text-xs">
              <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px] mb-0.5">RECEIPT NUMBER</p>
              <p className="font-mono font-bold text-sm text-slate-900">#{orderIdShort}</p>
              <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px] mt-2 mb-0.5">DATE ISSUED</p>
              <p className="font-bold text-slate-800">{dateFormatted}</p>
            </div>
          </div>
          
          {/* Billed To & Payment Information */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 p-4 rounded-2xl bg-slate-50 border border-slate-100 mb-6 text-xs">
            <div>
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">BILLED TO (CUSTOMER)</h3>
              <p className="font-bold text-slate-900 text-sm mb-1">{buyerName}</p>
              <p className="text-slate-600 leading-relaxed">{buyerAddress}</p>
              {buyerPhone && <p className="text-slate-500 font-mono mt-1.5">Tel: {buyerPhone}</p>}
            </div>
            <div>
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1.5">SETTLEMENT METHOD</h3>
              <p className="font-bold text-lime-700 text-sm mb-1 flex items-center gap-1.5">
                <CheckCircle2 size={14} /> {(order.paymentStatus || 'PAID').replace(/_/g, ' ')}
              </p>
              <p className="text-slate-600 capitalize">
                Method: {(order.paymentMethod || 'Direct Bank').replace(/_/g, ' ')}
              </p>
              {(order.bankName || order.paymentProof?.bankName) && (
                <div className="mt-2 pt-2 border-t border-slate-200/80 flex items-center gap-2">
                  <BankLogoBadge bankName={order.bankName || order.paymentProof?.bankName} size="xs" />
                  <div className="min-w-0">
                    <p className="font-bold text-slate-800 truncate">{order.bankName || order.paymentProof?.bankName}</p>
                    {(order.accountNumber || order.paymentProof?.accountNumber) && (
                      <p className="font-mono text-[10px] text-slate-500 truncate">{order.accountNumber || order.paymentProof?.accountNumber}</p>
                    )}
                  </div>
                </div>
              )}
              {(order.transactionRef || order.paymentProof?.transactionRef) && (
                <p className="text-[10px] font-mono text-slate-500 mt-1">
                  Ref: {order.transactionRef || order.paymentProof?.transactionRef}
                </p>
              )}
            </div>
          </div>

          {/* Attached Payment Proof Thumbnail Strip (when proof exists) */}
          {(order.proofUrl || order.paymentProof?.proofImageUrl) && (() => {
            const rawProof = order.proofUrl || order.paymentProof?.proofImageUrl;
            const resolvedProof = rawProof.startsWith('blob:') || rawProof.startsWith('data:') || rawProof.startsWith('http')
              ? rawProof
              : getImageUrl(rawProof);
            return (
              <div className="mb-6 p-3.5 rounded-2xl bg-lime-50/60 border border-lime-200/80 flex items-center justify-between gap-3 print:border-slate-200">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    type="button"
                    onClick={() => {
                      setProofLoadError(false);
                      setInspectingProofUrl(resolvedProof);
                    }}
                    className="w-12 h-12 rounded-xl overflow-hidden border border-lime-300 bg-white shrink-0 cursor-pointer hover:ring-2 hover:ring-lime-500 transition print:pointer-events-none"
                    title="Inspect attached proof"
                  >
                    <img
                      src={resolvedProof}
                      alt="Uploaded Payment Proof"
                      className="w-full h-full object-cover"
                    />
                  </button>
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-lime-900 flex items-center gap-1.5">
                      <ImageIcon size={13} className="text-lime-700 shrink-0" />
                      <span>Payment Proof Attached</span>
                    </p>
                    <p className="text-[11px] text-lime-700/80 truncate">
                      Verified bank transfer evidence linked to this order receipt
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  data-testid="receipt-inspect-proof-btn"
                  onClick={() => {
                    setProofLoadError(false);
                    setInspectingProofUrl(resolvedProof);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-white hover:bg-lime-100 text-lime-800 border border-lime-200 text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer transition print:hidden"
                >
                  <ZoomIn size={12} />
                  <span>Inspect</span>
                </button>
              </div>
            );
          })()}
          
          {/* Promotional Campaign Card Used Badge (when buyer applied any Promo Card / Promo Code) */}
          {(() => {
            const usedPromoCard = getOrderPromoCardMeta(order);
            if (!usedPromoCard) return null;
            return (
              <div
                data-testid="receipt-promo-card"
                style={{ printColorAdjust: 'exact', WebkitPrintColorAdjust: 'exact' }}
                className={`mb-6 p-4 rounded-2xl border border-white/15 bg-gradient-to-r ${usedPromoCard.gradientClass || 'from-[#141416] via-[#1c1b1d] to-[#121214]'} text-white shadow-lg flex items-center justify-between gap-3`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-12 h-12 rounded-xl overflow-hidden bg-white/15 border border-white/25 shrink-0 flex items-center justify-center">
                    <img
                      src={usedPromoCard.imageUrl || '/campaigns/add-to-cart.png'}
                      alt={usedPromoCard.headline || 'Promo Card'}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-amber-400 text-slate-950">
                        Promo Card Used
                      </span>
                      <span className="text-[10px] font-mono font-black text-white/90 bg-black/40 border border-white/20 px-2 py-0.5 rounded-md">
                        CODE: {usedPromoCard.promoCode}
                      </span>
                    </div>
                    <p className="text-sm font-black tracking-tight mt-1 truncate">
                      {usedPromoCard.headline || usedPromoCard.name}
                    </p>
                    <p className="text-[11px] text-white/80 font-semibold truncate">
                      {usedPromoCard.badgeText}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-[10px] uppercase tracking-wider text-white/70 font-bold">Benefit</p>
                  <p className="text-sm font-black text-emerald-300 font-mono">
                    {usedPromoCard.discountSaved > 0
                      ? `-₦${Number(usedPromoCard.discountSaved).toLocaleString()}`
                      : (usedPromoCard.freeDeliveryApplied || usedPromoCard.benefitType === 'FREE_DELIVERY'
                          ? 'FREE DELIVERY 🚚'
                          : 'APPLIED')}
                  </p>
                </div>
              </div>
            );
          })()}

          {/* Featured Discovery Banner Style Purchased Products List */}
          <div className="mb-6">
            <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-3">Purchased Items ({items.length})</p>
            {items.length > 0 ? (
              <div className="space-y-3">
                {items.map((item, index) => {
                  const unitPrice = Number(item.price ?? item.priceAtTime ?? item.product?.price ?? 0);
                  const qty = Number(item.quantity ?? 1);
                  const lineTotal = unitPrice * qty;
                  const itemTitle = item.product?.title || item.productName || item.title || `Item #${index + 1}`;
                  const itemImg = getProductImage(item);
                  const productId = item.productId || item.product?.id || (item.id && !String(item.id).startsWith('oi-') ? item.id : null);
                  const itemStoreSlug =
                    item.product?.store?.portfolioSlug ||
                    item.product?.store?.slug ||
                    item.product?.store?.id ||
                    item.product?.storeId ||
                    order.seller?.store?.portfolioSlug ||
                    order.seller?.store?.slug ||
                    order.seller?.store?.id ||
                    order.store?.id ||
                    '';
                  const itemStoreName = item.product?.store?.storeName || storeName;
                  const storeUrl = itemStoreSlug ? `/store/${itemStoreSlug}` : '/shop';
                  const productUrl = productId ? `/product/${productId}` : storeUrl;

                  return (
                    <div
                      key={item.productId || item.id || index}
                      style={{ printColorAdjust: 'exact', WebkitPrintColorAdjust: 'exact' }}
                      className="group relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#141416] via-[#1c1b1d] to-[#121214] text-white p-4 sm:p-5 flex items-center justify-between gap-3 sm:gap-4 shadow-[0_18px_38px_-14px_rgba(0,0,0,0.65)] border border-white/10"
                    >
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-6 top-1/2 -translate-y-1/2 w-48 h-48 rounded-full bg-gradient-to-tr from-[#f84824]/30 via-amber-400/20 to-transparent blur-2xl"
                      />

                      <div className="relative z-10 flex-1 min-w-0 space-y-1.5 sm:space-y-2">
                        <div className="flex items-baseline flex-wrap gap-2">
                          <p className="text-2xl sm:text-3xl font-black tracking-tight leading-none text-white">
                            ₦{lineTotal.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                          </p>
                          <span className="px-2 py-0.5 rounded-full bg-white/15 border border-white/20 text-white text-[10px] font-black shrink-0">
                            {qty}x
                          </span>
                          {qty > 1 && (
                            <span className="text-[11px] text-zinc-400 font-mono">
                              ({qty} &times; ₦{unitPrice.toLocaleString()})
                            </span>
                          )}
                        </div>

                        <a
                          href={productUrl}
                          onClick={() => onClose?.()}
                          className="block text-xs sm:text-sm font-bold text-zinc-100 hover:text-orange-300 leading-snug line-clamp-1 transition-colors"
                        >
                          {itemTitle}
                        </a>

                        <div>
                          <a
                            href={storeUrl}
                            onClick={() => onClose?.()}
                            className="inline-flex items-center gap-1 text-[11px] font-bold text-orange-300 hover:text-orange-200 hover:underline truncate max-w-full"
                          >
                            <Store size={12} className="shrink-0" />
                            <span className="truncate">{itemStoreName}</span>
                            <ExternalLink size={10} className="shrink-0" />
                          </a>
                        </div>

                        <div className="pt-1">
                          <a
                            href={productUrl}
                            onClick={() => onClose?.()}
                            className="inline-flex items-center gap-1.5 px-4 sm:px-5 py-2 rounded-xl bg-gradient-to-r from-[#e63717] via-[#f84824] to-[#ff7235] hover:brightness-110 text-white font-extrabold text-xs sm:text-sm shadow-lg shadow-orange-600/35 active:scale-95 transition-all print:hidden"
                          >
                            <span>Preview &amp; Order</span>
                            <ArrowRight size={14} />
                          </a>
                        </div>
                      </div>

                      <a
                        href={productUrl}
                        onClick={() => onClose?.()}
                        aria-label={`Preview ${itemTitle}`}
                        className="relative z-10 w-24 h-24 sm:w-32 sm:h-32 shrink-0 flex items-center justify-center"
                      >
                        <img
                          src={itemImg}
                          alt={itemTitle}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80';
                          }}
                          className="w-full h-full object-cover rounded-2xl sm:rounded-3xl shadow-2xl border border-white/15 group-hover:scale-105 transition-transform duration-300"
                        />
                      </a>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="py-4 text-center text-slate-400 italic text-xs border border-dashed border-slate-200 rounded-xl">
                Order #{orderIdShort} (Direct Order Entry)
              </div>
            )}
          </div>
          
          {/* Subtotal, Shipping, and Grand Total */}
          <div className="flex justify-end mb-8 pt-2 border-t border-slate-100">
            <div className="w-full sm:w-72 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>Subtotal</span>
                <span className="font-mono font-medium">₦{subtotalNum.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              </div>
              <div className="flex justify-between text-slate-600">
                <span>Shipping & Logistics</span>
                <span className="font-mono font-medium">
                  {shippingCostNum > 0 ? `₦${shippingCostNum.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}` : '₦0.00 (Standard)'}
                </span>
              </div>
              <div className="flex justify-between border-t-2 border-slate-900 pt-3 text-base sm:text-lg font-black text-slate-900">
                <span>TOTAL PAID</span>
                <span className="font-mono text-lime-700">
                  ₦{totalAmountNum.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>
          
          {/* Official Authenticity QR Verification Seal System */}
          <div className="border pt-5 pb-5 px-5 rounded-2xl transition-all bg-slate-50/80 border-slate-200">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="text-left text-xs max-w-sm">
                <div className="flex items-center gap-2 mb-1.5">
                  <p className="font-black text-slate-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                    <ShieldCheck size={14} className="text-lime-700" /> Authenticity QR Seal
                  </p>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-lime-100 text-lime-800 border border-lime-300">
                    OPENSLUG VERIFIED
                  </span>
                </div>
                <p className="text-[11px] leading-relaxed text-slate-500">
                  Scan with any mobile device or camera to verify order integrity, store authenticity, and real-time delivery status directly on the OpenSlug network.
                </p>
              </div>

              {/* Official QR Container */}
              <div className="relative p-2.5 bg-white rounded-2xl border border-slate-200 shadow-xs shrink-0 self-start sm:self-auto">
                <div>
                  <QRCode
                    value={`${typeof window !== 'undefined' ? window.location.origin : 'https://openslug.com'}/receipt/${orderIdStr}?verified=true`}
                    size={72}
                    level="M"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Footer note */}
          <div className="text-center pt-6 mt-2 text-xs text-slate-400">
            <p className="italic">{receiptConfig.footerText}</p>
            <p className="text-[10px] text-slate-400 mt-2 font-mono">
              Secure Transaction &bull; Timestamp: {new Date().toISOString()}
            </p>
          </div>
        </div>
      </div>

      {/* In-Receipt Payment Proof Inspector Modal */}
      {inspectingProofUrl && (
        <div
          data-testid="receipt-proof-inspector-modal"
          onClick={() => setInspectingProofUrl(null)}
          className="fixed inset-0 z-[10000] bg-black/85 backdrop-blur-md flex items-center justify-center p-4 print:hidden"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-3xl overflow-hidden bg-[#141416] text-white border border-white/15 shadow-2xl"
          >
            <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <ImageIcon size={16} className="text-lime-400 shrink-0" />
                <div className="min-w-0">
                  <p className="text-sm font-black truncate">Payment Proof Evidence</p>
                  {(order.transactionRef || order.paymentProof?.transactionRef) && (
                    <p className="text-[11px] font-mono text-zinc-400 truncate">
                      Ref: {order.transactionRef || order.paymentProof?.transactionRef}
                    </p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectingProofUrl(null)}
                aria-label="Close proof inspector"
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer transition"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-4 bg-black/60 flex items-center justify-center min-h-[260px] max-h-[68vh] overflow-auto">
              {proofLoadError ? (
                <div className="text-center py-10 px-4 text-zinc-400">
                  <AlertCircle size={32} className="mx-auto mb-2 text-amber-400" />
                  <p className="text-xs font-bold text-white">Preview unavailable for this temporary image link.</p>
                </div>
              ) : (
                <img
                  src={inspectingProofUrl}
                  alt="Full Payment Proof"
                  onError={() => setProofLoadError(true)}
                  className="max-w-full max-h-[62vh] object-contain rounded-xl border border-white/10 shadow-lg"
                />
              )}
            </div>

            <div className="px-5 py-3.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 bg-[#111215]">
              <div className="flex items-center gap-2">
                <a
                  href={inspectingProofUrl}
                  download={`payment-proof-${orderIdShort}.png`}
                  className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white inline-flex items-center gap-1.5 transition"
                >
                  <Download size={13} />
                  <span>Save Proof</span>
                </a>
                {/^https?:\/\//i.test(inspectingProofUrl) && (
                  <a
                    href={inspectingProofUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-zinc-200 inline-flex items-center gap-1.5 transition"
                  >
                    <ExternalLink size={13} />
                    <span>Open Original</span>
                  </a>
                )}
              </div>
              <button
                type="button"
                onClick={() => setInspectingProofUrl(null)}
                className="px-4 py-2 rounded-xl bg-lime-500 hover:bg-lime-400 text-slate-950 text-xs font-black cursor-pointer transition"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>,
    document.body
  );
};

export default PrintableReceiptModal;
