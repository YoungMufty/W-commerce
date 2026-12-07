import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, ShoppingBag, History, Heart, Store, MessageSquare, 
  RefreshCcw, Star, Truck, MapPin, Bell, HelpCircle, Menu, X, 
  ShieldCheck, CheckCircle2, User, Mail, Phone, CreditCard, Tag, ChevronRight, Pencil, Wallet
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useBuyerStore } from '../../store/buyerStore';
import { useSocket } from '../../hooks/useSocket';
import NotificationBell from '../../components/shared/NotificationBell';
import LeaveReviewModal from '../../components/buyer/LeaveReviewModal';
import AddAddressModal from '../../components/buyer/AddAddressModal';
import ContactSupportModal from '../../components/buyer/ContactSupportModal';
import PrintableReceiptModal from '../../components/buyer/PrintableReceiptModal';
import TrackingModal from '../../components/buyer/TrackingModal';
import LiveTrackOrderCard from '../../components/buyer/LiveTrackOrderCard';
import ProvideAddressModal from '../../components/buyer/Dashboard/ProvideAddressModal';
import BuyerDiscoveryShowcase from '../../components/buyer/Dashboard/BuyerDiscoveryShowcase';
import { showNotification } from '../../utils/notifications';
import SavedAddresses from '../../modules/buyer/SavedAddresses';
import { GoogleMapProvider } from '../../maps/GoogleMapProvider';
import { PLACEHOLDER_IMAGE, PLACEHOLDER_AVATAR, PLACEHOLDER_MAP } from '@/constants/placeholders';

const formatAddress = (addr) => {
  if (!addr) return 'N/A';
  if (typeof addr === 'string') {
    try {
      const parsed = JSON.parse(addr);
      return `${parsed.street ? parsed.street + ', ' : ''}${parsed.city || ''} ${parsed.country || ''}`.trim() || 'N/A';
    } catch(e) { return addr; }
  }
  return typeof addr === 'object' ? `${addr.street ? addr.street + ', ' : ''}${addr.city || ''} ${addr.country || ''}`.trim() || 'N/A' : 'N/A';
};

const BuyerDashboard = () => {
  const { user, isAuthenticated, isCheckingAuth, logout } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const fileInputRef = React.useRef(null);
  const { 
    orders, wishlist, savedShops, messages, disputes, notifications, profile,
    fetchOrders, fetchWishlist, fetchSavedShops, fetchMessages, fetchDisputes, fetchNotifications, fetchProfile, updateProfile, confirmReceipt, interactWithNotification, removeFromWishlist, addToCartFromWishlist, uploadPaymentProof
  } = useBuyerStore();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const [activeTab, setActiveTab] = useState(() => {
    const params = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '');
    const raw = params.get('tab');
    if (raw === 'orders') return 'active_orders';
    if (raw === 'profile') return 'addresses';
    if (raw === 'disputes' || raw === 'refunds') return 'support';
    if (raw) return raw;
    const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
    if (pathname.includes('/orders')) return 'active_orders';
    if (pathname.includes('/tracking')) return 'tracking';
    if (pathname.includes('/history')) return 'history';
    if (pathname.includes('/disputes')) return 'support';
    if (pathname.includes('/wishlist')) return 'wishlist';
    if (pathname.includes('/notifications')) return 'notifications';
    if (pathname.includes('/profile')) return 'addresses';
    return 'overview';
  });

  const handleTabChange = (newTab) => {
    if (!newTab) return;
    setActiveTab(newTab);
    navigate(`/buyer/dashboard?tab=${newTab}`, { replace: true });
  };

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const rawTab = searchParams.get('tab');
    let tab = rawTab === 'orders' ? 'active_orders' : rawTab;
    if (rawTab === 'profile') tab = 'addresses';
    if (rawTab === 'disputes' || rawTab === 'refunds') tab = 'support';
    if (!tab && (location.pathname.includes('/orders') || location.pathname === '/buyer/orders')) {
      tab = 'active_orders';
    } else if (!tab && location.pathname.includes('/tracking')) {
      tab = 'tracking';
    } else if (!tab && location.pathname.includes('/history')) {
      tab = 'history';
    } else if (!tab && location.pathname.includes('/disputes')) {
      tab = 'support';
    } else if (!tab && location.pathname.includes('/profile')) {
      tab = 'addresses';
    }
    if (tab) {
      setActiveTab(tab);
    }
    
    const action = searchParams.get('action');
    const actionOrderId = searchParams.get('orderId');
    if (action === 'provide_address' && actionOrderId) {
      setProvideAddressOrderId(actionOrderId);
    }
  }, [location.search, location.pathname]);

  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [isAddAddressModalOpen, setIsAddAddressModalOpen] = useState(false);
  const [isContactSupportModalOpen, setIsContactSupportModalOpen] = useState(false);
  const [selectedReviewOrder, setSelectedReviewOrder] = useState(null);
  const [trackingOrderId, setTrackingOrderId] = useState(null);
  const [selectedTrackingTabOrderId, setSelectedTrackingTabOrderId] = useState(null);
  const [isTrackingModalOpen, setIsTrackingModalOpen] = useState(false);
  const [isConfirmingReceipt, setIsConfirmingReceipt] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [editProfileData, setEditProfileData] = useState({ fullName: '', phone: '' });
  const [selectedReceiptOrder, setSelectedReceiptOrder] = useState(null);
  const [provideAddressOrderId, setProvideAddressOrderId] = useState(null);

  // Missing Notifications Interactive State
  const [interactingNotifId, setInteractingNotifId] = useState(null);
  const [notifReply, setNotifReply] = useState('');
  const [notifRating, setNotifRating] = useState(0);

  const handleInteractSubmit = async (notifId) => {
    try {
      await interactWithNotification(notifId, { rating: notifRating, reply: notifReply });
      setInteractingNotifId(null);
    } catch (error) {
      console.error('Failed to save interaction', error);
      toast('Failed to save interaction');
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'active_orders', label: 'Active Orders', icon: ShoppingBag },
    { id: 'tracking', label: 'Delivery Tracking', icon: Truck },
    { id: 'history', label: 'Order History & Receipts', icon: History },
    { id: 'saved_shops', label: 'Saved Shops', icon: Store },
    { id: 'wishlist', label: 'Wishlist', icon: Heart },
    { id: 'addresses', label: 'Profile & Addresses', icon: MapPin },
    { id: 'messages', label: 'Messages', icon: MessageSquare },
    { id: 'notifications', label: 'Notifications', icon: Bell },
    { id: 'support', label: 'Support & Help', icon: HelpCircle }
  ];

  const [isLoading, setIsLoading] = useState(true);
  const [stats, setStats] = useState({
    activeOrders: 0,
    totalSpent: 0,
    savedItems: 0,
    completedOrders: 0,
  });

  // Real-time socket events - refresh data when backend emits cross-user events
  const socketEvents = React.useMemo(() => ({
    'order:updated':          () => fetchOrders(),
    'order:tracking_updated': (payload) => {
      fetchOrders();
      fetchNotifications();
      if (payload?.trackingInfo?.headline) {
        toast.success(`📦 ${payload.trackingInfo.headline}`, { id: `track-${payload.orderId || 'live'}` });
      }
    },
    'order:shipped':          () => { fetchOrders(); fetchNotifications(); },
    'order:delivered':        () => { fetchOrders(); fetchNotifications(); },
    'dispute:resolved':       () => { fetchDisputes(); fetchNotifications(); },
    'new_notification':       () => fetchNotifications(),
    'notification':           () => fetchNotifications(),
    'live_activity':          () => {},
  }), [fetchOrders, fetchNotifications, fetchDisputes]);
  useSocket(socketEvents);

  useEffect(() => {
    if (isCheckingAuth) return;
    if (!isAuthenticated) {
      setIsLoading(false);
      return;
    }
    const initData = async () => {
      setIsLoading(true);
      try {
        await Promise.all([
          fetchProfile(),
          fetchOrders(),
          fetchWishlist(),
          fetchSavedShops(),
          fetchMessages(),
          fetchDisputes(),
          fetchNotifications()
        ]);
      } catch (e) {
        toast.error('Failed to load dashboard data');
      } finally {
        setIsLoading(false);
      }
    };
    initData();
  }, [isAuthenticated, isCheckingAuth]);

  React.useEffect(() => {
    let active = 0;
    let spent = 0;
    let completed = 0;
    
    if (orders && orders.length > 0) {
      orders.forEach(order => {
        if (['PENDING', 'AWAITING_DIRECT_PAYMENT', 'AWAITING_TRANSFER', 'PENDING_VERIFICATION', 'PAYMENT_SUBMITTED', 'PROOF_SUBMITTED', 'PAID', 'ACCEPTED', 'PREPARING', 'COOKING', 'PACKED', 'CONFIRMED', 'AWAITING_COURIER', 'PICKUP', 'SHIPPED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'HANDED_TO_COURIER'].includes(order.status)) {
          active += 1;
        }
        if (order.status === 'DELIVERED' || order.status === 'COMPLETED') {
          spent += parseFloat(order.totalAmount || 0);
          completed += 1;
        }
      });
    }

    setStats({
      activeOrders: active,
      totalSpent: spent,
      savedItems: wishlist?.length || 0,
      completedOrders: completed
    });
  }, [orders, wishlist]);

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6 animate-fade-in">
            <BuyerDiscoveryShowcase
              user={user}
              profile={profile}
              unreadNotifications={notifications?.filter((n) => !n.isRead && !n.read)?.length || 0}
              onOpenNotifications={() => handleTabChange('notifications')}
              onOpenMenu={() => {
                if (typeof window !== 'undefined' && window.innerWidth < 1024) {
                  setIsSidebarOpen(true);
                } else {
                  handleTabChange('active_orders');
                }
              }}
            />

            <h2 className="text-2xl sm:text-3xl font-black pt-1">Buyer Overview</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { title: 'Active Orders', value: stats.activeOrders.toString(), color: 'text-[var(--text-main)]' },
                { title: 'Total Spent', value: `NGN ${stats.totalSpent.toFixed(2)}`, color: 'text-lime-700' },
                { title: 'Saved Items', value: stats.savedItems.toString(), color: 'text-yellow-500' },
                { title: 'Completed Orders', value: stats.completedOrders.toString(), color: 'text-lime-500' }
              ].map((stat, i) => (
                <div key={i} className="neu-card p-6 flex flex-col items-center text-center justify-center">
                  <h3 className="text-[11px] font-black tracking-widest uppercase text-[var(--text-muted)] mb-2">{stat.title}</h3>
                  <p className={`text-3xl font-black ${stat.color}`}>{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
               {/* Live Delivery Tracking Widget */}
               {(() => {
                  const activeDeliveryOrder = orders?.find(o => ['ACCEPTED', 'PREPARING', 'COOKING', 'PACKED', 'PICKUP', 'SHIPPED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'HANDED_TO_COURIER', 'DELIVERED'].includes(o.status));
                  return activeDeliveryOrder ? (
                    <LiveTrackOrderCard
                      order={activeDeliveryOrder}
                      compact={true}
                      onConfirmReceipt={async (id) => {
                        setIsConfirmingReceipt(true);
                        const ok = await confirmReceipt(id);
                        setIsConfirmingReceipt(false);
                        if (ok) {
                          toast.success('Order receipt confirmed!');
                          fetchOrders();
                        }
                      }}
                      isConfirming={isConfirmingReceipt}
                      onContactRider={() => handleTabChange('messages')}
                      onOpenPayAI={() => navigate(`/payai?tab=tracking&orderId=${activeDeliveryOrder.id}`)}
                    />
                  ) : (
                    <div className="neu-panel p-6 flex flex-col min-h-[380px]">
                      <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-black">Delivery Tracking</h3>
                        <span className="text-xs font-bold text-[var(--text-muted)] uppercase tracking-wider">Live Radar</span>
                      </div>
                      <div className="flex-1 flex flex-col items-center justify-center text-center p-6 border border-dashed border-[var(--border-color)] rounded-2xl">
                        <Truck size={40} className="text-[#e91e63] opacity-60 mb-3" />
                        <p className="font-bold text-base text-[var(--text-main)]">No Active Deliveries</p>
                        <p className="text-xs text-[var(--text-muted)] mt-1 max-w-xs">When you place an order, your live route map, ETA, and delivery rider status will appear here.</p>
                      </div>
                    </div>
                  );
               })()}

               {/* Profile & My Account Quick Hub + Recent Orders */}
               <div className="space-y-6">
                 <div className="bg-white dark:bg-[#14171c] p-5 sm:p-6 rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-sm">
                   <div className="flex items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-100 dark:border-white/10">
                     <div className="flex items-center gap-3.5 min-w-0">
                       <div className="w-13 h-13 rounded-full overflow-hidden border-2 border-rose-200 bg-slate-100 shrink-0 flex items-center justify-center font-black text-lg text-[#e91e63]">
                         {profile?.avatarUrl ? (
                           <img src={profile.avatarUrl} alt="Profile" className="w-full h-full object-cover" />
                         ) : (
                           profile?.firstName?.[0] || user?.name?.[0] || 'B'
                         )}
                       </div>
                       <div className="min-w-0">
                         <h3 className="font-black text-base text-slate-900 dark:text-white truncate">
                           {profile?.firstName ? `${profile.firstName} ${profile.lastName || ''}`.trim() : (user?.name || 'Verified Buyer')}
                         </h3>
                         <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                           <span className="text-xs font-bold text-slate-700 dark:text-zinc-300 flex items-center gap-1">
                             <Wallet size={12} className="text-[#e91e63]" /> ₦{stats.totalSpent.toLocaleString()} Spend
                           </span>
                           <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/10 text-[10px] font-bold text-slate-500 dark:text-zinc-400">
                             @{profile?.username || user?.username || 'buyer'}
                           </span>
                         </div>
                       </div>
                     </div>
                     <button
                       type="button"
                       onClick={() => {
                         setEditProfileData({
                           fullName: profile?.firstName ? `${profile.firstName} ${profile.lastName || ''}`.trim() : (user?.name || ''),
                           phone: profile?.phoneNumber || profile?.phone || ''
                         });
                         setIsEditProfileOpen(true);
                       }}
                       className="w-9 h-9 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center text-slate-600 dark:text-zinc-300 hover:bg-rose-50 hover:text-[#e91e63] transition-colors cursor-pointer shrink-0"
                       title="Edit Profile"
                     >
                       <Pencil size={14} />
                     </button>
                   </div>

                   <p className="text-xs font-black uppercase tracking-wider text-slate-400 mb-3">My Account</p>
                   <div className="divide-y divide-slate-100 dark:divide-white/5">
                     {[
                       { label: 'Manage Address', icon: MapPin, onClick: () => handleTabChange('addresses') },
                       { label: 'Payment', icon: CreditCard, onClick: () => handleTabChange('history') },
                       { label: 'Orders', icon: ShoppingBag, onClick: () => handleTabChange('active_orders') },
                       { label: 'Offer', icon: Tag, onClick: () => navigate('/deals') },
                       { label: 'Help Center', icon: Phone, onClick: () => handleTabChange('support') }
                     ].map((item) => (
                       <button
                         key={item.label}
                         type="button"
                         onClick={item.onClick}
                         className="w-full py-2.5 flex items-center justify-between gap-3 group cursor-pointer hover:bg-slate-50/80 dark:hover:bg-white/5 px-2 -mx-2 rounded-xl transition-colors"
                       >
                         <div className="flex items-center gap-3">
                           <div className="w-8 h-8 rounded-full bg-rose-50 dark:bg-rose-500/15 text-[#e91e63] dark:text-rose-400 flex items-center justify-center">
                             <item.icon size={15} />
                           </div>
                           <span className="text-sm font-bold text-slate-800 dark:text-zinc-200">{item.label}</span>
                         </div>
                         <ChevronRight size={16} className="text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                       </button>
                     ))}
                   </div>
                 </div>

                 {/* Recent Orders Compact Widget */}
                 <div className="neu-panel p-5 flex flex-col">
                    <div className="flex justify-between items-center mb-4">
                       <h3 className="text-lg font-black">Recent Orders</h3>
                       <button className="text-xs font-bold text-[#e91e63] uppercase tracking-wider hover:underline cursor-pointer" onClick={() => handleTabChange('active_orders')}>View All</button>
                    </div>
                    <div className="space-y-3">
                       {orders.filter(o => o.status !== 'CART').slice(0, 3).map(order => (
                          <div key={order.id} onClick={() => { setTrackingOrderId(order.id); setIsTrackingModalOpen(true); }} className="flex gap-3 p-2.5 rounded-xl hover:bg-[var(--bg-secondary)] transition-colors border border-transparent hover:border-[var(--border-color)] cursor-pointer">
                             <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden shrink-0 border border-[var(--border-color)]">
                                <img src={order.items?.[0]?.product?.images?.[0]?.url || order.items?.[0]?.product?.images?.[0] || PLACEHOLDER_IMAGE} className="w-full h-full object-cover" alt="item" />
                             </div>
                             <div className="flex-1 min-w-0 flex flex-col justify-center">
                                <p className="font-bold text-sm line-clamp-1">{order.items?.[0]?.product?.title || 'Marketplace Order'}</p>
                                <p className="text-[11px] text-[var(--text-muted)] mt-0.5">#{order.id.slice(0,8).toUpperCase()} • {order.trackingInfo?.headline || order.status}</p>
                             </div>
                             <div className="flex flex-col justify-center items-end shrink-0">
                                <p className="font-bold text-sm">₦{parseFloat(order.totalAmount || 0).toLocaleString()}</p>
                                <span className="text-[10px] font-bold mt-1 px-2 py-0.5 bg-rose-50 text-[#e91e63] rounded-full">{order.status?.replace(/_/g, ' ')}</span>
                             </div>
                          </div>
                       ))}
                       {orders.length === 0 && (
                          <div className="flex flex-col items-center justify-center py-6 text-[var(--text-muted)]">
                             <ShoppingBag size={28} className="mb-2 opacity-20" />
                             <p className="text-xs font-bold">No recent orders</p>
                          </div>
                       )}
                    </div>
                 </div>
               </div>
            </div>
          </div>
        );

      case 'active_orders':
        return (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-2xl font-bold mb-6">Active Orders</h2>
            {orders && orders.filter(o => ['PENDING', 'AWAITING_DIRECT_PAYMENT', 'AWAITING_TRANSFER', 'PENDING_VERIFICATION', 'PAYMENT_SUBMITTED', 'PROOF_SUBMITTED', 'PAID', 'ACCEPTED', 'PREPARING', 'COOKING', 'PACKED', 'CONFIRMED', 'AWAITING_COURIER', 'PICKUP', 'SHIPPED', 'HANDED_TO_COURIER', 'IN_TRANSIT', 'OUT_FOR_DELIVERY'].includes(o.status)).length > 0 ? (
              <div className="space-y-4">
                {orders.filter(o => ['PENDING', 'AWAITING_DIRECT_PAYMENT', 'AWAITING_TRANSFER', 'PENDING_VERIFICATION', 'PAYMENT_SUBMITTED', 'PROOF_SUBMITTED', 'PAID', 'ACCEPTED', 'PREPARING', 'COOKING', 'PACKED', 'CONFIRMED', 'AWAITING_COURIER', 'PICKUP', 'SHIPPED', 'HANDED_TO_COURIER', 'IN_TRANSIT', 'OUT_FOR_DELIVERY'].includes(o.status)).map(order => (
                  <div key={order.id} className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md p-6 sm:p-8 rounded-2xl border border-[var(--border-color)] transition-all duration-300 hover:-translate-y-1 hover:shadow-xl group">
                    <div className="flex justify-between items-center mb-4 border-b border-[var(--border-color)] pb-4 gap-3 flex-wrap">
                      <div>
                         <span className="text-[var(--accent-gray)] font-bold text-lg">Order #{order.id.slice(0,8).toUpperCase()}</span>
                         <p className="text-sm text-[var(--text-muted)] mt-1">{new Date(order.createdAt).toLocaleDateString()}</p>
                      </div>
                      <span className="px-4 py-2 bg-rose-50 dark:bg-rose-500/15 text-[#e91e63] dark:text-rose-400 text-xs rounded-full border border-rose-200 dark:border-rose-500/30 font-sans font-black tracking-wider uppercase">{order.trackingInfo?.headline || order.status?.replace(/_/g, ' ')}</span>
                    </div>
                    <div className="flex flex-col md:flex-row gap-6">
                       {order.items?.map(item => (
                         <div key={item.id} className="flex gap-6">
                            <div className="w-28 h-28 sm:w-32 sm:h-32 aspect-square bg-white rounded-xl overflow-hidden border border-[var(--border-color)] flex-shrink-0">
                               <img src={item.product?.images?.[0]?.url || item.product?.images?.[0] || PLACEHOLDER_IMAGE} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="product" />
                            </div>
                            <div>
                               <p className="font-bold text-lg line-clamp-1">{item.product?.title}</p>
                               <p className="text-[var(--text-muted)] mt-1">Qty: {item.quantity} x ₦{item.priceAtTime || item.price}</p>
                               {item.variantOptions && <p className="text-sm text-gray-700 mt-1">{item.variantOptions}</p>}
                               {(item.product?.store?.location || item.product?.store?.country) && (
                                 <p className="text-sm text-[var(--accent-gray)] mt-2 flex flex-wrap items-center gap-1 font-bold">
                                    <MapPin size={14} /> 
                                    Seller Address: {item.product.store.location || item.product.store.country} 
                                    <span className="mx-2 text-gray-600">|</span> 
                                    Buyer Address: {formatAddress(order.shippingAddress)}
                                 </p>
                               )}
                            </div>
                         </div>
                       ))}
                    </div>
                    {/* Compact Live Tracking Status Strip */}
                    {order.trackingInfo && (
                      <div className="mt-5 p-3.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200/70 dark:border-white/10">
                        <div className="flex items-center justify-between text-xs font-bold mb-1.5">
                          <span className="text-slate-700 dark:text-zinc-200">
                            {order.trackingInfo.headline} {order.trackingInfo.riderName ? `• Rider: ${order.trackingInfo.riderName}` : ''}
                          </span>
                          <span className="text-[#e91e63]">
                            {order.trackingInfo.etaText && order.trackingInfo.etaText !== 'Updating soon' ? `Arriving at: ${order.trackingInfo.etaText}` : `${order.trackingInfo.progressPercent || 15}%`}
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-200 dark:bg-white/10 rounded-full overflow-hidden">
                          <div className="h-full bg-[#e91e63] rounded-full transition-all duration-500" style={{ width: `${order.trackingInfo.progressPercent || 15}%` }} />
                        </div>
                      </div>
                    )}
                    <div className="mt-6 pt-4 border-t border-[var(--border-color)] flex flex-wrap justify-between items-center gap-4">
                       <div className="flex gap-4 items-center">
                         <div className="flex flex-col">
                           <p className="text-[var(--text-muted)] text-xs">Total Amount</p>
                           <p className="text-xl font-extrabold text-[var(--text-main)]"> ₦{parseFloat(order.totalAmount || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                         </div>
                         {(order.paymentStatus === 'PAID' || ['PAID', 'ACCEPTED', 'PREPARING', 'COOKING', 'PACKED', 'PICKUP', 'SHIPPED', 'DELIVERED', 'COMPLETED'].includes(order.status)) && (
                            <button 
                              onClick={() => setSelectedReceiptOrder(order)}
                              className="px-5 py-2.5 min-h-[40px] bg-white dark:bg-zinc-800 border border-[var(--border-color)] text-[var(--text-main)] text-sm font-bold rounded-xl shadow-sm hover:opacity-90 flex items-center gap-2 cursor-pointer"
                            >
                              View Receipt
                            </button>
                         )}
                       </div>
                       <div className="flex items-center gap-3 flex-wrap">
                         <button 
                           onClick={() => {
                             setTrackingOrderId(order.id);
                             setIsTrackingModalOpen(true);
                           }}
                           className="px-5 py-2.5 min-h-[40px] bg-rose-50 dark:bg-rose-500/15 border border-rose-200 dark:border-rose-500/30 text-[#e91e63] dark:text-rose-400 font-extrabold rounded-xl hover:bg-rose-100 transition-colors text-sm flex items-center gap-2 cursor-pointer"
                         >
                           <Truck size={15} />
                           Track Order
                         </button>
                         {['PICKUP', 'SHIPPED', 'IN_TRANSIT', 'OUT_FOR_DELIVERY', 'DELIVERED', 'HANDED_TO_COURIER'].includes(order.status) && (
                           <button 
                             onClick={async () => {
                               const ok = await confirmReceipt(order.id);
                               if (ok) {
                                 toast.success('Order receipt confirmed!');
                                 fetchOrders();
                               }
                             }}
                             className="px-5 py-2.5 min-h-[40px] bg-[#e91e63] hover:bg-[#d81b60] text-white font-bold rounded-xl shadow-md shadow-rose-500/20 transition-all text-sm cursor-pointer"
                           >
                             Order Received
                           </button>
                         )}
                         {order.paymentStatus === 'AWAITING_PROOF' && (
                           <div>
                             <input 
                               type="file" 
                               ref={fileInputRef} 
                               className="hidden" 
                               accept="image/*,application/pdf"
                               onChange={async (e) => {
                                 const file = e.target.files[0];
                                 if (file) {
                                   const success = await uploadPaymentProof(order.id, file);
                                   if (success) {
                                     showNotification('Payment proof uploaded successfully!', 'success');
                                   } else {
                                     showNotification('Failed to upload proof.', 'error');
                                   }
                                 }
                               }} 
                             />
                             <button 
                               onClick={() => fileInputRef.current?.click()}
                               className="px-5 py-2.5 min-h-[40px] bg-lime-500 text-black font-bold rounded-lg hover:bg-lime-500 transition-colors text-sm cursor-pointer"
                             >
                               Upload Proof
                             </button>
                           </div>
                         )}
                         {order.paymentStatus === 'PROOF_SUBMITTED' && (
                           <span className="text-sm text-yellow-500 font-bold">Proof Submitted, Awaiting Approval</span>
                         )}
                         <button
                           onClick={() => setIsContactSupportModalOpen(true)}
                           className="px-3 py-2 text-xs font-semibold text-[var(--text-muted)] hover:text-black transition-colors"
                         >
                           Need Help?
                         </button>
                       </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="premium-glass p-16 rounded-xl border border-[var(--border-color)] flex flex-col items-center justify-center text-center">
                <div className="w-20 h-20 bg-[var(--bg-tertiary)] rounded-full flex items-center justify-center mb-6 border border-[var(--border-color)]">
                  <ShoppingBag size={40} className="text-[var(--text-muted)]" />
                </div>
                <h3 className="text-2xl font-bold text-black mb-3">No Active Orders</h3>
                <p className="text-[var(--text-muted)] max-w-md">You don't have any orders currently being processed or shipped. Browse the marketplace to find amazing deals!</p>
              </div>
            )}
          </div>
        );

      case 'tracking': {
        const trackableOrders = orders?.filter(o => o.status !== 'CART' && o.status !== 'CANCELLED') || [];
        const selectedOrder =
          trackableOrders.find(o => o.id === selectedTrackingTabOrderId) ||
          trackableOrders.find(o => ['OUT_FOR_DELIVERY', 'SHIPPED', 'IN_TRANSIT', 'HANDED_TO_COURIER', 'PICKUP', 'PREPARING', 'COOKING', 'PACKED', 'ACCEPTED', 'DELIVERED'].includes(o.status)) ||
          trackableOrders[0];

        return (
          <div className="space-y-6 animate-fade-in flex flex-col">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl sm:text-3xl font-black tracking-tight">Track Order</h2>
                <p className="text-xs text-[var(--text-muted)] mt-0.5">Live real-time order progress updated directly by your seller.</p>
              </div>
              {trackableOrders.length > 1 && (
                <select
                  value={selectedOrder?.id || ''}
                  onChange={(e) => setSelectedTrackingTabOrderId(e.target.value)}
                  className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#14171c] border border-[var(--border-color)] text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#e91e63]"
                >
                  {trackableOrders.map(o => (
                    <option key={o.id} value={o.id}>
                      Order #{o.id.slice(0, 8).toUpperCase()} — {o.items?.[0]?.product?.title || o.status}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {selectedOrder ? (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7">
                  <LiveTrackOrderCard
                    order={selectedOrder}
                    onConfirmReceipt={async (id) => {
                      setIsConfirmingReceipt(true);
                      const ok = await confirmReceipt(id);
                      setIsConfirmingReceipt(false);
                      if (ok) {
                        toast.success('Order receipt confirmed! Thank you.');
                        fetchOrders();
                      }
                    }}
                    isConfirming={isConfirmingReceipt}
                    onContactRider={() => handleTabChange('messages')}
                    onOpenPayAI={() => navigate(`/payai?tab=tracking&orderId=${selectedOrder.id}`)}
                  />
                </div>

                {/* Order Summary & Destination Side Card */}
                <div className="lg:col-span-5 space-y-4">
                  <div className="bg-white dark:bg-[#14171c] rounded-3xl p-5 border border-slate-200/80 dark:border-white/10 shadow-sm space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 dark:border-white/10 pb-3">
                      <span className="text-xs font-black uppercase tracking-wider text-slate-400">Order Summary</span>
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        ₦{parseFloat(selectedOrder.totalAmount || 0).toLocaleString()}
                      </span>
                    </div>
                    <div className="space-y-3">
                      {selectedOrder.items?.map((item, idx) => (
                        <div key={item.id || idx} className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 dark:border-white/10 shrink-0">
                            <img
                              src={item.product?.images?.[0]?.url || item.product?.images?.[0] || PLACEHOLDER_IMAGE}
                              alt={item.product?.title || 'Product'}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{item.product?.title || 'Marketplace Item'}</p>
                            <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="pt-3 border-t border-slate-100 dark:border-white/10 text-xs space-y-1.5">
                      <p className="font-bold text-slate-500 uppercase tracking-wider text-[10px]">Delivery Destination</p>
                      <p className="font-semibold text-slate-800 dark:text-zinc-200 flex items-start gap-1.5">
                        <MapPin size={14} className="text-[#e91e63] shrink-0 mt-0.5" />
                        <span>{formatAddress(selectedOrder.shippingAddress)}</span>
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="neu-panel p-16 rounded-3xl flex flex-col items-center justify-center text-center flex-1">
                <Truck size={48} className="text-[#e91e63] opacity-50 mb-4" />
                <h3 className="text-2xl font-bold text-[var(--text-main)] mb-2">No Recent Orders</h3>
                <p className="text-[var(--text-muted)] font-medium max-w-sm">When you place an order, the live map tracking and delivery route will appear here.</p>
              </div>
            )}
          </div>
        );
      }

      case 'history':
        return (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-2xl font-bold mb-6">Order History & Receipts</h2>
            {isLoading ? (
              <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="premium-glass p-6 rounded-xl border border-[var(--border-color)] animate-pulse flex gap-4">
                     <div className="w-16 h-16 bg-gray-300 dark:bg-zinc-700 rounded-lg"></div>
                     <div className="flex-1 space-y-2 py-1">
                        <div className="h-4 bg-gray-300 dark:bg-zinc-700 rounded w-3/4"></div>
                        <div className="h-4 bg-gray-300 dark:bg-zinc-700 rounded w-1/4"></div>
                     </div>
                  </div>
                ))}
              </div>
            ) : orders && orders.filter(o => ['DELIVERED', 'COMPLETED', 'CANCELLED', 'REFUNDED', 'REJECTED'].includes(o.status)).length > 0 ? (
              <div className="space-y-4">
                {orders.filter(o => ['DELIVERED', 'COMPLETED', 'CANCELLED', 'REFUNDED', 'REJECTED'].includes(o.status)).map(order => (
                  <div key={order.id} className="premium-glass p-6 rounded-xl border border-[var(--border-color)] opacity-85 hover:opacity-100 transition-all">
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <span className="text-black font-bold text-lg">Order #{order.id.slice(0,8).toUpperCase()}</span>
                        <p className="text-xs text-[var(--text-muted)] mt-0.5">{new Date(order.createdAt).toLocaleDateString()}</p>
                      </div>
                      <span className="px-3 py-1 bg-[var(--bg-tertiary)] text-[var(--text-muted)] text-sm rounded-full border border-[var(--border-color)] font-bold">{order.status}</span>
                    </div>
                    <div className="flex gap-4 items-center">
                       <div className="w-16 h-16 bg-white rounded-lg overflow-hidden border border-[var(--border-color)] shrink-0">
                          <img src={order.items?.[0]?.product?.images?.[0]?.url || order.items?.[0]?.product?.images?.[0] || PLACEHOLDER_IMAGE} className="w-full h-full object-cover" alt="product" />
                       </div>
                       <div className="flex-1">
                         <p className="font-bold text-[var(--text-main)] line-clamp-1">{order.items?.[0]?.product?.title || 'Unknown Product'}</p>
                         <p className="text-sm font-bold mt-1 text-black">Total: NGN {parseFloat(order.totalAmount || 0).toFixed(2)}</p>
                       </div>
                    </div>
                    <div className="mt-4 pt-4 border-t border-[var(--border-color)] flex justify-end items-center gap-3">
                       <button
                         onClick={() => setSelectedReceiptOrder(order)}
                         className="px-4 py-2 min-h-[40px] bg-white dark:bg-zinc-800 border border-[var(--border-color)] text-[var(--text-main)] text-sm font-bold rounded-lg hover:bg-gray-50 flex items-center gap-2 cursor-pointer"
                       >
                         View Receipt
                       </button>
                       {['DELIVERED', 'COMPLETED'].includes(order.status) && (
                         <button
                           onClick={() => { setSelectedReviewOrder(order); setIsReviewModalOpen(true); }}
                           className="px-4 py-2 min-h-[40px] bg-[var(--bg-tertiary)] border border-[var(--border-color)] rounded-lg hover:border-yellow-500 hover:text-yellow-500 transition-all text-sm font-bold flex items-center gap-2 cursor-pointer"
                         >
                           <Star size={14} /> Leave Review
                         </button>
                       )}
                       <button
                         onClick={() => setIsContactSupportModalOpen(true)}
                         className="px-3 py-2 text-xs font-semibold text-[var(--text-muted)] hover:text-black transition-colors"
                       >
                         Need Help?
                       </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="premium-glass p-16 rounded-xl border border-[var(--border-color)] flex flex-col items-center justify-center text-center">
                <History size={40} className="text-[var(--text-muted)] mb-4" />
                <h3 className="text-2xl font-bold text-black mb-2">No Past Orders</h3>
                <p className="text-[var(--text-muted)]">Past orders and digital receipts will appear here once they are delivered or completed.</p>
              </div>
            )}
          </div>
        );

      case 'saved_shops':
        return (
          <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">Saved Shops</h2>
              <span className="text-sm text-[var(--text-muted)]">{savedShops?.length || 0} shop{savedShops?.length !== 1 ? 's' : ''} saved</span>
            </div>
            {savedShops && savedShops.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {savedShops.map(shop => (
                  <div key={shop.id} className="premium-glass p-6 rounded-xl border border-[var(--border-color)] hover:border-[var(--accent-gray)] transition-all flex flex-col items-center text-center group">
                    <div className="w-24 h-24 bg-white rounded-full overflow-hidden border-2 border-[var(--accent-gray)] mb-4 shadow-[0_0_15px_var(--accent-gray-dim)] group-hover:shadow-[0_0_25px_var(--accent-gray)] transition-shadow">
                       <img src={shop.avatar || PLACEHOLDER_AVATAR} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt="store" />
                    </div>
                    <h3 className="font-bold text-lg text-black mb-1">{shop.name || 'Store Name'}</h3>
                    <p className="text-xs text-[var(--accent-gray)] mb-1">Category: {shop.category}</p>
                    <p className="text-sm text-[var(--text-muted)] mb-4">Location: {shop.location}</p>
                    <button
                      onClick={() => navigate(`/store/${shop.slug || shop.storeId}`)}
                      className="px-6 py-2 bg-[var(--accent-gray)] text-black font-bold rounded-lg hover:brightness-110 transition-all w-full cursor-pointer"
                    >
                       Visit Shop
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="premium-glass p-16 rounded-xl border border-[var(--border-color)] flex flex-col items-center justify-center text-center">
                <Store size={40} className="text-[var(--text-muted)] mb-4" />
                <h3 className="text-xl font-bold text-black mb-2">No Saved Shops</h3>
                <p className="text-[var(--text-muted)]">When you follow a seller, their shop will appear here.</p>
                <button onClick={() => navigate('/sellers')} className="mt-6 px-6 py-3 bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-black font-bold rounded-lg hover:border-[var(--accent-gray)] transition-all cursor-pointer">
                  Explore Sellers
                </button>
              </div>
            )}
          </div>
        );

      case 'wishlist':
        return (
          <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">My Wishlist</h2>
              <span className="text-sm text-[var(--text-muted)]">{wishlist?.length || 0} item{wishlist?.length !== 1 ? 's' : ''}</span>
            </div>
            {wishlist && Array.isArray(wishlist) && wishlist.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {wishlist.map(item => {
                  if (!item || !item.product) return null;
                  const productId = item.productId || item.product?.id;
                  return (
                    <div key={item.id || productId} className="bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md rounded-2xl border border-[var(--border-color)] overflow-hidden group hover:shadow-xl transition-all duration-300 hover:-translate-y-1">
                      <div className="aspect-[4/3] w-full relative bg-white border-b border-[var(--border-color)] overflow-hidden">
                        <img src={item.product?.images?.[0]?.url || item.product?.images?.[0] || PLACEHOLDER_IMAGE} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" alt="product" />
                        <button
                          onClick={() => removeFromWishlist(productId)}
                          title="Remove from wishlist"
                          className="absolute top-3 right-3 bg-white/60 p-2 rounded-full backdrop-blur-md text-[var(--accent-gray)] hover:bg-gray-500/30 transition-colors cursor-pointer"
                        >
                          <Heart size={20} fill="currentColor" />
                        </button>
                        {item.product?.store?.storeName && (
                          <div className="absolute bottom-3 left-3 bg-white/60 px-2 py-1 rounded-full backdrop-blur-md">
                            <p className="text-xs text-gray-800">{item.product.store.storeName}</p>
                          </div>
                        )}
                      </div>
                      <div className="p-5">
                        <h3 className="font-sans font-bold tracking-tight text-xl mb-1 line-clamp-1">{item.product?.title}</h3>
                        <p className="font-sans text-3xl font-black tracking-tight text-[var(--text-main)] mb-6"> NGN {parseFloat(item.product?.price || 0).toFixed(2)}</p>
                        <button
                          onClick={() => addToCartFromWishlist(productId)}
                          className="w-full py-3 bg-[var(--accent-gray)] text-black font-bold rounded-lg hover:brightness-110 transition-all flex items-center justify-center gap-2 cursor-pointer"
                        >
                          <ShoppingBag size={18} /> Add to Cart
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="premium-glass p-16 rounded-xl border border-[var(--border-color)] flex flex-col items-center justify-center text-center">
                <div className="w-20 h-20 bg-[var(--bg-tertiary)] rounded-full flex items-center justify-center mb-6 border border-[var(--border-color)]">
                  <Heart size={40} className="text-[var(--text-muted)]" />
                </div>
                <h3 className="text-2xl font-bold text-black mb-3">Your Wishlist is Empty</h3>
                <p className="text-[var(--text-muted)] max-w-md">Save items you like to your wishlist so you can easily find them later when you're ready to buy.</p>
                <button onClick={() => navigate('/shop')} className="mt-6 px-6 py-3 bg-[var(--accent-gray)] text-black font-bold rounded-lg hover:brightness-110 transition-all cursor-pointer">
                  Browse Products
                </button>
              </div>
            )}
          </div>
        );

      case 'addresses':
      case 'profile':
        return (
          <div className="space-y-8 animate-fade-in">
            {/* Profile & My Account Card matching reference layout */}
            <div className="bg-white dark:bg-[#14171c] p-6 rounded-3xl border border-slate-200/80 dark:border-white/10 shadow-sm">
              <div className="flex items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-white/10">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-rose-200 bg-slate-100 flex items-center justify-center font-black text-2xl text-[#e91e63] shrink-0">
                    {profile?.avatarUrl ? (
                      <img src={profile.avatarUrl} alt="Profile" className="w-full h-full object-cover" />
                    ) : (
                      profile?.firstName?.[0] || user?.name?.[0] || 'B'
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-black text-xl text-slate-900 dark:text-white truncate">
                        {profile?.firstName ? `${profile.firstName} ${profile.lastName || ''}`.trim() : (user?.name || 'Verified Buyer')}
                      </h3>
                      <span className="px-2.5 py-0.5 bg-rose-50 dark:bg-rose-500/15 text-[#e91e63] border border-rose-200 dark:border-rose-500/30 text-[11px] font-bold rounded-full flex items-center gap-1">
                        <ShieldCheck size={12} /> Verified
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-muted)] mt-1">
                      <span className="font-bold text-slate-700 dark:text-zinc-200 flex items-center gap-1">
                        <Wallet size={13} className="text-[#e91e63]" /> ₦{stats.totalSpent.toLocaleString()} Spend
                      </span>
                      <span className="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-white/10 text-[11px] font-semibold">
                        @{profile?.username || user?.username || 'member'}
                      </span>
                      <span className="flex items-center gap-1"><Mail size={12} /> {profile?.email || user?.email || 'N/A'}</span>
                      {(profile?.phoneNumber || profile?.phone) && (
                        <span className="flex items-center gap-1"><Phone size={12} /> {profile.phoneNumber || profile.phone}</span>
                      )}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditProfileData({
                      fullName: profile?.firstName ? `${profile.firstName} ${profile.lastName || ''}`.trim() : (user?.name || ''),
                      phone: profile?.phoneNumber || profile?.phone || ''
                    });
                    setIsEditProfileOpen(true);
                  }}
                  className="w-10 h-10 rounded-full bg-slate-100 dark:bg-white/10 flex items-center justify-center text-slate-700 dark:text-zinc-200 hover:bg-rose-50 hover:text-[#e91e63] transition-colors cursor-pointer shrink-0"
                  title="Edit Profile"
                >
                  <Pencil size={16} />
                </button>
              </div>

              {/* My Account Quick Navigation */}
              <div className="pt-5">
                <h4 className="text-sm font-black text-slate-900 dark:text-white mb-3">My Account</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {[
                    { label: 'Manage Address', icon: MapPin, action: () => document.getElementById('buyer-saved-addresses')?.scrollIntoView({ behavior: 'smooth' }) },
                    { label: 'Payment', icon: CreditCard, action: () => handleTabChange('history') },
                    { label: 'Orders', icon: ShoppingBag, action: () => handleTabChange('active_orders') },
                    { label: 'Track Order', icon: Truck, action: () => handleTabChange('tracking') },
                    { label: 'Offer', icon: Tag, action: () => navigate('/deals') },
                    { label: 'Help Center', icon: Phone, action: () => setIsContactSupportModalOpen(true) }
                  ].map((item) => (
                    <button
                      key={item.label}
                      type="button"
                      onClick={item.action}
                      className="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-50/90 dark:bg-white/[0.04] border border-slate-200/70 dark:border-white/10 hover:border-rose-300 transition-all cursor-pointer group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-rose-100 dark:bg-rose-500/20 text-[#e91e63] dark:text-rose-400 flex items-center justify-center">
                          <item.icon size={16} />
                        </div>
                        <span className="text-sm font-bold text-slate-800 dark:text-zinc-200">{item.label}</span>
                      </div>
                      <ChevronRight size={16} className="text-slate-400 group-hover:translate-x-0.5 transition-transform" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Saved Delivery Addresses */}
            <div id="buyer-saved-addresses">
              <div className="mb-4">
                <h3 className="text-xl font-bold">Saved Delivery Addresses</h3>
                <p className="text-xs text-[var(--text-muted)] mt-1">Manage delivery destinations for fast, one-click checkout.</p>
              </div>
              <div className="-mx-6">
                <SavedAddresses />
              </div>
            </div>
          </div>
        );

      case 'messages':
        return (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-2xl font-bold mb-6">Messages</h2>
            {messages && messages.length > 0 ? (
              <div className="space-y-4">
                {messages.map(msg => (
                  <div key={msg.conversationId || msg.id} onClick={() => navigate('/messages')} className="premium-glass p-4 rounded-xl border border-[var(--border-color)] flex gap-4 items-center hover:bg-[var(--bg-tertiary)] cursor-pointer transition-colors">
                     <div className="w-12 h-12 bg-white rounded-full overflow-hidden border border-[var(--border-color)] flex-shrink-0">
                        <img src={msg.otherUser?.avatarUrl || PLACEHOLDER_AVATAR} className="w-full h-full object-cover" alt="user" />
                     </div>
                     <div className="flex-1">
                       <div className="flex justify-between items-center mb-1">
                          <p className="font-bold text-black">{msg.otherUser?.fullName || 'Seller'}</p>
                          <span className="text-xs text-[var(--text-muted)]">{msg.timestamp ? new Date(msg.timestamp).toLocaleDateString() : 'N/A'}</span>
                       </div>
                       <p className="text-sm text-[var(--text-muted)] line-clamp-1">{msg.lastMessageText || 'No messages yet...'}</p>
                     </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="premium-glass p-16 rounded-xl border border-[var(--border-color)] flex flex-col items-center justify-center text-center">
                <MessageSquare size={40} className="text-[var(--text-muted)] mb-4" />
                <h3 className="text-xl font-bold text-black mb-2">No Messages</h3>
                <p className="text-[var(--text-muted)]">Your inbox is empty.</p>
              </div>
            )}
          </div>
        );

      case 'notifications':
        return (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-2xl font-bold mb-6">Notifications</h2>
            {notifications && notifications.length > 0 ? (
              <div className="space-y-4">
                {notifications.map(notif => {
                   const isFlashDeal = notif.type === 'FLASH_DEAL_ALERT';
                   const bodyText = notif.body || notif.message || '';
                   let meta = null;
                   try { meta = notif.metadata ? (typeof notif.metadata === 'string' ? JSON.parse(notif.metadata) : notif.metadata) : null; } catch(e) {}
                   const promoCode = meta?.promoCode || null;

                   return (
                    <div key={notif.id} className={`p-5 rounded-xl border transition-all ${isFlashDeal ? 'bg-gradient-to-br from-indigo-50 to-purple-50 border-indigo-200 shadow-md' : 'premium-glass border-[var(--border-color)]'}`}>
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex items-center gap-2">
                          {isFlashDeal && <span className="text-lg">🔥</span>}
                          <span className={`font-bold ${isFlashDeal ? 'text-indigo-800' : 'text-black'}`}>{notif.title}</span>
                        </div>
                        <span className="text-xs text-[var(--text-muted)] shrink-0 ml-2">{new Date(notif.createdAt).toLocaleString()}</span>
                      </div>
                      <p className={`text-sm ${isFlashDeal ? 'text-indigo-700' : 'text-gray-700'}`}>{bodyText}</p>

                      {isFlashDeal && promoCode && (
                        <div className="mt-3 flex items-center gap-3 flex-wrap">
                          <div className="flex items-center gap-2 bg-white border-2 border-dashed border-lime-400 rounded-lg px-3 py-2">
                            <span className="text-xs font-bold text-lime-500 uppercase tracking-wide">Promo Code</span>
                            <span className="font-mono font-extrabold text-indigo-800 tracking-widest">{promoCode}</span>
                          </div>
                          <a
                            href="/shop"
                            className="px-4 py-2 bg-lime-500 text-slate-950 text-xs font-bold rounded-lg hover:bg-lime-400 transition-colors"
                          >
                            Shop Now
                          </a>
                        </div>
                      )}

                      {notif.interactive && (
                        <div className="mt-4 pt-4 border-t border-[var(--border-color)]">
                           <button onClick={() => setInteractingNotifId(notif.id)} className="text-sm text-[var(--accent-gray)] font-bold hover:underline">Interact</button>
                        </div>
                      )}

                      {interactingNotifId === notif.id && (
                        <div className="ml-9 mt-2 p-4 border border-[var(--accent-gray)] bg-[var(--bg-secondary)] rounded-xl">
                          <div className="flex gap-2 mb-4">
                            {[1,2,3,4,5].map(star => (
                              <button key={star} onClick={() => setNotifRating(star)} className={`text-xl hover:scale-110 transition-transform ${star <= notifRating ? 'text-[var(--accent-gray)]' : 'text-gray-300'}`}>
                                <Star fill={star <= notifRating ? 'currentColor' : 'none'} size={24} />
                              </button>
                            ))}
                          </div>
                          <textarea 
                            className="w-full p-2 border border-gray-300 rounded focus:border-[var(--accent-gray)] focus:outline-none mb-3 text-sm"
                            placeholder="Write a reply..."
                            value={notifReply}
                            onChange={(e) => setNotifReply(e.target.value)}
                            rows={2}
                          />
                          <div className="flex gap-2">
                            <button onClick={() => handleInteractSubmit(notif.id)} className="px-4 py-1.5 bg-[var(--accent-gray)] text-black font-bold rounded text-sm hover:opacity-90">Save</button>
                            <button onClick={() => setInteractingNotifId(null)} className="px-4 py-1.5 border border-gray-300 text-gray-700 font-bold rounded text-sm hover:bg-gray-100">Cancel</button>
                          </div>
                        </div>
                      )}
                   </div>
                   );
                })}
              </div>
            ) : (
              <div className="premium-glass p-16 rounded-xl border border-[var(--border-color)] flex flex-col items-center justify-center text-center">
                <Bell size={40} className="text-[var(--text-muted)] mb-4" />
                <h3 className="text-xl font-bold text-black mb-2">No Notifications</h3>
                <p className="text-[var(--text-muted)]">You're all caught up!</p>
              </div>
            )}
          </div>
        );

      case 'support':
      case 'disputes':
      case 'refunds':
        return (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-bold">Support & Help</h2>
                <p className="text-sm text-[var(--text-muted)]">Direct customer service assistance and order issue resolution.</p>
              </div>
              <button
                onClick={() => setIsContactSupportModalOpen(true)}
                className="px-6 py-3 bg-[var(--accent-gray)] text-black font-bold rounded-xl hover:brightness-110 transition-all flex items-center gap-2 cursor-pointer shadow-sm"
              >
                <MessageSquare size={18} /> Contact Support
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="premium-glass p-6 rounded-xl border border-[var(--border-color)] hover:border-[var(--accent-gray)] transition-colors cursor-pointer" onClick={() => window.open('/help', '_blank')}>
                <HelpCircle size={32} className="text-[var(--accent-gray)] mb-4 mx-auto" />
                <h3 className="font-bold text-lg mb-2 text-center">Help Center</h3>
                <p className="text-[var(--text-muted)] text-sm text-center">Browse our comprehensive guides, FAQs, and buyer protection policies.</p>
              </div>
              <div className="premium-glass p-6 rounded-xl border border-[var(--border-color)] hover:border-[var(--accent-gray)] transition-colors cursor-pointer" onClick={() => setIsContactSupportModalOpen(true)}>
                <MessageSquare size={32} className="text-[var(--accent-gray)] mb-4 mx-auto" />
                <h3 className="font-bold text-lg mb-2 text-center">Direct Support Message</h3>
                <p className="text-[var(--text-muted)] text-sm text-center">Send an inquiry or report an issue directly to our customer support team.</p>
              </div>
            </div>

            {/* Inquiries / Tickets List */}
            <div className="mt-8">
              <h3 className="text-lg font-bold mb-4">Your Recent Support Tickets & Inquiries</h3>
              {disputes && disputes.length > 0 ? (
                <div className="space-y-4">
                  {disputes.map(ticket => (
                    <div key={ticket.id} className="premium-glass p-6 rounded-xl border border-[var(--border-color)]">
                      <div className="flex justify-between items-center mb-3">
                        <span className="font-bold text-base text-black">
                          Ticket #{ticket.id?.slice(0, 8).toUpperCase()}
                        </span>
                        <span className="px-3 py-1 bg-yellow-100 text-yellow-800 font-bold text-xs rounded-full">
                          {ticket.status}
                        </span>
                      </div>
                      <p className="font-semibold text-black mb-1">{ticket.reason}</p>
                      <p className="text-sm text-[var(--text-muted)] mb-3">{ticket.description}</p>
                      <button 
                        onClick={() => setIsContactSupportModalOpen(true)} 
                        className="text-xs font-bold text-lime-700 hover:underline cursor-pointer"
                      >
                        Follow up with Support &rarr;
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="premium-glass p-12 rounded-xl border border-[var(--border-color)] flex flex-col items-center justify-center text-center">
                  <ShieldCheck size={36} className="text-lime-500 mb-3" />
                  <p className="font-bold text-black">No Open Issues</p>
                  <p className="text-xs text-[var(--text-muted)] mt-1 max-w-sm">All your orders and account activity are in good standing. Reach out whenever you need assistance.</p>
                </div>
              )}
            </div>
          </div>
        );

      default:
        return (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-2xl font-bold mb-6">Overview</h2>
            <div className="premium-glass p-16 rounded-xl border border-[var(--border-color)] flex flex-col items-center justify-center text-center">
              <ShoppingBag size={40} className="text-[var(--text-muted)] mb-4" />
              <p className="text-[var(--text-muted)]">Select an option from the menu to continue.</p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className="min-h-[calc(100dvh-64px)] bg-[var(--bg-main)] text-[var(--text-main)] font-sans relative overflow-x-clip selection:bg-[var(--accent-gray)] selection:text-black">
      <div className="min-h-[calc(100dvh-64px)] flex flex-col relative z-10">
        <header className="h-16 sm:h-20 neu-panel !rounded-none border-b border-[var(--border-color)] flex items-center justify-between px-4 sm:px-6 sticky top-16 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Open buyer navigation menu"
              className="lg:hidden p-2 rounded-xl nue-glass-btn text-[var(--text-main)] cursor-pointer"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu size={20} />
            </button>
            <h1 className="text-lg sm:text-xl font-extrabold tracking-tight text-[var(--text-main)]">
              Open<span className="text-lime-600 dark:text-lime-400">Slug</span>{' '}
              <span className="text-xs font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-lime-500/15 text-lime-700 dark:text-lime-300 border border-lime-500/30 ml-1">Buyer</span>
            </h1>
          </div>
          <div className="flex items-center gap-3 sm:gap-4">
            <NotificationBell notifications={notifications} />
            <div className="flex items-center gap-3 pl-3 sm:pl-4 border-l border-[var(--border-color)]">
              <div className="text-right hidden sm:block">
                <p className="font-bold text-sm text-[var(--text-main)]">{profile?.firstName || user?.name || 'Buyer'}</p>
                <p className="text-xs text-[var(--text-muted)]">Verified Member</p>
              </div>
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-lime-500/20 flex items-center justify-center border-2 border-lime-500/50">
                <span className="text-lime-700 dark:text-lime-300 font-black">{profile?.firstName?.[0] || user?.name?.[0] || 'B'}</span>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 flex flex-col lg:flex-row gap-6 lg:gap-8 max-w-7xl mx-auto w-full">
          <aside className="lg:w-64 flex-shrink-0 hidden lg:block space-y-2">
            {tabs.map(tab => (
              <button
                type="button"
                key={tab.id}
                onClick={() => handleTabChange(tab.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all cursor-pointer ${activeTab === tab.id ? 'bg-black text-white dark:bg-white dark:text-black' : 'text-[var(--text-muted)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-main)]'}`}
              >
                <tab.icon size={18} />
                {tab.label}
              </button>
            ))}
          </aside>
          
          {/* Mobile Sidebar */}
          {isSidebarOpen && (
            <div className="fixed top-16 inset-x-0 bottom-0 z-50 lg:hidden flex">
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsSidebarOpen(false)}></div>
              <div className="w-72 bg-[var(--bg-primary)] text-[var(--text-main)] h-full relative z-10 flex flex-col border-r border-[var(--border-color)] animate-in slide-in-from-left duration-300">
                <div className="p-6 border-b border-[var(--border-color)] flex justify-between items-center shrink-0">
                  <h2 className="font-extrabold text-xl">Menu</h2>
                  <button type="button" onClick={() => setIsSidebarOpen(false)} className="p-2 hover:bg-[var(--bg-tertiary)] rounded-full text-[var(--text-main)] transition-colors cursor-pointer">
                    <X size={20} />
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-4 space-y-1">
                  {tabs.map(tab => (
                    <button
                      type="button"
                      key={tab.id}
                      onClick={() => { handleTabChange(tab.id); setIsSidebarOpen(false); }}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all cursor-pointer ${activeTab === tab.id ? 'bg-black text-white dark:bg-white dark:text-black' : 'text-[var(--text-muted)] hover:bg-[var(--bg-tertiary)] hover:text-[var(--text-main)]'}`}
                    >
                      <tab.icon size={18} />
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          <div className="flex-1 min-w-0">
            {renderContent()}
          </div>
        </main>
      </div>

      <LeaveReviewModal isOpen={isReviewModalOpen} onClose={() => setIsReviewModalOpen(false)} order={selectedReviewOrder} />
      <AddAddressModal isOpen={isAddAddressModalOpen} onClose={() => setIsAddAddressModalOpen(false)} />
      <ContactSupportModal isOpen={isContactSupportModalOpen} onClose={() => setIsContactSupportModalOpen(false)} />
      <PrintableReceiptModal isOpen={!!selectedReceiptOrder} onClose={() => setSelectedReceiptOrder(null)} order={selectedReceiptOrder} />
      <TrackingModal isOpen={isTrackingModalOpen} onClose={() => { setIsTrackingModalOpen(false); setTrackingOrderId(null); }} orderId={trackingOrderId} />
      <ProvideAddressModal 
        isOpen={!!provideAddressOrderId} 
        onClose={() => setProvideAddressOrderId(null)} 
        orderId={provideAddressOrderId} 
      />

      {/* Quick Edit Buyer Profile Modal */}
      {isEditProfileOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
          onClick={() => setIsEditProfileOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-[#14171c] rounded-3xl p-6 w-full max-w-md border border-slate-200 dark:border-white/10 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-black text-slate-900 dark:text-white">Edit Profile</h3>
              <button
                type="button"
                onClick={() => setIsEditProfileOpen(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 text-slate-400 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-zinc-300 mb-1">Full Name</label>
                <input
                  type="text"
                  value={editProfileData.fullName}
                  onChange={(e) => setEditProfileData(prev => ({ ...prev, fullName: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#e91e63]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 dark:text-zinc-300 mb-1">Phone Number</label>
                <input
                  type="text"
                  value={editProfileData.phone}
                  onChange={(e) => setEditProfileData(prev => ({ ...prev, phone: e.target.value }))}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#e91e63]"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsEditProfileOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  const ok = await updateProfile(editProfileData);
                  if (ok) {
                    toast.success('Profile updated!');
                    setIsEditProfileOpen(false);
                  } else {
                    toast.error('Failed to update profile');
                  }
                }}
                className="px-5 py-2 rounded-xl text-xs font-black bg-[#e91e63] hover:bg-[#d81b60] text-white cursor-pointer shadow-md shadow-rose-500/20"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BuyerDashboard;
