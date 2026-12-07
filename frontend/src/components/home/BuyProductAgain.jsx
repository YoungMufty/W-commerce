import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, Check } from 'lucide-react';
import { apiClient as axios } from '@/utils/apiClient';
import { useCartStore } from '../../store/cartStore';
import { useAuthStore } from '../../store/authStore';
import toast from 'react-hot-toast';
import { celebrate } from '../CelebrationController';
import { PLACEHOLDER_IMAGE } from '@/constants/placeholders';

export default function BuyProductAgain({ products = [] }) {
  const [items, setItems] = useState([]);
  const [addedIds, setAddedIds] = useState(new Set());
  const addToCart = useCartStore(state => state.addToCart);
  const isAuthenticated = useAuthStore(state => state.isAuthenticated);

  useEffect(() => {
    let alive = true;
    const fetchBuyAgain = async () => {
      if (isAuthenticated) {
        try {
          const res = await axios.get('/api/v1/orders/buy-again');
          if (alive && res.data?.success && res.data.suggestions?.length > 0) {
            const mappedSuggestions = res.data.suggestions.map(s => ({
              id: s.productId,
              productId: s.productId,
              title: s.title,
              price: s.price || 0,
              image: s.primaryImage || PLACEHOLDER_IMAGE,
              storeName: s.store?.storeName || 'Verified Store',
            }));
            setItems(mappedSuggestions);
            return;
          }
        } catch {
          // Fall back gracefully to available products
        }
      }

      if (alive && products && products.length > 0) {
        const fallbackItems = products.slice(0, 6).map(p => ({
          id: p.id,
          productId: p.id,
          title: p.title || p.name || 'Product',
          price: p.price || 0,
          image: p.coverUrl || p.images?.[0]?.url || PLACEHOLDER_IMAGE,
          storeName: p.store?.storeName || 'Verified Store',
        }));
        setItems(fallbackItems);
      }
    };

    fetchBuyAgain();
    return () => { alive = false; };
  }, [isAuthenticated, products]);

  const handleBuyAgain = async (item, e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
      celebrate('standard', e);
    }
    try {
      await addToCart(item.productId || item.id, 1);
      toast.success(`Added ${item.title} to cart`);
      setAddedIds(prev => new Set(prev).add(item.id));
      setTimeout(() => {
        setAddedIds(prev => {
          const next = new Set(prev);
          next.delete(item.id);
          return next;
        });
      }, 2000);
    } catch {
      toast.error('Failed to add item to cart');
    }
  };

  if (!items || items.length === 0) return null;

  return (
    <section className="py-6 pb-12 dark:bg-[#090b0f]/86 dark:backdrop-blur-2xl dark:border dark:border-white/12 dark:rounded-3xl dark:p-5 dark:sm:p-6 dark:shadow-[0_20px_44px_-16px_rgba(0,0,0,0.82)]" aria-label={isAuthenticated ? 'Buy product again' : 'Curated picks'}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-black tracking-tight text-[var(--text-main)]">
          {isAuthenticated ? 'Buy It Again' : 'Curated Highlights'}
        </h3>
        <span className="text-xs font-semibold text-[var(--text-muted)]">Quick add</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {items.map(item => {
          const isAdded = addedIds.has(item.id);
          return (
            <div
              key={item.id}
              className="group hover:-translate-y-1 transition-all duration-300 p-3.5 rounded-2xl flex flex-col justify-between nue-glass-card"
            >
              <Link to={`/product/${item.productId || item.id}`} className="block">
                <div className="relative aspect-square w-full rounded-xl overflow-hidden bg-[var(--bg-tertiary)] mb-3">
                  <img
                    src={item.image}
                    alt={item.title}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = PLACEHOLDER_IMAGE;
                    }}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <h4 className="font-bold text-sm text-[var(--text-main)] line-clamp-1 mb-0.5" title={item.title}>
                  {item.title}
                </h4>
                <p className="text-[11px] font-medium text-[var(--text-muted)] truncate mb-2.5">
                  {item.storeName}
                </p>
              </Link>

              <div className="flex items-center justify-between gap-2 mt-auto pt-2.5 border-t border-[var(--border-color)]">
                <span className="font-black text-xs sm:text-sm text-[var(--text-main)] truncate">
                  ₦{Number(item.price || 0).toLocaleString()}
                </span>
                <button
                  type="button"
                  onClick={(e) => handleBuyAgain(item, e)}
                  className={`py-1.5 px-2.5 rounded-lg text-[11px] font-bold flex items-center gap-1 transition-all shrink-0 cursor-pointer ${
                    isAdded
                      ? 'nue-glass-primary'
                      : 'nue-glass-btn'
                  }`}
                  title={isAuthenticated ? 'Buy again' : 'Quick add to cart'}
                >
                  {isAdded ? (
                    <>
                      <Check size={12} className="shrink-0" />
                      <span>Added</span>
                    </>
                  ) : (
                    <>
                      <RotateCcw size={11} className="shrink-0" />
                      <span>{isAuthenticated ? 'Buy again' : 'Add'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
