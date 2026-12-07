import React, { useState } from 'react';
import toast from 'react-hot-toast';
import DashboardStats from './DashboardStats';
import DashboardCharts from './DashboardCharts';
import DecorativeWidgets from './DecorativeWidgets';
import BanningRiskAlertBanner from './BanningRiskAlertBanner';
import CampaignPromotionalSystem from './CampaignPromotionalSystem';
import { Sparkles, Download, RefreshCw, Truck, Package, Palette, ExternalLink, MousePointerClick } from 'lucide-react';
import { useSellerStore } from '../../../store/sellerStore';

const AnalyticsView = ({ analytics, performanceData, products, setActiveTab, onAddProduct }) => {
  const { fetchAnalytics, fetchSellerProducts, fetchSellerOrders, storeConfig } = useSellerStore();
  const [isRefreshing, setIsRefreshing] = useState(false);

  const handleRefreshMetrics = async () => {
    setIsRefreshing(true);
    try {
      await Promise.all([fetchAnalytics(), fetchSellerProducts(), fetchSellerOrders()]);
      toast.success('Live clicks & dashboard metrics synced!');
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleExportReport = () => {
    const rows = (products || []).map(p => ({
      title: p.title,
      price: Number(p.price || 0),
      stock: Number(p.stock || 0),
      totalClick: Number(p.viewCount ?? p.clicks ?? p.soldCount ?? 0),
      orders: Number(p.soldCount || 0)
    }));
    const csvHeader = 'Product,Price (NGN),Stock,Total Click,Orders\n';
    const csvBody = rows.map(r => `"${String(r.title || '').replace(/"/g, '""')}",${r.price},${r.stock},${r.totalClick},${r.orders}`).join('\n');
    const blob = new Blob([csvHeader + csvBody], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `whatsapp-shop-clicks-report-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported Total Click & Order CSV report!');
  };

  const storeSlug = storeConfig?.portfolioSlug || '';

  return (
    <div className="space-y-6 sm:space-y-8 animate-[fadeIn_0.5s_ease-in-out] p-2 sm:p-6 max-w-full overflow-hidden relative bg-white dark:bg-transparent text-slate-900 dark:text-slate-100 rounded-3xl">
      {/* Banning Risk & Fulfillment Standards Alert Banner */}
      <BanningRiskAlertBanner setActiveTab={setActiveTab} />

      {/* Campaign Promotional System — Horizontal Full-Width Cards on Mobile */}
      <CampaignPromotionalSystem products={products} />

      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 relative z-10 neu-card p-6 md:p-8 mb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-lime-500/10 border border-[#65a30d]/20 rounded-full text-[#65a30d] text-xs font-bold uppercase tracking-wider mb-3">
            <MousePointerClick size={14} /> Live Click &amp; Store Control
          </div>
          <h1 className="text-3xl md:text-5xl font-black text-[var(--text-main)] mb-2 tracking-tight">Analytics Dashboard</h1>
          <p className="text-[var(--text-muted)] text-sm md:text-base font-medium">Real-time control over product clicks, WhatsApp conversions, and live order tracking.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleRefreshMetrics}
            disabled={isRefreshing}
            className="flex items-center gap-2 px-4 py-2.5 neu-button text-[var(--text-main)] cursor-pointer disabled:opacity-60"
          >
            <RefreshCw size={15} className={`text-lime-600 ${isRefreshing ? 'animate-spin' : ''}`} />
            <span>{isRefreshing ? 'Syncing...' : 'Refresh'}</span>
          </button>
          <button
            type="button"
            onClick={handleExportReport}
            className="flex items-center gap-2 px-5 py-2.5 neu-button text-[var(--text-main)] cursor-pointer"
          >
            <Download size={16} className="text-[#65a30d]" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* Quick Control Bar for New System */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 relative z-10">
        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className="flex items-center gap-3 p-3.5 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-[#141923] hover:border-rose-400 dark:hover:border-rose-400/60 transition-all text-left cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <Truck size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-black text-slate-900 dark:text-white truncate">Order Tracking</p>
            <p className="text-[10px] text-slate-500 dark:text-zinc-400 truncate">Update buyer live map</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('products')}
          className="flex items-center gap-3 p-3.5 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-[#141923] hover:border-lime-500 transition-all text-left cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-xl bg-lime-500/15 text-lime-700 dark:text-lime-400 flex items-center justify-center shrink-0">
            <Package size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-black text-slate-900 dark:text-white truncate">Catalog &amp; Clicks</p>
            <p className="text-[10px] text-slate-500 dark:text-zinc-400 truncate">{products?.length || 0} listed items</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('design-studio')}
          className="flex items-center gap-3 p-3.5 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-[#141923] hover:border-purple-500 transition-all text-left cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
            <Palette size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-black text-slate-900 dark:text-white truncate">Storefront Control</p>
            <p className="text-[10px] text-slate-500 dark:text-zinc-400 truncate">Welcome &amp; 2/4 products</p>
          </div>
        </button>

        <button
          type="button"
          onClick={() => {
            if (storeSlug) {
              window.open(`/store/${storeSlug}`, '_blank');
            } else {
              setActiveTab('settings');
            }
          }}
          className="flex items-center gap-3 p-3.5 rounded-2xl border border-slate-200/90 dark:border-white/10 bg-slate-50/90 dark:bg-[#141923] hover:border-blue-500 transition-all text-left cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
            <ExternalLink size={18} />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-black text-slate-900 dark:text-white truncate">Open Storefront</p>
            <p className="text-[10px] text-slate-500 dark:text-zinc-400 truncate">View live buyer page</p>
          </div>
        </button>
      </div>
      
      <DecorativeWidgets analytics={analytics} products={products} />
      
      <div className="relative z-10">
        <DashboardStats analytics={analytics} products={products} />
      </div>
      
      <div className="relative z-10 mt-6">
        <DashboardCharts performanceData={performanceData} products={products} />
      </div>
    </div>
  );
};

export default AnalyticsView;
