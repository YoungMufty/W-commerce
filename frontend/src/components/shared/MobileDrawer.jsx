import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, useLocation } from 'react-router-dom';
import { 
  X, User, ShoppingBag, QrCode, Globe, Flame, Store, 
  ExternalLink, LayoutDashboard
} from 'lucide-react';
import { useQRStore } from '../../store/qrStore';
import { useSellerStore } from '../../store/sellerStore';
import { isSellerUser, getSellerStorePath } from '../../utils/sellerAccess';
import './MobileDrawer.css';

const MobileDrawer = ({ isOpen, onClose, isAuthenticated, user }) => {
  const location = useLocation();
  const { openScanner } = useQRStore();
  const storeConfig = useSellerStore((s) => s.storeConfig);

  const userRole = user?.role?.toUpperCase();
  const isSeller = isAuthenticated && isSellerUser(user);
  const isAdmin = isAuthenticated && userRole === 'ADMIN';

  // Seller's specific storefront URL
  const myStorePath = getSellerStorePath(user, storeConfig);

  const isActive = (path) => {
    if (path === '/shop') return location.pathname === '/' || location.pathname === '/shop';
    return location.pathname.startsWith(path);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[90] lg:hidden"
          />
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed inset-y-0 left-0 w-3/4 max-w-sm mobile-drawer-neumorphic z-[100] flex flex-col lg:hidden"
          >
            {/* Header: OpenSlug 3D branding + close button */}
            <div className="flex items-center justify-between mobile-drawer-header">
              <Link to={isSeller ? '/seller/dashboard' : '/'} onClick={onClose} className="inline-flex items-center gap-1.5" aria-label="OpenSlug Home">
                <span className="inline-flex items-center rounded-xl dark:bg-white/95 dark:px-2 dark:py-0.5 dark:shadow-sm">
                  <img src="/openslug-logo.png" alt="OpenSlug" className="h-7 w-auto object-contain" />
                </span>
                <span className="inline-flex items-center gap-1 text-[9px] font-black tracking-wider uppercase px-2 py-0.5 rounded-full nue-glass-pill">
                  <span className="w-1.5 h-1.5 rounded-full bg-lime-500 dark:bg-lime-400" />
                  PRO
                </span>
              </Link>
              <button onClick={onClose} className="p-2.5 rounded-full neu-btn cursor-pointer" aria-label="Close menu">
                <X size={20} />
              </button>
            </div>
            
            {/* Drawer Navigation Links: Strictly 4 Role-Based Active Buttons (Without Cart) */}
            <div className="flex-1 overflow-y-auto mobile-drawer-content flex flex-col gap-3 py-5">
              {isSeller ? (
                /* SELLER: STRICTLY 3 ALLOWED ROUTES (Seller Dashboard, Their Store, Feed Page) */
                <>
                  <div className="px-2 pb-1 text-[11px] font-black text-[var(--text-muted)] uppercase tracking-wider">
                    Seller Navigation
                  </div>

                  {/* 1. Seller Dashboard */}
                  <Link 
                    to="/seller/dashboard" 
                    onClick={onClose} 
                    className={`neu-link ${isActive('/seller') ? 'bg-lime-500/15 text-lime-700 dark:text-lime-300 font-bold border border-lime-500/35' : ''}`}
                  >
                    <Store size={20} className="shrink-0 text-lime-600 dark:text-lime-400" /> 
                    <span className="flex-1 font-bold">Seller Dashboard</span>
                  </Link>

                  {/* 2. Their Store */}
                  <Link 
                    to={myStorePath} 
                    onClick={onClose} 
                    className={`neu-link ${isActive('/store') ? 'bg-lime-500/15 text-lime-700 dark:text-lime-300 font-bold border border-lime-500/35' : ''}`}
                  >
                    <ExternalLink size={20} className="shrink-0 text-lime-600 dark:text-lime-400" /> 
                    <span className="flex-1 font-bold">Their Store</span>
                  </Link>

                  {/* 3. Feed Page */}
                  <Link 
                    to="/feed" 
                    onClick={onClose} 
                    className={`neu-link ${isActive('/feed') ? 'bg-lime-500/15 text-lime-700 dark:text-lime-300 font-bold border border-lime-500/35' : ''}`}
                  >
                    <Flame size={20} className="shrink-0 text-lime-600 dark:text-lime-400" /> 
                    <span className="flex-1 font-bold">Feed Page</span>
                  </Link>
                </>
              ) : (
                /* BUYER: STRICTLY 4 ACTIVE BUTTONS (WITHOUT CART) */
                <>
                  <div className="px-2 pb-1 text-[11px] font-black text-[var(--text-muted)] uppercase tracking-wider">
                    Navigation
                  </div>

                  {/* 1. Buyer Dashboard (if authenticated) */}
                  {isAuthenticated && (
                    <Link 
                      to="/buyer/dashboard" 
                      onClick={onClose} 
                      className={`neu-link ${isActive('/buyer') ? 'bg-lime-500/15 text-lime-700 dark:text-lime-300 font-bold border border-lime-500/35' : ''}`}
                    >
                      <LayoutDashboard size={20} className="shrink-0 text-lime-600 dark:text-lime-400" /> 
                      <span className="flex-1 font-bold">Buyer Dashboard</span>
                    </Link>
                  )}

                  {/* 2. Shop Page */}
                  <Link 
                    to="/shop" 
                    onClick={onClose} 
                    className={`neu-link ${isActive('/shop') ? 'bg-lime-500/15 text-lime-700 dark:text-lime-300 font-bold border border-lime-500/35' : ''}`}
                  >
                    <ShoppingBag size={20} className="shrink-0 text-lime-600 dark:text-lime-400" /> 
                    <span className="flex-1 font-bold">Shop Page</span>
                  </Link>

                  {/* 3. Global Page */}
                  <Link 
                    to="/deals" 
                    onClick={onClose} 
                    className={`neu-link ${isActive('/deals') ? 'bg-lime-500/15 text-lime-700 dark:text-lime-300 font-bold border border-lime-500/35' : ''}`}
                  >
                    <Globe size={20} className="shrink-0 text-lime-600 dark:text-lime-400" /> 
                    <span className="flex-1 font-bold">Global Page</span>
                  </Link>

                  {/* 4. Feed Page */}
                  <Link 
                    to="/feed" 
                    onClick={onClose} 
                    className={`neu-link ${isActive('/feed') ? 'bg-lime-500/15 text-lime-700 dark:text-lime-300 font-bold border border-lime-500/35' : ''}`}
                  >
                    <Flame size={20} className="shrink-0 text-lime-600 dark:text-lime-400" /> 
                    <span className="flex-1 font-bold">Feed Page</span>
                  </Link>
                </>
              )}

              <div className="neu-divider my-2" />

              {/* Utility: QR Scanner */}
              <button 
                type="button"
                onClick={() => { onClose(); openScanner(); }} 
                className="neu-link text-left cursor-pointer text-[var(--text-main)]"
              >
                <QrCode size={20} className="shrink-0 text-lime-600 dark:text-lime-400" />
                <span className="flex-1 font-bold">Scan Store QR</span>
              </button>

              <div className="neu-divider my-2" />
              
              {/* Account Section */}
              {isAuthenticated ? (
                <>
                  <div className="px-2 pb-1 text-[11px] font-black text-[var(--text-muted)] uppercase tracking-wider">Account</div>
                  <Link 
                    to={isSeller ? "/seller/dashboard" : isAdmin ? "/admin/dashboard" : "/buyer/dashboard"} 
                    onClick={onClose} 
                    className="neu-link"
                  >
                    <User size={20} className="shrink-0 text-emerald-500" /> 
                    <span className="font-bold truncate">{user?.name || user?.fullName || 'Account'}</span>
                  </Link>
                </>
              ) : (
                <div className="mt-2 flex flex-col gap-2.5">
                  <Link to="/login" onClick={onClose} className="neu-link justify-center text-center font-bold">
                    Log In
                  </Link>
                  <Link to="/signup" onClick={onClose} className="neu-link neu-link-primary justify-center text-center font-black">
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default MobileDrawer;
