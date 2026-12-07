import React from 'react';
import { Home, Search, ShoppingCart, User, QrCode, Store, ExternalLink, Flame } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../../store/authStore';
import { useSellerStore } from '../../store/sellerStore';
import { useCartStore } from '../../store/cartStore';
import { useQRStore } from '../../store/qrStore';
import { isSellerUser, getSellerStorePath } from '../../utils/sellerAccess';

const BottomNav = () => {
  const location = useLocation();
  const { isAuthenticated, user } = useAuthStore();
  const storeConfig = useSellerStore((s) => s.storeConfig);
  const { cartItems } = useCartStore();
  const { openScanner } = useQRStore();

  const totalCartCount = cartItems?.reduce((acc, item) => acc + item.quantity, 0) || 0;
  const isSeller = isAuthenticated && isSellerUser(user);
  const myStorePath = getSellerStorePath(user, storeConfig);

  const navItems = isSeller
    ? [
        { name: 'Dashboard', path: '/seller/dashboard', icon: Store },
        { name: 'My Store',  path: myStorePath,         icon: ExternalLink },
        { name: 'Scan',      path: '/scan',             icon: QrCode },
        { name: 'Feed',      path: '/feed',             icon: Flame },
      ]
    : [
        { name: 'Home',    path: '/',       icon: Home },
        { name: 'Shop',    path: '/shop',   icon: Search },
        { name: 'Scan',    path: '/scan',   icon: QrCode },
        {
          name: 'Cart',
          path: '/cart',
          icon: ShoppingCart,
          badge: totalCartCount,
        },
        {
          name: 'Profile',
          path: isAuthenticated
            ? user?.role?.toUpperCase() === 'ADMIN' ? '/admin/dashboard'
            : '/buyer/dashboard'
            : '/login',
          icon: User,
        },
      ];

  if (
    ['/login', '/signup', '/payai'].includes(location.pathname) || 
    location.pathname.startsWith('/messages') || 
    location.pathname.startsWith('/store') || 
    location.pathname.startsWith('/preview')
  ) return null;

  return (
    <div className="fixed bottom-3 left-1/2 -translate-x-1/2 z-50 lg:hidden w-[94%] max-w-[440px] pointer-events-none" style={{ bottom: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))' }}>
      <nav className="relative nue-glass rounded-full px-2 py-1.5 flex justify-around items-center pointer-events-auto shadow-[var(--neu-shadow)]">
        {navItems.map((item) => {
          const isActive =
            location.pathname === item.path ||
            (item.path !== '/' && location.pathname.startsWith(item.path));
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              to={item.path}
              onClick={(e) => {
                if (item.path === '/scan') {
                  e.preventDefault();
                  openScanner();
                }
              }}
              className="relative flex flex-col items-center justify-center p-2 cursor-pointer select-none group"
              aria-label={item.name}
            >
              <motion.div
                whileTap={{ scale: 0.85 }}
                className="relative flex items-center justify-center px-3.5 py-2 rounded-full"
              >
                {/* Active tab: animated sliding background pill */}
                {isActive && (
                  <motion.div
                    layoutId="activeBottomNavPill"
                    className="absolute inset-0 bg-lime-500/18 dark:bg-white/14 rounded-full border border-lime-500/40 dark:border-white/25"
                    transition={{ type: 'spring', stiffness: 450, damping: 32 }}
                  />
                )}

                <Icon
                  size={21}
                  strokeWidth={isActive ? 2.5 : 2}
                  className={`transition-colors duration-200 z-10 ${
                    isActive
                      ? 'text-lime-700 dark:text-white'
                      : 'text-[var(--text-muted)] group-hover:text-[var(--text-main)]'
                  }`}
                />

                {isActive && (
                  <span className="ml-1.5 text-xs font-bold tracking-tight text-lime-700 dark:text-white z-10 hidden sm:inline">
                    {item.name}
                  </span>
                )}
              </motion.div>

              {/* Cart badge with spring pop */}
              <AnimatePresence>
                {item.badge > 0 && (
                  <motion.span
                    key={item.badge}
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.5, opacity: 0 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 25 }}
                    className="absolute top-1 right-1 min-w-[18px] h-[18px] bg-lime-500 dark:bg-white text-slate-950 rounded-full text-[10px] font-black flex items-center justify-center px-1 shadow-md border-2 border-[var(--bg-primary)]"
                  >
                    {item.badge > 99 ? '99+' : item.badge}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          );
        })}
      </nav>
    </div>
  );
};

export default BottomNav;
