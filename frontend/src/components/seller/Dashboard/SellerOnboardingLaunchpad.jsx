import React from 'react';
import { 
  Settings, Package, Palette, Megaphone, Sparkles, 
  CheckCircle2, ArrowRight, Plus, ExternalLink 
} from 'lucide-react';
import { useQRStore } from '../../../store/qrStore';
import { useAuthStore } from '../../../store/authStore';
import { useSellerStore } from '../../../store/sellerStore';

export default function SellerOnboardingLaunchpad({ setActiveTab, onAddProduct, products: propProducts }) {
  const { user } = useAuthStore();
  const { storeConfig: stateStoreConfig, products: stateProducts } = useSellerStore();
  const { openGraphicFlyer } = useQRStore();

  const storeConfig = stateStoreConfig || {};
  const products = propProducts || stateProducts || [];

  const hasPhone = Boolean(storeConfig?.whatsappNumber || user?.phone);
  const hasProducts = Array.isArray(products) && products.length > 0;
  const hasCustomized = Boolean(storeConfig?.bannerUrl || storeConfig?.logoUrl || storeConfig?.primaryColor);

  const handleGenerateFlyer = () => {
    const sellerSlug = storeConfig?.portfolioSlug || user?.username || user?.storeName?.toLowerCase().replace(/[^a-z0-9]+/g, '-') || user?.id || '';
    const specificStoreUrl = sellerSlug ? `${window.location.origin}/store/${sellerSlug}` : `${window.location.origin}`;
    openGraphicFlyer({
      store: {
        id: user?.id,
        storeName: storeConfig?.storeName || user?.storeName || user?.fullName || 'My Store',
        slug: sellerSlug,
        storeUrl: specificStoreUrl,
        logoUrl: storeConfig?.logoUrl || user?.avatarUrl,
        bannerUrl: storeConfig?.bannerUrl || user?.bannerUrl,
        phone: storeConfig?.whatsappNumber || user?.phone
      },
      storeConfig: {
        ...(storeConfig || {}),
        storeUrl: specificStoreUrl
      },
      storeUrl: specificStoreUrl
    });
  };

  const steps = [
    {
      id: 'settings',
      title: '1. Setup Store',
      subtitle: 'WhatsApp & Bank Details',
      description: 'Set your WhatsApp order number, store name, and bank transfer details so buyers can pay directly.',
      badge: hasPhone ? 'Configured' : 'Step 1',
      badgeColor: hasPhone ? 'bg-lime-500/15 text-lime-700 dark:text-lime-400 border-lime-500/30' : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30',
      isComplete: hasPhone,
      icon: Settings,
      iconColor: 'text-lime-500',
      btnText: 'Store Settings',
      btnAction: () => setActiveTab('settings')
    },
    {
      id: 'products',
      title: '2. Add Products',
      subtitle: 'Catalog & Inventory',
      description: 'Upload your products with photos, prices, stock quantities, and instant WhatsApp buy buttons.',
      badge: hasProducts ? `${products.length} Added` : 'Step 2',
      badgeColor: hasProducts ? 'bg-lime-500/15 text-lime-700 dark:text-lime-400 border-lime-500/30' : 'bg-lime-500/15 text-lime-700 dark:text-lime-400 border-lime-500/30',
      isComplete: hasProducts,
      icon: Package,
      iconColor: 'text-lime-500',
      btnText: '+ Add Product',
      btnAction: () => {
        if (typeof onAddProduct === 'function') {
          onAddProduct();
        } else {
          setActiveTab('products');
        }
      }
    },
    {
      id: 'design',
      title: '3. Customize Store',
      subtitle: 'Themes & Free Banners',
      description: 'Pick modern layout themes, select high-res category banners, and customize your brand colors.',
      badge: hasCustomized ? 'Styled' : 'Step 3',
      badgeColor: hasCustomized ? 'bg-lime-500/15 text-lime-700 dark:text-lime-400 border-lime-500/30' : 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30',
      isComplete: hasCustomized,
      icon: Palette,
      iconColor: 'text-purple-500',
      btnText: 'Design Studio',
      btnAction: () => setActiveTab('design-studio')
    },
    {
      id: 'flyer',
      title: '4. Generate Flyer',
      subtitle: 'Viral Promo Cards',
      description: 'Auto-generate print-ready store flyers with your custom QR code for WhatsApp Status & Instagram.',
      badge: 'Viral Promo',
      badgeColor: 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30',
      isComplete: false,
      icon: Megaphone,
      iconColor: 'text-rose-500',
      btnText: 'Create Flyer',
      btnAction: handleGenerateFlyer
    }
  ];

  return (
    <div className="w-full p-5 sm:p-6 rounded-3xl mb-8 border border-slate-200/90 bg-white text-slate-900 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-200/80">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-lime-500/15 text-lime-700 border border-lime-500/30 text-[11px] font-black uppercase tracking-wider mb-1.5">
            <Sparkles size={12} className="animate-pulse" />
            <span>Seller Onboarding Launchpad</span>
          </div>
          <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
            Fast Store Setup & Quick Actions
          </h2>
          <p className="text-xs text-slate-600 font-medium">
            Complete these 4 steps to launch your store, receive WhatsApp orders, and promote your brand.
          </p>
        </div>
      </div>

      {/* 4 Quick Action Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {steps.map((step) => {
          const Icon = step.icon;
          return (
            <div
              key={step.id}
              className="flex flex-col justify-between p-4 rounded-2xl bg-slate-50/75 border border-slate-200/90 hover:border-lime-500/50 hover:bg-white hover:shadow-md transition-all duration-200 group"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center bg-white border border-slate-200 shadow-xs ${step.iconColor}`}>
                    <Icon size={18} />
                  </div>
                  <span className={`inline-flex items-center gap-1 text-[10px] font-black uppercase px-2 py-0.5 rounded-full border ${step.badgeColor}`}>
                    {step.isComplete && <CheckCircle2 size={10} />}
                    <span>{step.badge}</span>
                  </span>
                </div>

                <h3 className="font-black text-sm text-slate-900 group-hover:text-lime-600 transition-colors">
                  {step.title}
                </h3>
                <p className="text-[11px] font-bold text-slate-500 mb-2">
                  {step.subtitle}
                </p>
                <p className="text-[11px] text-slate-600 leading-relaxed mb-4">
                  {step.description}
                </p>
              </div>

              <button
                type="button"
                onClick={step.btnAction}
                className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-white hover:bg-lime-500 hover:text-white text-slate-900 border border-slate-200 text-xs font-black transition-all cursor-pointer active:scale-95 shadow-xs"
              >
                <span>{step.btnText}</span>
                <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
