/**
 * storeFlyerTemplates.js
 * Professional Graphic Flyer / Social Poster templates for stores.
 * Matches real-world high-converting social flyers (1:1 square Instagram/WhatsApp status format).
 */

export const FLYER_TEMPLATES = [
  {
    id: 'gourmet-chef-1',
    name: 'Culinary Master & Restaurant',
    subtitle: 'Delicious Food, Great Service!',
    headline: 'Your One-Stop Online Store',
    subheadline: 'for Quality Products & Personal Chef Services',
    pitch: 'Shop • Order • Enjoy',
    promoBadge: 'UP TO 50% OFF',
    themeColor: '#e11d48', // red-600
    accentColor: '#fbbf24', // amber-400
    bgType: 'image',
    bgUrl: '/flyers/flyer-food-chef-1.jpg',
    fallbackHero: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&h=1200&q=80',
    trustBadges: [
      { icon: 'shield', label: 'Secure Shopping' },
      { icon: 'zap', label: 'Fast Delivery' },
      { icon: 'headphones', label: '24/7 Support' },
      { icon: 'star', label: 'Premium Quality' }
    ],
    categories: [
      { name: 'Electronics', img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&h=200&fit=crop' },
      { name: 'Fashion', img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200&h=200&fit=crop' },
      { name: 'Home & Living', img: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=200&h=200&fit=crop' },
      { name: 'Food & Drinks', img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200&h=200&fit=crop' },
      { name: 'Chef Services', img: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&h=200&fit=crop' },
      { name: 'And More...', img: 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?w=200&h=200&fit=crop' }
    ],
    tagline: 'Your Satisfaction, Our Priority!'
  },
  {
    id: 'gourmet-chef-2',
    name: 'Personal Chef & Home Cooking',
    subtitle: 'Taste the Difference!',
    headline: 'Delicious Meals. Made for You.',
    subheadline: 'Enjoy premium home-cooked meals crafted with passion and care',
    pitch: 'Fresh • Authentic • Delivered Warm',
    promoBadge: 'ENJOY 50% OFF',
    themeColor: '#dc2626', // red-600
    accentColor: '#f59e0b', // amber-500
    bgType: 'image',
    bgUrl: '/flyers/flyer-food-chef-2.jpg',
    fallbackHero: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1200&h=1200&q=80',
    trustBadges: [
      { icon: 'chef', label: 'Professional Chef' },
      { icon: 'leaf', label: 'Fresh Ingredients' },
      { icon: 'menu', label: 'Custom Menus' },
      { icon: 'truck', label: 'Fast Delivery' }
    ],
    categories: [
      { name: 'Pizza', img: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=200&h=200&fit=crop' },
      { name: 'Pasta', img: 'https://images.unsplash.com/photo-1621996346565-e3d5d6281691?w=200&h=200&fit=crop' },
      { name: 'Chicken', img: 'https://images.unsplash.com/photo-1598515214211-89d3c73ae83b?w=200&h=200&fit=crop' },
      { name: 'Salads', img: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=200&h=200&fit=crop' },
      { name: 'Burgers', img: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=200&h=200&fit=crop' },
      { name: 'Desserts', img: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=200&h=200&fit=crop' }
    ],
    tagline: 'Good Food. Good Life.'
  },
  {
    id: 'fashion-boutique',
    name: 'Fashion & Streetwear Boutique',
    subtitle: 'Elevate Your Signature Style',
    headline: 'Exclusive Apparel & Footwear Collection',
    subheadline: 'Curated premium fashion pieces designed for effortless elegance',
    pitch: 'Trendy • Authentic • Fast Shipping',
    promoBadge: 'NEW ARRIVALS 40% OFF',
    themeColor: '#7c3aed', // violet-600
    accentColor: '#38bdf8', // sky-400
    bgType: 'graphic',
    bgUrl: '/banners/graphic/fashion-1.jpg',
    fallbackHero: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&h=1200&q=80',
    trustBadges: [
      { icon: 'shield', label: '100% Authentic' },
      { icon: 'truck', label: 'Express Delivery' },
      { icon: 'star', label: 'Top Rated' },
      { icon: 'headphones', label: 'Easy Returns' }
    ],
    categories: [
      { name: 'Sneakers', img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=200&h=200&fit=crop' },
      { name: 'Streetwear', img: 'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?w=200&h=200&fit=crop' },
      { name: 'Jackets', img: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?w=200&h=200&fit=crop' },
      { name: 'Watches', img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&h=200&fit=crop' },
      { name: 'Accessories', img: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=200&h=200&fit=crop' },
      { name: 'Special Drops', img: 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?w=200&h=200&fit=crop' }
    ],
    tagline: 'Dress Sharp. Stand Out.'
  },
  {
    id: 'tech-gadgets',
    name: 'Electronics & Smart Tech',
    subtitle: 'Next-Gen Innovation at Your Fingertips',
    headline: 'High-Tech Electronics & Accessories',
    subheadline: 'Genuine smart devices, headphones, and gaming gear delivered nationwide',
    pitch: 'Warranty • Fast Dispatch • Best Prices',
    promoBadge: 'HOT TECH DEALS',
    themeColor: '#0284c7', // sky-600
    accentColor: '#22c55e', // green-500
    bgType: 'graphic',
    bgUrl: '/banners/graphic/tech-1.jpg',
    fallbackHero: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&h=1200&q=80',
    trustBadges: [
      { icon: 'shield', label: '1 Year Warranty' },
      { icon: 'zap', label: 'Instant Dispatch' },
      { icon: 'headphones', label: 'Expert Support' },
      { icon: 'star', label: 'Verified Devices' }
    ],
    categories: [
      { name: 'Audio & Buds', img: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=200&h=200&fit=crop' },
      { name: 'Smartphones', img: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=200&h=200&fit=crop' },
      { name: 'Smartwatches', img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&h=200&fit=crop' },
      { name: 'Laptops', img: 'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?w=200&h=200&fit=crop' },
      { name: 'Gaming Gear', img: 'https://images.unsplash.com/photo-1600080972464-8e5f35f63d08?w=200&h=200&fit=crop' },
      { name: 'Cables & More', img: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=200&h=200&fit=crop' }
    ],
    tagline: 'Powering Your Digital Life.'
  },
  {
    id: 'luxury-gold',
    name: 'Obsidian & Gold Luxury',
    subtitle: 'Refined Elegance, Timeless Quality',
    headline: 'Premium Curated Merchant Showcase',
    subheadline: 'Handpicked bespoke items, handcrafted goods and signature collections',
    pitch: 'Bespoke • Authentic • VIP Service',
    promoBadge: 'EXCLUSIVE VIP PASS',
    themeColor: '#ca8a04', // yellow-600
    accentColor: '#eab308', // yellow-500
    bgType: 'graphic',
    bgUrl: '/banners/graphic/jewelry-1.jpg',
    fallbackHero: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&h=1200&q=80',
    trustBadges: [
      { icon: 'shield', label: 'Certified Luxury' },
      { icon: 'star', label: 'VIP Priority' },
      { icon: 'headphones', label: 'Concierge Care' },
      { icon: 'truck', label: 'Discreet Delivery' }
    ],
    categories: [
      { name: 'Jewelry', img: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=200&h=200&fit=crop' },
      { name: 'Watches', img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&h=200&fit=crop' },
      { name: 'Perfumery', img: 'https://images.unsplash.com/photo-1547887537-6158d64c35b3?w=200&h=200&fit=crop' },
      { name: 'Leather Goods', img: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=200&h=200&fit=crop' },
      { name: 'Fine Decor', img: 'https://images.unsplash.com/photo-1583847268964-b28dc8f51f92?w=200&h=200&fit=crop' },
      { name: 'VIP Gifts', img: 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?w=200&h=200&fit=crop' }
    ],
    tagline: 'Perfection in Every Detail.'
  }
];
