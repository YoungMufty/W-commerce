import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Trash2, ShieldCheck, ArrowRight, ShoppingBag, MapPin, CheckCircle2, Clock, Printer, Zap, X, Truck, ChevronDown, ChevronLeft, ChevronRight, Store, Bookmark, WifiOff, Banknote, Building2, Copy, Check, Upload, FileImage, Receipt } from 'lucide-react';
import { apiClient as axios } from '@/utils/apiClient';
import { useCartStore } from '../store/cartStore';
import { useBuyerStore } from '../store/buyerStore';
import { celebrate } from '../components/visual/CelebrationController';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAuthStore } from '../store/authStore';
import { ErrorState } from '../components/shared/ErrorState';
import { WImageLoader } from '../components/motion/WImageLoader';
import { useOffline } from '../offline/useOffline';
import { BankLogoBadge, CircularBankLogoStrip, matchBankPreset, normalizeBankAccounts } from '../components/shared/BankLogoBadge';
import PrintableReceiptModal from '../components/buyer/PrintableReceiptModal';
import { consolidateOrderItems } from '../utils/orderItemUtils';
import {
  CAMPAIGN_PROMOS,
  getCampaignPreset,
  readCachedCampaignPromosForItems,
  resolveStoreCampaignPromoCode,
  saveOrderPromoCardMeta,
} from '../data/campaignPromos';

const Cart = () => {
  const { isOnline, pendingCount } = useOffline();
  const { cartItems, fetchCart, removeFromCart, updateQuantity, checkout, clearCheckoutItems, verifyCartPrices, isLoading: loading } = useCartStore();
  const { profile, fetchProfile, addToWishlist } = useBuyerStore();
  const { user } = useAuthStore();
  const [checkoutStep, setCheckoutStep] = useState(1);
  const [priceChanges, setPriceChanges] = useState([]);
  const [isVerifying, setIsVerifying] = useState(false);
  const [selectedShipping, setSelectedShipping] = useState('direct');
  const [selectedAddress, setSelectedAddress] = useState(null); // index into profile.addresses
  const [selectedPayment, setSelectedPayment] = useState('direct_bank');

  const [orderReceipt, setOrderReceipt] = useState(null);
  const [gamificationReward, setGamificationReward] = useState(null);
  const [checkoutError, setCheckoutError] = useState(null);
  
  const location = useLocation();
  const navigate = useNavigate();

  // Direct Payment Proof Modal States
  const [isProofModalOpen, setIsProofModalOpen] = useState(false);
  const [proofSellerBank, setProofSellerBank] = useState(null);
  const [sellerBankList, setSellerBankList] = useState([]);
  const [selectedBankIndex, setSelectedBankIndex] = useState(0);
  const [proofSellerName, setProofSellerName] = useState(null);
  const [proofOrderId, setProofOrderId] = useState(null);
  const [proofFile, setProofFile] = useState(null);
  const [proofPreviewUrl, setProofPreviewUrl] = useState('');
  const [proofTransactionRef, setProofTransactionRef] = useState('');
  const [isUploadingProof, setIsUploadingProof] = useState(false);
  const [loadingStep, setLoadingStep] = useState(0);
  const [proofDeliveryAddress, setProofDeliveryAddress] = useState('');
  const [proofUploadSuccess, setProofUploadSuccess] = useState(false);
  const [finalReceipt, setFinalReceipt] = useState(null);
  const [copiedBankAcct, setCopiedBankAcct] = useState(false);
  const [submittedReceiptOrder, setSubmittedReceiptOrder] = useState(null);
  const [isPrintableReceiptOpen, setIsPrintableReceiptOpen] = useState(false);
  const [sellerPaymentPrefs, setSellerPaymentPrefs] = useState({
    directBank: true,
    fintechTransfer: true,
    cod: true,
    whatsappPay: true,
  });
  const [buyerTransferFromBank, setBuyerTransferFromBank] = useState('');
  
  // Horizontal Swipable Store Card Deck & Per-Store Checkout State
  const [activeStoreIndex, setActiveStoreIndex] = useState(0);
  const [bundleItemIdxBySeller, setBundleItemIdxBySeller] = useState({});
  const storeCarouselRef = useRef(null);
  const storeCardRefs = useRef([]);
  const dragScrollRef = useRef({ active: false, startX: 0, startScrollLeft: 0 });

  // Promo Code States
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState(null);
  const [promoDiscountAmount, setPromoDiscountAmount] = useState(0);
  const [availablePromos, setAvailablePromos] = useState([]);

  useEffect(() => {
    if (cartItems.length > 0) {
      const sellerIds = [...new Set(cartItems.map(i => i.sellerId).filter(Boolean))];
      const cachedPromos = readCachedCampaignPromosForItems(cartItems).map((c) => {
        const preset = getCampaignPreset(c.id);
        return {
          id: `campaign-${c.id}-${c.promoCode || preset.defaultCode}`,
          code: String(c.promoCode || preset.defaultCode).toUpperCase(),
          discountType: c.benefitType === 'FREE_DELIVERY' ? 'FREE_DELIVERY' : (c.benefitType === 'FIXED' ? 'FIXED' : 'PERCENTAGE'),
          discountValue: Number(c.discountPercent ?? c.discountValue ?? preset.discountValue ?? 20),
          sellerId: c.sellerId,
          promoCard: c,
        };
      });

      Promise.all(sellerIds.map(id => axios.get(`/api/v1/promo/public/${id}`).catch(() => ({ data: { data: [] } }))))
        .then(responses => {
          const remotePromos = responses.flatMap(r => r.data?.data || []);
          const seenCodes = new Set(remotePromos.map((p) => String(p.code || '').toUpperCase()));
          const merged = [
            ...remotePromos,
            ...cachedPromos.filter((cp) => !seenCodes.has(cp.code)),
          ];
          setAvailablePromos(merged);
        })
        .catch(() => {
          setAvailablePromos(cachedPromos);
        });
    } else {
      setAvailablePromos([]);
    }
  }, [cartItems]);

  // Auto-apply AI Negotiated or Store Campaign Promo Code from URL / promo tab
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const promoFromUrl = searchParams.get('promo');
    const promoFromStorage = sessionStorage.getItem('auto_apply_promo');
    const codeToApply = promoFromUrl || promoFromStorage;

    if (codeToApply && cartItems.length > 0 && !appliedPromo) {
      const cleanCode = codeToApply.trim().toUpperCase();
      setPromoCodeInput(cleanCode);
      const cachedCampaigns = readCachedCampaignPromosForItems(cartItems);
      axios.post('/api/v1/promo/validate', {
        code: cleanCode,
        productIds: cartItems.map(i => i.productId || i.id),
        orderTotal: cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0)
      }).then(res => {
        if (res.data.success && (res.data.promoCode || res.data.data)) {
          const promoObj = res.data.promoCode || res.data.data;
          const enriched = resolveStoreCampaignPromoCode({ code: cleanCode, storeCampaigns: cachedCampaigns, cartItems });
          setAppliedPromo(promoObj.promoCard ? promoObj : { ...promoObj, ...(enriched?.promoObj?.promoCard ? { promoCard: enriched.promoObj.promoCard, benefitType: enriched.promoObj.benefitType } : {}) });
          sessionStorage.removeItem('auto_apply_promo');
          toast.success(`🎉 Promo code "${promoObj.code}" applied!`, { icon: '🏷️' });
        }
      }).catch(() => {
        const localRes = resolveStoreCampaignPromoCode({ code: cleanCode, storeCampaigns: cachedCampaigns, cartItems });
        if (localRes?.promoObj) {
          setAppliedPromo(localRes.promoObj);
          sessionStorage.removeItem('auto_apply_promo');
          toast.success(`🎉 Campaign "${localRes.promoObj.promoCard?.headline || cleanCode}" applied!`, { icon: '🏷️' });
        }
      });
    }
  }, [location.search, cartItems, appliedPromo]);

  const [adSessions, setAdSessions] = useState([]);
  useEffect(() => {
    if (cartItems.length > 0 && profile) {
      axios.get('/api/v1/ads/discount/my-sessions', { withCredentials: true })
        .then(res => {
          if (res.data.success) {
            setAdSessions(res.data.data);
          }
        })
        .catch(err => console.error('Failed to fetch ad sessions', err));
    }
  }, [cartItems.length, profile]);

  const handledSuccess = React.useRef(false);

  useEffect(() => {
    const searchParams = new URLSearchParams(window.location.search);
    const reference = searchParams.get('reference');
    if (reference || handledSuccess.current) {
      setTimeout(() => {
        fetchCart();
      }, 4000);
    } else {
      fetchCart();
    }
    
    if (fetchProfile) fetchProfile();
    const reward = sessionStorage.getItem('gamificationReward');
    if (reward) setGamificationReward(reward);
  }, [fetchCart, fetchProfile]);

  const sellerGroups = useMemo(() => {
    const map = new Map();
    cartItems.forEach((item) => {
      const sellerName = item.seller || item.storeName || 'Verified Seller';
      if (!map.has(sellerName)) {
        map.set(sellerName, {
          sellerName,
          storeSlug: item.storeSlug || null,
          items: [],
          subtotal: 0,
          directShipping: 0,
          itemCount: 0,
        });
      }
      const grp = map.get(sellerName);
      grp.items.push(item);
      grp.subtotal += Number(item.price || 0) * Number(item.quantity || 1);
      grp.directShipping += Number(item.directShippingRate || 0) * Number(item.quantity || 1);
      grp.itemCount += Number(item.quantity || 1);
    });
    return Array.from(map.values());
  }, [cartItems]);

  const safeStoreIndex = sellerGroups.length > 0 ? Math.min(activeStoreIndex, sellerGroups.length - 1) : 0;
  const activeStoreGroup = sellerGroups[safeStoreIndex] || null;
  const scopedCartItems = activeStoreGroup?.items || [];

  const scrollToStoreCard = (idx) => {
    if (sellerGroups.length === 0) return;
    const clamped = Math.max(0, Math.min(idx, sellerGroups.length - 1));
    setActiveStoreIndex(clamped);
    const container = storeCarouselRef.current;
    const target = storeCardRefs.current[clamped];
    if (container && target) {
      const left = target.offsetLeft - container.offsetLeft - Math.max(0, (container.clientWidth - target.clientWidth) / 2);
      container.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
    }
  };

  useEffect(() => {
    if (activeStoreIndex >= sellerGroups.length && sellerGroups.length > 0) {
      setActiveStoreIndex(sellerGroups.length - 1);
    }
  }, [sellerGroups.length, activeStoreIndex]);

  useEffect(() => {
    if (location.state?.highlightSeller && sellerGroups.length > 0) {
      const targetName = String(location.state.highlightSeller).toLowerCase();
      const matchedIdx = sellerGroups.findIndex(
        (g) => String(g.sellerName).toLowerCase() === targetName
      );
      if (matchedIdx >= 0) {
        setTimeout(() => scrollToStoreCard(matchedIdx), 60);
      }
    }
  }, [location.state?.highlightSeller, sellerGroups.length]);

  useEffect(() => {
    // If we navigated here from PortfolioCartModal with quickCheckoutSeller
    if (location.state?.quickCheckoutSeller && cartItems.length > 0) {
      const seller = location.state.quickCheckoutSeller;
      // Clear the state so it doesn't re-trigger on refresh
      navigate('/cart', { replace: true, state: {} });
      // Small delay to ensure state and context are loaded
      setTimeout(() => {
        handleDirectCheckout(seller);
      }, 500);
    }
  }, [location.state, cartItems.length, navigate]);

  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const reference = searchParams.get('reference') || searchParams.get('trxref');
    if (reference && !handledSuccess.current) {
      handledSuccess.current = true;
      if (reference === 'success') {
        // Fallback
        setFinalReceipt({ subtotal, gamificationDiscountAmount, shipping, total, promoDiscount: calculatedPromoDiscount, adDiscountAmount: calculatedAdDiscount });
        setCheckoutStep(4);
        celebrate();
        sessionStorage.removeItem('pending_checkout');
        useCartStore.setState({ cartItems: [] });
        fetchCart(); // re-sync with backend to confirm empty
        navigate('/cart', { replace: true });
      } else {
        // Verify payment with backend
        axios.get(`/api/v1/payment/verify/${reference}`).then((res) => {
           if (res.data.success) {
              // Support both V2 response ({ status }) and legacy response ({ data: { status } })
              const paymentStatus = res.data.status || res.data.data?.status;
              if (paymentStatus !== 'success') {
                  sessionStorage.removeItem('pending_checkout');
                  toast.error("Your payment is currently processing or unconfirmed.");
                  fetchCart();
                  navigate('/cart', { replace: true });
                  return;
              }

              sessionStorage.removeItem('pending_checkout');
              const fetchedOrder = res.data.order;
              const fetchedReceipt = res.data.receipt;

              if (fetchedReceipt) {
                  const rShipping = Number(fetchedReceipt.shipping || 0);
                  const rTotal = Number(fetchedReceipt.total || 0);
                  const rSubtotal = Number(fetchedReceipt.subtotal) > 0
                      ? Number(fetchedReceipt.subtotal)
                      : Math.max(0, rTotal - rShipping);
                  setFinalReceipt({
                      subtotal: rSubtotal,
                      gamificationDiscountAmount: gamificationDiscountAmount,
                      shipping: rShipping,
                      total: rTotal,
                      promoDiscount: calculatedPromoDiscount,
                      adDiscountAmount: calculatedAdDiscount
                  });
              } else if (fetchedOrder) {
                  const fetchedTotal = Number(fetchedOrder.totalAmount || fetchedOrder.grandTotal || fetchedOrder.total || 0);
                  const fetchedShipping = Number(fetchedOrder.shippingCost || fetchedOrder.shippingFee || fetchedOrder.shipping || 0);
                  const itemsSubtotal = (fetchedOrder.items || []).reduce(
                      (acc, it) => acc + Number(it.priceAtTime || it.price || 0) * Number(it.quantity || 1), 0
                  );
                  const fetchedSubtotal = itemsSubtotal > 0
                      ? itemsSubtotal
                      : (subtotal > 0 ? subtotal : Math.max(0, fetchedTotal - fetchedShipping));
                  setFinalReceipt({ 
                      subtotal: fetchedSubtotal, 
                      gamificationDiscountAmount: gamificationDiscountAmount, 
                      shipping: fetchedShipping, 
                      total: fetchedTotal, 
                      promoDiscount: calculatedPromoDiscount,
                      adDiscountAmount: calculatedAdDiscount 
                  });
              } else {
                  setFinalReceipt({ subtotal, gamificationDiscountAmount, shipping, total, promoDiscount: calculatedPromoDiscount, adDiscountAmount: calculatedAdDiscount });
              }
              setOrderReceipt({ id: reference.replace('GX-', '') }); // Display order ref
              setCheckoutStep(4);
              celebrate();
              // Clear local state immediately, then sync with server
              useCartStore.setState({ cartItems: [] });
              fetchCart(); // re-sync with backend (server already cleared cart in finalizeOrder)
              navigate('/cart', { replace: true });
           } else {
              // Payment was abandoned, cancelled or failed - stock has been restored
              sessionStorage.removeItem('pending_checkout');
              fetchCart();
              toast.error(res.data.message || "Payment was cancelled. Your cart and product stock have been restored.");
              navigate('/cart', { replace: true });
           }
        }).catch((err) => {
           console.error("Verification error:", err);
           sessionStorage.removeItem('pending_checkout');
           fetchCart();
           toast.error("Payment could not be completed. Stock has been restored.");
           navigate('/cart', { replace: true });
        });
      }
    } else if (!reference) {
      // User returned to /cart without query parameters after initiating a checkout (e.g. closed Paystack popup/tab or clicked back)
      const pendingStr = sessionStorage.getItem('pending_checkout');
      if (pendingStr) {
        try {
          const pending = JSON.parse(pendingStr);
          sessionStorage.removeItem('pending_checkout');
          if (pending?.orderId || pending?.reference) {
            axios.post('/api/v1/payment/cancel-pending', {
              orderId: pending.orderId,
              reference: pending.reference
            }).then(() => {
              fetchCart();
              toast('Checkout was cancelled. Your cart items and stock have been restored.', { icon: 'ℹ️' });
            }).catch(() => {
              fetchCart();
            });
          }
        } catch (e) {
          sessionStorage.removeItem('pending_checkout');
        }
      }
    }
  }, [location.search, navigate, fetchCart]);

  const getShippingAddress = () => {
    // Always return the buyer's real address. The backend uses 'isConsolidated' flag to know if it's hub pickup.
    const addresses = profile?.addresses || [];
    const addr = addresses[selectedAddress ?? 0];
    if (addr) {
      return {
        fullName: profile?.fullName || 'Buyer',
        street: addr.street,
        city: addr.city,
        state: addr.state,
        zipCode: addr.postalCode,
        country: addr.country,
        phone: profile?.phone || '000-0000'
      };
    }
    // Guest fallback
    return {
      fullName: 'Guest User',
      street: '123 Guest St',
      city: 'Guest City',
      state: 'Guest State',
      zipCode: '00000',
      country: 'NG',
      phone: '000-0000'
    };
  };

  useEffect(() => {
    if (checkoutStep === 3 && activeStoreGroup?.sellerName) {
      axios
        .get(`/api/v1/stores/bank-details/${encodeURIComponent(activeStoreGroup.sellerName)}`)
        .then((res) => {
          const bd = res.data?.bankDetails;
          const prefs = res.data?.paymentMethods || bd?.paymentMethods;
          if (prefs && typeof prefs === 'object') {
            setSellerPaymentPrefs((prev) => ({ ...prev, ...prefs }));
            if (prefs.cod === false && prefs.directBank !== false) {
              setSelectedPayment('direct_bank');
            }
          }
          const list = normalizeBankAccounts({
            ...(bd || {}),
            bankAccounts: res.data?.bankAccounts || bd?.bankAccounts || [],
          });
          if (list.length > 0) {
            setSellerBankList(list);
            const defIdx = Math.max(0, list.findIndex((b) => b.isDefault));
            setSelectedBankIndex(defIdx);
            setProofSellerBank(list[defIdx]);
          }
        })
        .catch(() => {});
    }
  }, [checkoutStep, activeStoreGroup?.sellerName]);

  const handleDirectCheckout = async (sellerName) => {
    if (!profile?.addresses?.length) {
      toast.error('Please add a delivery address in your profile before checking out.');
      return;
    }
    
    try {
      setProofSellerName(sellerName);
      
      const items = cartItems.filter(i => i.seller === sellerName).map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        variants: item.variants
      }));
      
      const res = await axios.get(`/api/v1/stores/bank-details/${encodeURIComponent(sellerName)}`);
      const bankDetails = res.data.bankDetails;
      const bankList = normalizeBankAccounts({
        ...bankDetails,
        bankAccounts: res.data.bankAccounts || bankDetails?.bankAccounts || [],
      });
      setSellerBankList(bankList);
      const defIdx = Math.max(0, bankList.findIndex((b) => b.isDefault));
      setSelectedBankIndex(defIdx);
      
      setSelectedPayment('direct_bank');
      
      // Calculate totals for receipt
      const mSub = items.reduce((acc, i) => {
        const cartItem = cartItems.find(c => c.productId === i.productId);
        return acc + (cartItem ? cartItem.price * i.quantity : 0);
      }, 0);
      const mShip = items.reduce((acc, i) => {
        const cartItem = cartItems.find(c => c.productId === i.productId);
        return acc + (cartItem ? (cartItem.directShippingRate || 0) * i.quantity : 0);
      }, 0);
      let mDisc = 0;
      if (gamificationReward) {
          const rew = parseReward(gamificationReward);
          if (rew && typeof rew === 'object' && rew.seller && rew.seller === sellerName) {
              mDisc = applyDiscount(rew.value || rew.discount, mSub);
          } else if (!rew?.seller) {
              mDisc = applyDiscount(gamificationReward, mSub);
          }
      }
      let mPromoDisc = 0;
      if (appliedPromo) {
         let pSub = mSub;
         if (appliedPromo.productId) {
            const matchingItems = items.filter(i => String(i.productId) === String(appliedPromo.productId));
            const cItems = cartItems.filter(c => matchingItems.some(mi => mi.productId === c.productId));
            pSub = cItems.reduce((acc, ci) => acc + (ci.price * ci.quantity), 0);
         }
         if (appliedPromo.discountType === 'PERCENTAGE') {
            mPromoDisc = pSub * (Number(appliedPromo.discountValue) / 100);
         } else {
            mPromoDisc = Math.min(Number(appliedPromo.discountValue), pSub);
         }
      }
      const mItemsTotalAfterDiscounts = Math.max(0, mSub - mDisc - mPromoDisc);
      const proofTotal = mItemsTotalAfterDiscounts + mShip;
      let mAdDisc = 0; // Initialize to 0

      setFinalReceipt({ subtotal: mSub, gamificationDiscountAmount: mDisc, shipping: mShip, total: proofTotal, promoDiscount: mPromoDisc, adDiscountAmount: mAdDisc });
      
      // Open Upgraded Multi-Bank Direct Transfer Modal
      setProofSellerBank(bankList[defIdx] || bankDetails);
      setProofOrderId(null); // We will create it on upload
      setProofUploadSuccess(false);
      setSubmittedReceiptOrder(null);
      if (!proofDeliveryAddress.trim()) {
        const addr = getShippingAddress();
        if (addr?.street && addr.street !== '123 Guest St') {
          setProofDeliveryAddress([addr.street, addr.city, addr.state, addr.country].filter(Boolean).join(', '));
        }
      }
      setIsProofModalOpen(true);
      
    } catch (err) {
      toast.error('Failed to get bank details: ' + (err.response?.data?.message || err.message));
    }
  };

  const handleApplyPromoCode = async () => {
    if (!promoCodeInput.trim()) return;
    const cleanCode = promoCodeInput.trim().toUpperCase();
    const targetItems = scopedCartItems.length > 0 ? scopedCartItems : cartItems;
    const cachedCampaigns = readCachedCampaignPromosForItems(targetItems);

    try {
      const res = await axios.post('/api/v1/promo/validate', {
        code: cleanCode,
        productIds: targetItems.map(i => i.productId || i.id),
        orderTotal: targetItems.reduce((acc, item) => acc + (item.price * item.quantity), 0)
      });
      if (res.data.success) {
        const promoObj = res.data.promoCode || res.data.data;
        const enriched = resolveStoreCampaignPromoCode({ code: cleanCode, storeCampaigns: cachedCampaigns, cartItems: targetItems });
        setAppliedPromo(promoObj.promoCard ? promoObj : {
          ...promoObj,
          ...(enriched?.promoObj?.promoCard ? { promoCard: enriched.promoObj.promoCard, benefitType: enriched.promoObj.benefitType } : {})
        });
        toast.success(`Promo code "${promoObj.code}" applied successfully!`, { icon: '🎉' });
        return;
      }
    } catch (err) {
      const localMatch = resolveStoreCampaignPromoCode({
        code: cleanCode,
        storeCampaigns: cachedCampaigns,
        cartItems: targetItems,
      });
      if (localMatch?.promoObj) {
        setAppliedPromo(localMatch.promoObj);
        toast.success(`Promo card "${localMatch.promoObj.promoCard?.headline}" (${cleanCode}) applied!`, { icon: '🎉' });
        return;
      }
      const msg = localMatch?.error || err.response?.data?.message || err.message;
      toast.error('Failed to apply promo code: ' + msg);
      setAppliedPromo(null);
    }
  };


  const handleUploadProof = async () => {
    if (!proofFile || !proofTransactionRef) {
      return window.__gxAlert?.('Please provide both the payment receipt and the transaction reference.') ?? console.warn('Please provide both the payment receipt and the transaction reference.');
    }
    if (!proofDeliveryAddress.trim()) {
      return window.__gxAlert?.('Please provide a delivery or pickup address.') ?? console.warn('Please provide a delivery or pickup address.');
    }
    try {
      setIsUploadingProof(true);
      
      // Multi-step Loading Animation
      setLoadingStep(1); // Calculating Total Price...
      
      // 1. Reuse existing pending order from handleCheckout when present, or create one now
      let orderId = proofOrderId;
      if (!orderId) {
        const targetItems = proofSellerName
          ? cartItems.filter(i => i.seller === proofSellerName)
          : scopedCartItems;
        const items = targetItems.map(item => ({
          productId: item.productId,
          quantity: item.quantity,
          variants: item.variants
        }));

        const res = await axios.post('/api/v1/checkout', {
          isConsolidated: false,
          paymentMethod: 'direct_bank',
          items,
          fromCart: false,
          clearCart: true,
          addressData: getShippingAddress(),
          gamificationReward: gamificationReward,
          promoCode: appliedPromo?.code
        });
        orderId = res.data.marketplaceOrder.id;
        setProofOrderId(orderId);
      }
      
      setLoadingStep(2); // Checking Proof...

      setLoadingStep(3); // Finalizing Payment...
      
      // 2. Upload the proof
      const chosenBank = sellerBankList[selectedBankIndex] || proofSellerBank;
      const formData = new FormData();
      formData.append('orderId', orderId);
      formData.append('proof', proofFile);
      formData.append('transactionRef', proofTransactionRef);
      formData.append('bankName', chosenBank?.bankName || 'Direct Bank');
      formData.append('accountNumber', chosenBank?.accountNumber || '');
      formData.append('accountName', chosenBank?.accountName || '');
      formData.append('deliveryAddress', proofDeliveryAddress);

      const uploadRes = await axios.post(`/api/v1/checkout/${orderId}/upload-proof`, formData);
      const returnedOrder = uploadRes.data?.order || {};
      const snapshotItems = consolidateOrderItems(
        (proofSellerName
          ? cartItems.filter((i) => i.seller === proofSellerName)
          : scopedCartItems
        ).map((it) => ({
          productId: it.productId || it.id,
          product: { id: it.productId || it.id, title: it.title, price: it.price, image: it.image, store: { storeName: proofSellerName || it.seller } },
          quantity: it.quantity,
          priceAtTime: it.price,
        }))
      );

      const appliedCardMeta = appliedPromo ? {
        ...(appliedPromo.promoCard || {
          id: 'custom-promo',
          name: appliedPromo.code,
          headline: `PROMO ${appliedPromo.code}`,
          badgeText: isFreeDeliveryPromo
            ? 'FREE DELIVERY 🚚'
            : appliedPromo.discountType === 'PERCENTAGE'
              ? `${appliedPromo.discountValue}% OFF`
              : `₦${appliedPromo.discountValue} OFF`,
          promoCode: appliedPromo.code,
          benefitType: appliedPromo.benefitType || appliedPromo.discountType,
          imageUrl: isFreeDeliveryPromo ? '/campaigns/home-delivery.jpg' : '/campaigns/add-to-cart.png',
        }),
        discountSaved: calculatedPromoDiscount,
        freeDeliveryApplied: isFreeDeliveryPromo,
      } : null;

      saveOrderPromoCardMeta(
        [returnedOrder.id, orderId, proofTransactionRef],
        appliedCardMeta
      );

      const receiptPayload = {
        ...returnedOrder,
        id: returnedOrder.id || orderId,
        createdAt: returnedOrder.createdAt || new Date().toISOString(),
        paymentMethod: 'DIRECT_BANK',
        paymentStatus: 'PENDING_VERIFICATION',
        totalAmount: proofTotal,
        shippingCost: finalReceipt?.shipping ?? shipping ?? 0,
        shippingAddress: proofDeliveryAddress,
        bankName: chosenBank?.bankName || 'Direct Bank Transfer',
        accountNumber: chosenBank?.accountNumber || '',
        accountName: chosenBank?.accountName || '',
        transactionRef: proofTransactionRef,
        proofUrl: uploadRes.data?.proofUrl || proofPreviewUrl,
        promoCode: appliedPromo?.code || returnedOrder.promoCode || null,
        promoDiscount: calculatedPromoDiscount,
        promoCard: appliedCardMeta,
        items: returnedOrder.items?.length ? consolidateOrderItems(returnedOrder.items) : snapshotItems,
        seller: returnedOrder.seller || { store: { storeName: proofSellerName || activeStoreGroup?.sellerName || 'Verified Seller Store' } },
      };

      setSubmittedReceiptOrder(receiptPayload);
      setOrderReceipt(receiptPayload);
      setProofSellerBank(chosenBank || proofSellerBank);
      setProofUploadSuccess(true);
      try { celebrate('success'); } catch {}
      // Refresh cart from backend — checkout API cleared purchased items server-side
      fetchCart();
      
    } catch (err) {
      toast.error('Failed to upload proof or create order: ' + (err.response?.data?.message || err.message));
    } finally {
      setIsUploadingProof(false);
      setLoadingStep(0);
    }
  };

  const handleCheckout = async () => {
    try {
      if (scopedCartItems.length === 0) {
        toast.error('No items selected in this store.');
        return;
      }

      if (selectedPayment === 'direct_bank') {
         const isConsolidated = selectedShipping === 'hub';
         const verification = await verifyCartPrices();
         if (verification && verification.hasChanges) {
           setPriceChanges(verification.changes);
           setCheckoutStep(1);
           window.scrollTo({ top: 0, behavior: 'smooth' });
           return;
         }
         
         const items = scopedCartItems.map(item => ({
           productId: item.productId,
           quantity: item.quantity,
           variants: item.variants
         }));

         const res = await axios.post('/api/v1/checkout', {
           isConsolidated,
           paymentMethod: 'direct_bank',
           items,
           fromCart: false,
           clearCart: false,
           addressData: getShippingAddress(),
           gamificationReward: gamificationReward,
           promoCode: appliedPromo?.code
         });
         const result = res.data;
         
         setFinalReceipt({ subtotal, gamificationDiscountAmount, shipping, total, promoDiscount: calculatedPromoDiscount, adDiscountAmount: calculatedAdDiscount });
         const sellerNameResolved = activeStoreGroup ? activeStoreGroup.sellerName : null;
         setProofSellerName(sellerNameResolved);
         setProofOrderId(result.marketplaceOrder.id);

         // Prefer full multi-bank list from seller store endpoint or checkout payload
         let resolvedList = normalizeBankAccounts({
           ...(result.bankDetails || {}),
           bankAccounts: result.bankAccounts || result.bankDetails?.bankAccounts || [],
         });
         if (sellerNameResolved) {
           try {
             const bRes = await axios.get(`/api/v1/stores/bank-details/${encodeURIComponent(sellerNameResolved)}`);
             const fetchedList = normalizeBankAccounts({
               ...(bRes.data?.bankDetails || {}),
               bankAccounts: bRes.data?.bankAccounts || bRes.data?.bankDetails?.bankAccounts || [],
             });
             if (fetchedList.length > 0) resolvedList = fetchedList;
           } catch {}
         }
         setSellerBankList(resolvedList);
         const defIdx = Math.max(0, resolvedList.findIndex((b) => b.isDefault));
         setSelectedBankIndex(defIdx);
         setProofSellerBank(resolvedList[defIdx] || result.bankDetails);
         setProofUploadSuccess(false);
         setSubmittedReceiptOrder(null);
         if (!proofDeliveryAddress.trim()) {
           const addr = getShippingAddress();
           if (addr?.street && addr.street !== '123 Guest St') {
             setProofDeliveryAddress([addr.street, addr.city, addr.state, addr.country].filter(Boolean).join(', '));
           }
         }
         setIsProofModalOpen(true);
         return;
      }

      const verification = await verifyCartPrices();
      if (verification && verification.hasChanges) {
        setPriceChanges(verification.changes);
        setCheckoutStep(1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }

      const isConsolidated = selectedShipping === 'hub';
      const result = await checkout({ 
        isConsolidated, 
        paymentMethod: selectedPayment,
        shippingAddress: getShippingAddress(),
        gamificationReward: gamificationReward,
        promoCode: appliedPromo?.code,
        sellerOnly: activeStoreGroup?.sellerName
      });
      
      const appliedCardMeta = appliedPromo ? {
        ...(appliedPromo.promoCard || {
          id: 'custom-promo',
          name: appliedPromo.code,
          headline: `PROMO ${appliedPromo.code}`,
          badgeText: isFreeDeliveryPromo
            ? 'FREE DELIVERY 🚚'
            : appliedPromo.discountType === 'PERCENTAGE'
              ? `${appliedPromo.discountValue}% OFF`
              : `₦${appliedPromo.discountValue} OFF`,
          promoCode: appliedPromo.code,
          benefitType: appliedPromo.benefitType || appliedPromo.discountType,
          imageUrl: isFreeDeliveryPromo ? '/campaigns/home-delivery.jpg' : '/campaigns/add-to-cart.png',
        }),
        discountSaved: calculatedPromoDiscount,
        freeDeliveryApplied: isFreeDeliveryPromo,
      } : null;

      saveOrderPromoCardMeta(
        [result.orderId, result.reference, result.paymentReference, result.order?.id],
        appliedCardMeta
      );

      if (result.authorization_url || result.payment_url || result.link) {
        if (result.orderId || result.reference) {
          sessionStorage.setItem('pending_checkout', JSON.stringify({
            orderId: result.orderId,
            reference: result.reference || result.paymentReference,
            timestamp: Date.now()
          }));
        }
        window.location.href = result.authorization_url || result.payment_url || result.link;
        return;
      }

      // COD / direct — show receipt
      setFinalReceipt({ subtotal, gamificationDiscountAmount, shipping, total, promoDiscount: calculatedPromoDiscount, adDiscountAmount: calculatedAdDiscount, promoCard: appliedCardMeta });
      setOrderReceipt({ ...(result.order || result), promoCode: appliedPromo?.code || result.order?.promoCode, promoDiscount: calculatedPromoDiscount, promoCard: appliedCardMeta });
      fetchCart();
      celebrate('success');
      setCheckoutStep(4);
    } catch (err) {
      // console.error(err);
      const msg = err.response?.data?.message || err.message;
      setCheckoutError(msg);
    }
  };

  const handleContinueToShipping = async (storeIdx = null) => {
    if (storeIdx !== null) {
      setActiveStoreIndex(storeIdx);
    }
    const targetItems = storeIdx !== null
      ? (sellerGroups[storeIdx]?.items || [])
      : scopedCartItems;
    if (targetItems.length === 0) {
      toast.error('No items selected in this store.');
      return;
    }
    if (!isOnline) {
      toast.error('You are offline. Connect to the internet to verify inventory and proceed with checkout.');
      return;
    }
    setIsVerifying(true);
    try {
      const verification = await verifyCartPrices();
      setIsVerifying(false);
      if (verification?.hasChanges) {
        setPriceChanges(verification.changes);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setPriceChanges([]);
        setCheckoutStep(2);
      }
    } catch (err) {
      setIsVerifying(false);
    }
  };

  const findNearestStoreCardIndex = (container) => {
    const containerCenter = container.scrollLeft + container.clientWidth / 2;
    let closestIdx = safeStoreIndex;
    let closestDist = Infinity;
    storeCardRefs.current.forEach((cardEl, idx) => {
      if (!cardEl || idx >= sellerGroups.length) return;
      const cardCenter = cardEl.offsetLeft - container.offsetLeft + cardEl.clientWidth / 2;
      const dist = Math.abs(containerCenter - cardCenter);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = idx;
      }
    });
    return closestIdx;
  };

  const handleCarouselScroll = () => {
    const container = storeCarouselRef.current;
    if (!container || sellerGroups.length <= 1) return;
    const closestIdx = findNearestStoreCardIndex(container);
    if (closestIdx !== activeStoreIndex) {
      setActiveStoreIndex(closestIdx);
    }
  };

  const handleCarouselMouseDown = (e) => {
    if (sellerGroups.length <= 1) return;
    if (e.target.closest('button, a, input, select')) return;
    const container = storeCarouselRef.current;
    if (!container) return;
    dragScrollRef.current = {
      active: true,
      dragged: false,
      startX: e.pageX - container.offsetLeft,
      startScrollLeft: container.scrollLeft,
    };
  };

  const handleCarouselMouseMove = (e) => {
    if (!dragScrollRef.current.active) return;
    const container = storeCarouselRef.current;
    if (!container) return;
    const x = e.pageX - container.offsetLeft;
    const dx = x - dragScrollRef.current.startX;
    if (!dragScrollRef.current.dragged && Math.abs(dx) > 6) {
      dragScrollRef.current.dragged = true;
      container.style.scrollSnapType = 'none';
      container.style.scrollBehavior = 'auto';
    }
    if (dragScrollRef.current.dragged) {
      e.preventDefault();
      container.scrollLeft = dragScrollRef.current.startScrollLeft - dx;
    }
  };

  const handleCarouselMouseEnd = () => {
    if (!dragScrollRef.current.active) return;
    const wasDragged = dragScrollRef.current.dragged;
    dragScrollRef.current.active = false;
    dragScrollRef.current.dragged = false;
    const container = storeCarouselRef.current;
    if (container && wasDragged) {
      container.style.scrollSnapType = '';
      container.style.scrollBehavior = '';
      scrollToStoreCard(findNearestStoreCardIndex(container));
    }
  };

  const subtotal = scopedCartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  
  const parseReward = (r) => { try { return JSON.parse(r); } catch { return r; } };
  const applyDiscount = (val, amt) => {
      if (typeof val === 'string') {
          if (val.includes('%')) { const pct = parseFloat(val.replace('%', '')); if (!isNaN(pct)) return amt * (pct / 100); }
          else if (val.includes('₦')) { const num = parseFloat(val.replace('₦', '').replace(' OFF', '')); if (!isNaN(num)) return num; }
      }
      return 0;
  };

  let gamificationDiscountAmount = 0;
  if (gamificationReward) {
      const rew = parseReward(gamificationReward);
      if (rew && typeof rew === 'object' && rew.seller) {
          const sSub = scopedCartItems.filter(i => i.seller === rew.seller).reduce((acc, item) => acc + (item.price * item.quantity), 0);
          gamificationDiscountAmount = applyDiscount(rew.value || rew.discount, sSub);
      } else {
          gamificationDiscountAmount = applyDiscount(gamificationReward, subtotal);
      }
  }

  let baseDirectShipping = 0;
  if (scopedCartItems.length > 0) {
    baseDirectShipping = scopedCartItems.reduce((acc, i) => acc + ((i.directShippingRate || 0) * i.quantity), 0);
  }
  
  // Calculate Promo Discount (supports campaign cards, product-scoped promos, fixed/percentage & FREE_DELIVERY)
  const isFreeDeliveryPromo = Boolean(
    appliedPromo && (appliedPromo.benefitType === 'FREE_DELIVERY' || appliedPromo.discountType === 'FREE_DELIVERY')
  );
  let calculatedPromoDiscount = 0;
  if (appliedPromo && !isFreeDeliveryPromo) {
     let promoSubtotal = subtotal;
     if (Array.isArray(appliedPromo.selectedProductIds) && appliedPromo.selectedProductIds.length > 0) {
        const selectedSet = new Set(appliedPromo.selectedProductIds.map(String));
        const matchingItems = scopedCartItems.filter(i => selectedSet.has(String(i.productId || i.id)));
        if (matchingItems.length > 0) {
           promoSubtotal = matchingItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
        }
     } else if (appliedPromo.productId) {
        const matchingItems = scopedCartItems.filter(i => String(i.productId) === String(appliedPromo.productId) || String(i.id) === String(appliedPromo.productId));
        if (matchingItems.length > 0) {
           promoSubtotal = matchingItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
        }
     }
     if (appliedPromo.discountType === 'PERCENTAGE') {
        calculatedPromoDiscount = promoSubtotal * (Number(appliedPromo.discountValue) / 100);
     } else {
        calculatedPromoDiscount = Math.min(Number(appliedPromo.discountValue), promoSubtotal);
     }
  }

  // Calculate Ad Discount
  let calculatedAdDiscount = 0;
  if (adSessions && adSessions.length > 0) {
      scopedCartItems.forEach(item => {
          const session = adSessions.find(s => s.productId === item.id || s.productId === item.productId);
          if (session && session.currentDiscountPct > 0) {
              const itemTotal = item.price * item.quantity;
              calculatedAdDiscount += itemTotal * (session.currentDiscountPct / 100);
          }
      });
  }

  const rawShippingCost = selectedShipping === 'hub' ? 25.00 : baseDirectShipping;
  const shipping = isFreeDeliveryPromo ? 0 : rawShippingCost;
  const itemsTotalAfterDiscounts = Math.max(0, subtotal - gamificationDiscountAmount - calculatedPromoDiscount - calculatedAdDiscount);
  const total = itemsTotalAfterDiscounts + shipping;

  let proofTotal = total;
  if (proofSellerName) {
      const mItems = cartItems.filter(i => i.seller === proofSellerName);
      const mSub = mItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
      const mShip = mItems.reduce((acc, i) => acc + ((i.directShippingRate || 0) * i.quantity), 0);
      let mDisc = 0;
      if (gamificationReward) {
          const rew = parseReward(gamificationReward);
          if (rew && typeof rew === 'object' && rew.seller) {
              if (rew.seller === proofSellerName) mDisc = applyDiscount(rew.value || rew.discount, mSub);
          } else {
              mDisc = applyDiscount(gamificationReward, mSub);
          }
      }
      
      let mPromoDisc = 0;
      if (appliedPromo) {
         let pSub = mSub;
         if (appliedPromo.productId) {
            const matchingMItems = mItems.filter(i => String(i.productId) === String(appliedPromo.productId) || String(i.id) === String(appliedPromo.productId));
            pSub = matchingMItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
         }
         if (appliedPromo.discountType === 'PERCENTAGE') {
            mPromoDisc = pSub * (Number(appliedPromo.discountValue) / 100);
         } else {
            mPromoDisc = Math.min(Number(appliedPromo.discountValue), pSub);
         }
      }
      
      let mAdDisc = 0;
      if (adSessions && adSessions.length > 0) {
          mItems.forEach(item => {
              const session = adSessions.find(s => s.productId === item.id || s.productId === item.productId);
              if (session && session.currentDiscountPct > 0) {
                  const itemTotal = item.price * item.quantity;
                  mAdDisc += itemTotal * (session.currentDiscountPct / 100);
              }
          });
      }

      const mItemsTotalAfterDiscounts = Math.max(0, mSub - mDisc - mPromoDisc - mAdDisc);
      proofTotal = mItemsTotalAfterDiscounts + mShip;
  }

  const handlePrint = () => {
    window.print();
  };

  const StepIndicator = () => (
    <motion.div 
      initial={false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="flex items-center justify-between mb-10 max-w-3xl mx-auto relative pt-0 mt-0"
    >
       <div className="absolute top-1/2 left-0 w-full h-1 bg-[var(--bg-tertiary)] -translate-y-1/2 z-0 rounded"></div>
       <motion.div 
         initial={false}
         animate={{ width: `${(checkoutStep - 1) * 33.33}%` }}
         transition={{ duration: 0.4, ease: "easeInOut" }}
         className="absolute top-1/2 left-0 h-1 bg-[var(--accent-gray)] -translate-y-1/2 z-0 rounded" 
       />
       
       {[ {num:1, label:'Cart'}, {num:2, label:'Shipping'}, {num:3, label:'Payment'}, {num:4, label:'Done'} ].map((step) => (
         <div key={step.num} className="relative z-10 flex flex-col items-center">
            <motion.div 
              initial={false}
              animate={{ scale: 1 }}
              transition={{ duration: 0.2 }}
              className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg border-2 transition-colors duration-300 ${checkoutStep >= step.num ? 'bg-[var(--accent-gray)] border-[var(--accent-gray)] text-[var(--bg-primary)] shadow-[0_0_15px_var(--accent-gray-dim)]' : 'bg-[var(--bg-secondary)] border-[var(--border-color)] text-[var(--text-muted)]'}`}
            >
               {checkoutStep > step.num ? (
                 <CheckCircle2 size={20} />
               ) : step.num}
            </motion.div>
            <span 
              className={`absolute top-12 text-xs font-bold uppercase tracking-wider whitespace-nowrap ${checkoutStep >= step.num ? 'text-black dark:text-white' : 'text-[var(--text-muted)]'}`}
            >
              {step.label}
            </span>
         </div>
       ))}
    </motion.div>
  );

  return (
    <div className="min-h-[calc(100dvh-64px)] text-[var(--text-main)] pt-4 sm:pt-5 pb-6 sm:pb-10 px-4 sm:px-6">

      <div className="max-w-6xl mx-auto mt-0 pt-0">
        <StepIndicator />

        {/* Offline Saved Cart Banner */}
        {!isOnline && checkoutStep === 1 && (
          <div className="mb-8 p-5 bg-amber-500/10 border-2 border-amber-500/40 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="p-2.5 bg-amber-500/20 text-amber-600 dark:text-amber-400 rounded-xl">
                <WifiOff size={22} className="animate-pulse" />
              </span>
              <div>
                <h3 className="font-bold text-sm sm:text-base text-[var(--text-main)]">
                  Viewing Offline Saved Cart
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Items, prices, and quantities are saved locally on this device. When reconnected, changes will sync and checkout will be unlocked.
                </p>
              </div>
            </div>
            {pendingCount > 0 && (
              <span className="px-3 py-1 bg-amber-500/20 border border-amber-500/30 text-amber-700 dark:text-amber-300 rounded-full text-xs font-bold shrink-0">
                ⚡ {pendingCount} change{pendingCount > 1 ? 's' : ''} queued
              </span>
            )}
          </div>
        )}

        {/* Real-time Price Protection Banner */}
        {priceChanges.length > 0 && checkoutStep === 1 && (
          <div className="mb-8 p-6 bg-red-900/30 border border-red-500 rounded-xl">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-red-400 font-bold text-lg">⚠️ Your cart has changed.</span>
              <span className="text-gray-300">Review the updated details before proceeding.</span>
            </div>
            <ul className="space-y-3">
              {priceChanges.map((change, idx) => (
                <li key={idx} className="flex flex-col md:flex-row sm:items-center justify-between p-3 bg-[var(--bg-tertiary)] rounded-lg border border-[var(--border-color)]">
                  <span className="font-bold">{change.title}</span>
                  <span className="text-red-400 text-sm mt-1 sm:mt-0">{change.message}</span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex gap-4">
              <button 
                onClick={() => {
                  setPriceChanges([]);
                  fetchCart(); // Refresh to get the latest prices/stock
                }}
                className="bg-red-500 text-white px-6 py-2 rounded-lg font-bold hover:bg-red-600 transition"
              >
                Accept Changes & Refresh Cart
              </button>
            </div>
          </div>
        )}

        {/* Auth Guard */}
        {!user ? (
          <div className="mt-8">
             <ErrorState 
                variant="unauthorized" 
                title="Login to view your cart" 
                message="You must be logged in to view your cart and checkout securely." 
                showHome 
             />
          </div>
        ) : checkoutStep === 1 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-4 sm:mt-8">
            <div className="lg:col-span-2 space-y-4 min-w-0">
              {cartItems.length === 0 ? (
                <div className="neu-card p-12 text-center">
                  <h3 className="text-2xl font-bold mb-4">Your Cart is Empty</h3>
                  <p className="text-[var(--text-muted)] mb-8">You haven't added any products to your cart yet.</p>
                </div>
              ) : (
                <>
                  {/* Featured Store Product Banner (Image 3 Style) */}
                  {activeStoreGroup && (
                    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#111317] via-[#17191e] to-[#2b1f14] text-white p-5 sm:p-6 shadow-xl border border-white/10 flex items-center justify-between gap-4">
                      <div className="min-w-0 flex-1 space-y-2">
                        <div className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                          ₦{Number(activeStoreGroup.items?.[0]?.price || activeStoreGroup.subtotal || 0).toLocaleString()}
                        </div>
                        <div className="text-sm font-bold text-white/95 truncate">
                          {activeStoreGroup.items?.[0]?.title || activeStoreGroup.sellerName}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-400">
                          <Store size={13} className="shrink-0" />
                          <span className="truncate">{activeStoreGroup.sellerName}</span>
                        </div>
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setActiveStoreIndex(safeStoreIndex);
                              handleDirectCheckout(activeStoreGroup.sellerName);
                            }}
                            className="inline-flex items-center gap-1.5 bg-[#ff5722] hover:bg-[#f4511e] text-white px-4 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-lg shadow-[#ff5722]/25 transition-all active:scale-95"
                          >
                            Preview &amp; Order <ArrowRight size={14} />
                          </button>
                        </div>
                      </div>
                      {activeStoreGroup.items?.[0]?.image && (
                        <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border border-white/15 bg-black/30 shrink-0 shadow-md">
                          <WImageLoader
                            src={activeStoreGroup.items[0].image}
                            alt={activeStoreGroup.items[0].title}
                            className="w-full h-full object-cover"
                            objectFit="object-cover"
                          />
                        </div>
                      )}
                    </div>
                  )}

                  {/* Horizontal Swipable Store Cards Carousel (Full Width on Mobile, Hugs Content Height) */}
                  <div
                    ref={storeCarouselRef}
                    onScroll={handleCarouselScroll}
                    onMouseDown={handleCarouselMouseDown}
                    onMouseMove={handleCarouselMouseMove}
                    onMouseUp={handleCarouselMouseEnd}
                    onMouseLeave={handleCarouselMouseEnd}
                    className={`flex items-start gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
                      sellerGroups.length > 1 ? 'cursor-grab active:cursor-grabbing' : ''
                    }`}
                  >
                    {sellerGroups.map((grp, idx) => {
                      const isActiveCard = idx === safeStoreIndex;
                      return (
                        <div
                          key={grp.sellerName}
                          ref={(el) => { storeCardRefs.current[idx] = el; }}
                          onClick={() => {
                            if (!isActiveCard) {
                              scrollToStoreCard(idx);
                            }
                          }}
                          className={`group/store self-start w-full shrink-0 snap-center rounded-3xl bg-[var(--bg-secondary)] p-4 sm:p-5 border transition-all duration-300 ${
                            isActiveCard
                              ? 'border-emerald-500/40 shadow-xl'
                              : 'border-[var(--border-color)] opacity-85 hover:opacity-100'
                          } ${grp.items.length > 1 ? 'hover:shadow-2xl hover:border-emerald-500/60' : ''}`}
                        >
                          <div className="mb-4 text-[var(--accent-gray)] border-b border-[var(--border-color)] pb-3 flex flex-wrap items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className="text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[var(--bg-tertiary)] text-[var(--text-main)] border border-[var(--border-color)]">
                                Store {idx + 1} of {sellerGroups.length}
                              </span>
                              <div className="min-w-0">
                                <h4 className="text-base sm:text-lg font-bold truncate">Seller: {grp.sellerName}</h4>
                                <div className="flex items-center gap-2">
                                  <p className="text-xs text-[var(--text-muted)]">{grp.itemCount} item{grp.itemCount !== 1 ? 's' : ''} in this store</p>
                                  {grp.items.length > 1 && (
                                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 group-hover/store:bg-emerald-500 group-hover/store:text-white transition-colors duration-300">
                                      +{grp.items.length - 1} more • Hover bundle
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                            <div className="flex items-center gap-3 flex-wrap">
                              <span className="text-sm font-bold text-[var(--text-main)] bg-[var(--bg-tertiary)] px-3 py-1.5 rounded-lg border border-[var(--border-color)]">
                                Subtotal: ₦{grp.subtotal.toFixed(2)}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setActiveStoreIndex(idx);
                                  handleDirectCheckout(grp.sellerName);
                                }}
                                className="neu-button-primary px-4 py-2 min-h-[42px] rounded-xl font-bold text-sm flex items-center gap-2"
                              >
                                Pay Direct <ArrowRight size={14} />
                              </button>
                            </div>
                          </div>

                          {/* Image-3 Style Global Deal Card with Same-Seller Hover Bundle Switcher */}
                          {(() => {
                            const activeIdx = Math.min(bundleItemIdxBySeller[grp.sellerName] || 0, grp.items.length - 1);
                            const item = grp.items[activeIdx] || grp.items[0];
                            if (!item) return null;
                            const hasMultiple = grp.items.length > 1;
                            const cycleNext = () => {
                              if (!hasMultiple) return;
                              setBundleItemIdxBySeller((prev) => ({
                                ...prev,
                                [grp.sellerName]: ((prev[grp.sellerName] || 0) + 1) % grp.items.length,
                              }));
                            };

                            return (
                              <div
                                onMouseEnter={cycleNext}
                                className="group/deal relative w-full h-64 sm:h-72 rounded-2xl overflow-hidden bg-slate-900 border border-[var(--border-color)] shadow-md hover:shadow-xl transition-all duration-300"
                              >
                                <WImageLoader
                                  src={item.image}
                                  alt={item.title}
                                  className="w-full h-full object-cover group-hover/deal:scale-105 transition-transform duration-500 pointer-events-none"
                                  objectFit="object-cover"
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-black/20 pointer-events-none" />

                                {/* Top-Left Image-3 Style Bundle Dots */}
                                <div className="absolute top-3 left-3 flex items-center gap-2 z-10">
                                  {hasMultiple ? (
                                    <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-black/55 backdrop-blur-md border border-white/15">
                                      {grp.items.map((bItem, bIdx) => (
                                        <button
                                          key={bItem.id}
                                          type="button"
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            setBundleItemIdxBySeller((prev) => ({ ...prev, [grp.sellerName]: bIdx }));
                                          }}
                                          aria-label={`View item ${bIdx + 1}`}
                                          className={`h-1.5 rounded-full transition-all ${
                                            bIdx === activeIdx ? 'w-4 bg-white' : 'w-1.5 bg-white/45 hover:bg-white/80'
                                          }`}
                                        />
                                      ))}
                                    </div>
                                  ) : (
                                    <span className="px-2.5 py-1 rounded-full bg-black/55 backdrop-blur-md text-white text-[10px] font-bold border border-white/15 flex items-center gap-1.5">
                                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                                      {item.seller}
                                    </span>
                                  )}
                                  {item.discount > 0 && (
                                    <span className="bg-emerald-500 text-white px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wider">
                                      -{item.discount}% OFF
                                    </span>
                                  )}
                                </div>

                                {/* Top-Right Bookmark & Remove */}
                                <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
                                  <button
                                    type="button"
                                    onClick={async (e) => {
                                      e.stopPropagation();
                                      try { await addToWishlist(item.productId); } catch(err) { toast.error('Failed to add to wishlist'); }
                                      try { await removeFromCart(item.productId); } catch(err) { toast.error('Failed to remove from cart'); }
                                    }}
                                    className="w-8 h-8 rounded-full bg-black/55 backdrop-blur-md text-white hover:bg-emerald-500 transition-colors flex items-center justify-center border border-white/15"
                                    title="Save for Later"
                                  >
                                    <Bookmark size={14} />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      removeFromCart(item.productId);
                                    }}
                                    className="w-8 h-8 rounded-full bg-black/55 backdrop-blur-md text-white hover:bg-red-500 transition-colors flex items-center justify-center border border-white/15"
                                    title="Remove item"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </div>

                                {/* Bottom Image-3 Style Overlay: Title, Price & Quantity */}
                                <div className="absolute bottom-0 inset-x-0 p-3.5 sm:p-4 flex items-end justify-between gap-3 z-10">
                                  <div className="min-w-0 flex-1">
                                    <h3 className="font-black text-sm sm:text-base text-white uppercase tracking-tight line-clamp-1">
                                      {item.title}
                                    </h3>
                                    <div className="flex items-center gap-2 mt-0.5">
                                      <span className="text-base sm:text-lg font-extrabold text-white">
                                        ₦{(item.price * item.quantity).toLocaleString()}
                                      </span>
                                      {item.discount > 0 && (
                                        <span className="text-xs text-white/60 line-through">
                                          ₦{(item.originalPrice * item.quantity).toLocaleString()}
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  {/* Compact Frosted Quantity Stepper */}
                                  <div className="flex items-center gap-1 bg-black/60 backdrop-blur-md rounded-xl p-1 border border-white/15 shrink-0">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        updateQuantity(item.productId, item.quantity - 1, item.variants);
                                      }}
                                      disabled={item.quantity <= 1}
                                      className="w-7 h-7 rounded-lg text-white hover:bg-white/20 disabled:opacity-40 flex items-center justify-center font-bold text-sm"
                                    >
                                      -
                                    </button>
                                    <span className="w-5 text-center text-xs font-extrabold text-white">{item.quantity}</span>
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        updateQuantity(item.productId, item.quantity + 1, item.variants);
                                      }}
                                      disabled={item.quantity >= (item.stock || 999)}
                                      className="w-7 h-7 rounded-lg text-white hover:bg-white/20 disabled:opacity-40 flex items-center justify-center font-bold text-sm"
                                    >
                                      +
                                    </button>
                                  </div>
                                </div>
                              </div>
                            );
                          })()}

                          {/* Per-Store Subtotal Summary (Button Removed) */}
                          <div className="mt-5 pt-4 border-t border-[var(--border-color)] flex items-center justify-between gap-3">
                            <div className="text-xs text-[var(--text-muted)] space-y-0.5">
                              <div>Store Subtotal: <span className="font-bold text-[var(--text-main)]">₦{grp.subtotal.toFixed(2)}</span></div>
                              <div>Direct Delivery est.: <span className="font-semibold text-[var(--text-main)]">₦{grp.directShipping.toFixed(2)}</span></div>
                            </div>
                            <span className="text-xs font-extrabold text-[var(--text-main)] bg-[var(--bg-tertiary)] px-3 py-1.5 rounded-lg border border-[var(--border-color)]">
                              Total: ₦{(grp.subtotal + grp.directShipping).toFixed(2)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Pagination Dots & Swipe Hint */}
                  {sellerGroups.length > 1 && (
                    <div className="flex flex-col items-center gap-2 pt-1">
                      <div className="flex items-center gap-2">
                        {sellerGroups.map((grp, idx) => (
                          <button
                            key={grp.sellerName}
                            type="button"
                            onClick={() => scrollToStoreCard(idx)}
                            aria-label={`View store ${grp.sellerName}`}
                            className={`h-2.5 rounded-full transition-all duration-300 ${
                              idx === safeStoreIndex
                                ? 'w-7 bg-[var(--accent-gray)]'
                                : 'w-2.5 bg-[var(--text-muted)]/35 hover:bg-[var(--text-muted)]/60'
                            }`}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] text-[var(--text-muted)] font-medium">
                        ← Swipe card horizontally to switch store →
                      </span>
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="lg:col-span-1">
              <div className="premium-glass p-6 sticky top-32 rounded-xl border border-[var(--border-color)]">
                <div className="border-b border-[var(--border-color)] pb-4 mb-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-xl font-bold">Order Summary</h3>
                    {sellerGroups.length > 0 && (
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--accent-gray)] truncate max-w-[160px]">
                        {activeStoreGroup?.sellerName}
                      </span>
                    )}
                  </div>
                </div>

                <div className="space-y-4 mb-6 text-[var(--text-muted)] text-sm">
                  <div className="flex justify-between"><span>Subtotal</span><span className="text-[var(--text-main)] font-bold"> ₦{subtotal.toFixed(2)}</span></div>
                  {gamificationDiscountAmount > 0 && (
                     <div className="flex justify-between text-gray-500"><span>Reward Applied</span><span className="font-bold">-₦{gamificationDiscountAmount.toFixed(2)}</span></div>
                  )}
                  {calculatedAdDiscount > 0 && (
                     <div className="flex justify-between text-lime-500"><span>Ad Boost Discount</span><span className="font-bold">-₦{calculatedAdDiscount.toFixed(2)}</span></div>
                  )}
                  {calculatedPromoDiscount > 0 && (
                     <div className="flex justify-between text-lime-500 font-semibold">
                       <span>🏷️ Promo ({appliedPromo?.code})</span>
                       <span className="font-bold">-₦{calculatedPromoDiscount.toFixed(2)}</span>
                     </div>
                  )}
                  {isFreeDeliveryPromo && (
                     <div className="flex justify-between text-emerald-500 font-semibold">
                       <span>🚚 Free Delivery ({appliedPromo?.code})</span>
                       <span className="font-bold">₦0.00</span>
                     </div>
                  )}
                  <div className="flex justify-between">
                    <span>Estimated Shipping</span>
                    <span className="text-[var(--text-main)] font-bold">
                      {isFreeDeliveryPromo ? 'FREE 🚚' : 'Calculated next step'}
                    </span>
                  </div>
                </div>
                
                <div className="flex gap-2 mb-2">
                   {appliedPromo ? (
                       <div className="flex-1 bg-lime-500/10 border border-lime-500/30 px-4 py-3 rounded-lg flex justify-between items-center text-[var(--text-main)]">
                           <div>
                               <div className="flex items-center gap-2">
                                 <span className="font-bold text-lime-500">{appliedPromo.code}</span>
                                 <span className="text-[10px] uppercase font-bold bg-lime-500/20 text-lime-700 dark:text-lime-400 px-2 py-0.5 rounded-full">Applied</span>
                               </div>
                               {appliedPromo.productId && (
                                 <p className="text-[11px] text-lime-700 dark:text-lime-400 mt-0.5 font-medium">Exclusive AI Negotiated Discount on this item</p>
                               )}
                           </div>
                           <button onClick={() => { setAppliedPromo(null); setPromoCodeInput(''); }} className="text-[var(--text-muted)] hover:text-red-400 transition-colors">
                               <X size={16} />
                           </button>
                       </div>
                   ) : (
                       <>
                           <input 
                              type="text" 
                              placeholder="Promo Code" 
                              value={promoCodeInput}
                              onChange={(e) => setPromoCodeInput(e.target.value.toUpperCase())}
                              className="flex-1 bg-[var(--bg-tertiary)] border border-[var(--border-color)] px-6 py-3 min-h-[44px] rounded-lg text-[var(--text-main)] focus:outline-none focus:border-[var(--accent-gray)] transition-colors"
                           />
                           <button 
                              onClick={handleApplyPromoCode}
                              className="bg-[var(--bg-tertiary)] text-[var(--accent-gray)] border border-[var(--border-color)] px-4 rounded-lg font-bold hover:bg-[var(--accent-gray)]/10 transition-colors"
                           >
                              Apply
                           </button>
                       </>
                   )}
                </div>
                {availablePromos.length > 0 && !appliedPromo && (
                  <div className="mb-6">
                    <p className="text-xs text-[var(--text-muted)] mb-2">Available Promos for your cart:</p>
                    <div className="flex flex-wrap gap-2">
                      {availablePromos
                        .filter(promo => !promo.sellerId || !activeStoreGroup?.items?.some(i => i.sellerId) || activeStoreGroup.items.some(i => String(i.sellerId) === String(promo.sellerId)))
                        .map(promo => (
                        <button
                          key={promo.id}
                          onClick={() => setPromoCodeInput(promo.code)}
                          className="text-xs bg-[var(--bg-secondary)] border border-[var(--accent-gray)] text-[var(--accent-gray)] px-2 py-1 rounded hover:bg-[var(--accent-gray)] hover:text-[var(--bg-primary)] transition-colors"
                        >
                          {promo.code} ({promo.discountType === 'FREE_DELIVERY' ? 'FREE DELIVERY 🚚' : promo.discountType === 'PERCENTAGE' ? `${promo.discountValue}% OFF` : `₦${promo.discountValue} OFF`})
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                
                <div className="flex justify-between items-center text-2xl font-extrabold mb-8 pt-4 border-t border-[var(--border-color)]">
                  <span>Total</span>
                  <span className="text-[var(--accent-gray)]"> ₦{Math.max(0, subtotal - gamificationDiscountAmount - calculatedPromoDiscount - calculatedAdDiscount).toFixed(2)}</span>
                </div>
                
                <div className="md:static sticky bottom-0 left-0 right-0 p-4 md:p-0 bg-[var(--bg-primary)] md:bg-transparent z-40 border-t md:border-none border-[var(--border-color)]">
                  <button 
                    onClick={() => handleContinueToShipping(null)}
                    disabled={isVerifying || !isOnline || scopedCartItems.length === 0}
                    className="bg-[var(--accent-gray)] text-[var(--bg-primary)] w-full py-4 px-4 text-base sm:text-lg font-bold flex items-center justify-center gap-2 md:mb-4 rounded-lg shadow-[0_0_15px_var(--accent-gray-dim)] hover:opacity-90 hover:scale-[1.02] transition-all duration-300 disabled:opacity-50"
                  >
                    {!isOnline ? (
                      <>
                        <WifiOff size={20} /> Connect to Checkout
                      </>
                    ) : (
                      <>
                        <span className="truncate">
                          {isVerifying
                            ? 'Verifying Prices...'
                            : activeStoreGroup
                              ? `Checkout ${activeStoreGroup.sellerName}`
                              : 'Continue to Shipping'}
                        </span>
                        <ArrowRight size={20} className="shrink-0" />
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center justify-center gap-2 text-xs text-[var(--text-muted)] mt-6 p-3 bg-[var(--bg-tertiary)] rounded border border-[var(--border-color)]">
                  <ShieldCheck size={16} className="text-[var(--accent-gray)]" /> Fully protected by Escrow
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 2: SHIPPING */}
        {checkoutStep === 2 && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-4 sm:mt-8">
             <div className="lg:col-span-2 space-y-6">
                <h2 className="text-2xl font-bold border-b border-[var(--border-color)] pb-4">Shipping Method</h2>
                
                <div 
                  onClick={() => setSelectedShipping('direct')}
                  className={`premium-glass p-6 rounded-xl border-2 cursor-pointer transition-all hover-3d ${selectedShipping === 'direct' ? 'border-[var(--accent-gray)] bg-[var(--accent-gray-dim)] shadow-[0_0_15px_var(--accent-gray-dim)]' : 'border-[var(--border-color)]'}`}
                >
                   <div className="flex justify-between items-start mb-2">
                     <div className="flex items-center gap-3">
                        <Truck size={24} className={selectedShipping === 'direct' ? 'text-[var(--accent-gray)]' : 'text-[var(--text-muted)]'} />
                        <h3 className="font-bold text-xl">Direct Delivery</h3>
                     </div>
                     <span className="font-bold text-lg">₦{baseDirectShipping.toFixed(2)}</span>
                   </div>
                   <p className="text-[var(--text-muted)] text-sm ml-9 mb-2">Items are dispatched directly from verified sellers to your specified delivery address.</p>
                   
                   {/* Per-seller breakdown */}
                   {selectedShipping === 'direct' && (
                     <div className="ml-9 p-4 bg-[var(--bg-tertiary)] rounded-lg border border-[var(--border-color)] space-y-2 mt-4">
                       <h4 className="text-xs font-bold uppercase text-[var(--text-muted)] mb-2">Shipping Breakdown by Seller</h4>
                       {Object.entries(scopedCartItems.reduce((acc, item) => {
                         if (!acc[item.seller]) acc[item.seller] = 0;
                         acc[item.seller] += ((item.directShippingRate || 0) * item.quantity);
                         return acc;
                       }, {})).map(([seller, cost]) => (
                         <div key={seller} className="flex justify-between text-sm">
                           <span>{seller}</span>
                           <span className="font-bold text-[var(--text-main)]">₦{cost.toFixed(2)}</span>
                         </div>
                       ))}
                     </div>
                   )}
                </div>

                <div 
                  onClick={() => setSelectedShipping('hub')}
                  className={`premium-glass p-6 rounded-xl border-2 cursor-pointer transition-all hover-3d ${selectedShipping === 'hub' ? 'border-[var(--accent-gray)] bg-[var(--accent-gray-dim)] shadow-[0_0_15px_var(--accent-gray-dim)]' : 'border-[var(--border-color)]'}`}
                >
                   <div className="flex justify-between items-start mb-2">
                     <div className="flex items-center gap-3">
                        <MapPin size={24} className={selectedShipping === 'hub' ? 'text-[var(--accent-gray)]' : 'text-[var(--text-muted)]'} />
                        <h3 className="font-bold text-xl">Store Pickup / Local Hub</h3>
                     </div>
                     <span className="font-bold text-lg">₦25.00</span>
                   </div>
                   <p className="text-[var(--text-muted)] text-sm ml-9">Pick up your order directly from the seller's physical store or designated local pickup hub.</p>
                </div>

                {/* Address Picker */}
                <div className="premium-glass p-5 rounded-xl border border-[var(--border-color)]">
                  <label className="block text-sm font-bold mb-3 flex items-center gap-2">
                    <MapPin size={16} className="text-[var(--accent-gray)]" /> Delivery Address
                  </label>
                  {profile?.addresses?.length > 0 ? (
                    <div className="relative">
                      <select
                        value={selectedAddress ?? 0}
                        onChange={e => setSelectedAddress(Number(e.target.value))}
                        className="w-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] focus:border-[var(--accent-gray)] rounded-lg px-4 py-3 text-white font-bold appearance-none pr-10 outline-none transition-colors"
                      >
                        {profile.addresses.map((addr, i) => (
                          <option key={i} value={i}>
                            {addr.street}, {addr.city}, {addr.state}, {addr.country}
                          </option>
                        ))}
                      </select>
                      <ChevronDown size={16} className="absolute right-3 top-4 text-[var(--text-muted)] pointer-events-none" />
                    </div>
                  ) : (
                    <div className="text-sm text-[var(--text-muted)] bg-[var(--bg-tertiary)] p-4 rounded-lg border border-[var(--border-color)] text-center">
                      <p className="mb-2">Using Guest Checkout Address.</p>
                      <Link to="/buyer/profile" className="text-[var(--accent-gray)] font-bold hover:underline">Log in to use saved addresses</Link>
                    </div>
                  )}
                </div>

                <button onClick={() => setCheckoutStep(1)} className="text-[var(--text-muted)] hover:text-white mt-8 inline-block">← Back to Cart</button>
             </div>

             <div className="lg:col-span-1">
              <div className="premium-glass p-6 sticky top-32 rounded-xl border border-[var(--border-color)]">
                <div className="flex items-center justify-between gap-2 mb-6 border-b border-[var(--border-color)] pb-4">
                  <h3 className="text-xl font-bold">Order Summary</h3>
                  {sellerGroups.length > 0 && (
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--accent-gray)] truncate max-w-[160px]">
                      {activeStoreGroup?.sellerName}
                    </span>
                  )}
                </div>
                <div className="space-y-4 mb-6 text-[var(--text-muted)] text-sm">
                  <div className="flex justify-between"><span>Subtotal</span><span className="text-[var(--text-main)] font-bold"> ₦{subtotal.toFixed(2)}</span></div>
                  {gamificationDiscountAmount > 0 && (
                     <div className="flex justify-between text-gray-500"><span>Reward Applied</span><span className="font-bold">-₦{gamificationDiscountAmount.toFixed(2)}</span></div>
                  )}
                  {calculatedAdDiscount > 0 && (
                     <div className="flex justify-between text-lime-500"><span>Ad Boost Discount</span><span className="font-bold">-₦{calculatedAdDiscount.toFixed(2)}</span></div>
                  )}
                  {calculatedPromoDiscount > 0 && (
                     <div className="flex justify-between text-gray-500"><span>Promo Discount</span><span className="font-bold">-₦{calculatedPromoDiscount.toFixed(2)}</span></div>
                  )}
                  <div className="flex justify-between"><span>Shipping ({selectedShipping === 'hub' ? 'Store Pickup' : 'Direct Delivery'})</span><span className="text-[var(--text-main)] font-bold"> ₦{shipping.toFixed(2)}</span></div>
                </div>
                <div className="flex justify-between items-center text-2xl font-extrabold mb-8 pt-4 border-t border-[var(--border-color)]">
                  <span>Total</span>
                  <span className="text-[var(--accent-gray)]"> ₦{total.toFixed(2)}</span>
                </div>
                <div className="md:static sticky bottom-0 left-0 right-0 p-4 md:p-0 bg-[var(--bg-primary)] md:bg-transparent z-40 border-t md:border-none border-[var(--border-color)]">
                  <button onClick={() => {
                    setCheckoutStep(3);
                  }} className="bg-[var(--accent-gray)] text-[var(--bg-primary)] w-full py-4 text-lg font-bold flex items-center justify-center gap-2 rounded-lg shadow-[0_0_15px_var(--accent-gray-dim)] hover:opacity-90 hover:scale-105 transition-all duration-300">
                    Continue to Payment <ArrowRight size={20} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* STEP 3: PAYMENT */}
        {checkoutStep === 3 && (
          <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 mt-4 sm:mt-8">
             <div className="lg:col-span-2 space-y-6">
                <h2 className="text-2xl font-bold border-b border-[var(--border-color)] pb-4">Secure Payment</h2>

                {/* ── Payment Method Cards (respects seller's payment preferences — Card/Online removed) ── */}
                <div className="space-y-4">
                  {[
                    ...(sellerPaymentPrefs.directBank !== false || sellerPaymentPrefs.fintechTransfer !== false ? [{
                      id: 'direct_bank',
                      label: 'Direct Bank & Fintech Transfer',
                      desc: "Pay via OPay, Moniepoint, PalmPay, Kuda or any Nigerian Bank (Access, GTBank, UBA, Zenith, First Bank) & upload proof for instant receipt.",
                      icon: <Building2 size={24} />,
                      badge: '🟢 Instant Receipt Flow',
                      badgeColor: 'text-lime-500 font-bold'
                    }] : []),
                    ...(sellerPaymentPrefs.cod !== false ? [{
                      id: 'cod',
                      label: 'Cash on Delivery (COD)',
                      desc: 'Pay securely with cash or POS directly upon receiving or picking up your order from the seller.',
                      icon: <Banknote size={24} />,
                      badge: '🤝 Pay on Receipt',
                      badgeColor: 'text-amber-500 font-bold'
                    }] : []),
                  ].map((method, idx) => (
                    <React.Fragment key={method.id}>
                    <div
                      onClick={() => setSelectedPayment(method.id)}
                      className={`nue-glass-card p-5 rounded-2xl border-2 cursor-pointer transition-all ${
                        selectedPayment === method.id
                          ? 'border-lime-500 bg-lime-500/5 shadow-md'
                          : 'border-[var(--border-color)]'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-5 h-5 rounded-full border-2 flex-shrink-0 flex items-center justify-center ${
                          selectedPayment === method.id ? 'border-lime-500' : 'border-[var(--text-muted)]'
                        }`}>
                          {selectedPayment === method.id && <div className="w-2.5 h-2.5 rounded-full bg-lime-500" />}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-3 flex-wrap">
                            <h3 className="font-bold text-base">{method.label}</h3>
                            <span className={`text-xs font-semibold ${method.badgeColor}`}>{method.badge}</span>
                          </div>
                          <p className="text-xs text-[var(--text-muted)] mt-1">{method.desc}</p>
                        </div>
                        <div className={selectedPayment === method.id ? 'text-lime-500' : 'text-[var(--text-muted)]'}>
                          {method.icon}
                        </div>
                      </div>

                      {/* Seller Multi-Bank Account Selector (inside Direct Bank Transfer) */}
                      {method.id === 'direct_bank' && selectedPayment === 'direct_bank' && (
                        <div
                          onClick={(e) => e.stopPropagation()}
                          className="mt-4 pt-4 border-t border-[var(--border-color)] space-y-4"
                        >
                          {sellerBankList.length > 0 && (
                            <div className="space-y-2">
                              <div className="flex items-center justify-between">
                                <span className="text-[11px] font-extrabold uppercase tracking-wider text-lime-700 dark:text-lime-400">
                                  Seller Receiving Bank Accounts ({sellerBankList.length} Available)
                                </span>
                                <span className="text-[11px] text-[var(--text-muted)]">Click a bank to select</span>
                              </div>
                              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {sellerBankList.map((bank, bIdx) => {
                                  const isChosen = bIdx === selectedBankIndex;
                                  return (
                                    <button
                                      key={bank.id || bIdx}
                                      type="button"
                                      onClick={() => {
                                        setSelectedBankIndex(bIdx);
                                        setProofSellerBank(bank);
                                      }}
                                      className={`p-3 rounded-xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
                                        isChosen
                                          ? 'bg-lime-500/15 border-lime-500 ring-1 ring-lime-500/40'
                                          : 'bg-[var(--bg-tertiary)] border-[var(--border-color)] hover:border-lime-500/50'
                                      }`}
                                    >
                                      <BankLogoBadge bankName={bank.bankName} size="sm" shape="circle" />
                                      <div className="min-w-0 flex-1">
                                        <div className="flex items-center justify-between gap-1">
                                          <span className="text-xs font-black truncate text-[var(--text-main)]">{bank.bankName}</span>
                                          {isChosen && <CheckCircle2 size={14} className="text-lime-500 shrink-0" />}
                                        </div>
                                        <p className="text-xs font-mono font-bold text-lime-700 dark:text-lime-400 truncate">
                                          {bank.accountNumber}
                                        </p>
                                        <p className="text-[10px] text-[var(--text-muted)] truncate">{bank.accountName}</p>
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    {idx === 0 && (
                      <div className="py-2">
                        <CircularBankLogoStrip
                          darkSurface={true}
                          selectedBankName={buyerTransferFromBank || sellerBankList[selectedBankIndex]?.bankName || ''}
                          sellerAccounts={sellerBankList}
                          title="Supported Nigerian Wallets & Banks (OPay, Moniepoint, PalmPay, Access, GTBank, UBA)"
                          onSelectBank={(preset, matchedSellerAcct) => {
                            setSelectedBankIndex((prevIdx) => {
                              if (matchedSellerAcct) {
                                const bIdx = sellerBankList.findIndex((b) => b.id === matchedSellerAcct.id);
                                if (bIdx >= 0) {
                                  setProofSellerBank(sellerBankList[bIdx]);
                                  return bIdx;
                                }
                              }
                              return prevIdx;
                            });
                            setBuyerTransferFromBank(preset.name);
                          }}
                        />
                      </div>
                    )}
                    </React.Fragment>
                  ))}
                </div>

                <div className="mt-6 p-5 bg-[var(--bg-tertiary)] rounded-xl border border-[var(--border-color)]">
                   <p className="text-xs text-[var(--text-muted)]">By clicking "Place Order" you agree to our Escrow Terms of Service. Funds held in escrow are released to the seller only after you confirm receipt.</p>
                </div>

                <button onClick={() => setCheckoutStep(2)} className="text-[var(--text-muted)] hover:text-white mt-4 inline-block">← Back to Shipping</button>
             </div>

             <div className="lg:col-span-1">
              <div className="premium-glass p-6 sticky top-32 rounded-xl border border-[var(--border-color)]">
                <div className="flex items-center justify-between gap-2 mb-6 border-b border-[var(--border-color)] pb-4">
                  <h3 className="text-xl font-bold">Order Summary</h3>
                  {sellerGroups.length > 0 && (
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[var(--bg-tertiary)] border border-[var(--border-color)] text-[var(--accent-gray)] truncate max-w-[160px]">
                      {activeStoreGroup?.sellerName}
                    </span>
                  )}
                </div>

                {checkoutError && (
                  <div className="mb-6 p-4 premium-glass rounded-xl border border-red-500/50 bg-red-900/20">
                    <div className="flex gap-4">
                      <div className="w-10 h-10 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center shrink-0">
                        <Zap size={20} />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold text-red-400 mb-1">Checkout Notice</h4>
                        <p className="text-gray-300 text-sm mb-3">
                          {typeof checkoutError === 'object' ? (checkoutError?.message || checkoutError?.code || JSON.stringify(checkoutError)) : String(checkoutError || '')}
                        </p>
                        <div className="flex items-center gap-3">
                          {selectedPayment !== 'direct_bank' && (
                            <button 
                              onClick={() => {
                                setCheckoutError(null);
                                setSelectedPayment('direct_bank');
                              }}
                              className="px-4 py-2 bg-[var(--bg-tertiary)] hover:bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-lg text-xs font-bold transition-all cursor-pointer"
                            >
                              Try Direct Bank Transfer
                            </button>
                          )}
                          <button 
                            onClick={() => setCheckoutError(null)}
                            className="px-4 py-2 text-gray-400 hover:text-white text-xs transition-all cursor-pointer"
                          >
                            Dismiss
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
                <div className="space-y-4 mb-6 text-[var(--text-muted)] text-sm">
                  <div className="flex justify-between"><span>Subtotal</span><span className="text-[var(--text-main)] font-bold"> ₦{subtotal.toFixed(2)}</span></div>
                  {gamificationDiscountAmount > 0 && (
                     <div className="flex justify-between text-gray-500"><span>Reward Applied</span><span className="font-bold">-₦{gamificationDiscountAmount.toFixed(2)}</span></div>
                  )}
                  {calculatedAdDiscount > 0 && (
                     <div className="flex justify-between text-lime-500"><span>Ad Boost Discount</span><span className="font-bold">-₦{calculatedAdDiscount.toFixed(2)}</span></div>
                  )}
                  {calculatedPromoDiscount > 0 && (
                     <div className="flex justify-between text-gray-500"><span>Promo Discount</span><span className="font-bold">-₦{calculatedPromoDiscount.toFixed(2)}</span></div>
                  )}
                  <div className="flex justify-between"><span>Shipping</span><span className="text-[var(--text-main)] font-bold"> ₦{shipping.toFixed(2)}</span></div>
                </div>
                <div className="flex justify-between items-center text-2xl font-extrabold mb-8 pt-4 border-t border-[var(--border-color)]">
                  <span>Total</span>
                  <span className="text-[var(--accent-gray)]"> ₦{total.toFixed(2)}</span>
                </div>
                <div className="md:static sticky bottom-0 left-0 right-0 p-4 md:p-0 bg-[var(--bg-primary)] md:bg-transparent z-40 border-t md:border-none border-[var(--border-color)]">
                  <button onClick={handleCheckout} disabled={loading} className="bg-[var(--accent-gray)] text-[var(--bg-primary)] w-full py-5 text-xl font-extrabold flex items-center justify-center gap-2 rounded-lg shadow-[0_0_15px_var(--accent-gray-dim)] hover:opacity-90 hover:scale-105 transition-all duration-300 uppercase tracking-widest disabled:opacity-50">
                    {loading ? 'Processing...' : 'Place Order'} <ShieldCheck size={24} />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom strip moved between the 2 payment system types */}
          </>
        )}

        {/* STEP 4: DONE / RECEIPT */}
        {checkoutStep === 4 && (
          <div className="mt-8 sm:mt-16 flex flex-col items-center max-w-lg mx-auto text-center w-full">
            {/* Opay-style Success Header */}
            <div className="mb-8 flex flex-col items-center">
              <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 shadow-xl ${
                selectedPayment === 'direct_bank' ? 'bg-amber-500 shadow-amber-500/30' :
                selectedPayment === 'cod' ? 'bg-lime-500 shadow-lime-500/30' :
                'bg-lime-500 shadow-lime-500/30'
              }`}>
                 {selectedPayment === 'direct_bank' ? (
                   <Clock size={48} className="text-white" />
                 ) : selectedPayment === 'cod' ? (
                   <Banknote size={48} className="text-white" />
                 ) : (
                   <CheckCircle2 size={56} className="text-white" />
                 )}
              </div>
              <h1 className="text-3xl font-extrabold text-[var(--text-main)] mb-2">
                {selectedPayment === 'direct_bank' ? 'Payment Pending Verification' : 
                 selectedPayment === 'cod' ? 'Order Placed (Cash on Delivery)' : 
                 'Payment Successful'}
              </h1>
              <p className="text-[var(--text-muted)] text-base">
                Order #{orderReceipt?.id?.substring(0,8)?.toUpperCase() || 'GX-8849'} {
                  selectedPayment === 'direct_bank' ? 'is awaiting seller verification of your payment receipt.' :
                  selectedPayment === 'cod' ? 'will be settled upon receiving your delivery.' :
                  'has been secured in escrow.'
                }
              </p>
            </div>

            {/* Opay-style Large Amount */}
            <div className="mb-10">
              <span className="text-5xl font-black text-[var(--text-main)] tracking-tight">₦{(finalReceipt?.total || total).toFixed(2)}</span>
            </div>
            
            {/* Opay-style Receipt Card */}
            <div className="w-full bg-white dark:bg-[#151515] rounded-[2rem] p-8 shadow-2xl text-left mb-8 relative border border-gray-100 dark:border-white/5">
                <div className="absolute top-6 right-6 print:hidden">
                   <button onClick={handlePrint} className="text-gray-400 hover:text-lime-500 transition-colors p-2 bg-gray-50 dark:bg-black/20 rounded-full">
                      <Printer size={20} />
                   </button>
                </div>
                
                <h3 className="text-gray-900 dark:text-white font-bold text-lg mb-8 uppercase tracking-widest text-center border-b border-gray-100 dark:border-white/5 pb-4">Transaction Details</h3>
                
                <div className="space-y-6 text-base">
                   <div className="flex justify-between items-center">
                     <span className="text-gray-500 dark:text-gray-400 font-medium">Date & Time</span>
                     <span className="text-gray-900 dark:text-white font-bold">{new Date().toLocaleString()}</span>
                   </div>
                   <div className="flex justify-between items-center">
                     <span className="text-gray-500 dark:text-gray-400 font-medium">Payment Method</span>
                     <span className="text-gray-900 dark:text-white font-bold">
                       {selectedPayment === 'direct_bank' ? 'Direct Bank Transfer' :
                        selectedPayment === 'cod' ? 'Cash on Delivery' :
                        selectedPayment.replace('_', ' ')}
                     </span>
                   </div>
                   <div className="flex justify-between items-center">
                     <span className="text-gray-500 dark:text-gray-400 font-medium">Status</span>
                     <span className={
                       selectedPayment === 'direct_bank' ? 'text-amber-500 font-bold bg-amber-500/10 px-3 py-1 rounded-full text-sm' :
                       selectedPayment === 'cod' ? 'text-lime-500 font-bold bg-lime-500/10 px-3 py-1 rounded-full text-sm' :
                       'text-lime-500 font-bold bg-lime-500/10 px-3 py-1 rounded-full text-sm'
                     }>
                        {selectedPayment === 'direct_bank' ? 'Pending Verification' : selectedPayment === 'cod' ? 'Pay on Delivery' : 'Successful'}
                     </span>
                   </div>
                   <div className="flex justify-between items-center">
                     <span className="text-gray-500 dark:text-gray-400 font-medium">Reference</span>
                     <span className="text-gray-900 dark:text-white font-bold uppercase">{orderReceipt?.id?.substring(0,12) || 'TXN-GX-8849'}</span>
                   </div>
                </div>

                <div className="mt-8 pt-6 border-t border-dashed border-gray-200 dark:border-gray-800 space-y-4 text-base relative">
                   {/* Notch cutouts for receipt effect */}
                   <div className="absolute -top-3 -left-11 w-6 h-6 bg-[var(--bg-primary)] rounded-full"></div>
                   <div className="absolute -top-3 -right-11 w-6 h-6 bg-[var(--bg-primary)] rounded-full"></div>

                   <div className="flex justify-between items-center">
                     <span className="text-gray-500 dark:text-gray-400">Subtotal</span>
                     <span className="text-gray-900 dark:text-white font-semibold">₦{(finalReceipt?.subtotal || subtotal).toFixed(2)}</span>
                   </div>
                   {(finalReceipt?.gamificationDiscountAmount > 0 || gamificationDiscountAmount > 0) && (
                      <div className="flex justify-between items-center text-lime-500">
                        <span>Reward Discount</span>
                        <span className="font-semibold">-₦{(finalReceipt?.gamificationDiscountAmount || gamificationDiscountAmount).toFixed(2)}</span>
                      </div>
                   )}
                   {(finalReceipt?.adDiscountAmount > 0 || calculatedAdDiscount > 0) && (
                      <div className="flex justify-between items-center text-lime-500">
                        <span>Ad Boost Discount</span>
                        <span className="font-semibold">-₦{(finalReceipt?.adDiscountAmount || calculatedAdDiscount).toFixed(2)}</span>
                      </div>
                   )}
                   {(finalReceipt?.promoDiscount > 0 || calculatedPromoDiscount > 0 || appliedPromo?.promoCard) && (
                      <div className="flex justify-between items-center text-lime-500">
                        <span>Promo Card ({orderReceipt?.promoCode || appliedPromo?.code || 'APPLIED'})</span>
                        <span className="font-semibold">
                          {(finalReceipt?.promoDiscount || calculatedPromoDiscount) > 0
                            ? `-₦${(finalReceipt?.promoDiscount || calculatedPromoDiscount).toFixed(2)}`
                            : 'FREE DELIVERY 🚚'}
                        </span>
                      </div>
                   )}
                   <div className="flex justify-between items-center">
                     <span className="text-gray-500 dark:text-gray-400">Shipping Fee</span>
                     <span className="text-gray-900 dark:text-white font-semibold">
                       {isFreeDeliveryPromo ? '₦0.00 (Free Delivery 🚚)' : `₦${(finalReceipt?.shipping ?? shipping).toFixed(2)}`}
                     </span>
                   </div>
                </div>
            </div>

            {selectedPayment === 'direct_bank' && (orderReceipt?.seller?.store || proofSellerBank || orderReceipt?.bankDetails) && (() => {
                const bank = proofSellerBank || orderReceipt?.seller?.store || orderReceipt?.bankDetails;
                return (
                  <div className="w-full nue-glass-card rounded-[2rem] p-6 sm:p-8 border border-lime-500/30 text-left mb-6">
                     <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
                       <div className="flex items-center gap-3">
                         <BankLogoBadge bankName={orderReceipt?.bankName || bank?.bankName} size="md" />
                         <div>
                           <h3 className="text-lime-700 dark:text-lime-400 font-extrabold text-base flex items-center gap-1.5">
                             Transfer Details & Proof
                           </h3>
                           <p className="text-xs text-[var(--text-muted)]">Paid via {orderReceipt?.bankName || bank?.bankName || 'Direct Bank'}</p>
                         </div>
                       </div>
                       <button
                         type="button"
                         onClick={() => setIsPrintableReceiptOpen(true)}
                         className="px-4 py-2 rounded-xl nue-glass-primary text-xs font-black flex items-center gap-1.5 cursor-pointer"
                       >
                         <Receipt size={14} /> Official Receipt
                       </button>
                     </div>
                     
                     <div className="bg-[var(--bg-primary)] rounded-2xl p-5 space-y-3 border border-[var(--border-color)] text-sm">
                        <div className="flex justify-between"><span className="text-[var(--text-muted)]">Bank Name</span><span className="font-bold text-[var(--text-main)] text-right">{orderReceipt?.bankName || bank?.bankName || 'N/A'}</span></div>
                        <div className="flex justify-between"><span className="text-[var(--text-muted)]">Account Number</span><span className="font-mono font-bold text-[var(--text-main)] text-right">{orderReceipt?.accountNumber || bank?.accountNumber || 'N/A'}</span></div>
                        <div className="flex justify-between"><span className="text-[var(--text-muted)]">Account Name</span><span className="font-bold text-[var(--text-main)] text-right">{orderReceipt?.accountName || bank?.accountName || 'N/A'}</span></div>
                        {orderReceipt?.transactionRef && (
                          <div className="flex justify-between"><span className="text-[var(--text-muted)]">Transfer Reference</span><span className="font-mono font-bold text-lime-600 dark:text-lime-400 text-right">{orderReceipt.transactionRef}</span></div>
                        )}
                     </div>
                  </div>
                );
            })()}

             <div className="flex gap-3 w-full flex-col">
                <button
                  type="button"
                  onClick={() => setIsPrintableReceiptOpen(true)}
                  className="w-full py-4 px-5 rounded-2xl border border-lime-500/35 bg-lime-500/10 hover:bg-lime-500/20 text-lime-700 dark:text-lime-300 font-black flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Receipt size={18} />
                  <span>View Official Buyer Receipt</span>
                </button>
                <Link to="/buyer/dashboard" className={`w-full text-white font-bold py-4 rounded-2xl transition-all shadow-lg hover:-translate-y-1 ${
                  selectedPayment === 'direct_bank' ? 'bg-amber-500 shadow-amber-500/20 hover:bg-amber-600' :
                  selectedPayment === 'cod' ? 'bg-lime-500 shadow-lime-500/20 hover:bg-lime-500' :
                  'bg-lime-500 shadow-lime-500/20 hover:bg-lime-500'
                }`}>Track My Order</Link>
                <Link to="/shop" className="w-full bg-white dark:bg-[#151515] border border-gray-100 dark:border-white/5 text-[var(--text-main)] py-4 font-bold rounded-2xl hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">Done</Link>
             </div>
          </div>
        )}
      </div>

      {/* Upgraded Multi-Bank Direct Transfer Panel & Instant Order Receipt */}
      {isProofModalOpen && (() => {
        const rawBank = sellerBankList[selectedBankIndex] || proofSellerBank || {};
        const isPlaceholderBank = !rawBank?.accountNumber || rawBank.accountNumber === '1234567890' || /openslug/i.test(rawBank.bankName || '');
        const activeBank = isPlaceholderBank ? {} : rawBank;
        return (
        <div className="fixed inset-0 z-50 flex items-stretch sm:items-center justify-center bg-black/60 backdrop-blur-sm p-0 sm:p-4 overflow-y-auto">
          <div className="bg-[var(--bg-primary)] sm:bg-[var(--bg-secondary)] text-[var(--text-main)] border-0 sm:border sm:border-[var(--border-color)] rounded-none sm:rounded-3xl w-full sm:max-w-lg min-h-screen sm:min-h-0 p-5 sm:p-7 relative overflow-hidden sm:my-auto sm:max-h-[92vh] overflow-y-auto shadow-2xl">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-lime-400 via-lime-500 to-lime-600" />
            
            <button 
              type="button"
              onClick={() => { setIsProofModalOpen(false); setProofUploadSuccess(false); setProofSellerName(null); }}
              className="absolute top-4 right-4 p-2 rounded-xl nue-glass-btn text-[var(--text-muted)] hover:text-[var(--text-main)] transition cursor-pointer z-20"
              aria-label="Close modal"
            >
              <X size={18} />
            </button>

            {proofUploadSuccess ? (
              <div className="relative z-10 space-y-5 pt-2">
                {/* Centered Glossy Green 3D Checkmark & Payment Successful Hero */}
                <div className="relative rounded-3xl bg-gradient-to-b from-emerald-500/15 via-emerald-500/5 to-transparent pt-6 pb-2 px-4 text-center">
                  <div className="mx-auto w-20 h-20 rounded-full bg-gradient-to-br from-emerald-400 via-emerald-500 to-green-600 shadow-[0_14px_30px_rgba(16,185,129,0.35),inset_0_2px_6px_rgba(255,255,255,0.45)] flex items-center justify-center text-white mb-4">
                    <Check size={40} strokeWidth={3.2} />
                  </div>
                  <h2 className="text-2xl font-black text-[var(--text-main)] tracking-tight">
                    Payment Successful 🎉
                  </h2>
                  <p className="text-xs sm:text-sm text-[var(--text-muted)] mt-1.5 max-w-xs mx-auto leading-relaxed">
                    Your payment proof has been submitted. Your official order receipt is ready below.
                  </p>
                </div>

                {/* Instant Formatted Order Receipt Preview */}
                <div className="bg-white text-slate-900 rounded-2xl p-5 border border-slate-200 shadow-lg space-y-3 text-xs">
                  <div className="flex items-center justify-between border-b border-dashed border-slate-300 pb-3">
                    <div>
                      <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">Receipt Reference</p>
                      <p className="font-mono font-black text-sm text-slate-900">
                        #{String(submittedReceiptOrder?.id || proofOrderId || 'ORDER').slice(-8).toUpperCase()}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">Amount Paid</p>
                      <p className="text-lg font-black text-lime-700">
                        ₦{Number(
                          proofTotal ||
                          submittedReceiptOrder?.totalAmount ||
                          submittedReceiptOrder?.total ||
                          finalReceipt?.total ||
                          (Array.isArray(submittedReceiptOrder?.items)
                            ? submittedReceiptOrder.items.reduce((s, it) => s + Number(it.price || 0) * Number(it.quantity || 1), 0)
                            : 0)
                        ).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                  </div>

                  {/* Selected Bank with Bank Logo */}
                  <div className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <BankLogoBadge bankName={activeBank.bankName} size="sm" />
                      <div className="min-w-0">
                        <p className="font-extrabold text-slate-900 truncate">{activeBank.bankName || 'Direct Bank Transfer'}</p>
                        <p className="font-mono text-[11px] text-slate-600 truncate">
                          {activeBank.accountNumber
                            ? `${activeBank.accountNumber}${activeBank.accountName ? ` • ${activeBank.accountName}` : ''}`
                            : `Verified Transfer • ${proofSellerName || "whats'app shop"}`}
                        </p>
                      </div>
                    </div>
                    <span className="text-[10px] font-mono font-bold text-slate-500 shrink-0">
                      Ref: {proofTransactionRef}
                    </span>
                  </div>

                  {/* Ordered Items */}
                  {Array.isArray(submittedReceiptOrder?.items) && submittedReceiptOrder.items.length > 0 && (
                    <div className="border-t border-dashed border-slate-200 pt-2.5 space-y-1.5">
                      <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">Items</p>
                      {consolidateOrderItems(submittedReceiptOrder.items).map((it, idx) => (
                        <div key={it.productId || it.id || idx} className="flex justify-between items-center">
                          <span className="font-semibold text-slate-700 truncate pr-2">
                            {it.quantity}x {it.product?.title || it.title || 'Item'}
                          </span>
                          <span className="font-mono font-bold text-slate-900 shrink-0">
                            ₦{(Number(it.priceAtTime ?? it.price ?? it.product?.price ?? 0) * (it.quantity || 1)).toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Applied Promo Card Strip in Quick Receipt */}
                  {submittedReceiptOrder?.promoCard && (
                    <div className="border-t border-dashed border-slate-200 pt-2.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <img
                          src={submittedReceiptOrder.promoCard.imageUrl || '/campaigns/add-to-cart.png'}
                          alt={submittedReceiptOrder.promoCard.headline || 'Promo'}
                          className="w-8 h-8 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                        <div className="min-w-0">
                          <p className="text-[10px] font-black uppercase tracking-wider text-emerald-700 truncate">
                            {submittedReceiptOrder.promoCard.headline || submittedReceiptOrder.promoCard.name}
                          </p>
                          <p className="text-[10px] font-mono font-bold text-slate-500">
                            CODE: {submittedReceiptOrder.promoCard.promoCode}
                          </p>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black font-mono shrink-0">
                        {submittedReceiptOrder.promoCard.discountSaved > 0
                          ? `-₦${Number(submittedReceiptOrder.promoCard.discountSaved).toLocaleString()}`
                          : 'FREE DELIVERY'}
                      </span>
                    </div>
                  )}

                  {/* Payment Proof Thumbnail & Delivery */}
                  <div className="border-t border-dashed border-slate-200 pt-2.5 flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-bold uppercase text-slate-400">Delivery To</p>
                      <p className="text-[11px] font-medium text-slate-700 truncate">{proofDeliveryAddress}</p>
                    </div>
                    {proofPreviewUrl && (
                      <img src={proofPreviewUrl} alt="Payment proof" className="w-12 h-12 rounded-lg object-cover border border-slate-200 shrink-0" />
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setIsPrintableReceiptOpen(true)}
                    className="py-3 px-4 rounded-xl nue-glass-btn font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Printer size={15} /> Print / Full Receipt
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsProofModalOpen(false);
                      setCheckoutStep(4);
                      setOrderReceipt(submittedReceiptOrder || { id: proofOrderId, seller: { store: activeBank } });
                    }}
                    className="py-3 px-4 rounded-xl nue-glass-primary font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <span>Continue to Orders</span>
                    <ArrowRight size={15} />
                  </button>
                </div>
              </div>
            ) : (
              <div className="relative z-10">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2.5 rounded-2xl bg-lime-500/15 border border-lime-500/30 text-lime-500">
                    <Building2 size={24} />
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-[var(--text-main)]">Direct Bank Transfer</h2>
                    <p className="text-xs text-[var(--text-muted)]">Select seller bank, copy account, & upload proof</p>
                  </div>
                </div>

                {/* Amount Banner */}
                <div className="p-4 rounded-2xl bg-gradient-to-r from-lime-500/15 via-lime-500/10 to-transparent border border-lime-500/30 flex items-center justify-between mb-4">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-muted)]">Amount to Pay</span>
                  <span className="text-2xl font-black text-lime-600 dark:text-lime-400">₦{proofTotal.toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                </div>

                {/* Multi-Bank Seller Receiving Selector Grid */}
                {sellerBankList.length > 0 && (
                  <div className="mb-4">
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                        Seller Receiving Accounts ({sellerBankList.length})
                      </label>
                      <span className="text-[10px] text-lime-600 dark:text-lime-400 font-bold">Tap to switch bank</span>
                    </div>
                    <div className="flex items-center gap-2.5 overflow-x-auto pb-1.5 snap-x">
                      {sellerBankList.map((bank, idx) => {
                        const selected = idx === selectedBankIndex;
                        return (
                          <button
                            key={bank.id || idx}
                            type="button"
                            onClick={() => {
                              setSelectedBankIndex(idx);
                              setProofSellerBank(bank);
                            }}
                            className={`p-2.5 rounded-2xl border text-left flex items-center gap-2.5 transition-all cursor-pointer shrink-0 min-w-[175px] snap-start ${
                              selected
                                ? 'bg-lime-500/15 border-lime-500 shadow-xs ring-1 ring-lime-500/40'
                                : 'bg-[var(--bg-primary)] border-[var(--border-color)] hover:border-lime-500/50'
                            }`}
                          >
                            <BankLogoBadge bankName={bank.bankName} size="xs" shape="circle" />
                            <div className="min-w-0">
                              <p className="text-[11px] font-extrabold truncate text-[var(--text-main)]">{bank.bankName}</p>
                              <p className="text-[10px] font-mono text-[var(--text-muted)] truncate">{bank.accountNumber}</p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Selected Bank Detail Card with Logo & 1-Click Copy (or No Payment Detail Notice) */}
                {isPlaceholderBank ? (
                  <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 mb-4 space-y-3 text-center">
                    <p className="text-sm font-black text-amber-500">No payment detail available</p>
                    <p className="text-xs text-[var(--text-muted)]">
                      This seller has not added bank or wallet details yet. Please contact the seller on WhatsApp to complete payment.
                    </p>
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(`Hello ${proofSellerName || 'Seller'}, I want to pay for my order #${String(proofOrderId || '').slice(-6).toUpperCase()} (₦${proofTotal.toLocaleString()}). Please share your payment details.`)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-extrabold transition-colors"
                    >
                      Contact Seller on WhatsApp
                    </a>
                  </div>
                ) : (
                <div className="bg-[var(--bg-primary)] border border-[var(--border-color)] rounded-2xl p-4 mb-4 space-y-2.5">
                  <div className="flex items-center gap-3 pb-2.5 border-b border-[var(--border-color)]">
                    <BankLogoBadge bankName={activeBank?.bankName} size="md" />
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-bold">Pay Into Bank</p>
                      <p className="text-base font-black text-[var(--text-main)] truncate">{activeBank?.bankName || 'Not Provided'}</p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-bold">Account Number</p>
                      <p className="text-xl font-black font-mono tracking-wider text-lime-600 dark:text-lime-400">
                        {activeBank?.accountNumber || 'N/A'}
                      </p>
                    </div>
                    {activeBank?.accountNumber && (
                      <button
                        type="button"
                        onClick={() => {
                          navigator.clipboard.writeText(activeBank.accountNumber);
                          setCopiedBankAcct(true);
                          toast.success('Account number copied!');
                          setTimeout(() => setCopiedBankAcct(false), 2000);
                        }}
                        className="px-3 py-1.5 rounded-xl nue-glass-btn text-xs font-bold flex items-center gap-1.5 cursor-pointer shrink-0"
                      >
                        {copiedBankAcct ? <Check size={13} className="text-lime-500" /> : <Copy size={13} />}
                        <span>{copiedBankAcct ? 'Copied' : 'Copy'}</span>
                      </button>
                    )}
                  </div>

                  <div className="flex items-center justify-between text-xs pt-1">
                    <span className="text-[var(--text-muted)] font-semibold">Account Name:</span>
                    <span className="font-extrabold text-[var(--text-main)] text-right">{activeBank?.accountName || 'N/A'}</span>
                  </div>
                  {activeBank?.instructions && (
                    <p className="text-[11px] text-lime-700 dark:text-lime-400 bg-lime-500/10 px-3 py-1.5 rounded-lg border border-lime-500/20">
                      💡 {activeBank.instructions}
                    </p>
                  )}
                </div>
                )}

                {/* Upload Proof Inputs */}
                <div className="space-y-3 mb-5">
                  <div>
                    <label className="block text-xs font-bold text-[var(--text-main)] mb-1.5">Upload Payment Proof Screenshot</label>
                    <label className="flex items-center gap-3 p-3 rounded-xl bg-[var(--bg-primary)] border border-dashed border-lime-500/60 hover:border-lime-500 cursor-pointer transition-colors">
                      {proofPreviewUrl ? (
                        <img src={proofPreviewUrl} alt="Preview" className="w-11 h-11 rounded-lg object-cover border border-[var(--border-color)] shrink-0" />
                      ) : (
                        <div className="w-11 h-11 rounded-lg bg-lime-500/15 flex items-center justify-center text-lime-500 shrink-0">
                          <Upload size={18} />
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-bold text-[var(--text-main)] truncate">
                          {proofFile ? proofFile.name : 'Choose transfer receipt image...'}
                        </p>
                        <p className="text-[10px] text-[var(--text-muted)]">PNG, JPG screenshot from bank app</p>
                      </div>
                      <input 
                        type="file" 
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            setProofFile(file);
                            try { setProofPreviewUrl(URL.createObjectURL(file)); } catch {}
                          }
                        }}
                      />
                    </label>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[var(--text-main)] mb-1.5">Transaction Reference / Sender Name</label>
                    <input 
                      type="text" 
                      value={proofTransactionRef}
                      onChange={(e) => setProofTransactionRef(e.target.value)}
                      placeholder="E.g., TRF-2026-XYZ or Sender Name"
                      className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] focus:border-lime-500 outline-none rounded-xl p-3 text-sm text-[var(--text-main)] placeholder-gray-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[var(--text-main)] mb-1.5">Delivery / Pickup Address</label>
                    <textarea 
                      value={proofDeliveryAddress}
                      onChange={(e) => setProofDeliveryAddress(e.target.value)}
                      placeholder="Provide your exact delivery address, or specify pickup location."
                      className="w-full bg-[var(--bg-primary)] border border-[var(--border-color)] focus:border-lime-500 outline-none rounded-xl p-3 text-sm text-[var(--text-main)] placeholder-gray-500 resize-none h-20"
                    ></textarea>
                  </div>
                </div>

                <button 
                  type="button"
                  onClick={handleUploadProof}
                  disabled={isUploadingProof || !proofFile || !proofTransactionRef || !proofDeliveryAddress}
                  className="w-full py-3.5 rounded-2xl nue-glass-primary font-black text-sm uppercase tracking-wider transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  Submit Proof & View Order Receipt
                </button>

                {/* Circular Horizontal Scrollable Nigerian Banks & Wallets Strip — placed below modal content at bottom */}
                <div className="mt-5 pt-4 border-t border-[var(--border-color)]">
                  <CircularBankLogoStrip
                    darkSurface={true}
                    selectedBankName={buyerTransferFromBank || activeBank?.bankName || ''}
                    sellerAccounts={sellerBankList}
                    title="Supported Nigerian Wallets & Banks"
                    onSelectBank={(preset, matchedSellerAcct) => {
                      setBuyerTransferFromBank(preset.name);
                      if (matchedSellerAcct) {
                        const idx = sellerBankList.findIndex((b) => b.id === matchedSellerAcct.id);
                        if (idx >= 0) {
                          setSelectedBankIndex(idx);
                          setProofSellerBank(sellerBankList[idx]);
                        }
                      }
                    }}
                  />
                </div>

                {isUploadingProof && (
                  <div className="absolute inset-0 bg-black/85 backdrop-blur-md flex flex-col items-center justify-center z-50 rounded-3xl">
                    <div className="relative w-20 h-20 mb-5">
                      <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-lime-500 border-r-lime-500 animate-spin" />
                      <div className="absolute inset-0 flex items-center justify-center text-3xl animate-bounce">
                        {loadingStep === 1 && '🧮'}
                        {loadingStep === 2 && '🔎'}
                        {loadingStep === 3 && '🧾'}
                      </div>
                    </div>
                    <div className="text-lg font-extrabold text-white mb-1">
                      {loadingStep === 1 && 'Creating Order...'}
                      {loadingStep === 2 && 'Uploading Payment Proof...'}
                      {loadingStep === 3 && 'Generating Order Receipt...'}
                    </div>
                    <div className="text-xs text-lime-400 animate-pulse">
                      Please wait a moment
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
        );
      })()}

      <PrintableReceiptModal
        isOpen={isPrintableReceiptOpen}
        onClose={() => setIsPrintableReceiptOpen(false)}
        order={submittedReceiptOrder || orderReceipt}
      />


    </div>
  );
};

export default Cart;
