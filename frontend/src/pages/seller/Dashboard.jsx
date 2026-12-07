import React, { useState, useCallback } from 'react';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { apiClient as axios } from '@/utils/apiClient';
import toast from 'react-hot-toast';
import { 
  Layout, X, Sparkles, Loader2, Maximize2, Download, Plus, Trash2, Check, CheckCircle2, Edit3, Star, Building2, Smartphone, Banknote, MessageCircle, Lock
} from 'lucide-react';
import { BANK_PRESETS, BankLogoBadge, CircularBankLogoStrip, normalizeBankAccounts } from '../../components/shared/BankLogoBadge';
import { useSellerStore } from '../../store/sellerStore';
import { useAuthStore } from '../../store/authStore';
import { useSocket } from '../../hooks/useSocket';
import AddProductModal from '../../components/seller/AddProductModal';
import EditProductModal from '../../components/seller/EditProductModal';
import PackingAnimationModal from '../../components/seller/PackingAnimationModal';
import ShippingAnimationModal from '../../components/seller/ShippingAnimationModal';
import DashboardSidebar from '../../components/seller/Dashboard/DashboardSidebar';
import DashboardHeader from '../../components/seller/Dashboard/DashboardHeader';
import AnalyticsView from '../../components/seller/Dashboard/AnalyticsView';
import OrdersView from '../../components/seller/Dashboard/OrdersView';
import InventoryView from '../../components/seller/Dashboard/InventoryView';
import GXSkeleton from '../../components/shared/ui/GXSkeleton';
import DesignStudio from '../../components/seller/Dashboard/DesignStudio';
import FreeBannerPickerModal from '../../components/seller/FreeBannerPickerModal';
import FreeLogoPickerModal from '../../components/seller/FreeLogoPickerModal';

// ── Error Boundary: prevents blank white screen on any render crash ───────────
class SellerDashboardErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { hasError: false, error: null }; }
  static getDerivedStateFromError(error) { return { hasError: true, error }; }
  componentDidCatch(error, info) { console.error('[SellerDashboard] Render crash:', error, info); }
  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 pt-20 flex items-center justify-center">
          <div className="bg-white border border-red-200 rounded-2xl p-10 max-w-lg text-center shadow-xl">
            <div className="text-4xl mb-4">⚠️</div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Dashboard Error</h2>
            <p className="text-slate-500 mb-6 text-sm">{this.state.error?.message || 'An unexpected error occurred.'}</p>
            <button
              onClick={() => { this.setState({ hasError: false, error: null }); window.location.reload(); }}
              className="bg-slate-800 text-white px-6 py-3 rounded-xl font-bold hover:bg-slate-700 transition"
            >
              Reload Dashboard
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const VALID_SELLER_TABS = [
  'analytics',
  'products',
  'orders',
  'design-studio',
  'store-layout',
  'shipping',
  'payments',
  'contact-social',
  'settings',
];

const SellerDashboard = ({ initialTab }) => {
  const { logout, user } = useAuthStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const location = useLocation();

  const getEffectiveTab = useCallback(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam) {
      if (tabParam === 'inventory') return 'products';
      if (VALID_SELLER_TABS.includes(tabParam)) return tabParam;
    }
    if (location.pathname.includes('/seller/design-studio') || location.pathname.includes('/seller/studio-design') || location.pathname.includes('/seller/studio')) return 'design-studio';
    if (location.pathname.includes('/seller/orders') || location.pathname.includes('/seller/receipt')) return 'orders';
    if (location.pathname.includes('/seller/products') || location.pathname.includes('/seller/inventory')) return 'products';
    if (location.pathname.includes('/seller/analytics')) return 'analytics';
    if (location.pathname.includes('/seller/settings')) return 'settings';
    if (initialTab) {
      const norm = initialTab === 'inventory' ? 'products' : initialTab;
      if (VALID_SELLER_TABS.includes(norm)) return norm;
    }
    return 'analytics';
  }, [initialTab, searchParams, location.pathname]);

  const [activeTab, setActiveTabState] = useState(getEffectiveTab);
  const lastUrlTabRef = React.useRef(getEffectiveTab());

  const setActiveTab = useCallback((newTab) => {
    if (!newTab) return;
    const normalized = newTab === 'inventory' ? 'products' : newTab;
    setActiveTabState(normalized);
    lastUrlTabRef.current = normalized;
    navigate(`/seller/dashboard?tab=${normalized}`, { replace: true });
  }, [navigate]);

  React.useEffect(() => {
    const effective = getEffectiveTab();
    if (effective && effective !== lastUrlTabRef.current) {
      lastUrlTabRef.current = effective;
      setActiveTabState(effective);
    }
  }, [getEffectiveTab]);

  const handleLogout = async () => {
    try {
      await logout();
    } catch (error) {
      console.error(error);
    }
    navigate('/login');
  };

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);
  const [isEditProductModalOpen, setIsEditProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [isBannerPickerOpen, setIsBannerPickerOpen] = useState(false);
  const [isLogoPickerOpen, setIsLogoPickerOpen] = useState(false);
  const [maximizedBannerUrl, setMaximizedBannerUrl] = useState(null);
  
  const [portfolio, setPortfolio] = useState({ theme: 'Aura Modern', slug: '' });
  const [brandConfig, setBrandConfig] = useState({ primaryColor: '#d3d3d3', secondaryColor: '#1a1a1a', fontFamily: 'Inter', customCss: '' });
  const [isSavingBrand, setIsSavingBrand] = useState(false);
  const [paymentGateway, setPaymentGateway] = useState('');
  const [bankDetails, setBankDetails] = useState({
    bankName: '', accountNumber: '', accountName: '', routingNumber: '', bankCountry: ''
  });
  const [editingBankId, setEditingBankId] = useState(null);
  const [bankDraft, setBankDraft] = useState({
    bankName: '',
    accountNumber: '',
    accountName: '',
    instructions: '',
    isDefault: false,
  });
  const bankHydratedRef = React.useRef(false);
  
  const [notification, setNotification] = useState({ show: false, message: '', type: 'success' });

  const showNotification = (message, type = 'success') => {
    setNotification({ show: true, message, type });
    setTimeout(() => {
      setNotification({ show: false, message: '', type: 'success' });
    }, 4000);
  };
  
  const [packingOrder, setPackingOrder] = useState(null);
  const [shippingOrder, setShippingOrder] = useState(null);
  const { 
    orders, products, storeConfig: fetchedStoreConfig, analytics, isLoading,
    fetchSellerOrders, fetchSellerProducts, fetchStoreConfig, fetchAnalytics, 
    fetchPackingOrders, deleteProduct, updateStoreConfig, restoreProduct, 
    approvePaymentProof, rejectPaymentProof
  } = useSellerStore();

  const storeConfig = fetchedStoreConfig || {};
  const setStoreConfig = (update) => {
    useSellerStore.setState((state) => ({ storeConfig: typeof update === 'function' ? update(state.storeConfig) : update }));
  };

  // Derive chart data from real analytics or calculate dynamically from orders & visits.
  const performanceData = React.useMemo(() => {
    if (Array.isArray(analytics?.monthlySales) && analytics.monthlySales.length > 0) {
      return analytics.monthlySales;
    }

    const nowMs = Date.now();
    const weekMs = 7 * 24 * 60 * 60 * 1000;
    const weeks = [
      { name: 'Week 1', sales: 0, visits: 0, start: nowMs - 4 * weekMs, end: nowMs - 3 * weekMs },
      { name: 'Week 2', sales: 0, visits: 0, start: nowMs - 3 * weekMs, end: nowMs - 2 * weekMs },
      { name: 'Week 3', sales: 0, visits: 0, start: nowMs - 2 * weekMs, end: nowMs - 1 * weekMs },
      { name: 'Week 4', sales: 0, visits: 0, start: nowMs - 1 * weekMs, end: nowMs }
    ];

    if (Array.isArray(orders) && orders.length > 0) {
      orders.forEach(order => {
        const time = new Date(order.createdAt).getTime();
        const valid = ['PAID', 'PACKED', 'CONFIRMED', 'SHIPPED', 'IN_TRANSIT', 'DELIVERED', 'COMPLETED'].includes(order.status) || order.paymentStatus === 'PAID';
        if (valid) {
          const amt = Number(order.sellerAmount ?? order.totalAmount ?? 0);
          for (const w of weeks) {
            if (time >= w.start && time < w.end) {
              w.sales += amt;
              break;
            }
          }
        }
      });
    }

    const totalViews = Number(analytics?.totalViews || 0);
    const dailyViews = Array.isArray(analytics?.dailyViews) ? analytics.dailyViews : [];
    const week4Views = dailyViews.reduce((s, v) => s + Number(v || 0), 0);
    weeks[3].visits = week4Views;
    const earlierViews = Math.max(0, totalViews - week4Views);
    const avgEarlier = Math.floor(earlierViews / 3);
    weeks[0].visits = avgEarlier;
    weeks[1].visits = avgEarlier;
    weeks[2].visits = avgEarlier + (earlierViews % 3);

    return weeks.map(({ name, sales, visits }) => ({
      name,
      sales: Math.round(sales),
      visits: Math.round(visits)
    }));
  }, [analytics, orders]);

  // Real-time socket events — refresh data when buyers interact
  useSocket({
    'order:new':              () => { fetchSellerOrders(); fetchPackingOrders(); fetchAnalytics(); },
    'order:updated':          () => { fetchSellerOrders(); fetchAnalytics(); },
    'order:tracking_updated': () => { fetchSellerOrders(); },
    'product:clicked':        () => { fetchAnalytics(); fetchSellerProducts(); },
    'seller_dashboard_update':() => { fetchAnalytics(); fetchSellerProducts(); },
    'payment_proof:new':      () => { showNotification('New payment proof submitted by a buyer!', 'info'); },
    'new_notification':       () => {},
  });

  React.useEffect(() => {
    fetchSellerProducts();
    fetchSellerOrders();
    fetchAnalytics();
    fetchStoreConfig();
    fetchPackingOrders();
  }, []);

  React.useEffect(() => {
    if (activeTab === 'products') {
      fetchSellerProducts();
    }
  }, [activeTab, fetchSellerProducts]);

  React.useEffect(() => {
    if (fetchedStoreConfig) {
      setPortfolio(prev => ({
        ...prev,
        theme: fetchedStoreConfig.portfolioLayout || prev.theme,
        slug: fetchedStoreConfig.portfolioSlug || fetchedStoreConfig.storeName?.toLowerCase().replace(/[^a-z0-9]+/g, '-') || prev.slug,
        sellerTier: fetchedStoreConfig.sellerTier || 'Free'
      }));

      setBankDetails(prev => ({
        ...prev,
        bankName: fetchedStoreConfig.bankName || prev.bankName,
        accountNumber: fetchedStoreConfig.accountNumber || prev.accountNumber,
        accountName: fetchedStoreConfig.accountName || prev.accountName,
      }));

      if (fetchedStoreConfig.portfolioConfig) {
        try {
          const parsed = JSON.parse(fetchedStoreConfig.portfolioConfig);
          const mergedBanks = normalizeBankAccounts({
            ...parsed,
            bankName: fetchedStoreConfig.bankName || parsed.bankName,
            accountNumber: fetchedStoreConfig.accountNumber || parsed.accountNumber,
            accountName: fetchedStoreConfig.accountName || parsed.accountName,
          });
          setBrandConfig({
            ...parsed,
            bankAccounts: mergedBanks,
            bankName: mergedBanks[0]?.bankName || parsed.bankName || fetchedStoreConfig.bankName || '',
            accountNumber: mergedBanks[0]?.accountNumber || parsed.accountNumber || fetchedStoreConfig.accountNumber || '',
            accountName: mergedBanks[0]?.accountName || parsed.accountName || fetchedStoreConfig.accountName || '',
          });
          if (parsed.supportEmail && !fetchedStoreConfig.supportEmail) {
            setStoreConfig(prev => ({ ...prev, supportEmail: parsed.supportEmail }));
          }
          
          if (parsed.paymentGatewayType) {
            setPaymentGateway(parsed.paymentGatewayType === 'DIRECT_BANK' ? 'Direct Bank Transfer' : parsed.paymentGatewayType);
          }
          setBankDetails(prev => ({
            ...prev,
            routingNumber: parsed.routingNumber || prev.routingNumber,
            bankCountry: parsed.bankCountry || prev.bankCountry
          }));
        } catch(e) { toast.error('Failed to load store data'); }
      } else if (!bankHydratedRef.current) {
        bankHydratedRef.current = true;
        const mergedBanks = normalizeBankAccounts(fetchedStoreConfig);
        if (mergedBanks.length > 0) {
          setBrandConfig(prev => ({
            ...prev,
            bankAccounts: mergedBanks,
            bankName: mergedBanks[0].bankName,
            accountNumber: mergedBanks[0].accountNumber,
            accountName: mergedBanks[0].accountName,
          }));
        }
      }
    }
  }, [fetchedStoreConfig]);

  const handlePackSubmit = useCallback(async () => {
    setPackingOrder(null);
    showNotification('Order successfully packed.', 'success');
    fetchPackingOrders();
    fetchSellerOrders();
  }, [fetchPackingOrders, fetchSellerOrders, showNotification]);

  const handleShipSubmit = useCallback(async () => {
    setShippingOrder(null);
    showNotification('Order shipped successfully.', 'success');
    fetchPackingOrders();
    fetchSellerOrders();
  }, [fetchPackingOrders, fetchSellerOrders, showNotification]);

  const handleClosePacking = useCallback(() => {
    setPackingOrder(null);
  }, []);

  const handleCloseShipping = useCallback(() => {
    setShippingOrder(null);
  }, []);

  const commerceTabs = [
    { id: 'analytics', label: 'Overview & Launchpad', iconName: 'seller.analytics' },
    { id: 'products', label: 'Inventory & Add Products', iconName: 'seller.inventory' },
    { id: 'orders', label: 'Create Order Receipt & Orders', iconName: 'seller.orders' },
    { id: 'design-studio', label: 'Studio Design & Theme', iconName: 'seller.palette' },
    { id: 'store-layout', label: 'Store Layout & Receipt', iconName: 'seller.dashboard' },
    { id: 'shipping', label: 'WhatsApp, Hours & Shipping', iconName: 'seller.messages' },
    { id: 'payments', label: 'Payouts & Bank Accounts', iconName: 'seller.wallet' },
    { id: 'contact-social', label: 'Contact & Social Links', iconName: 'shared.location' },
    { id: 'settings', label: 'Store & Profile Settings', iconName: 'seller.settings' },
  ];

  const tabs = commerceTabs;

  const handleSaveStoreConfiguration = async (successMsg = 'Configuration saved!') => {
    setIsSavingBrand(true);
    const normalizedBanks = normalizeBankAccounts(brandConfig);
    const primaryBank = normalizedBanks.find((b) => b.isDefault) || normalizedBanks[0] || {};
    const nextBrandConfig = {
      ...brandConfig,
      bankAccounts: normalizedBanks,
      bankName: primaryBank.bankName || brandConfig.bankName || '',
      accountNumber: primaryBank.accountNumber || brandConfig.accountNumber || '',
      accountName: primaryBank.accountName || brandConfig.accountName || '',
      supportEmail: storeConfig.supportEmail || brandConfig.supportEmail || ''
    };
    const payload = {
      ...storeConfig,
      bankName: nextBrandConfig.bankName || storeConfig.bankName || '',
      accountNumber: nextBrandConfig.accountNumber || storeConfig.accountNumber || '',
      accountName: nextBrandConfig.accountName || storeConfig.accountName || '',
      portfolioConfig: JSON.stringify(nextBrandConfig)
    };
    const success = await updateStoreConfig(payload);
    setIsSavingBrand(false);
    if (success) {
      showNotification(successMsg, 'success');
    } else {
      showNotification(useSellerStore.getState().error || 'Failed to save configuration', 'error');
    }
  };

  const renderSaveButton = (label = 'Save Configuration') => (
    <button
      type="button"
      disabled={isSavingBrand}
      onClick={() => handleSaveStoreConfiguration()}
      className="w-full bg-slate-900 dark:bg-lime-500 hover:bg-black dark:hover:bg-lime-400 text-white dark:text-slate-950 font-bold py-3 rounded-xl mt-5 transition-all flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shadow-sm"
    >
      {isSavingBrand ? <><Loader2 className="animate-spin w-5 h-5" /> Saving...</> : label}
    </button>
  );

  return (
    <div className="min-h-screen bg-[var(--bg-main)] text-[var(--text-primary)] pt-20 pb-12 font-sans selection:bg-[var(--color-10-accent)] selection:text-white relative transition-colors duration-500">
      {notification.show && (
        <div className={`fixed top-8 left-1/2 transform -translate-x-1/2 z-[9999] flex items-center gap-3 px-6 py-4 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.5)] border backdrop-blur-md transition-all duration-500 animate-in fade-in slide-in-from-top-4 ${
          notification.type === 'error' ? 'bg-gray-950/80 border-gray-900 text-gray-200' : 'bg-gray-950/80 border-gray-900 text-gray-200'
        }`}>
          <div className={`p-2 rounded-full ${notification.type === 'error' ? 'bg-gray-900/50' : 'bg-gray-900/50'}`}>
            {notification.type === 'error' ? <X size={16} className="text-gray-400" /> : <div className="w-4 h-4 rounded-full border-2 border-gray-400 flex items-center justify-center"><div className="w-1.5 h-1.5 bg-gray-400 rounded-full"></div></div>}
          </div>
          <p className="font-medium tracking-wide">{notification.message}</p>
        </div>
      )}

      {packingOrder && (
        <PackingAnimationModal 
          order={packingOrder} 
          onClose={handleClosePacking} 
          onSuccess={handlePackSubmit} 
        />
      )}

      {shippingOrder && (
        <ShippingAnimationModal 
          order={shippingOrder} 
          onClose={handleCloseShipping} 
          onSuccess={handleShipSubmit} 
        />
      )}

      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        <div className="lg:hidden">
          <DashboardHeader setIsSidebarOpen={setIsSidebarOpen} user={user} storeConfig={storeConfig} setActiveTab={setActiveTab} />
        </div>

        <div className="flex flex-col lg:flex-row gap-8 mt-4 lg:mt-0">
          
          {isSidebarOpen && (
            <div 
              className="fixed inset-0 bg-slate-900/45 dark:bg-black/65 backdrop-blur-sm z-[55] lg:hidden"
              onClick={() => setIsSidebarOpen(false)}
            />
          )}

          <DashboardSidebar 
            tabs={tabs} 
            activeTab={activeTab} 
            setActiveTab={setActiveTab} 
            isSidebarOpen={isSidebarOpen} 
            setIsSidebarOpen={setIsSidebarOpen} 
            user={user} 
            storeConfig={storeConfig}
            handleLogout={handleLogout} 
          />

        <main className={`flex-1 glass-premium rounded-[2rem] sm:rounded-[2.5rem] p-3 sm:p-6 lg:p-12 min-h-[750px] shadow-[var(--shadow-level-4)] border relative overflow-hidden transition-all duration-500 group/main ${activeTab === 'design-studio' ? 'bg-black !border-black text-white' : 'seller-white-panel bg-white dark:bg-[#0e1218] text-slate-900 dark:text-slate-100 border-slate-200/80 dark:border-white/10'}`}>
          {isLoading && !analytics && !fetchedStoreConfig ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                 <GXSkeleton variant="card" />
                 <GXSkeleton variant="card" />
                 <GXSkeleton variant="card" />
                 <GXSkeleton variant="card" />
              </div>
              <GXSkeleton variant="table" className="h-[400px]" />
            </div>
          ) : (
          <div className="relative z-10 w-full animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out">

            <div className="relative z-10 animate-[fadeIn_0.5s_ease-in-out]">

            {(() => {
              const role = String(user?.role || '').toUpperCase();
              if (role !== 'SELLER') return null;
              const exp = user?.accessExpiry ? new Date(user.accessExpiry) : null;
              const trialValid = Boolean(user?.isTrialActive && String(user?.trialStatus || '').toUpperCase() === 'ACTIVE');
              const paidValid = Boolean(user?.hasPaidAccess && (!exp || exp > new Date()));
              if (paidValid || trialValid) return null;
              return (
                <div className="mb-6 p-4 sm:p-5 rounded-2xl bg-rose-50 border border-rose-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                      <Lock size={18} />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-rose-900">Store Blocked — ₦500/Month Plan Expired</h3>
                      <p className="text-xs text-rose-700 mt-0.5">
                        Your public storefront is blocked and hidden from buyers until you activate your ₦500 monthly merchant subscription.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/seller/subscription')}
                    className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-black text-white font-black text-xs shrink-0 cursor-pointer transition shadow-sm"
                  >
                    Pay ₦500 / Month →
                  </button>
                </div>
              );
            })()}

            {activeTab === 'analytics' && (
              <AnalyticsView 
                analytics={analytics} 
                performanceData={performanceData} 
                products={products} 
                setActiveTab={setActiveTab}
                onAddProduct={() => setIsAddProductModalOpen(true)}
              />
            )}

            {activeTab === 'products' && (
              <div className="space-y-6 sm:space-y-8 animate-[fadeIn_0.5s_ease-in-out] max-w-full overflow-hidden relative rounded-3xl neu-card p-6 md:p-8">
                  <InventoryView
                    products={products}
                    setIsAddProductModalOpen={() => setIsAddProductModalOpen(true)}
                    setIsCreateDealModalOpen={() => {}}
                    setEditingProduct={setEditingProduct}
                    setIsEditProductModalOpen={setIsEditProductModalOpen}
                    deleteProduct={deleteProduct}
                    restoreProduct={restoreProduct}
                    showNotification={showNotification}
                  />
              </div>
            )}

            {activeTab === 'orders' && (
              <div className="space-y-6 sm:space-y-8 animate-[fadeIn_0.5s_ease-in-out] max-w-full overflow-hidden relative rounded-3xl neu-card p-6 md:p-8">
              <OrdersView
                orders={orders}
                storeConfig={storeConfig}
                setPackingOrder={setPackingOrder}
                setShippingOrder={setShippingOrder}
                approvePaymentProof={approvePaymentProof}
                rejectPaymentProof={rejectPaymentProof}
                showNotification={showNotification}
              />
              </div>
            )}

            {activeTab === 'design-studio' && (
              <DesignStudio />
            )}

            {activeTab === 'settings' && (
              <>
              <div className="bg-white/40 dark:bg-[#131822]/90 backdrop-blur-md border border-slate-200/50 dark:border-white/10 p-6 sm:p-8 rounded-3xl min-h-[600px] flex flex-col relative overflow-hidden shadow-sm">
              <div className="space-y-6 max-w-2xl">
                <div>
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-black dark:text-white">Store &amp; Profile Settings</h1>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 mt-1">Manage your seller profile identity, store branding, logo, banner, and support details.</p>
                </div>

                {/* Seller Account Profile Card */}
                <div className="p-4 rounded-2xl bg-slate-50/90 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-2xl bg-slate-900 dark:bg-lime-500 text-white dark:text-slate-950 font-black text-sm flex items-center justify-center shrink-0">
                      {(user?.fullName || storeConfig?.storeName || 'S').substring(0, 2).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-slate-900 dark:text-white truncate">{user?.fullName || 'Verified Seller'}</p>
                      <p className="text-xs text-slate-500 dark:text-zinc-400 truncate">{user?.email || storeConfig?.supportEmail || 'Seller Account'}</p>
                    </div>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${user?.isVerified ? 'bg-lime-100 dark:bg-lime-500/20 text-lime-800 dark:text-lime-300 border border-lime-300 dark:border-lime-500/35' : 'bg-amber-100 dark:bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/35'}`}>
                    {user?.isVerified ? 'Verified Store' : 'Pending Verification'}
                  </span>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1 uppercase tracking-wide">Store Display Name</label>
                    <input type="text" value={storeConfig.storeName || ''} onChange={e => setStoreConfig({...storeConfig, storeName: e.target.value})} className="w-full bg-white dark:bg-[#0d1118] border border-[var(--border-color)] rounded-lg p-3 text-black dark:text-white outline-none focus:border-lime-500 transition-colors" />
                  </div>
                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1 uppercase tracking-wide">Store Description</label>
                    <textarea value={storeConfig.description || ''} onChange={e => setStoreConfig({...storeConfig, description: e.target.value})} className="w-full bg-white dark:bg-[#0d1118] border border-[var(--border-color)] rounded-lg p-3 text-black dark:text-white outline-none focus:border-lime-500 transition-colors min-h-[100px]" placeholder="Tell buyers about your brand..." />
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs text-[var(--text-muted)] uppercase tracking-wide">Logo URL</label>
                      <button
                        type="button"
                        onClick={() => setIsLogoPickerOpen(true)}
                        className="text-xs font-bold text-lime-700 dark:text-lime-400 hover:text-lime-800 flex items-center gap-1 transition-colors cursor-pointer"
                      >
                        <Sparkles size={12} /> Browse 500+ Free Logos
                      </button>
                    </div>
                    <div className="flex items-center gap-4">
                      {storeConfig.logoUrl ? <img src={storeConfig.logoUrl} alt="Logo" className="h-12 w-12 object-contain bg-gray-100 dark:bg-white/10 rounded" /> : null}
                      <input type="text" value={storeConfig.logoUrl || ''} onChange={e => setStoreConfig({...storeConfig, logoUrl: e.target.value})} className="flex-1 bg-white dark:bg-[#0d1118] border border-[var(--border-color)] rounded-lg p-3 text-black dark:text-white outline-none focus:border-lime-500 transition-colors" placeholder="https://..." />
                      <button
                        type="button"
                        onClick={() => setIsLogoPickerOpen(true)}
                        className="bg-lime-500 hover:bg-lime-400 text-slate-950 px-4 py-3 rounded-lg font-bold transition flex items-center justify-center gap-1.5 shadow-sm text-sm shrink-0 cursor-pointer"
                      >
                        <Sparkles size={14} /> Pick Logo
                      </button>
                      <label className="cursor-pointer bg-lime-500 text-slate-950 px-4 py-3 rounded-lg font-bold hover:bg-lime-400 transition">
                        Upload
                        <input type="file" className="hidden" accept="image/*" onChange={async (e) => {
                          if (e.target.files && e.target.files[0]) {
                            const formData = new FormData();
                            formData.append('file', e.target.files[0]);
                            formData.append('type', 'logo');
                            const toast = (await import('react-hot-toast')).default;
                            const loadingToast = toast.loading('Uploading logo...');
                            try {
                              const res = await axios.post('/api/v1/stores/upload-asset', formData);
                              toast.dismiss(loadingToast);
                              if (res.data.success) {
                                setStoreConfig(prev => ({...prev, logoUrl: res.data.url}));
                                toast.success('Logo uploaded successfully');
                              } else {
                                toast.error(res.data.message || 'Logo upload failed');
                              }
                            } catch (err) {
                              toast.dismiss(loadingToast);
                              toast.error(err.response?.data?.message || err.message || 'Upload failed');
                            }
                          }
                        }} />
                      </label>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs text-[var(--text-muted)] uppercase tracking-wide">Store Category</label>
                      <span className="text-[11px] text-orange-600 font-semibold flex items-center gap-1">
                        <Sparkles size={11} /> Auto-suggests free banners
                      </span>
                    </div>
                    <select 
                      value={storeConfig.category || 'food'} 
                      onChange={e => setStoreConfig({...storeConfig, category: e.target.value})} 
                      className="w-full bg-white dark:bg-[#0d1118] border border-[var(--border-color)] rounded-lg p-3 text-black dark:text-white outline-none focus:border-lime-500 transition-colors font-medium cursor-pointer"
                    >
                      <option value="food">🍔 Food & Dining / Restaurant / Groceries</option>
                      <option value="fashion">👗 Fashion & Apparel / Boutique / Shoes</option>
                      <option value="electronics">💻 Electronics & Tech / Gadgets / Audio</option>
                      <option value="beauty">💄 Beauty, Cosmetics & Skincare</option>
                      <option value="gaming">🎮 Gaming & Esports / Battle Station</option>
                      <option value="home">🏠 Home & Living / Furniture / Decor</option>
                      <option value="sports">⚽ Sports, Fitness & Activewear</option>
                      <option value="books">📚 Books & Stationery / Education</option>
                      <option value="toys">🧸 Toys & Kids / Baby Care</option>
                      <option value="jewelry">💍 Jewelry & Luxury / Watches</option>
                      <option value="health">💊 Health & Wellness / Supplements</option>
                      <option value="auto">🚗 Automotive & Motors / Detailing</option>
                      <option value="pets">🐾 Pets & Animal Care</option>
                      <option value="coffee">☕ Cafe, Coffee & Bakery</option>
                    </select>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs text-[var(--text-muted)] uppercase tracking-wide">Store Banner</label>
                      <button
                        type="button"
                        onClick={() => setIsBannerPickerOpen(true)}
                        className="text-xs font-bold text-orange-600 hover:text-orange-700 flex items-center gap-1 transition-colors"
                      >
                        <Sparkles size={12} /> Browse Free Banners
                      </button>
                    </div>
                    <div className="flex flex-col gap-2">
                      {storeConfig.bannerUrl ? (
                        <div className="relative group rounded-2xl overflow-hidden border border-[var(--border-color)] bg-slate-950 shadow-md">
                          <img 
                            src={storeConfig.bannerUrl} 
                            alt="Store Banner" 
                            className="w-full aspect-[2.66/1] max-h-72 object-cover object-center transition-transform duration-300 group-hover:scale-[1.01]" 
                          />
                          <div className="absolute top-2.5 right-2.5 bg-black/75 backdrop-blur-md text-amber-300 text-[10px] font-black px-2.5 py-0.5 rounded-full border border-amber-400/30">
                            1200 × 450 Full Size
                          </div>
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => setMaximizedBannerUrl(storeConfig.bannerUrl)}
                              className="px-3.5 py-2 bg-slate-800/95 hover:bg-slate-700 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-lg border border-white/10"
                            >
                              <Maximize2 size={14} className="text-amber-400" /> View Full Size
                            </button>
                            <button
                              type="button"
                              onClick={() => setIsBannerPickerOpen(true)}
                              className="px-3.5 py-2 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-lg shadow-orange-600/30"
                            >
                              <Sparkles size={14} /> Change Banner
                            </button>
                          </div>
                        </div>
                      ) : null}
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                        <input 
                          type="text" 
                          value={storeConfig.bannerUrl || ''} 
                          onChange={e => setStoreConfig({...storeConfig, bannerUrl: e.target.value})} 
                          className="flex-1 bg-white dark:bg-[#0d1118] border border-[var(--border-color)] rounded-lg p-3 text-black dark:text-white outline-none focus:border-lime-500 transition-colors text-sm" 
                          placeholder="Paste image URL or browse free banners..." 
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setIsBannerPickerOpen(true)}
                            className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white px-4 py-3 rounded-lg font-bold transition flex items-center justify-center gap-1.5 shadow-sm text-sm shrink-0"
                          >
                            <Sparkles size={15} /> Free Banners
                          </button>
                          <label className="cursor-pointer bg-slate-900 text-white px-4 py-3 rounded-lg font-bold hover:bg-black transition flex items-center justify-center gap-1 text-sm shrink-0">
                            Upload
                            <input type="file" className="hidden" accept="image/*" onChange={async (e) => {
                              if (e.target.files && e.target.files[0]) {
                                const formData = new FormData();
                                formData.append('file', e.target.files[0]);
                                formData.append('type', 'banner');
                                const toast = (await import('react-hot-toast')).default;
                                const loadingToast = toast.loading('Uploading banner...');
                                try {
                                  const res = await axios.post('/api/v1/stores/upload-asset', formData);
                                  toast.dismiss(loadingToast);
                                  if (res.data.success) {
                                    setStoreConfig(prev => ({...prev, bannerUrl: res.data.url}));
                                    toast.success('Banner uploaded successfully');
                                  } else {
                                    toast.error(res.data.message || 'Banner upload failed');
                                  }
                                } catch (err) {
                                  toast.dismiss(loadingToast);
                                  toast.error(err.response?.data?.message || err.message || 'Upload failed');
                                }
                              }
                            }} />
                          </label>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-[var(--text-muted)] mb-1 uppercase tracking-wide">Support Email</label>
                    <input type="email" value={storeConfig.supportEmail || ''} onChange={e => setStoreConfig({...storeConfig, supportEmail: e.target.value})} className="w-full bg-white dark:bg-[#0d1118] border border-[var(--border-color)] rounded-lg p-3 text-black dark:text-white outline-none focus:border-lime-500 transition-colors" />
                  </div>
                  {renderSaveButton('Save Store & Profile')}
                </div>
              </div>
              </div>
              </>
            )}

            {activeTab === 'store-layout' && (
              <div className="bg-white/40 dark:bg-[#131822]/90 backdrop-blur-md border border-slate-200/50 dark:border-white/10 p-6 sm:p-8 rounded-3xl min-h-[600px] flex flex-col relative overflow-hidden shadow-sm">
                <div className="space-y-6 max-w-2xl">
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-black dark:text-white">Store Layout &amp; Receipt</h1>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 mt-1">Customize your storefront grid, banner layout, theme colors, and digital order receipt design.</p>
                  </div>

                  {/* Store Layout & Theme */}
                  <div className="bg-white dark:bg-[#161c26] border border-[var(--border-color)] p-5 rounded-2xl">
                     <h3 className="text-black dark:text-white font-bold mb-4 border-b border-[var(--border-color)] pb-2 flex items-center gap-2"><Layout size={16}/> Store Layout & Theme</h3>
                     <div className="space-y-4">
                        <div>
                           <label className="block text-xs text-[var(--text-muted)] mb-1 uppercase tracking-wide">Product Layout</label>
                           <select value={brandConfig.productLayout || 'grid'} onChange={e => setBrandConfig({...brandConfig, productLayout: e.target.value})} className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg p-3 text-black dark:text-white outline-none focus:border-lime-500 transition-colors">
                             <option value="grid">Grid (Standard)</option>
                             <option value="list">List View</option>
                             <option value="masonry">Masonry</option>
                           </select>
                        </div>
                        <div>
                           <label className="block text-xs text-[var(--text-muted)] mb-1 uppercase tracking-wide">Banner Layout</label>
                           <select value={brandConfig.bannerLayout || 'standard'} onChange={e => setBrandConfig({...brandConfig, bannerLayout: e.target.value})} className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg p-3 text-black dark:text-white outline-none focus:border-lime-500 transition-colors">
                             <option value="standard">Standard (Full Width)</option>
                             <option value="split">Split (Half Banner, Half Text)</option>
                             <option value="overlay">Overlay (Text over Image)</option>
                           </select>
                        </div>
                        <div className="flex items-center mt-4">
                           <input type="checkbox" id="showBannerWaves" checked={brandConfig.showBannerWaves !== false} onChange={e => setBrandConfig({...brandConfig, showBannerWaves: e.target.checked})} className="w-4 h-4 text-lime-700 bg-gray-100 border-gray-300 rounded focus:ring-lime-500" />
                           <label htmlFor="showBannerWaves" className="ml-2 text-sm font-medium text-gray-900 dark:text-zinc-200">Show Banner Waves / Curves</label>
                        </div>
                        <div>
                           <label className="block text-xs text-[var(--text-muted)] mb-1 uppercase tracking-wide">Primary Theme Color</label>
                           <input type="color" value={brandConfig.primaryColor || '#d3d3d3'} onChange={e => setBrandConfig({...brandConfig, primaryColor: e.target.value})} className="w-16 h-10 bg-transparent border-0 cursor-pointer" />
                        </div>
                        <div>
                           <label className="block text-xs text-[var(--text-muted)] mb-1 uppercase tracking-wide">Theme Mode</label>
                           <select value={brandConfig.themeMode || 'light'} onChange={e => setBrandConfig({...brandConfig, themeMode: e.target.value})} className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg p-3 text-black dark:text-white outline-none focus:border-lime-500 transition-colors">
                             <option value="light">Light Mode</option>
                             <option value="dark">Dark Mode</option>
                           </select>
                        </div>

                        {/* Seller Order Receipt Designer (Payment Successful Style) */}
                        <div className="pt-4 border-t border-gray-100 dark:border-white/10 space-y-3">
                           <div className="flex items-center justify-between gap-2">
                              <h4 className="text-xs font-bold text-gray-800 dark:text-zinc-200 uppercase tracking-wide">Order Receipt Designer</h4>
                              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">Payment Successful Style</span>
                           </div>
                           <div className="rounded-2xl bg-gradient-to-b from-emerald-500/12 via-emerald-500/5 to-white dark:to-[#121720] border border-emerald-500/20 p-4 text-center">
                              <div className="mx-auto w-11 h-11 rounded-full bg-gradient-to-br from-emerald-400 via-emerald-500 to-green-600 shadow-[0_8px_18px_rgba(16,185,129,0.3)] flex items-center justify-center text-white mb-2">
                                 <CheckCircle2 size={22} />
                              </div>
                              <p className="text-sm font-black text-slate-900 dark:text-white">Payment Successful 🎉</p>
                              <p className="text-[11px] font-bold uppercase tracking-wider mt-0.5" style={{ color: brandConfig.receipt?.themeColor || '#059669' }}>
                                 {brandConfig.receipt?.headerText || 'ORDER RECEIPT'}
                              </p>
                              <p className="text-[10px] text-slate-500 dark:text-zinc-400 mt-1 line-clamp-1">
                                 {brandConfig.receipt?.footerText || "Thank you for your business! All orders verified by whats'app shop."}
                              </p>
                           </div>
                           <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                              <input
                                type="text"
                                placeholder="Receipt Header (e.g. ORDER RECEIPT)"
                                value={brandConfig.receipt?.headerText || ''}
                                onChange={e => setBrandConfig({ ...brandConfig, receipt: { ...(brandConfig.receipt || {}), headerText: e.target.value } })}
                                className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl p-2.5 text-black dark:text-white text-sm outline-none focus:border-emerald-500"
                              />
                              <input
                                type="text"
                                placeholder="Receipt Footer Message"
                                value={brandConfig.receipt?.footerText || ''}
                                onChange={e => setBrandConfig({ ...brandConfig, receipt: { ...(brandConfig.receipt || {}), footerText: e.target.value } })}
                                className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl p-2.5 text-black dark:text-white text-sm outline-none focus:border-emerald-500"
                              />
                              <div className="flex items-center gap-2 bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl px-3 py-1.5">
                                 <span className="text-xs font-bold text-gray-600 dark:text-zinc-300">Accent</span>
                                 <input
                                   type="color"
                                   value={brandConfig.receipt?.themeColor || '#059669'}
                                   onChange={e => setBrandConfig({ ...brandConfig, receipt: { ...(brandConfig.receipt || {}), themeColor: e.target.value } })}
                                   className="w-8 h-7 rounded cursor-pointer border-0 bg-transparent"
                                 />
                                 <span className="text-xs font-mono text-gray-500 dark:text-zinc-400">{brandConfig.receipt?.themeColor || '#059669'}</span>
                              </div>
                           </div>
                        </div>
                     </div>
                  </div>
                  {renderSaveButton('Save Layout & Receipt')}
                </div>
              </div>
            )}

            {activeTab === 'shipping' && (
              <div className="bg-white/40 dark:bg-[#131822]/90 backdrop-blur-md border border-slate-200/50 dark:border-white/10 p-6 sm:p-8 rounded-3xl min-h-[600px] flex flex-col relative overflow-hidden shadow-sm">
                <div className="space-y-6 max-w-2xl">
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-black dark:text-white">WhatsApp, Hours &amp; Shipping</h1>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 mt-1">Configure your WhatsApp 1-click checkout line, delivery pricing, origin hub, and operating schedule.</p>
                  </div>

                  {/* WhatsApp Store & 1-Click Ordering Settings */}
                  <div className="bg-white dark:bg-[#161c26] border border-[var(--border-color)] p-5 rounded-2xl shadow-sm">
                     <h3 className="text-black dark:text-white font-extrabold mb-4 border-b border-[var(--border-color)] pb-3 flex items-center justify-between">
                        <span className="flex items-center gap-2"><span className="text-xl">💬</span> WhatsApp 1-Click Store Settings</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-lime-100 dark:bg-lime-500/20 text-lime-800 dark:text-lime-300">Active</span>
                     </h3>
                     <div className="space-y-4">
                        <div>
                           <label className="block text-xs font-bold text-gray-700 dark:text-zinc-300 mb-1 uppercase tracking-wide">Seller WhatsApp Phone (with Country Code) *</label>
                           <input 
                             type="text" 
                             placeholder="e.g. 2348012345678" 
                             value={brandConfig.whatsappNumber || ''} 
                             onChange={e => setBrandConfig({...brandConfig, whatsappNumber: e.target.value, whatsappEnabled: true})} 
                             className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl p-3 text-black dark:text-white font-mono text-sm outline-none focus:border-lime-500 transition-colors" 
                           />
                           <p className="text-[11px] text-gray-500 dark:text-zinc-400 mt-1">Orders from your storefront cart will be compiled and launched directly to this number.</p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                           <div>
                              <label className="block text-xs font-bold text-gray-700 dark:text-zinc-300 mb-1 uppercase tracking-wide">Flat Delivery Fee (₦)</label>
                              <input 
                                type="number" 
                                placeholder="1500" 
                                value={brandConfig.deliveryFee || ''} 
                                onChange={e => setBrandConfig({...brandConfig, deliveryFee: e.target.value})} 
                                className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl p-3 text-black dark:text-white outline-none focus:border-lime-500 transition-colors" 
                              />
                           </div>
                           <div>
                              <label className="block text-xs font-bold text-gray-700 dark:text-zinc-300 mb-1 uppercase tracking-wide">Free Delivery Over (₦)</label>
                              <input 
                                type="number" 
                                placeholder="20000" 
                                value={brandConfig.freeDeliveryThreshold || ''} 
                                onChange={e => setBrandConfig({...brandConfig, freeDeliveryThreshold: e.target.value})} 
                                className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl p-3 text-black dark:text-white outline-none focus:border-lime-500 transition-colors" 
                              />
                           </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                           <div>
                             <label className="block text-xs font-bold text-gray-700 dark:text-zinc-300 mb-1 uppercase tracking-wide">Shipping Origin Hub</label>
                             <select value={storeConfig.hub || ''} onChange={e => setStoreConfig({...storeConfig, hub: e.target.value})} className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl p-3 text-black dark:text-white outline-none focus:border-lime-500 transition-colors">
                               <option>Dubai, UAE (DXB)</option>
                               <option>New York, USA (NYC)</option>
                             </select>
                           </div>
                           <div>
                             <label className="block text-xs font-bold text-gray-700 dark:text-zinc-300 mb-1 uppercase tracking-wide">Base Shipping Rate ($)</label>
                             <input type="number" value={storeConfig.directShippingRate || ''} onChange={e => setStoreConfig({...storeConfig, directShippingRate: e.target.value})} className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl p-3 text-black dark:text-white outline-none focus:border-lime-500 transition-colors" placeholder="e.g. 25.00" />
                           </div>
                        </div>

                        {/* Operating Hours */}
                        <div className="pt-4 border-t border-gray-100 dark:border-white/10">
                           <h4 className="text-xs font-bold text-gray-800 dark:text-zinc-200 uppercase tracking-wide mb-2 flex items-center gap-1.5">
                              <span>⏰</span> Operating Hours &amp; Status
                           </h4>
                           <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                             <input 
                               type="text" 
                               placeholder="e.g. Mon – Sat: 9:00 AM – 7:00 PM" 
                               value={brandConfig.operatingHoursDisplay || ''} 
                               onChange={e => setBrandConfig({...brandConfig, operatingHoursDisplay: e.target.value})} 
                               className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl p-2.5 text-black dark:text-white text-sm outline-none focus:border-lime-500" 
                             />
                             <input 
                               type="text" 
                               placeholder="Status label e.g. Open for Orders & Inquiries" 
                               value={brandConfig.openStatusLabel || ''} 
                               onChange={e => setBrandConfig({...brandConfig, openStatusLabel: e.target.value})} 
                               className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl p-2.5 text-black dark:text-white text-sm outline-none focus:border-lime-500" 
                             />
                           </div>
                        </div>
                     </div>
                  </div>
                  {renderSaveButton('Save WhatsApp & Shipping')}
                </div>
              </div>
            )}

            {activeTab === 'payments' && (
              <>
              <div className="bg-white/40 dark:bg-[#131822]/90 backdrop-blur-md border border-slate-200/50 dark:border-white/10 p-6 sm:p-8 rounded-3xl min-h-[600px] flex flex-col relative overflow-hidden shadow-sm">
                <div className="space-y-6 max-w-2xl">
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-black dark:text-white">Payouts &amp; Bank Accounts</h1>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 mt-1">Manage buyer payment methods and multi-bank checkout transfer accounts.</p>
                  </div>

                  <div className="bg-white dark:bg-[#161c26] border border-[var(--border-color)] p-5 rounded-2xl shadow-sm space-y-5">
                        {/* Seller Accepted Payment Methods Updater */}
                        <div>
                           <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                              <div>
                                <h4 className="text-xs font-extrabold text-gray-900 dark:text-white uppercase tracking-wide flex items-center gap-1.5">
                                   <span>💳</span> Store Payment Methods
                                </h4>
                                <p className="text-[11px] text-gray-500 dark:text-zinc-400 mt-0.5">
                                  Choose your primary payment method & toggle options buyers see at checkout.
                                </p>
                              </div>
                              <button
                                type="button"
                                disabled={isSavingBrand}
                                onClick={async () => {
                                  setIsSavingBrand(true);
                                  const normalizedBanks = normalizeBankAccounts(brandConfig);
                                  const primaryBank = normalizedBanks.find((b) => b.isDefault) || normalizedBanks[0] || {};
                                  const nextBrand = {
                                    ...brandConfig,
                                    paymentGatewayType: brandConfig.paymentGatewayType || 'DIRECT_BANK',
                                    paymentMethods: brandConfig.paymentMethods || {
                                      directBank: true,
                                      fintechTransfer: true,
                                      cod: true,
                                      whatsappPay: true,
                                    },
                                    bankAccounts: normalizedBanks,
                                    bankName: primaryBank.bankName || brandConfig.bankName || '',
                                    accountNumber: primaryBank.accountNumber || brandConfig.accountNumber || '',
                                    accountName: primaryBank.accountName || brandConfig.accountName || '',
                                  };
                                  setBrandConfig(nextBrand);
                                  const ok = await updateStoreConfig({
                                    ...storeConfig,
                                    bankName: nextBrand.bankName || storeConfig.bankName || '',
                                    accountNumber: nextBrand.accountNumber || storeConfig.accountNumber || '',
                                    accountName: nextBrand.accountName || storeConfig.accountName || '',
                                    portfolioConfig: JSON.stringify(nextBrand),
                                  });
                                  setIsSavingBrand(false);
                                  if (ok) showNotification('Payment methods updated successfully!', 'success');
                                  else showNotification('Failed to save payment methods', 'error');
                                }}
                                className="px-3.5 py-1.5 rounded-xl bg-lime-500 hover:bg-lime-400 text-slate-950 font-extrabold text-[11px] cursor-pointer shadow-xs disabled:opacity-50"
                              >
                                {isSavingBrand ? 'Saving...' : 'Update Payment Method'}
                              </button>
                           </div>

                           <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-3">
                              {[
                                { id: 'DIRECT_BANK', key: 'directBank', label: 'Direct Bank Transfer', sub: 'Access, GTBank, UBA, Zenith, First Bank', icon: Building2 },
                                { id: 'FINTECH_TRANSFER', key: 'fintechTransfer', label: 'OPay / Moniepoint / PalmPay', sub: 'Instant Nigerian mobile wallet transfers', icon: Smartphone },
                                { id: 'COD', key: 'cod', label: 'Cash on Delivery (COD)', sub: 'Cash or POS payment upon delivery/pickup', icon: Banknote },
                                { id: 'WHATSAPP_DIRECT', key: 'whatsappPay', label: 'WhatsApp Direct Order', sub: 'Compile order receipt & confirm in chat', icon: MessageCircle },
                              ].map((pm) => {
                                const Icon = pm.icon;
                                const methodsMap = brandConfig.paymentMethods || { directBank: true, fintechTransfer: true, cod: true, whatsappPay: true };
                                const isEnabled = methodsMap[pm.key] !== false;
                                const isPrimary = (brandConfig.paymentGatewayType || 'DIRECT_BANK') === pm.id;
                                return (
                                  <div
                                    key={pm.id}
                                    className={`p-3 rounded-2xl border transition-all flex items-start justify-between gap-2.5 ${
                                      isPrimary
                                        ? 'bg-lime-50/80 dark:bg-lime-500/15 border-lime-500 shadow-2xs'
                                        : isEnabled
                                        ? 'bg-slate-50/80 dark:bg-white/[0.04] border-slate-200 dark:border-white/10'
                                        : 'bg-slate-100/60 dark:bg-white/[0.02] border-slate-200 dark:border-white/10 opacity-60'
                                    }`}
                                  >
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setPaymentGateway(pm.label);
                                        setBrandConfig((prev) => ({
                                          ...prev,
                                          paymentGatewayType: pm.id,
                                          paymentMethods: {
                                            directBank: true,
                                            fintechTransfer: true,
                                            cod: true,
                                            whatsappPay: true,
                                            ...(prev.paymentMethods || {}),
                                            [pm.key]: true,
                                          },
                                        }));
                                      }}
                                      className="flex items-start gap-2.5 text-left min-w-0 flex-1 cursor-pointer"
                                    >
                                      <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                                        isPrimary ? 'bg-lime-500 text-slate-950' : 'bg-white dark:bg-white/10 border border-slate-200 dark:border-white/10 text-slate-700 dark:text-zinc-200'
                                      }`}>
                                        <Icon size={15} />
                                      </div>
                                      <div className="min-w-0">
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                          <span className="text-xs font-extrabold text-slate-900 dark:text-white">{pm.label}</span>
                                          {isPrimary && (
                                            <span className="px-1.5 py-0.5 rounded-full bg-lime-500 text-slate-950 text-[9px] font-black uppercase">Primary</span>
                                          )}
                                        </div>
                                        <p className="text-[10px] text-slate-500 dark:text-zinc-400 leading-tight mt-0.5">{pm.sub}</p>
                                      </div>
                                    </button>
                                    <label className="inline-flex items-center cursor-pointer shrink-0 pt-0.5" title="Toggle availability for buyers">
                                      <input
                                        type="checkbox"
                                        checked={isEnabled}
                                        onChange={(e) => {
                                          const checked = e.target.checked;
                                          setBrandConfig((prev) => ({
                                            ...prev,
                                            paymentMethods: {
                                              directBank: true,
                                              fintechTransfer: true,
                                              cod: true,
                                              whatsappPay: true,
                                              ...(prev.paymentMethods || {}),
                                              [pm.key]: checked,
                                            },
                                          }));
                                        }}
                                        className="w-4 h-4 accent-lime-500 cursor-pointer"
                                      />
                                    </label>
                                  </div>
                                );
                              })}
                           </div>
                        </div>

                        {/* Multi-Bank Transfer Details Manager */}
                        <div className="pt-4 border-t border-gray-100 dark:border-white/10">
                           <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                              <div>
                                <h4 className="text-xs font-extrabold text-gray-900 dark:text-white uppercase tracking-wide flex items-center gap-1.5">
                                   <span>🏦</span> Multi-Bank Transfer Checkout Accounts
                                </h4>
                                <p className="text-[11px] text-gray-500 dark:text-zinc-400 mt-0.5">
                                  Add multiple banks with icons so buyers can pick whichever bank works best for direct payment.
                                </p>
                              </div>
                              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black bg-lime-100 dark:bg-lime-500/20 text-lime-800 dark:text-lime-300 border border-lime-300/60 dark:border-lime-500/35">
                                {normalizeBankAccounts(brandConfig).length} Active Bank{normalizeBankAccounts(brandConfig).length === 1 ? '' : 's'}
                              </span>
                           </div>

                           {/* Configured Bank Accounts List */}
                           {normalizeBankAccounts(brandConfig).length > 0 && (
                             <div className="space-y-2.5 mb-4">
                               {normalizeBankAccounts(brandConfig).map((acct) => (
                                 <div
                                   key={acct.id}
                                   className={`p-3 rounded-2xl border flex items-center justify-between gap-3 transition-all ${
                                     acct.isDefault
                                       ? 'bg-lime-50/70 dark:bg-lime-500/15 border-lime-400/70 shadow-xs'
                                       : 'bg-slate-50/80 dark:bg-white/[0.04] border-slate-200/80 dark:border-white/10'
                                   }`}
                                 >
                                   <div className="flex items-center gap-3 min-w-0">
                                     <BankLogoBadge bankName={acct.bankName} size="md" />
                                     <div className="min-w-0">
                                       <div className="flex items-center gap-2 flex-wrap">
                                         <span className="font-extrabold text-sm text-slate-900 dark:text-white truncate">{acct.bankName}</span>
                                         {acct.isDefault && (
                                           <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-lime-500 text-slate-950 text-[9px] font-black uppercase tracking-wider">
                                             <Star size={9} className="fill-slate-950" /> Default
                                           </span>
                                         )}
                                       </div>
                                       <p className="text-xs font-mono font-bold text-slate-700 dark:text-lime-400 mt-0.5">
                                         {acct.accountNumber || 'No account number'}
                                       </p>
                                       <p className="text-[11px] text-slate-500 dark:text-zinc-400 truncate">
                                         {acct.accountName || 'Account name not set'}
                                         {acct.instructions ? ` • ${acct.instructions}` : ''}
                                       </p>
                                     </div>
                                   </div>

                                   <div className="flex items-center gap-1.5 shrink-0">
                                     {!acct.isDefault && (
                                       <button
                                         type="button"
                                         onClick={() => {
                                           const updated = normalizeBankAccounts(brandConfig).map((b) => ({
                                             ...b,
                                             isDefault: b.id === acct.id,
                                           }));
                                           setBrandConfig((prev) => ({
                                             ...prev,
                                             bankAccounts: updated,
                                             bankName: acct.bankName,
                                             accountNumber: acct.accountNumber,
                                             accountName: acct.accountName,
                                           }));
                                         }}
                                         className="px-2.5 py-1 rounded-lg bg-white dark:bg-white/10 border border-slate-200 dark:border-white/15 hover:border-lime-500 text-[10px] font-bold text-slate-700 dark:text-white cursor-pointer"
                                       >
                                         Set Default
                                       </button>
                                     )}
                                     <button
                                       type="button"
                                       onClick={() => {
                                         setEditingBankId(acct.id);
                                         setBankDraft({
                                           bankName: acct.bankName || '',
                                           accountNumber: acct.accountNumber || '',
                                           accountName: acct.accountName || '',
                                           instructions: acct.instructions || '',
                                           isDefault: Boolean(acct.isDefault),
                                         });
                                       }}
                                       className="p-1.5 rounded-lg bg-white dark:bg-white/10 border border-slate-200 dark:border-white/15 hover:border-lime-500 text-slate-700 dark:text-white cursor-pointer"
                                       title="Edit bank account"
                                     >
                                       <Edit3 size={13} />
                                     </button>
                                     <button
                                       type="button"
                                       onClick={() => {
                                         const remaining = normalizeBankAccounts(brandConfig).filter((b) => b.id !== acct.id);
                                         if (remaining.length > 0 && !remaining.some((b) => b.isDefault)) {
                                           remaining[0].isDefault = true;
                                         }
                                         const primary = remaining.find((b) => b.isDefault) || remaining[0] || {};
                                         setBrandConfig((prev) => ({
                                           ...prev,
                                           bankAccounts: remaining,
                                           bankName: primary.bankName || '',
                                           accountNumber: primary.accountNumber || '',
                                           accountName: primary.accountName || '',
                                         }));
                                         if (editingBankId === acct.id) {
                                           setEditingBankId(null);
                                           setBankDraft({ bankName: '', accountNumber: '', accountName: '', instructions: '', isDefault: false });
                                         }
                                       }}
                                       className="p-1.5 rounded-lg bg-white dark:bg-white/10 border border-slate-200 dark:border-white/15 hover:border-rose-400 text-rose-500 cursor-pointer"
                                       title="Remove bank account"
                                     >
                                       <Trash2 size={13} />
                                     </button>
                                   </div>
                                 </div>
                               ))}
                             </div>
                           )}

                           {/* Add / Edit Bank Form with Bank Preset Icons */}
                           <div className="p-4 rounded-2xl bg-slate-50/90 dark:bg-white/[0.04] border border-slate-200/80 dark:border-white/10 space-y-3">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700 dark:text-zinc-200">
                                  {editingBankId ? 'Edit Bank Account' : 'Add Bank Account for Buyers'}
                                </span>
                                {editingBankId && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingBankId(null);
                                      setBankDraft({ bankName: '', accountNumber: '', accountName: '', instructions: '', isDefault: false });
                                    }}
                                    className="text-[11px] font-bold text-slate-500 dark:text-zinc-400 hover:text-slate-800 dark:hover:text-white cursor-pointer"
                                  >
                                    Cancel Edit
                                  </button>
                                )}
                              </div>

                              <div className="flex items-center gap-2.5">
                                <BankLogoBadge bankName={bankDraft.bankName} size="sm" />
                                <input
                                  type="text"
                                  placeholder="Type or select Bank Name below (e.g. OPay, GTBank, Access Bank)"
                                  value={bankDraft.bankName}
                                  onChange={(e) => setBankDraft((d) => ({ ...d, bankName: e.target.value }))}
                                  className="flex-1 bg-white dark:bg-[#0d1118] border border-slate-200 dark:border-white/15 rounded-xl p-2.5 text-black dark:text-white text-sm outline-none focus:border-lime-500"
                                />
                              </div>

                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                 <div>
                                    <label className="block text-[11px] text-gray-600 dark:text-zinc-400 mb-1">Account Number</label>
                                    <input 
                                      type="text" 
                                      placeholder="e.g. 0123456789" 
                                      value={bankDraft.accountNumber} 
                                      onChange={(e) => setBankDraft((d) => ({ ...d, accountNumber: e.target.value }))} 
                                      className="w-full bg-white dark:bg-[#0d1118] border border-slate-200 dark:border-white/15 rounded-xl p-2.5 text-black dark:text-white font-mono text-sm outline-none focus:border-lime-500" 
                                    />
                                 </div>
                                 <div>
                                    <label className="block text-[11px] text-gray-600 dark:text-zinc-400 mb-1">Account Name</label>
                                    <input 
                                      type="text" 
                                      placeholder="e.g. Store Official Account" 
                                      value={bankDraft.accountName} 
                                      onChange={(e) => setBankDraft((d) => ({ ...d, accountName: e.target.value }))} 
                                      className="w-full bg-white dark:bg-[#0d1118] border border-slate-200 dark:border-white/15 rounded-xl p-2.5 text-black dark:text-white text-sm outline-none focus:border-lime-500" 
                                    />
                                 </div>
                              </div>

                              <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-center">
                                <input
                                  type="text"
                                  placeholder="Optional transfer note / tag (e.g. Instant Confirm)"
                                  value={bankDraft.instructions}
                                  onChange={(e) => setBankDraft((d) => ({ ...d, instructions: e.target.value }))}
                                  className="flex-1 bg-white dark:bg-[#0d1118] border border-slate-200 dark:border-white/15 rounded-xl p-2.5 text-black dark:text-white text-xs outline-none focus:border-lime-500"
                                />
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (!bankDraft.bankName.trim() || !bankDraft.accountNumber.trim() || !bankDraft.accountName.trim()) {
                                      toast.error('Please enter Bank Name, Account Number, and Account Name.');
                                      return;
                                    }
                                    const current = normalizeBankAccounts(brandConfig);
                                    let nextList;
                                    if (editingBankId) {
                                      nextList = current.map((b) =>
                                        b.id === editingBankId
                                          ? {
                                              ...b,
                                              bankName: bankDraft.bankName.trim(),
                                              accountNumber: bankDraft.accountNumber.trim(),
                                              accountName: bankDraft.accountName.trim(),
                                              instructions: bankDraft.instructions.trim(),
                                            }
                                          : b
                                      );
                                    } else {
                                      nextList = [
                                        ...current,
                                        {
                                          id: `bank-${Date.now()}`,
                                          bankName: bankDraft.bankName.trim(),
                                          accountNumber: bankDraft.accountNumber.trim(),
                                          accountName: bankDraft.accountName.trim(),
                                          instructions: bankDraft.instructions.trim(),
                                          isDefault: current.length === 0,
                                        },
                                      ];
                                    }
                                    const primary = nextList.find((b) => b.isDefault) || nextList[0];
                                    setBrandConfig((prev) => ({
                                      ...prev,
                                      bankAccounts: nextList,
                                      bankName: primary?.bankName || prev.bankName,
                                      accountNumber: primary?.accountNumber || prev.accountNumber,
                                      accountName: primary?.accountName || prev.accountName,
                                    }));
                                    setEditingBankId(null);
                                    setBankDraft({ bankName: '', accountNumber: '', accountName: '', instructions: '', isDefault: false });
                                    toast.success(editingBankId ? 'Bank account updated! Click Save Configuration below.' : 'Bank account added! Click Save Configuration below.');
                                  }}
                                  className="px-4 py-2.5 rounded-xl bg-lime-500 hover:bg-lime-400 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer shrink-0 shadow-xs"
                                >
                                  {editingBankId ? <Check size={14} /> : <Plus size={14} />}
                                  <span>{editingBankId ? 'Update Bank' : 'Add Bank Account'}</span>
                                </button>
                              </div>
                           </div>
                        </div>
                  </div>
                  {renderSaveButton('Save Payout & Bank Settings')}
                </div>
              </div>

              {/* Circular Horizontal Scrollable Nigerian Wallets & Banks Strip — placed below panels at bottom */}
              <div className="mt-6 pt-5 border-t border-[var(--border-color)]">
                <CircularBankLogoStrip
                  selectedBankName={bankDraft.bankName}
                  sellerAccounts={normalizeBankAccounts(brandConfig)}
                  title="Supported Nigerian Wallets & Banks (Tap logo to select for Add Bank form above)"
                  onSelectBank={(preset) => {
                    setBankDraft((d) => ({ ...d, bankName: preset.name }));
                    showNotification(`${preset.name} selected`, 'success');
                  }}
                />
              </div>
              </>
            )}

            {activeTab === 'contact-social' && (
              <div className="bg-white/40 dark:bg-[#131822]/90 backdrop-blur-md border border-slate-200/50 dark:border-white/10 p-6 sm:p-8 rounded-3xl min-h-[600px] flex flex-col relative overflow-hidden shadow-sm">
                <div className="space-y-6 max-w-2xl">
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-black dark:text-white">Contact &amp; Social Links</h1>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-zinc-400 mt-1">Manage your public storefront Contact tab, pickup location, phone number, and social channels.</p>
                  </div>

                  {/* Store Contact & Location Page Settings */}
                  <div className="bg-white dark:bg-[#161c26] border border-[var(--border-color)] p-5 rounded-2xl shadow-sm">
                     <h3 className="text-black dark:text-white font-extrabold mb-4 border-b border-[var(--border-color)] pb-3 flex items-center justify-between">
                        <span className="flex items-center gap-2"><span className="text-xl">📍</span> Store Contact Page Details</span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-lime-100 dark:bg-lime-500/20 text-blue-800 dark:text-lime-300">Public Contact Tab</span>
                     </h3>
                     <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                           <div>
                              <label className="block text-xs font-bold text-gray-700 dark:text-zinc-300 mb-1 uppercase tracking-wide">Contact Headline</label>
                              <input
                                type="text"
                                placeholder={`e.g. Get in Touch with ${storeConfig.storeName || 'Our Store'}`}
                                value={brandConfig.contactTitle || ''}
                                onChange={e => setBrandConfig({...brandConfig, contactTitle: e.target.value})}
                                className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl p-2.5 text-black dark:text-white text-sm outline-none focus:border-lime-500"
                              />
                           </div>
                           <div>
                              <label className="block text-xs font-bold text-gray-700 dark:text-zinc-300 mb-1 uppercase tracking-wide">Direct Call Phone</label>
                              <input
                                type="text"
                                placeholder="e.g. +234 801 234 5678"
                                value={brandConfig.contactPhone || ''}
                                onChange={e => setBrandConfig({...brandConfig, contactPhone: e.target.value})}
                                className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl p-2.5 text-black dark:text-white font-mono text-sm outline-none focus:border-lime-500"
                              />
                           </div>
                        </div>

                        <div>
                           <label className="block text-xs font-bold text-gray-700 dark:text-zinc-300 mb-1 uppercase tracking-wide">Contact Intro / Subtitle</label>
                           <textarea
                             rows={2}
                             placeholder="e.g. Have questions about our products, sizing, or delivery? Message us directly."
                             value={brandConfig.contactSubtitle || ''}
                             onChange={e => setBrandConfig({...brandConfig, contactSubtitle: e.target.value})}
                             className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl p-2.5 text-black dark:text-white text-sm outline-none focus:border-lime-500"
                           />
                        </div>

                        <div>
                           <label className="block text-xs font-bold text-gray-700 dark:text-zinc-300 mb-1 uppercase tracking-wide">Store Physical / Pickup Address</label>
                           <input
                             type="text"
                             placeholder="e.g. Suite 12, Ikeja City Mall, Lagos (Leave blank for Online-Only)"
                             value={brandConfig.contactAddress || ''}
                             onChange={e => setBrandConfig({...brandConfig, contactAddress: e.target.value})}
                             className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl p-2.5 text-black dark:text-white text-sm outline-none focus:border-lime-500"
                           />
                           <p className="text-[11px] text-gray-500 dark:text-zinc-400 mt-1">Displayed on your storefront Contact tab with a Google Maps directions link.</p>
                        </div>

                        <div className="pt-2 border-t border-gray-100 dark:border-white/10">
                           <h4 className="text-xs font-bold text-gray-800 dark:text-zinc-200 uppercase tracking-wide mb-2.5">Social & Website Links (Optional)</h4>
                           <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <input
                                type="text"
                                placeholder="Instagram handle or URL"
                                value={brandConfig.instagramUrl || ''}
                                onChange={e => setBrandConfig({...brandConfig, instagramUrl: e.target.value})}
                                className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl p-2.5 text-black dark:text-white text-sm outline-none focus:border-lime-500"
                              />
                              <input
                                type="text"
                                placeholder="TikTok handle or URL"
                                value={brandConfig.tiktokUrl || ''}
                                onChange={e => setBrandConfig({...brandConfig, tiktokUrl: e.target.value})}
                                className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl p-2.5 text-black dark:text-white text-sm outline-none focus:border-lime-500"
                              />
                              <input
                                type="text"
                                placeholder="X / Twitter handle or URL"
                                value={brandConfig.twitterUrl || ''}
                                onChange={e => setBrandConfig({...brandConfig, twitterUrl: e.target.value})}
                                className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl p-2.5 text-black dark:text-white text-sm outline-none focus:border-lime-500"
                              />
                              <input
                                type="text"
                                placeholder="Website URL (e.g. https://mystore.com)"
                                value={brandConfig.websiteUrl || ''}
                                onChange={e => setBrandConfig({...brandConfig, websiteUrl: e.target.value})}
                                className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-xl p-2.5 text-black dark:text-white text-sm outline-none focus:border-lime-500"
                              />
                           </div>
                        </div>
                     </div>
                  </div>

                  {renderSaveButton('Save Contact & Social Links')}
                </div>
              </div>
            )}

            </div>
          </div>
          )}
        </main>
      </div>
    </div>
      {/* Modals */}
      <AddProductModal 
        isOpen={isAddProductModalOpen} 
        onClose={() => setIsAddProductModalOpen(false)} 
      />

      <EditProductModal 
        isOpen={isEditProductModalOpen} 
        onClose={() => { setIsEditProductModalOpen(false); setEditingProduct(null); }} 
        product={editingProduct}
      />

      {/* Free Category Banner Picker Modal */}
      <FreeBannerPickerModal
        isOpen={isBannerPickerOpen}
        onClose={() => setIsBannerPickerOpen(false)}
        currentCategory={storeConfig.category || 'food'}
        storeName={storeConfig.storeName || 'My Store'}
        storeLogo={storeConfig.logoUrl || ''}
        tagline={storeConfig.description || 'Quality products & fast delivery'}
        activeBannerUrl={storeConfig.bannerUrl || ''}
        onSelectBanner={(url, bannerInfo) => {
          setStoreConfig(prev => ({
            ...prev,
            bannerUrl: url,
            category: prev.category || bannerInfo.category
          }));
        }}
      />

      {/* Free Category Logo Picker Modal */}
      <FreeLogoPickerModal
        isOpen={isLogoPickerOpen}
        onClose={() => setIsLogoPickerOpen(false)}
        currentCategory={storeConfig.category || 'food'}
        storeName={storeConfig.storeName || 'My Store'}
        tagline={storeConfig.description || 'Quality Store'}
        activeLogoUrl={storeConfig.logoUrl || ''}
        onSelectLogo={(url) => {
          setStoreConfig(prev => ({
            ...prev,
            logoUrl: url
          }));
        }}
      />
      {maximizedBannerUrl && (
        <div className="fixed inset-0 z-70 flex items-center justify-center p-3 sm:p-6 bg-black/90 backdrop-blur-md">
          <div className="relative w-full max-w-6xl max-h-[95vh] bg-slate-900 border border-slate-700 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
            <div className="p-4 px-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/95">
              <div className="flex items-center gap-2">
                <Maximize2 size={16} className="text-orange-400" />
                <span className="font-bold text-white text-sm">Store Banner — Full Size Maximized</span>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href={maximizedBannerUrl}
                  download="store-banner.jpg"
                  className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 border border-slate-700"
                >
                  <Download size={13} /> Download
                </a>
                <button
                  onClick={() => setMaximizedBannerUrl(null)}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto p-4 flex items-center justify-center bg-black/90">
              <img
                src={maximizedBannerUrl}
                alt="Full Banner"
                className="w-full h-auto max-h-[75vh] object-contain rounded-xl select-none shadow-2xl"
              />
            </div>
            <div className="p-3.5 px-6 border-t border-slate-800 bg-slate-900 flex items-center justify-between text-xs text-slate-400">
              <span>Full resolution 1200 × 450 px store banner</span>
              <button
                onClick={() => setMaximizedBannerUrl(null)}
                className="px-4 py-1.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default function SellerDashboardWithBoundary() {
  return (
    <SellerDashboardErrorBoundary>
      <SellerDashboard />
    </SellerDashboardErrorBoundary>
  );
}
