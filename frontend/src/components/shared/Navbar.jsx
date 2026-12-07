import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  ShoppingBag, Flame, Globe, Store, 
  Menu, Sun, Moon, QrCode, User, ExternalLink, LayoutDashboard
} from 'lucide-react';
import MobileDrawer from './MobileDrawer';
import { useAuthStore } from '../../store/authStore';
import { useSellerStore } from '../../store/sellerStore';
import { useQRStore } from '../../store/qrStore';
import { useSidebarStore } from '../../store/sidebarStore';
import { useTheme } from '../../context/ThemeContext';
import { isSellerUser, getSellerStorePath } from '../../utils/sellerAccess';

export default function Navbar() {
  const location = useLocation();
  const { isAuthenticated, user } = useAuthStore();
  const { theme, toggleTheme } = useTheme();
  const isDarkMode = theme === 'dark';
  const [isMobileDrawerOpen, setIsMobileDrawerOpen] = useState(false);
  const { openScanner } = useQRStore();
  const { toggleCollapsed } = useSidebarStore();

  const handleMenuToggle = () => {
    if (typeof window !== 'undefined' && window.innerWidth >= 1024) {
      toggleCollapsed();
    } else {
      setIsMobileDrawerOpen(true);
    }
  };

  const userRole = user?.role?.toUpperCase();
  const storeConfig = useSellerStore((s) => s.storeConfig);
  const isSeller = isAuthenticated && isSellerUser(user);
  const isAdmin = isAuthenticated && userRole === 'ADMIN';

  // Seller's specific storefront URL
  const myStorePath = getSellerStorePath(user, storeConfig);

  const isActive = (path) => {
    if (path === '/shop') return location.pathname === '/' || location.pathname === '/shop';
    return location.pathname.startsWith(path);
  };

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[var(--bg-primary)]/85 backdrop-blur-2xl border-b border-[var(--border-color)] shadow-[0_4px_20px_-8px_rgba(15,23,42,0.08)] dark:shadow-[0_4px_24px_-8px_rgba(0,0,0,0.65)] transition-colors duration-200 overflow-x-clip" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
        <div className="w-full max-w-7xl mx-auto px-3 sm:px-4 md:px-6 h-16 flex items-center justify-between gap-2 sm:gap-4">
          
          {/* Left: Mobile Drawer Trigger + Wordmark (No App Icon) */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={handleMenuToggle}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl nue-glass-btn cursor-pointer flex items-center justify-center shrink-0 focus:outline-none outline-none"
              aria-label="Toggle Navigation Menu"
              title="Toggle Navigation Menu"
            >
              <Menu size={18} />
            </button>

            <Link to={isSeller ? '/seller/dashboard' : '/'} className="inline-flex items-center gap-1.5 min-w-0 select-none focus:outline-none outline-none" aria-label="OpenSlug Home">
              <span className="inline-flex items-center rounded-xl dark:bg-white/95 dark:px-2 dark:py-0.5 dark:shadow-sm">
                <img src="/openslug-logo.png" alt="OpenSlug" className="h-7 sm:h-8 w-auto object-contain" />
              </span>
              <span className="hidden sm:inline-flex items-center gap-1 text-[9px] font-black tracking-wider uppercase px-2 py-0.5 rounded-full nue-glass-pill shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-lime-500 dark:bg-lime-400 animate-pulse" />
                PRO
              </span>
            </Link>
          </div>

          {/* Center Navigation Links */}
          <div className="hidden lg:flex items-center gap-1.5 xl:gap-2 shrink-0">
            {isSeller ? (
              /* SELLER: STRICTLY 3 ALLOWED ROUTES (Seller Dashboard, Their Store, Feed Page) */
              <>
                <Link
                  to="/seller/dashboard"
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-200 whitespace-nowrap focus:outline-none outline-none ${
                    isActive('/seller')
                      ? 'nue-glass-pill shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                  title="Seller Dashboard"
                >
                  <Store size={15} className="text-lime-600 dark:text-slate-100" />
                  <span>Seller Dashboard</span>
                </Link>

                <Link
                  to={myStorePath}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-200 whitespace-nowrap focus:outline-none outline-none ${
                    isActive('/store')
                      ? 'nue-glass-pill shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                  title="View Your Public Store"
                >
                  <ExternalLink size={15} className="text-lime-600 dark:text-slate-100" />
                  <span>Their Store</span>
                </Link>

                <Link
                  to="/feed"
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-200 whitespace-nowrap focus:outline-none outline-none ${
                    isActive('/feed')
                      ? 'nue-glass-pill shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                  title="Social Feed"
                >
                  <Flame size={15} className="text-lime-600 dark:text-slate-100" />
                  <span>Feed Page</span>
                </Link>
              </>
            ) : (
              /* BUYER: ONLY 4 ACTIVE BUTTONS (Buyer Dashboard, Shop Page, Global Page, Feed Page) */
              <>
                {isAuthenticated && (
                  <Link
                    to="/buyer/dashboard"
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all duration-200 whitespace-nowrap focus:outline-none outline-none ${
                      isActive('/buyer')
                        ? 'nue-glass-pill shadow-sm'
                        : 'text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-black/5 dark:hover:bg-white/5'
                    }`}
                    title="Buyer Dashboard"
                  >
                    <LayoutDashboard size={15} className="text-lime-600 dark:text-slate-100" />
                    <span>Buyer Dashboard</span>
                  </Link>
                )}

                <Link
                  to="/shop"
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 whitespace-nowrap focus:outline-none outline-none ${
                    isActive('/shop')
                      ? 'nue-glass-pill shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                  title="Discover Marketplace"
                >
                  <ShoppingBag size={14} className="text-lime-600 dark:text-slate-100" />
                  <span>Marketplace</span>
                </Link>

                <Link
                  to="/deals"
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 whitespace-nowrap focus:outline-none outline-none ${
                    isActive('/deals')
                      ? 'nue-glass-pill shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                  title="Global Deals"
                >
                  <Globe size={14} className="text-lime-600 dark:text-slate-100" />
                  <span>Global Deals</span>
                </Link>

                <Link
                  to="/feed"
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all duration-200 whitespace-nowrap focus:outline-none outline-none ${
                    isActive('/feed')
                      ? 'nue-glass-pill shadow-sm'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-black/5 dark:hover:bg-white/5'
                  }`}
                  title="Social Feed"
                >
                  <Flame size={14} className="text-lime-600 dark:text-slate-100" />
                  <span>Live Feed</span>
                </Link>
              </>
            )}
          </div>

          {/* Right Actions: Theme Toggle, QR Scanner, and Auth */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto">
            {/* Theme Toggle Button */}
            <button
              type="button"
              onClick={toggleTheme}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl nue-glass-btn cursor-pointer shrink-0 flex items-center justify-center focus:outline-none outline-none"
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle Theme"
            >
              {isDarkMode ? <Sun size={16} className="text-slate-100" /> : <Moon size={16} className="text-slate-600" />}
            </button>

            {/* QR Scanner Trigger */}
            <button
              type="button"
              onClick={() => openScanner()}
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl nue-glass-btn cursor-pointer shrink-0 flex items-center justify-center focus:outline-none outline-none"
              title="Scan Store QR Code"
              aria-label="Scan Store QR Code"
            >
              <QrCode size={16} className="text-lime-600 dark:text-slate-100" />
            </button>

            {/* Auth Buttons: User Profile / Sign In + Get Started (Zero clipping on mobile) */}
            {isAuthenticated ? (
              <Link
                to={isSeller ? "/seller/dashboard" : isAdmin ? "/admin/dashboard" : "/buyer/dashboard"}
                className="inline-flex items-center gap-1.5 h-9 sm:h-10 px-2.5 sm:px-3 rounded-xl nue-glass-btn text-xs font-bold shrink-0 focus:outline-none outline-none whitespace-nowrap"
                title="Account Profile"
              >
                <User size={15} className="shrink-0 text-lime-600 dark:text-slate-100" />
                <span className="max-w-[84px] sm:max-w-[120px] truncate">{user?.name || user?.fullName || 'Account'}</span>
              </Link>
            ) : (
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                <Link
                  to="/login"
                  className="hidden sm:inline-flex items-center h-9 sm:h-10 px-3 rounded-xl text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-main)] transition-colors shrink-0 whitespace-nowrap"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-1 h-9 sm:h-10 px-3 sm:px-4 rounded-xl nue-glass-primary active:scale-95 font-black text-xs transition-all cursor-pointer shrink-0 focus:outline-none outline-none select-none whitespace-nowrap"
                >
                  Get Started
                </Link>
              </div>
            )}
          </div>

        </div>
      </nav>

      {/* Navigation Drawer for Android & Mobile */}
      <MobileDrawer
        isOpen={isMobileDrawerOpen}
        onClose={() => setIsMobileDrawerOpen(false)}
        isAuthenticated={isAuthenticated}
        user={user}
      />
    </>
  );
}
