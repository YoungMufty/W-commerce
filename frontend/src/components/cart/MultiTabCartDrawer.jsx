import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, ShoppingBag, Store, CheckCircle2, MapPin, Phone, 
  User, Truck, ArrowRight, ArrowLeft, Trash2, Plus, 
  Minus, Receipt, Copy, Check, Printer, ShieldCheck, 
  FileText, Sparkles, AlertCircle, ShoppingCart
} from 'lucide-react';
import confetti from 'canvas-confetti';
import toast from 'react-hot-toast';
import { useCartStore } from '../../store/cartStore';
import { useAuthStore } from '../../store/authStore';
import { formatWhatsAppOrder, createWhatsAppOrderUrl } from '../../utils/whatsappOrderFormatter';

// Default mock phone number fallback if store does not provide one
const DEFAULT_WHATSAPP = '2348012345678';

export default function MultiTabCartDrawer({
  isOpen: propIsOpen,
  onClose: propOnClose,
  store: propStore,
  cartItems: propCartItems,
  onUpdateQuantity: propOnUpdateQuantity,
  onRemoveItem: propOnRemoveItem,
  currencySymbol = '₦'
}) {
  // Store hook fallbacks when used globally
  const { 
    cartItems: storeCartItems, 
    isCartDrawerOpen, 
    closeCartDrawer, 
    activeStore, 
    updateQuantity, 
    removeFromCart, 
    clearStoreItems 
  } = useCartStore();
  const { user } = useAuthStore();

  const isOpen = propIsOpen !== undefined ? propIsOpen : isCartDrawerOpen;
  const onClose = propOnClose !== undefined ? propOnClose : closeCartDrawer;
  const rawCartItems = propCartItems !== undefined ? propCartItems : storeCartItems;

  // Active step in the 3-step checkout:
  // Step 1: Cart Items (Store-specific item review)
  // Step 2: Shipping Address & Buyer Details
  // Step 3: Generated Order Receipt & Send to WhatsApp
  const [currentStep, setCurrentStep] = useState(1);

  // Selected Store ID when cart contains items from multiple stores
  const [selectedStoreKey, setSelectedStoreKey] = useState(null);

  // Step 2: Shipping / Delivery Form State
  const [fulfillmentType, setFulfillmentType] = useState('delivery'); // 'delivery' | 'pickup'
  const [customerName, setCustomerName] = useState(user?.name || '');
  const [customerPhone, setCustomerPhone] = useState(user?.phone || '');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryCity, setDeliveryCity] = useState('Lagos');
  const [orderNotes, setOrderNotes] = useState('');

  // Step 3: Receipt State
  const [orderRefCode, setOrderRefCode] = useState('');
  const [orderCreatedAt, setOrderCreatedAt] = useState('');
  const [copiedReceipt, setCopiedReceipt] = useState(false);
  const [hasSentToWhatsApp, setHasSentToWhatsApp] = useState(false);

  // Group cart items by store/seller
  const storesMap = useMemo(() => {
    const map = new Map();

    rawCartItems.forEach(item => {
      const storeKey = item.sellerId || item.storeId || item.seller || 'default-store';
      if (!map.has(storeKey)) {
        map.set(storeKey, {
          id: storeKey,
          storeName: item.storeName || item.seller || 'Verified Store',
          storeSlug: item.storeSlug || null,
          storePhone: item.whatsappNumber || item.storePhone || DEFAULT_WHATSAPP,
          items: []
        });
      }
      map.get(storeKey).items.push(item);
    });

    return map;
  }, [rawCartItems]);

  const storeList = useMemo(() => Array.from(storesMap.values()), [storesMap]);

  // Set initial selected store key
  useEffect(() => {
    if (propStore) {
      const explicitKey = propStore.sellerId || propStore.id || propStore.storeName;
      setSelectedStoreKey(explicitKey);
    } else if (activeStore) {
      const explicitKey = activeStore.sellerId || activeStore.id || activeStore.storeName;
      setSelectedStoreKey(explicitKey);
    } else if (storeList.length > 0 && (!selectedStoreKey || !storesMap.has(selectedStoreKey))) {
      setSelectedStoreKey(storeList[0].id);
    }
  }, [propStore, activeStore, storeList, selectedStoreKey, storesMap]);

  // Sync user info if available
  useEffect(() => {
    if (user?.name && !customerName) setCustomerName(user.name);
    if (user?.phone && !customerPhone) setCustomerPhone(user.phone);
  }, [user]);

  // Reset step to 1 when drawer closes
  useEffect(() => {
    if (!isOpen) {
      setCurrentStep(1);
      setHasSentToWhatsApp(false);
    }
  }, [isOpen]);

  // Active Store Object and Active Store Items
  const currentStoreData = useMemo(() => {
    if (propStore) {
      const items = rawCartItems.filter(
        i => (i.sellerId === (propStore.sellerId || propStore.id)) ||
             (i.storeId === (propStore.id || propStore.sellerId)) ||
             (i.seller === propStore.storeName) ||
             (i.storeName === propStore.storeName) ||
             (i.storeSlug && propStore.slug && i.storeSlug === propStore.slug)
      );
      return {
        id: propStore.sellerId || propStore.id || 'store',
        storeName: propStore.storeName || 'Verified Store',
        storePhone: propStore.whatsappNumber || propStore.phone || DEFAULT_WHATSAPP,
        deliveryFee: Number(propStore.deliveryFee ?? 1500),
        freeThreshold: Number(propStore.freeDeliveryThreshold ?? 25000),
        items: items
      };
    }

    if (activeStore && storesMap.has(activeStore.sellerId || activeStore.id)) {
      const target = storesMap.get(activeStore.sellerId || activeStore.id);
      return {
        ...target,
        deliveryFee: Number(activeStore.deliveryFee ?? 1500),
        freeThreshold: Number(activeStore.freeDeliveryThreshold ?? 25000)
      };
    }

    if (selectedStoreKey && storesMap.has(selectedStoreKey)) {
      const target = storesMap.get(selectedStoreKey);
      return {
        ...target,
        deliveryFee: 1500,
        freeThreshold: 25000
      };
    }

    if (storeList.length > 0) {
      return {
        ...storeList[0],
        deliveryFee: 1500,
        freeThreshold: 25000
      };
    }

    return null;
  }, [propStore, activeStore, selectedStoreKey, storesMap, storeList, rawCartItems]);

  const activeItems = currentStoreData?.items || [];
  const storeSubtotal = activeItems.reduce(
    (acc, it) => acc + (Number(it.price || 0) * (it.quantity || 1)), 
    0
  );

  const deliveryFeeFlat = currentStoreData?.deliveryFee ?? 1500;
  const freeThreshold = currentStoreData?.freeThreshold ?? 25000;
  const isFreeDelivery = fulfillmentType === 'pickup' || (freeThreshold > 0 && storeSubtotal >= freeThreshold);
  const deliveryFee = fulfillmentType === 'delivery' ? (isFreeDelivery ? 0 : deliveryFeeFlat) : 0;
  const grandTotal = storeSubtotal + deliveryFee;

  // Handle item quantity change
  const handleQuantity = (productId, newQty, variants = null) => {
    if (propOnUpdateQuantity) {
      propOnUpdateQuantity(productId, newQty, variants);
    } else {
      updateQuantity(productId, newQty, variants);
    }
  };

  // Handle item remove
  const handleRemove = (productId, variants = null) => {
    if (propOnRemoveItem) {
      propOnRemoveItem(productId, variants);
    } else {
      removeFromCart(productId, variants);
    }
    toast.success('Item removed from cart');
  };

  // Proceed from Step 1 to Step 2
  const handleProceedToShipping = () => {
    if (activeItems.length === 0) {
      toast.error('Your cart for this store is empty');
      return;
    }
    setCurrentStep(2);
  };

  // Proceed from Step 2 to Step 3: Validate and Generate Order Receipt
  const handleGenerateReceipt = (e) => {
    if (e) e.preventDefault();

    if (!customerName.trim()) {
      toast.error('Please enter your full name');
      return;
    }

    const cleanPhone = customerPhone.replace(/[^0-9]/g, '');
    if (!cleanPhone || cleanPhone.length < 8) {
      toast.error('Please enter a valid WhatsApp phone number');
      return;
    }

    if (fulfillmentType === 'delivery' && !deliveryAddress.trim()) {
      toast.error('Please enter your delivery street address & landmark');
      return;
    }

    // Generate unique readable order reference code
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const storePrefix = (currentStoreData?.storeName || 'WA')
      .replace(/[^A-Za-z]/g, '')
      .slice(0, 4)
      .toUpperCase();
    const generatedRef = `#WA-${storePrefix}-${randomSuffix}`;
    const now = new Date();
    const formattedDate = now.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    }) + ' • ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setOrderRefCode(generatedRef);
    setOrderCreatedAt(formattedDate);
    setCurrentStep(3);
    setHasSentToWhatsApp(false);
  };

  // Build structured WhatsApp order text
  const getWhatsAppMessageText = () => {
    return formatWhatsAppOrder({
      storeName: currentStoreData?.storeName || 'WhatsApp Store',
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim(),
      fulfillmentType,
      deliveryAddress: fulfillmentType === 'delivery' 
        ? `${deliveryAddress.trim()}, ${deliveryCity.trim()}`
        : 'Store Pickup',
      orderNotes: orderNotes.trim() ? `${orderNotes.trim()} [Ref: ${orderRefCode}]` : `[Ref: ${orderRefCode}]`,
      items: activeItems,
      currencySymbol,
      subtotal: storeSubtotal,
      deliveryFee,
      grandTotal,
      paymentMethod: 'WhatsApp Direct (Transfer / Cash on Delivery)',
      bankDetails: null
    });
  };

  // Step 3: Send Order Receipt straight to seller WhatsApp
  const handleSendToSellerWhatsApp = () => {
    const rawNumber = currentStoreData?.storePhone || DEFAULT_WHATSAPP;
    const cleanNumber = String(rawNumber).replace(/[^0-9]/g, '');
    const message = getWhatsAppMessageText();
    const whatsappUrl = `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;

    // Fire celebration confetti
    try {
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.7 }
      });
    } catch (err) {
      console.warn('Confetti error:', err);
    }

    // Open WhatsApp
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
    setHasSentToWhatsApp(true);
    toast.success(`Opening WhatsApp for ${currentStoreData?.storeName || 'Seller'}!`, {
      icon: '💬',
      duration: 5000
    });
  };

  // Copy order receipt text to clipboard
  const handleCopyReceiptText = () => {
    const message = getWhatsAppMessageText();
    navigator.clipboard.writeText(message);
    setCopiedReceipt(true);
    toast.success('Order receipt copied to clipboard!');
    setTimeout(() => setCopiedReceipt(false), 2500);
  };

  // Print order receipt
  const handlePrintReceipt = () => {
    window.print();
  };

  // Reset or clear store cart after ordering
  const handleFinishAndClearStoreCart = () => {
    if (currentStoreData?.id) {
      clearStoreItems(currentStoreData.id);
    }
    toast.success(`Order placed with ${currentStoreData?.storeName}!`);
    setCurrentStep(1);
    setHasSentToWhatsApp(false);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[120] flex justify-end overflow-hidden">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
          />

          {/* Slide-over Drawer */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            className="relative z-10 w-full max-w-lg bg-[var(--bg-primary,#0f172a)] text-[var(--text-main,#f8fafc)] shadow-2xl flex flex-col h-full border-l border-[var(--border-color,rgba(255,255,255,0.1))] overflow-hidden"
          >
            {/* Header: Title, Store Brand & Close */}
            <div className="px-5 py-4 border-b border-[var(--border-color,rgba(255,255,255,0.08))] bg-[var(--bg-card,#1e293b)] flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                  <ShoppingBag size={20} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h2 className="text-base font-black truncate tracking-tight">WhatsApp Cart</h2>
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Direct Shop
                    </span>
                  </div>
                  <p className="text-xs text-[var(--text-muted,#94a3b8)] truncate">
                    {currentStoreData?.storeName || 'Verified Store'} • Direct WhatsApp Checkout
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="p-2 rounded-xl text-[var(--text-muted,#94a3b8)] hover:text-white hover:bg-white/10 transition-colors cursor-pointer border-none"
                aria-label="Close cart drawer"
              >
                <X size={20} />
              </button>
            </div>

            {/* Store Tabs (When multiple stores have items in the cart) */}
            {storeList.length > 1 && !propStore && (
              <div className="px-5 py-2.5 bg-black/20 border-b border-white/5 shrink-0 overflow-x-auto scrollbar-none">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-[var(--text-muted,#94a3b8)] uppercase tracking-wider shrink-0 mr-1">
                    Stores:
                  </span>
                  {storeList.map(st => {
                    const isSelected = (currentStoreData?.id === st.id);
                    const count = st.items.reduce((s, it) => s + (it.quantity || 1), 0);
                    return (
                      <button
                        key={st.id}
                        type="button"
                        onClick={() => {
                          setSelectedStoreKey(st.id);
                          setCurrentStep(1);
                        }}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer border ${
                          isSelected
                            ? 'bg-emerald-500 text-white border-emerald-400 shadow-sm'
                            : 'bg-white/5 text-[var(--text-muted,#94a3b8)] hover:text-white hover:bg-white/10 border-white/10'
                        }`}
                      >
                        <Store size={12} />
                        <span className="max-w-[120px] truncate">{st.storeName}</span>
                        <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${
                          isSelected ? 'bg-black/30 text-white' : 'bg-white/10 text-white'
                        }`}>
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3-Step Navigation Tabs Bar */}
            <div className="px-5 py-3 bg-[var(--bg-secondary,#0b1120)] border-b border-[var(--border-color,rgba(255,255,255,0.06))] shrink-0">
              <div className="flex items-center justify-between relative">
                {/* Connecting Line */}
                <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-[2px] bg-white/10 -z-0" />
                <div 
                  className="absolute left-6 top-1/2 -translate-y-1/2 h-[2px] bg-emerald-500 transition-all duration-300 -z-0" 
                  style={{
                    width: currentStep === 1 ? '0%' : currentStep === 2 ? '50%' : '100%'
                  }}
                />

                {/* Step 1 Pill */}
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className={`relative z-10 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                    currentStep === 1
                      ? 'bg-emerald-500 text-white border-emerald-400 shadow-md ring-2 ring-emerald-500/30'
                      : currentStep > 1
                      ? 'bg-emerald-950 text-emerald-400 border-emerald-600/50'
                      : 'bg-[var(--bg-card,#1e293b)] text-[var(--text-muted,#94a3b8)] border-white/10'
                  }`}
                >
                  <span className="w-4 h-4 rounded-full bg-black/20 flex items-center justify-center text-[10px] font-black">
                    {currentStep > 1 ? '✓' : '1'}
                  </span>
                  <span>Items</span>
                </button>

                {/* Step 2 Pill */}
                <button
                  type="button"
                  onClick={() => {
                    if (activeItems.length > 0) setCurrentStep(2);
                  }}
                  disabled={activeItems.length === 0}
                  className={`relative z-10 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                    currentStep === 2
                      ? 'bg-emerald-500 text-white border-emerald-400 shadow-md ring-2 ring-emerald-500/30'
                      : currentStep > 2
                      ? 'bg-emerald-950 text-emerald-400 border-emerald-600/50'
                      : 'bg-[var(--bg-card,#1e293b)] text-[var(--text-muted,#94a3b8)] border-white/10 opacity-70'
                  }`}
                >
                  <span className="w-4 h-4 rounded-full bg-black/20 flex items-center justify-center text-[10px] font-black">
                    {currentStep > 2 ? '✓' : '2'}
                  </span>
                  <span>Shipping</span>
                </button>

                {/* Step 3 Pill */}
                <button
                  type="button"
                  onClick={() => {
                    if (orderRefCode) setCurrentStep(3);
                  }}
                  disabled={!orderRefCode}
                  className={`relative z-10 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                    currentStep === 3
                      ? 'bg-emerald-500 text-white border-emerald-400 shadow-md ring-2 ring-emerald-500/30'
                      : 'bg-[var(--bg-card,#1e293b)] text-[var(--text-muted,#94a3b8)] border-white/10 opacity-70'
                  }`}
                >
                  <span className="w-4 h-4 rounded-full bg-black/20 flex items-center justify-center text-[10px] font-black">
                    3
                  </span>
                  <span>Receipt</span>
                </button>
              </div>
            </div>

            {/* Body Content - Swappable based on Step */}
            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 scrollbar-thin scrollbar-thumb-zinc-700">
              {/* STEP 1: CART ITEMS (Store-Specific) */}
              {currentStep === 1 && (
                <div className="space-y-4">
                  {/* Store Badge Banner */}
                  <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-transparent border border-emerald-500/20 flex items-center justify-between">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="p-2 rounded-xl bg-emerald-500 text-white shadow-sm shrink-0">
                        <Store size={16} />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-sm font-black truncate">{currentStoreData?.storeName}</h3>
                          <ShieldCheck size={14} className="text-emerald-400 shrink-0" />
                        </div>
                        <p className="text-[11px] text-[var(--text-muted,#94a3b8)] truncate">
                          Verified WhatsApp Merchant • Direct Order
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Items List */}
                  {activeItems.length === 0 ? (
                    <div className="py-12 flex flex-col items-center justify-center text-center">
                      <div className="w-16 h-16 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center text-[var(--text-muted,#94a3b8)] mb-3">
                        <ShoppingCart size={28} />
                      </div>
                      <h4 className="text-sm font-bold">Your cart for this store is empty</h4>
                      <p className="text-xs text-[var(--text-muted,#94a3b8)] max-w-xs mt-1">
                        Explore store products and add items to order directly on WhatsApp.
                      </p>
                      <button
                        type="button"
                        onClick={onClose}
                        className="mt-4 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold transition-all shadow cursor-pointer border-none"
                      >
                        Browse Store Products
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {activeItems.map((item, idx) => (
                        <div
                          key={item.id || `${item.productId}-${idx}`}
                          className="p-3 rounded-2xl bg-[var(--bg-card,#1e293b)] border border-[var(--border-color,rgba(255,255,255,0.08))] flex items-center gap-3 group hover:border-emerald-500/30 transition-all"
                        >
                          {/* Image */}
                          <div className="w-16 h-16 rounded-xl overflow-hidden bg-black/20 shrink-0 border border-white/5">
                            <img
                              src={item.image}
                              alt={item.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              onError={(e) => {
                                e.target.src = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=400&q=80';
                              }}
                            />
                          </div>

                          {/* Details */}
                          <div className="flex-1 min-w-0">
                            <h4 className="text-xs font-black truncate leading-tight">{item.title}</h4>
                            <div className="flex items-baseline gap-2 mt-1">
                              <span className="text-sm font-black text-emerald-400">
                                {currencySymbol}{Number(item.price || 0).toLocaleString()}
                              </span>
                              {item.originalPrice > item.price && (
                                <span className="text-[10px] text-[var(--text-muted,#94a3b8)] line-through">
                                  {currencySymbol}{Number(item.originalPrice).toLocaleString()}
                                </span>
                              )}
                            </div>

                            {/* Quantity Controls */}
                            <div className="flex items-center justify-between mt-2">
                              <div className="flex items-center gap-1.5 bg-black/25 rounded-lg p-0.5 border border-white/10">
                                <button
                                  type="button"
                                  onClick={() => handleQuantity(item.productId, Math.max(1, (item.quantity || 1) - 1), item.variants)}
                                  className="w-6 h-6 rounded-md flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer border-none"
                                >
                                  <Minus size={12} />
                                </button>
                                <span className="text-xs font-black px-1.5 min-w-[20px] text-center">
                                  {item.quantity || 1}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => handleQuantity(item.productId, (item.quantity || 1) + 1, item.variants)}
                                  className="w-6 h-6 rounded-md flex items-center justify-center text-white/70 hover:text-white hover:bg-white/10 transition-colors cursor-pointer border-none"
                                >
                                  <Plus size={12} />
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={() => handleRemove(item.productId, item.variants)}
                                className="p-1.5 rounded-lg text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer border-none"
                                title="Remove item"
                              >
                                <Trash2 size={14} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Free Delivery Callout */}
                  {freeThreshold > 0 && storeSubtotal > 0 && (
                    <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-xs">
                      {storeSubtotal >= freeThreshold ? (
                        <div className="flex items-center gap-2 text-emerald-400 font-bold">
                          <CheckCircle2 size={15} />
                          <span>🎉 Congratulations! You unlocked FREE Store Delivery.</span>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between text-[var(--text-muted,#94a3b8)]">
                          <span>Free Delivery Threshold:</span>
                          <span className="font-bold text-white">
                            Add {currencySymbol}{(freeThreshold - storeSubtotal).toLocaleString()} more
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* STEP 2: SHIPPING ADDRESS & BUYER DETAILS */}
              {currentStep === 2 && (
                <form onSubmit={handleGenerateReceipt} className="space-y-4">
                  {/* Fulfillment Method Selection */}
                  <div>
                    <label className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted,#94a3b8)] block mb-2">
                      Fulfillment Method
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setFulfillmentType('delivery')}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                          fulfillmentType === 'delivery'
                            ? 'bg-emerald-500/15 border-emerald-500 text-white shadow-sm ring-1 ring-emerald-500/30'
                            : 'bg-[var(--bg-card,#1e293b)] border-white/10 text-[var(--text-muted,#94a3b8)] hover:border-white/20'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <Truck size={16} className={fulfillmentType === 'delivery' ? 'text-emerald-400' : ''} />
                          <span className="text-xs font-bold text-white">Home Delivery</span>
                        </div>
                        <p className="text-[10px] text-[var(--text-muted,#94a3b8)] leading-tight">
                          {isFreeDelivery ? 'FREE Delivery' : `${currencySymbol}${deliveryFeeFlat.toLocaleString()} flat rate`}
                        </p>
                      </button>

                      <button
                        type="button"
                        onClick={() => setFulfillmentType('pickup')}
                        className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                          fulfillmentType === 'pickup'
                            ? 'bg-emerald-500/15 border-emerald-500 text-white shadow-sm ring-1 ring-emerald-500/30'
                            : 'bg-[var(--bg-card,#1e293b)] border-white/10 text-[var(--text-muted,#94a3b8)] hover:border-white/20'
                        }`}
                      >
                        <div className="flex items-center gap-2 mb-1">
                          <Store size={16} className={fulfillmentType === 'pickup' ? 'text-emerald-400' : ''} />
                          <span className="text-xs font-bold text-white">Store Pickup</span>
                        </div>
                        <p className="text-[10px] text-emerald-400 font-bold leading-tight">
                          FREE • Pick up at shop
                        </p>
                      </button>
                    </div>
                  </div>

                  {/* Customer Information */}
                  <div className="space-y-3 pt-1">
                    <label className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted,#94a3b8)] block">
                      Buyer Information
                    </label>

                    {/* Name */}
                    <div>
                      <div className="relative">
                        <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted,#94a3b8)]" />
                        <input
                          type="text"
                          required
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="Your Full Name"
                          className="w-full pl-10 pr-4 py-2.5 bg-[var(--bg-card,#1e293b)] border border-white/10 rounded-xl text-xs font-bold focus:outline-none focus:border-emerald-500 text-white"
                        />
                      </div>
                    </div>

                    {/* WhatsApp Phone */}
                    <div>
                      <div className="relative">
                        <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400" />
                        <input
                          type="tel"
                          required
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder="WhatsApp Phone Number (e.g. 08012345678)"
                          className="w-full pl-10 pr-4 py-2.5 bg-[var(--bg-card,#1e293b)] border border-white/10 rounded-xl text-xs font-bold focus:outline-none focus:border-emerald-500 text-white"
                        />
                      </div>
                      <p className="text-[10px] text-[var(--text-muted,#94a3b8)] mt-1 px-1">
                        Seller will verify your order on this WhatsApp number.
                      </p>
                    </div>

                    {/* Address (When Home Delivery selected) */}
                    {fulfillmentType === 'delivery' && (
                      <div className="space-y-2.5">
                        <div className="relative">
                          <MapPin size={15} className="absolute left-3.5 top-3 text-emerald-400" />
                          <textarea
                            required
                            rows={2}
                            value={deliveryAddress}
                            onChange={(e) => setDeliveryAddress(e.target.value)}
                            placeholder="Street Address, House/Flat No, Landmark"
                            className="w-full pl-10 pr-4 py-2.5 bg-[var(--bg-card,#1e293b)] border border-white/10 rounded-xl text-xs font-bold focus:outline-none focus:border-emerald-500 text-white resize-none"
                          />
                        </div>

                        <input
                          type="text"
                          value={deliveryCity}
                          onChange={(e) => setDeliveryCity(e.target.value)}
                          placeholder="City / State (e.g. Lagos, Abuja, Ibadan)"
                          className="w-full px-4 py-2.5 bg-[var(--bg-card,#1e293b)] border border-white/10 rounded-xl text-xs font-bold focus:outline-none focus:border-emerald-500 text-white"
                        />
                      </div>
                    )}

                    {/* Order Notes */}
                    <div className="relative">
                      <FileText size={15} className="absolute left-3.5 top-3 text-[var(--text-muted,#94a3b8)]" />
                      <textarea
                        rows={2}
                        value={orderNotes}
                        onChange={(e) => setOrderNotes(e.target.value)}
                        placeholder="Order note / delivery instructions (optional)"
                        className="w-full pl-10 pr-4 py-2.5 bg-[var(--bg-card,#1e293b)] border border-white/10 rounded-xl text-xs font-bold focus:outline-none focus:border-emerald-500 text-white resize-none"
                      />
                    </div>
                  </div>

                  {/* Summary of charges */}
                  <div className="p-3.5 rounded-2xl bg-black/25 border border-white/10 space-y-1.5 text-xs">
                    <div className="flex justify-between text-[var(--text-muted,#94a3b8)]">
                      <span>Items Subtotal:</span>
                      <span className="font-bold text-white">{currencySymbol}{storeSubtotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-[var(--text-muted,#94a3b8)]">
                      <span>Delivery Fee:</span>
                      <span className={`font-bold ${deliveryFee === 0 ? 'text-emerald-400' : 'text-white'}`}>
                        {deliveryFee === 0 ? 'FREE' : `${currencySymbol}${deliveryFee.toLocaleString()}`}
                      </span>
                    </div>
                    <div className="border-t border-white/10 pt-1.5 flex justify-between text-sm font-black text-white">
                      <span>Total Amount:</span>
                      <span className="text-emerald-400">{currencySymbol}{grandTotal.toLocaleString()}</span>
                    </div>
                  </div>
                </form>
              )}

              {/* STEP 3: GENERATE ORDER RECEIPT & SEND TO SELLER WHATSAPP */}
              {currentStep === 3 && (
                <div className="space-y-4">
                  {/* Success notification banner */}
                  <div className="p-3.5 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 flex items-center gap-3 text-emerald-400">
                    <div className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0">
                      <Check size={18} />
                    </div>
                    <div>
                      <h4 className="text-xs font-black">Official Order Receipt Generated</h4>
                      <p className="text-[11px] text-emerald-300/80">
                        Ready to send straight to {currentStoreData?.storeName}'s WhatsApp.
                      </p>
                    </div>
                  </div>

                  {/* DIGITAL ORDER RECEIPT CARD (Opay / Perforated POS Style) */}
                  <div 
                    id="whatsapp-order-receipt"
                    className="relative bg-white text-slate-900 rounded-3xl p-5 shadow-2xl overflow-hidden border border-slate-200"
                  >
                    {/* Top Perforated Notch Simulation */}
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-8 h-6 bg-[var(--bg-primary,#0f172a)] rounded-full" />
                    
                    {/* Receipt Header */}
                    <div className="text-center pb-3 border-b border-dashed border-slate-300">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black uppercase mb-1.5">
                        <ShieldCheck size={12} className="text-emerald-600" />
                        WhatsApp Store Receipt
                      </div>
                      <h3 className="text-base font-black text-slate-900 tracking-tight">
                        {currentStoreData?.storeName}
                      </h3>
                      <p className="text-[11px] font-mono font-bold text-slate-500 mt-0.5">
                        REF: {orderRefCode}
                      </p>
                      <p className="text-[10px] text-slate-400">
                        {orderCreatedAt}
                      </p>
                    </div>

                    {/* Customer & Fulfillment Info */}
                    <div className="py-3 border-b border-dashed border-slate-300 space-y-1.5 text-xs">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Customer:</span>
                        <span className="font-black text-slate-800">{customerName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">WhatsApp:</span>
                        <span className="font-bold font-mono text-emerald-700">{customerPhone}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Fulfillment:</span>
                        <span className="font-bold text-slate-800">
                          {fulfillmentType === 'delivery' ? '🛵 Home Delivery' : '🏬 Store Pickup'}
                        </span>
                      </div>
                      {fulfillmentType === 'delivery' && deliveryAddress && (
                        <div className="flex justify-between text-right">
                          <span className="text-slate-500 text-left shrink-0 mr-2">Address:</span>
                          <span className="font-medium text-slate-700 text-[11px] max-w-[200px] break-words">
                            {deliveryAddress}, {deliveryCity}
                          </span>
                        </div>
                      )}
                      {orderNotes && (
                        <div className="flex justify-between text-right">
                          <span className="text-slate-500 text-left shrink-0 mr-2">Note:</span>
                          <span className="font-medium italic text-slate-600 text-[11px]">
                            {orderNotes}
                          </span>
                        </div>
                      )}
                    </div>

                    {/* Left & Right Perforated Cutouts */}
                    <div className="absolute top-[180px] -left-3 w-6 h-6 bg-[var(--bg-primary,#0f172a)] rounded-full" />
                    <div className="absolute top-[180px] -right-3 w-6 h-6 bg-[var(--bg-primary,#0f172a)] rounded-full" />

                    {/* Itemized Table */}
                    <div className="py-3 border-b border-dashed border-slate-300 space-y-2">
                      <div className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                        Ordered Items
                      </div>
                      {activeItems.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-baseline text-xs">
                          <div className="min-w-0 pr-2">
                            <span className="font-black text-slate-900">{item.quantity}x</span>{' '}
                            <span className="font-medium text-slate-700 truncate">{item.title}</span>
                          </div>
                          <span className="font-mono font-bold text-slate-900 shrink-0">
                            {currencySymbol}{(Number(item.price || 0) * (item.quantity || 1)).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Financial Breakdown */}
                    <div className="pt-3 space-y-1.5 text-xs">
                      <div className="flex justify-between text-slate-500">
                        <span>Subtotal:</span>
                        <span className="font-mono font-bold text-slate-800">
                          {currencySymbol}{storeSubtotal.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between text-slate-500">
                        <span>Delivery Fee:</span>
                        <span className={`font-mono font-bold ${deliveryFee === 0 ? 'text-emerald-600' : 'text-slate-800'}`}>
                          {deliveryFee === 0 ? 'FREE' : `${currencySymbol}${deliveryFee.toLocaleString()}`}
                        </span>
                      </div>
                      <div className="pt-2 border-t border-slate-200 flex justify-between items-baseline">
                        <span className="text-xs font-black uppercase text-slate-900">Total Due:</span>
                        <span className="text-lg font-black font-mono text-emerald-600">
                          {currencySymbol}{grandTotal.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    {/* Receipt Footer Notice */}
                    <div className="mt-4 pt-3 border-t border-dashed border-slate-200 text-center">
                      <p className="text-[10px] text-slate-400 leading-tight">
                        No in-app payment needed • Direct WhatsApp Order & Confirmation with Seller
                      </p>
                    </div>

                    {/* Bottom Perforated Notch Simulation */}
                    <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-8 h-6 bg-[var(--bg-primary,#0f172a)] rounded-full" />
                  </div>

                  {/* Receipt Quick Utilities (Copy & Print) */}
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleCopyReceiptText}
                      className="flex-1 py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-[var(--text-muted,#94a3b8)] hover:text-white transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {copiedReceipt ? <Check size={14} className="text-emerald-400" /> : <Copy size={14} />}
                      <span>{copiedReceipt ? 'Copied' : 'Copy Order Text'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={handlePrintReceipt}
                      className="py-2 px-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-[var(--text-muted,#94a3b8)] hover:text-white transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Printer size={14} />
                      <span>Print</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Sticky Bottom Actions */}
            <div className="p-5 border-t border-[var(--border-color,rgba(255,255,255,0.08))] bg-[var(--bg-card,#1e293b)] shrink-0 space-y-3">
              {/* STEP 1 FOOTER: PROCEED TO SHIPPING */}
              {currentStep === 1 && (
                <div className="space-y-3">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-xs text-[var(--text-muted,#94a3b8)] block">Store Subtotal:</span>
                      <span className="text-lg font-black text-white">
                        {currencySymbol}{storeSubtotal.toLocaleString()}
                      </span>
                    </div>
                    <span className="text-[11px] text-emerald-400 font-bold">
                      {activeItems.reduce((acc, it) => acc + (it.quantity || 1), 0)} item(s)
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={handleProceedToShipping}
                    disabled={activeItems.length === 0}
                    className="w-full py-3.5 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 active:scale-98 disabled:opacity-50 disabled:pointer-events-none text-white font-black text-sm shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer border-none"
                  >
                    <span>Proceed to Shipping Address</span>
                    <ArrowRight size={16} />
                  </button>
                </div>
              )}

              {/* STEP 2 FOOTER: BACK OR GENERATE RECEIPT */}
              {currentStep === 2 && (
                <div className="space-y-3">
                  <div className="flex items-baseline justify-between">
                    <div>
                      <span className="text-xs text-[var(--text-muted,#94a3b8)] block">Total Payable:</span>
                      <span className="text-lg font-black text-emerald-400">
                        {currencySymbol}{grandTotal.toLocaleString()}
                      </span>
                    </div>
                    <span className="text-[11px] text-[var(--text-muted,#94a3b8)]">
                      {fulfillmentType === 'delivery' ? 'Home Delivery' : 'Store Pickup'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCurrentStep(1)}
                      className="py-3 px-4 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-white/10"
                    >
                      <ArrowLeft size={15} />
                      <span>Back</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleGenerateReceipt}
                      className="flex-1 py-3 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 active:scale-98 text-white font-black text-sm shadow-lg shadow-emerald-500/25 transition-all flex items-center justify-center gap-2 cursor-pointer border-none"
                    >
                      <Receipt size={16} />
                      <span>Generate Order Receipt</span>
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3 FOOTER: DIRECT WHATSAPP SEND HERO BUTTON */}
              {currentStep === 3 && (
                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={handleSendToSellerWhatsApp}
                    className="w-full py-4 px-4 rounded-2xl bg-[#25D366] hover:bg-[#20ba59] active:scale-98 text-white font-black text-sm shadow-xl shadow-[#25D366]/35 transition-all flex items-center justify-center gap-2.5 cursor-pointer border-none relative overflow-hidden group"
                    style={{
                      boxShadow: '0 0 25px rgba(37, 211, 102, 0.45)'
                    }}
                  >
                    {/* Glowing animated ping effect */}
                    <span className="absolute -top-1 -right-1 w-3 h-3 bg-white rounded-full animate-ping opacity-75" />

                    <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                      <Phone size={14} className="text-white fill-white" />
                    </div>
                    <span className="text-sm tracking-tight">
                      Send Order Receipt to Seller on WhatsApp
                    </span>
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setCurrentStep(2)}
                      className="py-2.5 px-3 rounded-xl bg-white/5 hover:bg-white/10 text-white text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer border border-white/10"
                    >
                      <ArrowLeft size={14} />
                      <span>Edit Details</span>
                    </button>

                    {hasSentToWhatsApp && (
                      <button
                        type="button"
                        onClick={handleFinishAndClearStoreCart}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 size={14} />
                        <span>Done & Clear This Store Cart</span>
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
