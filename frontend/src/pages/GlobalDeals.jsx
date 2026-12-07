import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Globe, Sparkles, Tag, Timer, ShieldCheck, ExternalLink, 
  ChevronRight, ChevronLeft, RefreshCw, MessageCircle, 
  CheckCircle2, ShoppingBag, ArrowRight, Star, Search, X, Store,
  Package, ChevronDown, Eye, Check
} from 'lucide-react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { useCartStore } from '../store/cartStore';
import { apiClient } from '../utils/apiClient';
import PayAIProductCard from '../components/payai/PayAIProductCard';
import StoreLogoAvatar from '../components/payai/StoreLogoAvatar';
import { decodeHtml, resolveProductImage } from '../utils/imageHelpers';

// 2X Scaled Circular Store Categories for the Upgraded Top Nav
const STORE_CATEGORIES = [
  {
    id: 'ALL',
    storeName: 'All Stores',
    displayName: 'All Stores',
    category: 'All Deals',
    avatar: null,
    icon: '🌟',
    badge: 'ALL',
    slug: ''
  },
  {
    id: 'bella-chic',
    storeName: 'Bella Chic Fashion',
    displayName: 'Bella Chic',
    category: 'Fashion',
    avatar: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=200&q=80',
    icon: '👗',
    badge: 'VERIFIED',
    slug: 'bella-chic'
  },
  {
    id: 'techhub-gadgets',
    storeName: 'TechHub Gadgets',
    displayName: 'TechHub',
    category: 'Gadgets',
    avatar: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=200&q=80',
    icon: '⚡',
    badge: 'VERIFIED',
    slug: 'techhub-gadgets'
  },
  {
    id: 'scent-haven',
    storeName: 'Naija Scent Haven',
    displayName: 'Scent Haven',
    category: 'Fragrance',
    avatar: 'https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&w=200&q=80',
    icon: '🌸',
    badge: 'VERIFIED',
    slug: 'scent-haven'
  },
  {
    id: 'mama-put-express',
    storeName: 'Mama Put Gourmet Express',
    displayName: 'Mama Put',
    category: 'Food Hub',
    avatar: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=200&q=80',
    icon: '🍔',
    badge: 'VERIFIED',
    slug: 'mama-put-express'
  },
  {
    id: 'solevibe',
    storeName: 'SoleVibe Sneakers',
    displayName: 'SoleVibe',
    category: 'Shoes & Bags',
    avatar: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=200&q=80',
    icon: '👟',
    badge: 'VERIFIED',
    slug: 'solevibe'
  },
  {
    id: 'luxe-living',
    storeName: 'Luxe Living NG',
    displayName: 'Luxe Living',
    category: 'Home & Decor',
    avatar: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=200&q=80',
    icon: '🏠',
    badge: 'VERIFIED',
    slug: 'luxe-living'
  },
  {
    id: 'glow-essence',
    storeName: 'Glow Essence Beauty',
    displayName: 'Glow Essence',
    category: 'Beauty',
    avatar: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=200&q=80',
    icon: '✨',
    badge: 'VERIFIED',
    slug: 'glow-essence'
  }
];

// Fallback / Initial Verified Connected Merchant Storefronts (Exact project12 style)
const INITIAL_DISCOVERABLE_STORES = [
  {
    storeId: 'bella-chic',
    linkId: 'link-1',
    storeName: 'Bella Chic Fashion',
    sellerName: 'Bella A.',
    platform: 'Shopify',
    sellerTier: 'PREMIUM',
    description: 'High-grade vintage silk apparel, streetwear & designer accessories.',
    logoUrl: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=200&q=80',
    storeUrl: 'https://bellachic.com',
    portfolioSlug: 'bella-chic',
    sampleProducts: [
      { id: 'bc-1', title: 'Luxury Silk Vintage Shirt', price: 12500, priceNGN: 12500, priceUSD: 8.45, imageUrl: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=400&q=80' },
      { id: 'bc-2', title: 'Oversized Retro Denim Jacket', price: 18500, priceNGN: 18500, priceUSD: 12.50, imageUrl: 'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=400&q=80' },
      { id: 'bc-3', title: 'Pleated Minimalist Chino Trousers', price: 14000, priceNGN: 14000, priceUSD: 9.45, imageUrl: 'https://images.unsplash.com/photo-1479064555552-3ef4979f8908?auto=format&fit=crop&w=400&q=80' }
    ]
  },
  {
    storeId: 'techhub-gadgets',
    linkId: 'link-2',
    storeName: 'TechHub Gadgets',
    sellerName: 'David K.',
    platform: 'OpenSlug',
    sellerTier: 'ULTRA',
    description: 'Direct wholesale supplier of certified fast powerbanks, ANC earbuds & smart tech.',
    logoUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=200&q=80',
    storeUrl: 'https://techhub.ng',
    portfolioSlug: 'techhub-gadgets',
    sampleProducts: [
      { id: 'th-1', title: 'MagSafe 20,000mAh Fast Powerbank', price: 19000, priceNGN: 19000, priceUSD: 12.80, imageUrl: 'https://images.unsplash.com/photo-1609592426863-7182fb5a2879?auto=format&fit=crop&w=400&q=80' },
      { id: 'th-2', title: 'ANC Wireless Bluetooth Earbuds', price: 21000, priceNGN: 21000, priceUSD: 14.15, imageUrl: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=400&q=80' },
      { id: 'th-3', title: 'Mechanical Wireless RGB Keyboard', price: 27500, priceNGN: 27500, priceUSD: 18.50, imageUrl: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=400&q=80' }
    ]
  },
  {
    storeId: 'scent-haven',
    linkId: 'link-3',
    storeName: 'Naija Scent Haven',
    sellerName: 'Amara N.',
    platform: 'WooCommerce',
    sellerTier: 'PRO',
    description: 'Imported Arabian oud, niche extrait de parfum & luxury scented candles.',
    logoUrl: 'https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&w=200&q=80',
    storeUrl: 'https://scenthaven.ng',
    portfolioSlug: 'scent-haven',
    sampleProducts: [
      { id: 'sh-1', title: 'Arabian Oud & Vanilla Extrait 100ml', price: 28000, priceNGN: 28000, priceUSD: 18.90, imageUrl: 'https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&w=400&q=80' },
      { id: 'sh-2', title: 'French Amber Blossom EDP 50ml', price: 17500, priceNGN: 17500, priceUSD: 11.80, imageUrl: 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=400&q=80' }
    ]
  },
  {
    storeId: 'solevibe',
    linkId: 'link-4',
    storeName: 'SoleVibe Sneakers',
    sellerName: 'Tunde O.',
    platform: 'Shopify',
    sellerTier: 'ULTRA',
    description: 'Authentic limited edition kicks, streetwear footwear and sneaker care.',
    logoUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=200&q=80',
    storeUrl: 'https://solevibe.ng',
    portfolioSlug: 'solevibe',
    sampleProducts: [
      { id: 'sv-1', title: 'Air Cushion Low Streetwear Sneakers', price: 24500, priceNGN: 24500, priceUSD: 16.55, imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=400&q=80' },
      { id: 'sv-2', title: 'Retro High Top Leather Basketball Shoes', price: 31000, priceNGN: 31000, priceUSD: 20.95, imageUrl: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=400&q=80' }
    ]
  }
];

// Fallback Initial Catalog Items matching PayAIProductCard schema with Seller Controlled Negotiation Rules
const INITIAL_CATALOG_ITEMS = [
  {
    id: 'cat-1',
    title: 'Luxury Silk Vintage Shirt',
    price: 12500,
    priceNGN: 12500,
    priceUSD: 8.45,
    bottomPrice: 11250, // Seller authorized bottom floor (10% max discount)
    imageUrl: 'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80',
    images: [
      'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1598033129183-c4f50c736f10?auto=format&fit=crop&w=600&q=80'
    ],
    category: 'fashion',
    sellerName: 'Bella Chic Fashion',
    provider: 'OpenSlug',
    sellerTier: 'PREMIUM',
    isNegotiable: true,
    rules: { openingDiscountPct: 5, maxSingleDiscountPct: 10, hardMinimumPrice: 11250 },
    description: 'Limited edition pure silk floral casual shirt. High grade fabric, breathable & durable.'
  },
  {
    id: 'cat-2',
    title: 'MagSafe 20,000mAh Fast Powerbank',
    price: 19000,
    priceNGN: 19000,
    priceUSD: 12.80,
    bottomPrice: 17100, // Seller authorized bottom floor (10% max discount)
    imageUrl: 'https://images.unsplash.com/photo-1609592426863-7182fb5a2879?auto=format&fit=crop&w=600&q=80',
    images: [
      'https://images.unsplash.com/photo-1609592426863-7182fb5a2879?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1585338107529-13afc5f02586?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1618424181497-157f25b6ddd5?auto=format&fit=crop&w=600&q=80'
    ],
    category: 'electronics',
    sellerName: 'TechHub Gadgets',
    provider: 'OpenSlug',
    sellerTier: 'ULTRA',
    isNegotiable: true,
    rules: { openingDiscountPct: 5, maxSingleDiscountPct: 10, hardMinimumPrice: 17100 },
    description: 'PD 22.5W Wireless fast charging bank with real-time digital battery display and warranty.'
  },
  {
    id: 'cat-3',
    title: 'Arabian Oud & Vanilla Extrait 100ml',
    price: 28000,
    priceNGN: 28000,
    priceUSD: 18.90,
    bottomPrice: 25200, // Seller authorized bottom floor (10% max discount)
    imageUrl: 'https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&w=600&q=80',
    images: [
      'https://images.unsplash.com/photo-1547887537-6158d64c35b3?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?auto=format&fit=crop&w=600&q=80'
    ],
    category: 'beauty',
    sellerName: 'Naija Scent Haven',
    provider: 'OpenSlug',
    sellerTier: 'PRO',
    isNegotiable: true,
    rules: { openingDiscountPct: 5, maxSingleDiscountPct: 10, hardMinimumPrice: 25200 },
    description: 'Long-lasting 48-hour sillage EDP perfume oil combo with complimentary travel spray.'
  },
  {
    id: 'cat-4',
    title: 'Air Cushion Low Streetwear Sneakers',
    price: 24500,
    priceNGN: 24500,
    priceUSD: 16.55,
    bottomPrice: 22050, // Seller authorized bottom floor (10% max discount)
    imageUrl: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80',
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?auto=format&fit=crop&w=600&q=80'
    ],
    category: 'shoes',
    sellerName: 'SoleVibe Sneakers',
    provider: 'OpenSlug',
    sellerTier: 'ULTRA',
    isNegotiable: true,
    rules: { openingDiscountPct: 5, maxSingleDiscountPct: 10, hardMinimumPrice: 22050 },
    description: 'Lightweight air-cushioned shock absorbing sneakers with premium breathable mesh.'
  },
  {
    id: 'cat-5',
    title: 'Nordic Minimalist Warm Ambient Lamp',
    price: 16500,
    priceNGN: 16500,
    priceUSD: 11.15,
    bottomPrice: 15000, // Seller authorized bottom floor
    imageUrl: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80',
    images: [
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1540932239986-30128078f3c5?auto=format&fit=crop&w=600&q=80'
    ],
    category: 'home',
    sellerName: 'Luxe Living NG',
    provider: 'OpenSlug',
    sellerTier: 'PREMIUM',
    isNegotiable: true,
    rules: { openingDiscountPct: 5, maxSingleDiscountPct: 10, hardMinimumPrice: 15000 },
    description: 'Touch-dimmable modern Scandinavian bedside lamp with 3 color temperatures & USB port.'
  },
  {
    id: 'cat-6',
    title: 'Vitamin C Brightening Radiance Serum Set',
    price: 11900,
    priceNGN: 11900,
    priceUSD: 8.05,
    bottomPrice: 10700, // Seller authorized bottom floor
    imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80',
    images: [
      'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1608248597359-2e1858a2d1d0?auto=format&fit=crop&w=600&q=80',
      'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=600&q=80'
    ],
    sellerName: 'Glow Essence Beauty',
    provider: 'OpenSlug',
    sellerTier: 'PRO',
    isNegotiable: true,
    rules: { openingDiscountPct: 5, maxSingleDiscountPct: 10, hardMinimumPrice: 10700 },
    description: 'Pure 15% Ethyl Ascorbic Acid with Hyaluronic Acid for luminous radiance.'
  },
  {
    id: 'cat-7',
    title: 'Active Noise Cancelling Wireless Earbuds',
    price: 21000,
    priceNGN: 21000,
    priceUSD: 14.15,
    bottomPrice: 18900, // Seller authorized bottom floor (10% max discount)
    imageUrl: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=600&q=80',
    category: 'electronics',
    sellerName: 'TechHub Gadgets',
    provider: 'OpenSlug',
    sellerTier: 'ULTRA',
    isNegotiable: true,
    rules: { openingDiscountPct: 5, maxSingleDiscountPct: 10, hardMinimumPrice: 18900 },
    description: 'Spatial audio with 35dB hybrid ANC, transparency mode and 32 hours total playtime.'
  },
  {
    id: 'cat-8',
    title: 'Gourmet Firewood Jollof Platter',
    price: 9500,
    priceNGN: 9500,
    priceUSD: 6.40,
    bottomPrice: 9500,
    imageUrl: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80',
    category: 'food',
    sellerName: 'Mama Put Gourmet Express',
    provider: 'OpenSlug',
    sellerTier: 'PREMIUM',
    isNegotiable: false, // 🔒 Fixed Price: Seller has disabled AI discounting
    rules: { isNegotiable: false, hardMinimumPrice: 9500 },
    description: 'Smoky firewood party jollof rice served with jumbo peppered turkey & plantains.'
  }
];

const CATEGORIES = [
  { id: 'all', label: 'All Categories' },
  { id: 'electronics', label: 'Electronics & Tech' },
  { id: 'fashion', label: 'Fashion & Apparel' },
  { id: 'beauty', label: 'Beauty & Skincare' },
  { id: 'home', label: 'Home & Kitchen' },
  { id: 'food', label: 'Food & Dining' },
  { id: 'shoes', label: 'Shoes & Bags' }
];

export default function GlobalDeals() {
  const { addToCart } = useCartStore();
  const [selectedStore, setSelectedStore] = useState('ALL');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  // Stores and Catalog Data States
  const [discoverableStores, setDiscoverableStores] = useState(INITIAL_DISCOVERABLE_STORES);
  const [catalogItems, setCatalogItems] = useState(INITIAL_CATALOG_ITEMS);
  const [isLoadingStores, setIsLoadingStores] = useState(false);
  const [isSearchingCatalog, setIsSearchingCatalog] = useState(false);
  const [expandedStoreDropdownId, setExpandedStoreDropdownId] = useState(null);
  
  // Interactive Modals & Preview States
  const [quickViewItem, setQuickViewItem] = useState(null);
  const [negotiationStatusMap, setNegotiationStatusMap] = useState({});

  // Horizontal Scroller Refs
  const storeCategoryScrollRef = useRef(null);
  const storefrontsScrollRef = useRef(null);

  // Scroll Nav Categories
  const scrollNavCategories = (direction) => {
    if (storeCategoryScrollRef.current) {
      const scrollAmount = direction === 'left' ? -250 : 250;
      storeCategoryScrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  // Scroll Connected Storefronts Cards
  const scrollStorefronts = (direction) => {
    if (storefrontsScrollRef.current) {
      const scrollAmount = direction === 'left' ? -340 : 340;
      storefrontsScrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  // Fetch Connected Merchant Storefronts from API
  const fetchStores = useCallback(async () => {
    setIsLoadingStores(true);
    try {
      const res = await apiClient.get('/api/v1/payai/global-store/discover-stores');
      if (res.data?.success && Array.isArray(res.data.stores) && res.data.stores.length > 0) {
        setDiscoverableStores(res.data.stores);
      }
    } catch (err) {
      console.debug('Using verified stores fallback');
    } finally {
      setIsLoadingStores(false);
    }
  }, []);

  // Fetch Live Products from Backend
  const fetchProducts = useCallback(async (query = '', cat = selectedCategory, storeFilter = selectedStore) => {
    setIsSearchingCatalog(true);
    try {
      const res = await apiClient.get('/api/v1/products', {
        params: {
          limit: 32,
          category: cat !== 'all' ? cat : undefined,
          q: query.trim() || undefined
        }
      });
      if (res.data?.success && Array.isArray(res.data.data) && res.data.data.length > 0) {
        const formatted = res.data.data.map(p => ({
          id: p.id,
          title: p.title,
          price: Number(p.price) || 0,
          priceNGN: Number(p.price) || 0,
          priceUSD: Number((Number(p.price || 0) / 1480).toFixed(2)),
          imageUrl: p.images?.[0]?.url || p.coverUrl || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
          images: p.images || [],
          originalProduct: p,
          category: p.category || 'general',
          sellerName: p.store?.storeName || 'Verified Merchant Store',
          provider: 'OpenSlug',
          sellerTier: p.store?.sellerTier || 'PRO',
          isNegotiable: Boolean(p.isNegotiable),
          bottomPrice: p.bottomPrice != null && Number(p.bottomPrice) > 0 ? Number(p.bottomPrice) : null,
          rules: p.store?.portfolioConfig?.productNegotiationRules?.[p.id] || p.store?.portfolioConfig?.negotiationSettings || null,
          description: p.description || ''
        }));
        setCatalogItems(formatted);
      } else {
        // Fallback filter on INITIAL_CATALOG_ITEMS
        let items = INITIAL_CATALOG_ITEMS;
        if (query.trim()) {
          const q = query.toLowerCase();
          items = items.filter(it => it.title.toLowerCase().includes(q) || it.sellerName.toLowerCase().includes(q));
        }
        if (cat !== 'all') {
          items = items.filter(it => it.category.toLowerCase() === cat.toLowerCase());
        }
        setCatalogItems(items);
      }
    } catch (err) {
      console.debug('Catalog search using local verified list');
    } finally {
      setIsSearchingCatalog(false);
    }
  }, [selectedCategory, selectedStore]);

  useEffect(() => {
    fetchStores();
    fetchProducts();
  }, [fetchStores, fetchProducts]);

  // Open Store Portfolio
  const openStorePortfolio = (store) => {
    if (!store) return;
    const slug = store.portfolioSlug || (store.storeName ? store.storeName.toLowerCase().replace(/[^a-z0-9]+/g, '-') : store.storeId || store.id);
    window.open(`/store/${slug}`, '_blank');
  };

  // 1-Click Add to Cart Handler
  const handleAddToCart = async (product) => {
    try {
      await addToCart({
        id: product.id,
        productId: product.id,
        title: product.title,
        price: product.priceNGN || product.price,
        priceUSD: product.priceUSD || (product.priceNGN ? Number((product.priceNGN / 1480).toFixed(2)) : 5),
        imageUrl: resolveProductImage(product),
        quantity: 1,
        seller: { name: product.sellerName || 'Verified Merchant' }
      });
      toast.success(`Added "${product.title}" to cart!`, { icon: '🛍️' });
    } catch (e) {
      toast.success(`Added "${product.title}" to cart!`);
    }
  };

  // Seller-Controlled Deterministic AI Negotiation Handler
  const handleNegotiate = async (product) => {
    if (!product) return;
    const itemKey = product.id;
    const listPrice = Number(product.priceNGN || product.price || 0);
    const sellerName = product.sellerName || 'Verified Merchant Store';

    // 1. Seller Control: Check whether negotiation is enabled by the seller for this specific product
    if (product.isNegotiable === false) {
      toast.dismiss();
      toast.error(
        `🔒 Fixed Price: "${decodeHtml(product.title)}" has a firm price of ₦${listPrice.toLocaleString()} set by ${sellerName}. AI discounting is not authorized for this item.`,
        { id: `neg-fixed-${itemKey}`, duration: 4000 }
      );
      return;
    }

    // 2. Seller Control: Extract seller bounds for this specific product
    const maxSingleDiscountPct = Number(product.rules?.maxSingleDiscountPct ?? product.maxSingleDiscountPct ?? 10);
    const openingDiscountPct = Number(product.rules?.openingDiscountPct ?? product.openingDiscountPct ?? 5);

    // Seller hard minimum price floor
    const configuredBottomPrice = product.bottomPrice != null && Number(product.bottomPrice) > 0
      ? Number(product.bottomPrice)
      : Math.round(listPrice * (1 - maxSingleDiscountPct / 100));

    // Enforce BOTH maxSingleDiscountPct and hardMinimumPrice (higher floor = smaller discount)
    const maxDiscountFloor = Math.round(listPrice * (1 - maxSingleDiscountPct / 100));
    const sellerAuthorizedFloor = Math.min(listPrice, Math.max(configuredBottomPrice, maxDiscountFloor));

    // 3. Inspect existing negotiation status for this buyer on this product
    const currentStatus = negotiationStatusMap[itemKey];
    const previousRound = currentStatus?.round || 0;

    // If floor already reached or round >= 2: lock price and prevent repeated discount stacking
    if (previousRound >= 2 || (currentStatus && currentStatus.newPrice <= sellerAuthorizedFloor)) {
      toast.dismiss();
      toast(
        `🛡️ Seller's lowest authorized price reached! ₦${sellerAuthorizedFloor.toLocaleString()} is the absolute rock-bottom floor authorized by ${sellerName}.`,
        { id: `neg-lock-${itemKey}`, icon: '🔒', duration: 3500 }
      );
      return;
    }

    // Try calling backend negotiation service if product is from backend
    let negotiatedPrice = null;
    let round = previousRound + 1;
    let sellerNote = '';

    try {
      if (product.id && !String(product.id).startsWith('cat-') && !String(product.id).startsWith('demo-')) {
        const res = await apiClient.post('/api/v1/payai/negotiate/turn', {
          sessionId: `deals-buyer-${itemKey}`,
          productId: product.id,
          productTitle: product.title,
          originalPrice: listPrice,
          actionType: previousRound === 0 ? 'START' : 'COUNTER_OFFER',
          currency: 'NGN'
        });
        if (res.data?.status === 'FIXED_PRICE') {
          toast.dismiss();
          toast.error(
            `🔒 Fixed Price: ${sellerName} has set a firm, best-value price of ₦${listPrice.toLocaleString()} for this item.`,
            { id: `neg-fixed-${itemKey}`, duration: 4000 }
          );
          return;
        }
        if (res.data?.negotiatedPrice != null && Number(res.data.negotiatedPrice) > 0) {
          negotiatedPrice = Math.round(Number(res.data.negotiatedPrice));
          sellerNote = res.data.sellerNote || '';
        }
      }
    } catch (e) {
      // Clean fallback to deterministic rules
    }

    // Deterministic calculation if backend not called or returned fallback
    if (negotiatedPrice == null || negotiatedPrice <= 0) {
      if (round === 1) {
        const rawOpening = Math.round(listPrice * (1 - openingDiscountPct / 100));
        negotiatedPrice = Math.min(listPrice, Math.max(sellerAuthorizedFloor, rawOpening));
        sellerNote = `Seller authorized ${openingDiscountPct}% opening discount`;
      } else {
        negotiatedPrice = sellerAuthorizedFloor;
        sellerNote = "Seller's final rock-bottom floor price reached";
      }
    } else {
      // Ensure backend price never drops below seller's floor
      negotiatedPrice = Math.max(sellerAuthorizedFloor, negotiatedPrice);
    }

    const savings = listPrice - negotiatedPrice;
    const discountPct = listPrice > 0 ? Math.round((savings / listPrice) * 100) : 0;

    toast.dismiss();
    if (round === 1) {
      toast.success(
        `✨ AI Bargain: ${sellerName} authorized ₦${savings.toLocaleString()} discount (Now ₦${negotiatedPrice.toLocaleString()})!`,
        { id: `neg-toast-${itemKey}`, icon: '🤝', duration: 4000 }
      );
    } else {
      toast.success(
        `🔥 Final Deal: ${sellerName}'s bottom price unlocked! ₦${savings.toLocaleString()} saved (Now ₦${negotiatedPrice.toLocaleString()})!`,
        { id: `neg-toast-${itemKey}`, icon: '🏷️', duration: 4500 }
      );
    }

    setNegotiationStatusMap(prev => ({
      ...prev,
      [itemKey]: {
        status: 'accepted',
        round,
        newPrice: negotiatedPrice,
        originalPrice: listPrice,
        savings,
        discountPct,
        sellerFloor: sellerAuthorizedFloor,
        sellerNote
      }
    }));
  };

  // Filter Catalog Items based on Nav Selection & Search
  const filteredCatalogItems = catalogItems.filter(item => {
    const matchesSearch = !searchQuery.trim() || 
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
      (item.sellerName && item.sellerName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.category && item.category.toLowerCase().includes(searchQuery.toLowerCase()));
    
    const matchesCategory = selectedCategory === 'all' || item.category.toLowerCase() === selectedCategory.toLowerCase();
    
    const matchesStore = selectedStore === 'ALL' || 
      (item.sellerName && item.sellerName.toLowerCase().includes(selectedStore.replace(/-/g, ' ')));

    return matchesSearch && matchesCategory && matchesStore;
  });

  // Price formatting helper
  const formatLocalPrice = (amount) => {
    const num = Number(amount) || 0;
    return `₦${Math.round(num).toLocaleString()}`;
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-main)] pb-24 transition-colors">
      
      {/* 1. Top Banner / Header in Nue Glassmorphism Lemon Green Style */}
      <div className="border-b border-[var(--border-color)] bg-[var(--bg-primary)]/85 backdrop-blur-2xl sticky top-0 z-30 px-4 sm:px-6 py-3.5">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl nue-glass-pill flex items-center justify-center shadow-sm">
              <Globe size={20} className="animate-spin-slow" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg sm:text-xl font-black tracking-tight text-[var(--text-main)]">
                  Global Deals &amp; Connected Storefronts
                </h1>
                <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full nue-glass-pill">
                  Live Deals
                </span>
              </div>
              <p className="text-xs font-semibold text-[var(--text-muted)]">
                Verified merchant stores and live deals catalog with WhatsApp instant ordering and secure escrow.
              </p>
            </div>
          </div>

          {/* Quick Refresh & Active Items Counter */}
          <div className="flex items-center gap-2 self-start md:self-auto">
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedStore('ALL');
                setSelectedCategory('all');
                fetchProducts('', 'all', 'ALL');
                fetchStores();
                toast.success('Catalog refreshed live!', { icon: '🔄' });
              }}
              className="px-3.5 py-2 rounded-xl nue-glass-btn text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-all"
            >
              <RefreshCw size={13} className="text-lime-600 dark:text-lime-400" />
              <span>Refresh</span>
            </button>
            <span className="text-[11px] font-bold px-3 py-1.5 rounded-xl nue-glass-pill">
              {filteredCatalogItems.length} active deals
            </span>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 space-y-7">

        {/* 2. Upgraded Store Nav (2X Scaled Circular Categories Scroller + Bottom Search Bar, NO Cart Button) */}
        <div className="my-3 sm:my-5 p-4 sm:p-6 nue-glass-card">
          
          {/* Top Section: Circular Store Categories (2X Size) */}
          <div className="relative w-full">
            <div 
              ref={storeCategoryScrollRef}
              className="flex items-center gap-5 sm:gap-8 overflow-x-auto hide-scrollbar pt-3 pb-3 px-2 sm:px-3 scroll-smooth w-full"
            >
              {STORE_CATEGORIES.map((store) => {
                const isSelected = selectedStore === store.id;
                return (
                  <button
                    key={store.id}
                    type="button"
                    onClick={() => {
                      setSelectedStore(store.id);
                      if (store.id === 'ALL') {
                        setSearchQuery('');
                        fetchProducts('', selectedCategory, 'ALL');
                      } else {
                        fetchProducts(searchQuery, selectedCategory, store.id);
                      }
                    }}
                    className="flex flex-col items-center gap-1.5 shrink-0 group cursor-pointer select-none focus:outline-none transition-transform active:scale-95"
                  >
                    {/* Circular Avatar Ring (2X Size) */}
                    <div className={`w-20 h-20 sm:w-24 sm:h-24 rounded-full transition-all duration-300 flex items-center justify-center shrink-0 ${
                      store.id === 'ALL'
                        ? `p-[3px] bg-gradient-to-tr from-lime-400 via-lime-500 to-lime-600 shadow-[0_0_20px_rgba(132,204,22,0.38)] ${isSelected ? 'scale-105 ring-2 ring-lime-500/50' : 'hover:scale-105'}`
                        : isSelected
                          ? 'p-1.5 bg-[var(--bg-secondary)] ring-3 ring-lime-500 shadow-[0_0_18px_rgba(132,204,22,0.45)] scale-105 border border-lime-500'
                          : 'p-1.5 nue-glass border border-[var(--border-color)] hover:scale-105'
                    }`}>
                      <div className="w-full h-full rounded-full bg-white dark:bg-[#1e1e1e] overflow-hidden flex items-center justify-center">
                        {store.avatar ? (
                          <img 
                            src={store.avatar} 
                            alt={store.displayName} 
                            className="w-full h-full rounded-full object-cover group-hover:scale-110 transition-transform duration-300" 
                            onError={(e) => {
                              e.currentTarget.src = 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?auto=format&fit=crop&w=200&q=80';
                            }}
                          />
                        ) : (
                          <span className="text-2xl sm:text-3xl select-none">{store.icon || '🌟'}</span>
                        )}
                      </div>
                    </div>

                    {/* Store Display Name & Category */}
                    <div className="flex flex-col items-center mt-1">
                      <span className={`text-xs sm:text-sm font-black truncate max-w-[95px] sm:max-w-[115px] transition-colors leading-tight ${
                        store.id === 'ALL'
                          ? 'text-lime-700 dark:text-lime-400 font-black'
                          : isSelected
                            ? 'text-lime-700 dark:text-lime-400 font-black'
                            : 'text-[var(--text-main)] group-hover:text-lime-600 dark:group-hover:text-lime-400'
                      }`}>
                        {store.displayName}
                      </span>
                      <span className="text-[10px] sm:text-xs font-bold italic text-[var(--text-muted)] truncate max-w-[90px] sm:max-w-[110px] leading-tight mt-0.5">
                        {store.category}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Desktop Scroller Arrows */}
            <button
              type="button"
              onClick={() => scrollNavCategories('left')}
              className="hidden md:flex absolute -left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full nue-glass-btn items-center justify-center cursor-pointer z-10"
              aria-label="Scroll left"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              onClick={() => scrollNavCategories('right')}
              className="hidden md:flex absolute -right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full nue-glass-btn items-center justify-center cursor-pointer z-10"
              aria-label="Scroll right"
            >
              <ChevronRight size={16} />
            </button>
          </div>

          {/* Bottom Section: Search Input + Dedicated Lemon Green Search Button */}
          <div className="mt-4 pt-3.5 border-t border-[var(--border-color)] flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 sm:gap-3">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                placeholder="Search deals, products or stores..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    fetchProducts(searchQuery, selectedCategory, selectedStore);
                  }
                }}
                className="w-full pl-10 pr-9 py-2.5 text-xs font-bold rounded-2xl bg-[var(--bg-primary)] text-[var(--text-main)] placeholder-[var(--text-muted)] shadow-[var(--neu-pressed)] focus:outline-none focus:ring-2 focus:ring-lime-500/50 border border-[var(--border-color)] transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    fetchProducts('', selectedCategory, selectedStore);
                  }}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
                  aria-label="Clear search"
                >
                  <X size={15} />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                fetchProducts(searchQuery, selectedCategory, selectedStore);
                if (searchQuery.trim()) {
                  toast.success(`Filtering deals by "${searchQuery}"`, { icon: '🔍' });
                }
              }}
              className="px-6 py-2.5 rounded-2xl nue-glass-primary font-black text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0"
            >
              <Search size={14} className="stroke-[2.5]" />
              <span>Search</span>
            </button>
          </div>

        </div>

        {/* 3. Connected Merchant Storefronts (Nue Glassmorphism Style) */}
        <div className="nue-glass-card p-5 sm:p-6 w-full max-w-full min-w-0 overflow-hidden">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 border-b border-[var(--border-color)] pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl nue-glass-pill flex items-center justify-center shrink-0 shadow-sm">
                <Store size={18} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-sm sm:text-base font-black tracking-tight text-[var(--text-main)]">
                    Connected Merchant Storefronts
                  </h2>
                  <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full nue-glass-pill">
                    Verified
                  </span>
                </div>
                <p className="text-xs font-medium text-[var(--text-muted)] flex flex-wrap items-center gap-x-2 gap-y-0.5">
                  <span>Curated Pro, Premium &amp; Ultra verified merchant storefronts.</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <div className="flex items-center gap-1 sm:gap-1.5">
                <button
                  type="button"
                  onClick={() => scrollStorefronts('left')}
                  className="p-1.5 sm:p-2 rounded-xl nue-glass-btn cursor-pointer transition-all active:scale-95"
                  title="Scroll Left"
                  aria-label="Scroll Left"
                >
                  <ChevronLeft size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => scrollStorefronts('right')}
                  className="p-1.5 sm:p-2 rounded-xl nue-glass-btn cursor-pointer transition-all active:scale-95"
                  title="Scroll Right"
                  aria-label="Scroll Right"
                >
                  <ChevronRight size={15} />
                </button>
              </div>

              <button
                onClick={fetchStores}
                disabled={isLoadingStores}
                className="px-3.5 py-2 rounded-xl nue-glass-btn text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw size={13} className={isLoadingStores ? 'animate-spin text-lime-500' : 'text-lime-600 dark:text-lime-400'} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          {/* Horizontal Scroller of Connected Webstores */}
          <div
            ref={storefrontsScrollRef}
            className="flex overflow-x-auto snap-x snap-mandatory gap-3 sm:gap-4 pb-4 hide-scrollbar scroll-smooth items-start w-full min-w-0"
          >
            {discoverableStores.map((store) => {
              const tier = String(store.sellerTier || 'PRO').toUpperCase();
              const tierBadgeStyle = tier === 'ULTRA'
                ? 'bg-zinc-900 dark:bg-white text-lime-400 dark:text-slate-950 font-black'
                : tier === 'PREMIUM'
                ? 'bg-lime-500/20 text-lime-700 dark:text-lime-300 border border-lime-500/40 font-black'
                : 'bg-lime-500 text-slate-950 font-black';
              const storeKey = `${store.storeId}-${store.linkId || store.id}`;
              const isExpanded = expandedStoreDropdownId === storeKey;
              const productsList = store.sampleProducts || [];
              const productCount = store.productCount || productsList.length || 0;

              return (
                <motion.div
                  key={storeKey}
                  initial={{ opacity: 0, y: 15 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  whileHover={{ y: -4, transition: { duration: 0.2, ease: 'easeOut' } }}
                  className="w-full min-w-full sm:min-w-[320px] sm:w-[320px] md:w-[320px] shrink-0 snap-center sm:snap-start rounded-3xl bg-white dark:bg-[#1A1A1A] overflow-hidden transition-all flex flex-col group shadow-[0_4px_24px_rgba(0,0,0,0.06)] dark:shadow-[0_4px_24px_rgba(0,0,0,0.45)] hover:shadow-2xl border border-[var(--border-color)]"
                >
                  {/* Top Badges */}
                  <div className="flex items-center justify-between w-full px-3.5 pt-3.5 pb-1">
                    <span className="text-[9px] sm:text-[10px] font-bold tracking-wider px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300">
                      {({ CUSTOM_STORE: 'OpenSlug Store', WOOCOMMERCE: 'WooCommerce', SHOPIFY: 'Shopify' }[String(store.platform || '').toUpperCase()] || store.platform || 'OpenSlug Store')}
                    </span>
                    <span className={`text-[9px] sm:text-[10px] uppercase font-bold tracking-wider px-2.5 py-0.5 rounded-full ${tierBadgeStyle}`}>
                      {store.sellerTier || 'PRO'}
                    </span>
                  </div>

                  {/* Vertical Store Logo (Circular Avatar with Gemini Rainbow Aura) */}
                  <div className="pt-2 pb-1 mx-auto z-10 flex flex-col items-center">
                    <motion.div
                      whileHover={{ scale: 1.1, rotate: 2 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 20 }}
                      className="w-16 h-16 sm:w-18 sm:h-18 rounded-full p-[2.5px] bg-gradient-to-tr from-[#4285F4] via-[#9B72CB] via-[#D96570] to-[#00D2FF] shadow-[0_0_18px_rgba(155,114,203,0.5),0_0_30px_rgba(66,133,244,0.35)] flex items-center justify-center shrink-0 cursor-pointer relative group/avatar"
                      onClick={() => openStorePortfolio(store)}
                      title={`Open ${store.storeName} Portfolio in new tab`}
                    >
                      <div className="w-full h-full rounded-full bg-white dark:bg-[#181818] p-0.5 overflow-hidden relative z-10 flex items-center justify-center border border-white/60 dark:border-white/20">
                        <StoreLogoAvatar store={store} />
                      </div>
                    </motion.div>
                  </div>

                  {/* Store Information */}
                  <div className="px-3 sm:px-4 pt-1.5 pb-3.5 flex-1 flex flex-col justify-between text-center">
                    <div>
                      <div className="flex items-center justify-center gap-1 mb-0.5">
                        <h3
                          onClick={() => openStorePortfolio(store)}
                          className="font-black text-[var(--text-main)] text-xs sm:text-sm truncate cursor-pointer hover:text-lime-600 dark:hover:text-lime-400 transition-colors"
                          title={`Open ${store.storeName} Portfolio in new tab`}
                        >
                          {store.storeName}
                        </h3>
                        <CheckCircle2 size={13} className="text-lime-600 dark:text-lime-400 shrink-0" title="Verified Seller" />
                      </div>

                      <div className="flex items-center justify-center gap-1.5 text-[10px] sm:text-[11px] text-[var(--text-muted)] mb-2">
                        <span className="truncate max-w-[120px] sm:max-w-[160px] font-medium">{store.sellerName}</span>
                        <span>•</span>
                        <span className="font-semibold text-lime-700 dark:text-lime-400">{productCount} Products</span>
                      </div>

                      <p className="text-[10px] sm:text-[11px] font-medium text-[var(--text-muted)] line-clamp-2 mb-3">
                        {store.description || 'Verified merchant storefront. Discover their catalog with instant checkout.'}
                      </p>

                      {/* Products Dropdown Toggle Button */}
                      <button
                        type="button"
                        onClick={() => setExpandedStoreDropdownId(isExpanded ? null : storeKey)}
                        className={`w-full py-2 px-2.5 sm:px-3 rounded-xl text-[11px] sm:text-xs font-bold flex items-center justify-between transition-all cursor-pointer mb-2.5 ${
                          isExpanded
                            ? 'nue-glass-primary'
                            : 'nue-glass-btn'
                        }`}
                        title={isExpanded ? 'Collapse products list' : 'View products dropdown'}
                      >
                        <span className="flex items-center gap-1.5 truncate">
                          <Package size={13} className={isExpanded ? 'text-slate-950' : 'text-lime-600 dark:text-lime-400'} />
                          <span>Top Products</span>
                          <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-black ${
                            isExpanded ? 'bg-black/15 text-slate-950' : 'nue-glass-pill'
                          }`}>
                            {productCount}
                          </span>
                        </span>
                        <motion.span
                          animate={{ rotate: isExpanded ? 180 : 0 }}
                          transition={{ duration: 0.2 }}
                          className="shrink-0 ml-1"
                        >
                          <ChevronDown size={14} />
                        </motion.span>
                      </button>

                      {/* Animated Vertical Products Dropdown */}
                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ type: 'spring', damping: 25, stiffness: 280 }}
                            className="overflow-hidden mb-3 text-left pt-2"
                          >
                            <div className="flex items-center justify-between px-1 mb-2">
                              <h4 className="text-xs font-black text-[var(--text-main)] flex items-center gap-1">
                                <span>📦</span> Top Products
                              </h4>
                              <span className="text-[10px] font-black nue-glass-pill px-2 py-0.5 rounded-full">
                                {productsList.length} items
                              </span>
                            </div>

                            <div className="max-h-72 sm:max-h-80 overflow-y-auto space-y-2 pr-1 hide-scrollbar">
                              {productsList.length === 0 ? (
                                <div className="py-4 text-center text-[10px] text-[var(--text-muted)]">
                                  No products cataloged for this store yet.
                                </div>
                              ) : (
                                productsList.map((prod) => (
                                  <motion.div
                                    key={prod.id}
                                    whileHover={{ scale: 1.015, x: 2 }}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => openStorePortfolio(store)}
                                    className="p-2 sm:p-2.5 rounded-2xl nue-glass flex items-center gap-3 transition-all cursor-pointer group/prod relative"
                                    title={`View "${decodeHtml(prod.title)}"`}
                                  >
                                    {/* Circular Thumbnail with Lemon Green Rim */}
                                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full p-[2px] bg-gradient-to-tr from-lime-400 via-lime-500 to-lime-600 shadow-[0_0_10px_rgba(132,204,22,0.28)] shrink-0 flex items-center justify-center">
                                      <div className="w-full h-full rounded-full overflow-hidden bg-white dark:bg-[#181818] p-0.5 flex items-center justify-center">
                                        <img
                                          src={resolveProductImage(prod)}
                                          alt={decodeHtml(prod.title)}
                                          className="w-full h-full object-cover rounded-full group-hover/prod:scale-110 transition-transform duration-200"
                                          loading="lazy"
                                        />
                                      </div>
                                    </div>

                                    {/* Title & Price */}
                                    <div className="min-w-0 flex-1">
                                      <p className="text-xs sm:text-sm font-bold text-[var(--text-main)] truncate leading-tight group-hover/prod:text-lime-600 dark:group-hover/prod:text-lime-400 transition-colors">
                                        {decodeHtml(prod.title)}
                                      </p>
                                      <div className="flex items-center gap-2 mt-1">
                                        <p className="text-xs sm:text-sm font-black text-lime-700 dark:text-lime-400">
                                          ₦{(prod.priceNGN || prod.price || 0).toLocaleString()}
                                        </p>
                                        <span className="text-[10px] text-[var(--text-muted)] font-medium">
                                          (${(prod.priceUSD || ((prod.priceNGN || prod.price || 0) / 1480)).toFixed(2)})
                                        </span>
                                      </div>
                                    </div>

                                    {/* 1-Click Add to Cart Button */}
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleAddToCart(prod);
                                      }}
                                      className="p-2 rounded-xl nue-glass-btn hover:nue-glass-primary transition-all cursor-pointer shrink-0"
                                      title="Add to Cart"
                                      aria-label="Add to Cart"
                                    >
                                      <ShoppingBag size={14} />
                                    </button>
                                  </motion.div>
                                ))
                              )}
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>

                    {/* Action Buttons */}
                    <div className="pt-2.5 flex items-center gap-1.5 sm:gap-2 mt-auto">
                      <button
                        type="button"
                        onClick={() => openStorePortfolio(store)}
                        className="flex-1 py-2 px-3 rounded-xl nue-glass-primary font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all truncate"
                      >
                        <Store size={13} className="shrink-0" />
                        <span className="truncate">Explore</span>
                        <ExternalLink size={11} className="shrink-0 opacity-80" />
                      </button>

                      <a
                        href={store.storeUrl || '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="py-2 px-3 rounded-xl bg-slate-100 dark:bg-zinc-800 hover:bg-slate-200 dark:hover:bg-zinc-700 text-xs font-bold text-slate-700 dark:text-zinc-200 flex items-center gap-1.5 cursor-pointer transition-all shrink-0 border-none"
                        title={`Visit ${store.storeName}`}
                      >
                        <ExternalLink size={13} className="shrink-0" />
                        <span>Site</span>
                      </a>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* 4. Products & Verified Deals Catalog (Masonry Layout with PayAIProductCard — Exact project12 System) */}
        <div className="rounded-3xl neu-card border border-[var(--border-color)] p-5 sm:p-6 min-h-[500px] flex flex-col w-full max-w-full min-w-0 overflow-hidden bg-[var(--bg-primary)] shadow-[var(--neu-shadow)]">
          
          {/* Section Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 border-b border-[var(--border-color)] pb-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shadow-sm">
                <Sparkles size={18} />
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-black tracking-tight text-[var(--text-main)]">
                  Live Deals &amp; Verified Catalog Offers
                </h2>
                <p className="text-[11px] font-bold italic text-[var(--text-muted)]">
                  Instant escrow checkout, dual currency pricing and WhatsApp order dispatch.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold px-3 py-1 rounded-full bg-lime-500/10 text-lime-700 dark:text-lime-400 border border-lime-500/20">
                ⚡ 100% Escrow Protected
              </span>
            </div>
          </div>

          {/* Category Filter Pills Row */}
          <div className="flex items-center gap-1.5 overflow-x-auto min-w-0 max-w-full hide-scrollbar mb-5 pb-1 shrink-0">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                onClick={() => {
                  setSelectedCategory(c.id);
                  fetchProducts(searchQuery, c.id, selectedStore);
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === c.id
                    ? 'bg-lime-500/10 text-[#65a30d] border border-[#65a30d]/30 font-extrabold'
                    : 'bg-slate-100/70 dark:bg-zinc-800/60 hover:bg-slate-200/70 dark:hover:bg-zinc-700/60 text-slate-600 dark:text-zinc-400 border border-transparent'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>

          {/* Dynamic Masonry Products Grid (Exact project12 style & system) */}
          {isSearchingCatalog ? (
            <div className="flex-1 flex flex-col items-center justify-center py-20 text-[var(--text-muted)] gap-2.5">
              <RefreshCw size={22} className="animate-spin text-[#65a30d]" />
              <p className="text-xs font-bold">Fetching verified catalog offers...</p>
            </div>
          ) : filteredCatalogItems.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-20 text-[var(--text-muted)] text-center">
              <ShoppingBag size={36} className="opacity-40 mb-2 text-lime-500" />
              <h4 className="font-bold text-sm text-[var(--text-main)]">No verified deals found</h4>
              <p className="text-xs max-w-sm mt-1">
                Try selecting "All Stores" in the top circular nav or clearing your search term.
              </p>
              <button
                onClick={() => {
                  setSelectedStore('ALL');
                  setSelectedCategory('all');
                  setSearchQuery('');
                  fetchProducts('', 'all', 'ALL');
                }}
                className="mt-4 bg-lime-500 hover:bg-lime-400 text-slate-950 px-5 py-2.5 rounded-2xl text-xs font-bold cursor-pointer shadow-md transition-all"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="columns-2 sm:columns-2 md:columns-3 xl:columns-4 gap-3.5 sm:gap-4 space-y-3.5 sm:space-y-4">
              {filteredCatalogItems.map((item, index) => {
                const itemKey = item.id || `deal-${index}`;
                return (
                  <div key={itemKey} className="break-inside-avoid">
                    <PayAIProductCard
                      offer={item}
                      index={index}
                      formatLocalPrice={formatLocalPrice}
                      negotiationStatus={negotiationStatusMap[itemKey]}
                      onNegotiate={handleNegotiate}
                      onAddToCart={handleAddToCart}
                      onQuickView={(it) => setQuickViewItem(it)}
                    />
                  </div>
                );
              })}
            </div>
          )}

        </div>

      </div>

      {/* Product Quick View Modal */}
      <AnimatePresence>
        {quickViewItem && (
          <div 
            className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-5 bg-black/50 backdrop-blur-xs overflow-hidden"
            onClick={() => setQuickViewItem(null)}
          >
            <motion.div
              initial={{ scale: 0.96, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.96, opacity: 0, y: 12 }}
              className="w-full max-w-2xl max-h-[90vh] overflow-y-auto p-5 sm:p-7 rounded-3xl bg-[var(--bg-primary)] border border-[var(--border-color)] shadow-2xl relative flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setQuickViewItem(null)}
                className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-100 dark:hover:bg-zinc-800 text-[var(--text-muted)] cursor-pointer"
                aria-label="Close"
              >
                <X size={18} />
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-2">
                <div className="aspect-square rounded-2xl overflow-hidden bg-slate-100 dark:bg-zinc-800 shadow-inner">
                  <img
                    src={resolveProductImage(quickViewItem)}
                    alt={decodeHtml(quickViewItem.title)}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex flex-col justify-between space-y-3">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-lime-500/10 text-lime-700 dark:text-lime-400 border border-lime-500/20 mb-2 inline-block">
                      {quickViewItem.sellerName || 'Verified Store'}
                    </span>
                    <h3 className="text-base sm:text-lg font-black text-[var(--text-main)] leading-tight mb-1.5">
                      {decodeHtml(quickViewItem.title)}
                    </h3>
                    <p className="text-xs font-bold italic text-[var(--text-muted)] leading-relaxed">
                      {quickViewItem.description || 'Verified cross-border catalog item with direct order protection.'}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[var(--border-color)] space-y-3">
                    {/* Live Seller-Controlled Price & Discount Status */}
                    {(() => {
                      const activeNeg = quickViewItem ? negotiationStatusMap[quickViewItem.id] : null;
                      const origPrice = Number(quickViewItem.priceNGN || quickViewItem.price || 0);
                      const activePrice = activeNeg?.newPrice != null ? activeNeg.newPrice : origPrice;
                      const hasDiscount = activeNeg && activeNeg.newPrice < origPrice;
                      const isNegAllowed = quickViewItem.isNegotiable !== false;
                      const activeUSD = Number((activePrice / 1480).toFixed(2));

                      return (
                        <>
                          <div className="space-y-1">
                            <div className="flex items-baseline gap-2.5 flex-wrap">
                              <span className="text-2xl font-black text-lime-700 dark:text-lime-400">
                                ₦{Math.round(activePrice).toLocaleString()}
                              </span>
                              {hasDiscount && (
                                <span className="text-sm font-bold text-slate-400 line-through">
                                  ₦{Math.round(origPrice).toLocaleString()}
                                </span>
                              )}
                              <span className="text-xs font-bold text-[var(--text-muted)]">
                                (${activeUSD})
                              </span>
                            </div>

                            {/* Seller Discount / Fixed Price Badge */}
                            {hasDiscount ? (
                              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg nue-glass-pill text-xs font-black">
                                <Sparkles size={12} className="text-lime-600 dark:text-lime-400" />
                                <span>
                                  {activeNeg?.round >= 2 ? 'Rock-Bottom Price Locked' : 'Seller Authorized Offer'}: Saved ₦{(origPrice - activePrice).toLocaleString()} ({activeNeg?.discountPct}% off)
                                </span>
                              </div>
                            ) : !isNegAllowed ? (
                              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-zinc-800 text-slate-500 text-[11px] font-bold border border-slate-200 dark:border-zinc-700">
                                <span>🔒 Fixed Price &bull; Best Value Listed by Seller</span>
                              </div>
                            ) : (
                              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md nue-glass-pill text-[11px] font-bold">
                                <span>✨ AI Bargain Enabled by Seller</span>
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                handleAddToCart({
                                  ...quickViewItem,
                                  price: activePrice,
                                  priceNGN: activePrice,
                                  priceUSD: activeUSD,
                                  negotiated: hasDiscount,
                                  discountPct: hasDiscount ? activeNeg.discountPct : 0
                                });
                                setQuickViewItem(null);
                              }}
                              className="flex-1 py-2.5 px-4 rounded-xl nue-glass-primary text-xs font-black flex items-center justify-center gap-2 cursor-pointer transition-all"
                            >
                              <ShoppingBag size={14} />
                              <span>Add to Cart</span>
                            </button>

                            <button
                              type="button"
                              disabled={!isNegAllowed || activeNeg?.round >= 2}
                              onClick={() => {
                                handleNegotiate(quickViewItem);
                              }}
                              className={`py-2.5 px-3.5 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all border ${
                                !isNegAllowed
                                  ? 'opacity-60 cursor-not-allowed bg-slate-100 dark:bg-zinc-800 text-slate-400 border-slate-200 dark:border-zinc-700'
                                  : activeNeg?.round >= 2
                                    ? 'nue-glass-pill cursor-not-allowed'
                                    : 'nue-glass-btn cursor-pointer'
                              }`}
                              title={
                                !isNegAllowed
                                  ? 'The seller has set a firm, fixed price for this item'
                                  : activeNeg?.round >= 2
                                    ? 'Seller floor price reached'
                                    : 'Bargain with AI'
                              }
                            >
                              <Sparkles size={13} />
                              <span>
                                {!isNegAllowed
                                  ? 'Fixed Price 🔒'
                                  : activeNeg?.round >= 2
                                    ? 'Best Price Locked 🤝'
                                    : activeNeg?.round === 1
                                      ? 'Bargain Final ✨'
                                      : 'Bargain AI ✨'}
                              </span>
                            </button>
                          </div>
                        </>
                      );
                    })()}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
