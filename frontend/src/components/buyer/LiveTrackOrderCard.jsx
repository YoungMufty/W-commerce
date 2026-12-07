import React from 'react';
import {
  CheckCircle2,
  Clock,
  ExternalLink,
  Loader2,
  MapPin,
  MessageSquare,
  Package,
  ShieldCheck,
  Truck,
} from 'lucide-react';

const STATUS_STEPS = [
  { key: 'CONFIRMED', label: 'Confirmed', statuses: ['ACCEPTED', 'CONFIRMED', 'PAID', 'PREPARING', 'COOKING'] },
  { key: 'PACKED', label: 'Packed', statuses: ['PACKED', 'PICKUP'] },
  { key: 'TRANSIT', label: 'In Transit', statuses: ['SHIPPED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'HANDED_TO_COURIER'] },
  { key: 'DELIVERED', label: 'Delivered', statuses: ['DELIVERED', 'COMPLETED'] },
];

function getStepIndex(status) {
  const upper = String(status || '').toUpperCase();
  for (let i = STATUS_STEPS.length - 1; i >= 0; i--) {
    if (STATUS_STEPS[i].statuses.includes(upper)) return i;
  }
  return 0;
}

function formatShippingAddress(addr) {
  if (!addr) return 'Address on file';
  if (typeof addr === 'string') {
    try {
      const parsed = JSON.parse(addr);
      return [parsed.street, parsed.city, parsed.state, parsed.country].filter(Boolean).join(', ') || addr;
    } catch {
      return addr;
    }
  }
  if (typeof addr === 'object') {
    return [addr.street, addr.city, addr.state, addr.country].filter(Boolean).join(', ') || 'Address on file';
  }
  return 'Address on file';
}

export default function LiveTrackOrderCard({
  order,
  compact = false,
  onConfirmReceipt,
  isConfirming = false,
  onContactRider,
  onOpenPayAI,
}) {
  if (!order) return null;

  const statusUpper = String(order.status || 'PROCESSING').toUpperCase();
  const activeStep = getStepIndex(statusUpper);
  const canConfirmReceipt = ['SHIPPED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'HANDED_TO_COURIER', 'DELIVERED'].includes(statusUpper);
  const shortId = String(order.id || '').slice(0, 8).toUpperCase();
  const etaText = order.estimatedDeliveryDate
    ? new Date(order.estimatedDeliveryDate).toLocaleDateString()
    : 'Updating live';

  return (
    <div className="bg-white dark:bg-[#14171c] rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-sm p-5 sm:p-6 space-y-5">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-[#e91e63] shrink-0">
            <Truck size={20} />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-black text-base text-slate-900 dark:text-white">
                Order #{shortId}
              </h3>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                {statusUpper.replace(/_/g, ' ')}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {order.items?.[0]?.product?.title || 'Active Marketplace Delivery'}
              {order.items?.length > 1 ? ` +${order.items.length - 1} more` : ''}
            </p>
          </div>
        </div>

        <div className="text-right">
          <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">ETA</p>
          <p className="text-xs font-extrabold text-slate-800 dark:text-slate-200 inline-flex items-center gap-1">
            <Clock size={12} className="text-[#e91e63]" /> {etaText}
          </p>
        </div>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-4 gap-2">
        {STATUS_STEPS.map((step, idx) => {
          const reached = idx <= activeStep;
          return (
            <div key={step.key} className="space-y-1.5">
              <div
                className={`h-2 rounded-full transition-all ${
                  reached ? 'bg-gradient-to-r from-[#e91e63] to-rose-400' : 'bg-slate-200 dark:bg-white/10'
                }`}
              />
              <p
                className={`text-[10px] font-bold truncate ${
                  reached ? 'text-slate-900 dark:text-white' : 'text-slate-400'
                }`}
              >
                {step.label}
              </p>
            </div>
          );
        })}
      </div>

      {!compact && (
        <div className="rounded-2xl bg-slate-50 dark:bg-white/[0.03] border border-slate-200/70 dark:border-white/10 p-4 space-y-2 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-500 font-semibold inline-flex items-center gap-1.5">
              <Package size={14} className="text-[#e91e63]" /> Tracking Ref
            </span>
            <span className="font-mono font-bold text-slate-800 dark:text-slate-200">
              {order.trackingNumber || `TRK-${shortId}`}
            </span>
          </div>
          <div className="flex items-start justify-between gap-3">
            <span className="text-slate-500 font-semibold inline-flex items-center gap-1.5 shrink-0">
              <MapPin size={14} className="text-[#e91e63]" /> Destination
            </span>
            <span className="text-right font-semibold text-slate-800 dark:text-slate-200">
              {formatShippingAddress(order.shippingAddress)}
            </span>
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        {canConfirmReceipt && typeof onConfirmReceipt === 'function' && (
          <button
            type="button"
            disabled={isConfirming}
            onClick={() => onConfirmReceipt(order.id)}
            className="flex-1 min-w-[160px] inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition cursor-pointer disabled:opacity-60"
          >
            {isConfirming ? <Loader2 size={14} className="animate-spin" /> : <CheckCircle2 size={14} />}
            Confirm Receipt
          </button>
        )}

        {typeof onContactRider === 'function' && (
          <button
            type="button"
            onClick={onContactRider}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-xl bg-slate-100 dark:bg-white/10 hover:bg-slate-200 dark:hover:bg-white/15 text-slate-800 dark:text-white font-bold text-xs transition cursor-pointer"
          >
            <MessageSquare size={14} /> Message
          </button>
        )}

        {typeof onOpenPayAI === 'function' && (
          <button
            type="button"
            onClick={onOpenPayAI}
            className="inline-flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-xl border border-slate-200 dark:border-white/15 hover:border-[#e91e63] text-slate-700 dark:text-slate-200 font-bold text-xs transition cursor-pointer"
          >
            <ExternalLink size={14} /> Details
          </button>
        )}
      </div>

      <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
        <ShieldCheck size={13} className="text-emerald-500" />
        <span>Escrow protected until you confirm receipt.</span>
      </div>
    </div>
  );
}
