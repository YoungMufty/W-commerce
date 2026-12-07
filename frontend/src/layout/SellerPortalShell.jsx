import React, { Suspense, lazy, useState } from 'react';
import { Routes, Route, Navigate, Link, useLocation, useNavigate, useOutlet } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';
import OpenSlugLogo from '../components/shared/OpenSlugLogo';
import { useAuthStore } from '../store/authStore';
import { useSellerStore } from '../store/sellerStore';
import { useTheme } from '../context/ThemeContext';
import { 
  Sun, Moon, Store, ShieldCheck, ArrowRight, Copy, Check, 
  LogIn, Sparkles, TrendingUp, Zap, LogOut,
  ChevronRight, BarChart3, Package, Users
} from 'lucide-react';

const AuthPage = lazy(() => import('../pages/auth/AuthPage'));
const SellerDashboard = lazy(() => import('../pages/seller/Dashboard'));
const AdminDashboard = lazy(() => import('../pages/admin/Dashboard'));
const SubscriptionPlans = lazy(() => import('../components/seller/SubscriptionPlans'));
const GlobalStoreGraphicCardModal = lazy(() => import('../components/seller/GlobalStoreGraphicCardModal'));
import SellerStoryTabs, { OPENSLUG_SOCIALS } from '../components/seller/SellerStoryTabs';

const PageLoader = () => (
  <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
    <OpenSlugLogo size="4x" isLoading={true} loadingText="Loading OpenSlug Seller Hub..." />
  </div>
);

const resolveStoreShareUrl = (user) => {
  const storeSlug = user?.store?.portfolioSlug || user?.store?.slug || user?.storeSlug;
  if (typeof window === 'undefined') {
    return storeSlug ? `https://openslug.com/store/${storeSlug}` : 'https://openslug.com/seller';
  }
  return storeSlug ? `${window.location.origin}/store/${storeSlug}` : `${window.location.origin}/seller`;
};

/**
 * SellerLanding - Dedicated Welcome page for sellers accessing the /seller link
 */
export const SellerLanding = () => {
  const { isAuthenticated, user } = useAuthStore();
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const storeUrl = resolveStoreShareUrl(user);
  const isAdmin = isAuthenticated && user?.role?.toUpperCase() === 'ADMIN';

  const copyStoreLink = () => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(storeUrl);
      setCopied(true);
      toast.success('Store link copied to clipboard!', { icon: '📋' });
      setTimeout(() => setCopied(false), 2200);
    }
  };

  const tabItems = [
    { id: 0, shortLabel: '1. Welcome', label: '1. Welcome' },
    { id: 1, shortLabel: '2. Story', label: '2. Seller Story' },
    { id: 2, shortLabel: '3. Socials', label: '3. Studio & Socials' },
  ];

  return (
    <div className="w-full flex-1 flex flex-col items-center text-center sm:px-4 sm:py-6">
      {/* Compact 3-Tab Switcher Bar */}
      <div className="w-full sm:max-w-2xl px-3 sm:px-0 py-2.5 sm:pb-4 z-20">
        <div
          role="tablist"
          aria-label="Seller Portal Sections"
          className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-slate-100/95 dark:bg-[#081912]/90 border border-slate-200/80 dark:border-emerald-500/20 shadow-sm backdrop-blur-md"
        >
          {tabItems.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-2 rounded-xl text-[11px] sm:text-xs font-black tracking-tight transition-all cursor-pointer truncate ${
                  isActive
                    ? 'bg-gradient-to-r from-[#49b64e] to-emerald-500 text-white shadow-md shadow-emerald-500/25'
                    : 'text-slate-600 dark:text-emerald-100/70 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-white/5'
                }`}
              >
                <span className="sm:hidden">{tab.shortLabel}</span>
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Render ONLY the Active Tab — Full Page on Mobile */}
      {activeTab === 0 && (
        <motion.section
          key="tab-welcome"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="w-full sm:max-w-lg mx-auto flex-1 flex flex-col justify-between min-h-[calc(100dvh-120px)] sm:min-h-[680px] sm:rounded-[2rem] overflow-hidden shadow-[0_20px_60px_-15px_rgba(34,197,94,0.28)] border-y sm:border border-emerald-500/20 bg-white dark:bg-[#08150f] relative"
        >
          {/* Top luminous emerald-to-white vertical & radial aura (matching Image 2) */}
          <div
            aria-hidden="true"
            className="absolute inset-x-0 top-0 h-72 sm:h-80 bg-gradient-to-b from-[#3bb54a] via-[#78d97c]/55 to-transparent dark:from-emerald-600/75 dark:via-emerald-900/45 dark:to-transparent pointer-events-none"
          />
          <div
            aria-hidden="true"
            className="absolute -top-12 -left-12 w-64 h-64 rounded-full bg-[#39b54a]/50 dark:bg-emerald-500/25 blur-3xl pointer-events-none"
          />

          <div className="relative z-10 px-6 sm:px-8 pt-10 sm:pt-12 pb-6 flex-1 flex flex-col items-center justify-center">
            {/* Frosted Brand Chrome Logo + Styled Wordmark */}
            <div className="relative mb-3">
              <div className="px-4 py-2.5 rounded-2xl bg-white/95 shadow-[0_14px_30px_rgba(34,197,94,0.28)] flex items-center justify-center border border-emerald-500/30">
                <img src="/openslug-logo.png" alt="OpenSlug" className="h-11 sm:h-12 w-auto object-contain" />
              </div>
            </div>

            <div className="mb-7 flex flex-col items-center">
              <span
                className="text-2xl sm:text-3xl italic font-bold text-slate-900 dark:text-emerald-200 -mt-0.5"
                style={{ fontFamily: 'Georgia, "Times New Roman", serif' }}
              >
                Sellers
              </span>
            </div>

            {/* Centered Welcome Title & Clear Story Subtitle */}
            <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white mb-2.5">
              Welcome
            </h1>
            <p className="text-sm sm:text-[15px] text-slate-700 dark:text-emerald-100/80 font-semibold leading-relaxed max-w-xs mx-auto mb-7">
              OpenSlug Sellers is your one-stop shop hub—launch your store, showcase products, and collect instant verified orders.
            </p>

            {/* Two Stacked Pill Buttons matching Image 2 (New User / Existing User) */}
            <div className="w-full max-w-[270px] flex flex-col gap-3">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/seller/dashboard"
                    className="w-full py-3.5 px-6 rounded-full bg-[#49b64e] hover:bg-[#3da342] text-white font-bold text-sm shadow-lg shadow-emerald-500/30 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                  >
                    <Store size={16} />
                    <span>Go to Seller Dashboard</span>
                  </Link>
                  {isAdmin ? (
                    <Link
                      to="/admin/dashboard"
                      className="w-full py-3.5 px-6 rounded-full bg-white dark:bg-transparent border-2 border-[#49b64e] text-[#3da342] dark:text-lime-400 font-bold text-sm hover:bg-emerald-50 dark:hover:bg-emerald-500/10 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                    >
                      <ShieldCheck size={16} />
                      <span>Admin Hub</span>
                    </Link>
                  ) : (
                    <Link
                      to="/signup?role=seller"
                      className="w-full py-3.5 px-6 rounded-full bg-white dark:bg-transparent border-2 border-[#49b64e] text-[#3da342] dark:text-lime-400 font-bold text-sm hover:bg-emerald-50 dark:hover:bg-emerald-500/10 active:scale-[0.98] transition-all flex items-center justify-center gap-2"
                    >
                      <span>Open New Store</span>
                    </Link>
                  )}
                </>
              ) : (
                <>
                  <Link
                    to="/signup?role=seller"
                    className="w-full py-3.5 px-6 rounded-full bg-[#49b64e] hover:bg-[#3da342] text-white font-bold text-sm shadow-lg shadow-emerald-500/30 active:scale-[0.98] transition-all flex items-center justify-center"
                  >
                    New Seller
                  </Link>
                  <Link
                    to="/login"
                    className="w-full py-3.5 px-6 rounded-full bg-white dark:bg-transparent border-2 border-[#49b64e] text-[#3da342] dark:text-lime-400 font-bold text-sm hover:bg-emerald-50 dark:hover:bg-emerald-500/10 active:scale-[0.98] transition-all flex items-center justify-center"
                  >
                    Existing Seller
                  </Link>
                </>
              )}
            </div>

            {/* Compact Utility Action (Copy Store Link) */}
            <div className="mt-6 pt-5 border-t border-slate-200/80 dark:border-emerald-500/20 w-full max-w-xs flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={copyStoreLink}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-100 hover:bg-slate-200 dark:bg-white/10 dark:hover:bg-white/15 text-slate-700 dark:text-emerald-100 font-bold text-[11px] transition-all cursor-pointer"
              >
                {copied ? <Check size={12} className="text-emerald-600 dark:text-lime-400" /> : <Copy size={12} />}
                <span>{copied ? 'Link Copied' : 'Copy Store Link'}</span>
              </button>
            </div>
          </div>

          {/* Bottom Tab Stepper + Continue to Tab 2 */}
          <div className="relative z-10 px-6 pb-6 pt-2 flex flex-col items-center gap-3">
            <div className="flex items-center justify-center gap-1.5" aria-label="Tab progress">
              {[0, 1, 2].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveTab(idx)}
                  aria-label={`Go to tab ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    activeTab === idx
                      ? 'w-7 bg-[#49b64e]'
                      : 'w-2 bg-slate-300 dark:bg-emerald-800/70 hover:bg-[#49b64e]/60'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setActiveTab(1)}
              className="w-full max-w-[290px] py-3 px-5 rounded-full bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:hover:bg-emerald-500/25 border border-emerald-500/30 text-[#2f8c34] dark:text-emerald-200 font-extrabold text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.98]"
            >
              <span>Explore Seller Story</span>
              <ArrowRight size={15} />
            </button>
          </div>
        </motion.section>
      )}

      {activeTab === 1 && (
        <SellerStoryTabs mode="story" onSelectTab={setActiveTab} />
      )}

      {activeTab === 2 && (
        <SellerStoryTabs mode="bento" onSelectTab={setActiveTab} />
      )}
    </div>
  );
};

/**
 * SellerPortalShell - The dedicated shell for sellers
 * Only shows: Sign Up, Log In, Seller Dashboard, Admin Dashboard.
 * Includes: Dedicated "Copy Store Link" button.
 * Excludes: Buyer feed, cart, discover shop, buyer categories, etc.
 */
export default function SellerPortalShell({ children }) {
  const { isAuthenticated, user, logout } = useAuthStore();
  const { storeConfig } = useSellerStore();
  const { theme, toggleTheme } = useTheme();
  const isDarkMode = theme === 'dark';
  const location = useLocation();
  const navigate = useNavigate();
  const outlet = useOutlet();

  const [copiedNavbarLink, setCopiedNavbarLink] = useState(false);
  const storeUrl = resolveStoreShareUrl({
    ...(user || {}),
    store: user?.store?.slug ? user.store : (storeConfig || user?.store),
  });

  const handleCopyStoreLink = () => {
    if (navigator?.clipboard?.writeText) {
      navigator.clipboard.writeText(storeUrl);
      setCopiedNavbarLink(true);
      toast.success('Store link copied to clipboard!', { icon: '📋' });
      setTimeout(() => setCopiedNavbarLink(false), 2200);
    }
  };

  const userRole = user?.role?.toUpperCase();
  const isAdmin = isAuthenticated && userRole === 'ADMIN';

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-main)] font-sans flex flex-col">
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3500,
          style: {
            background: 'var(--bg-secondary, #0f172a)',
            color: 'var(--text-main, #0f172a)',
            border: '1px solid var(--border-color, rgba(15, 23, 42, 0.1))',
            borderRadius: '1rem',
            fontWeight: 700,
            fontSize: '13px',
          },
        }}
      />

      {/* Seller Top Navbar (Strictly for Sellers) */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[var(--bg-primary)]/85 backdrop-blur-2xl border-b border-[var(--border-color)] transition-colors duration-200" style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}>
        <div className="w-full max-w-7xl mx-auto px-2.5 sm:px-6 h-16 flex items-center justify-between gap-1 sm:gap-3 overflow-x-clip">
          
          {/* Brand + Seller Badge (Wordmark only, no topbar icon) */}
          <div className="flex items-center gap-1.5 sm:gap-2.5 min-w-0">
            <Link to="/seller" className="inline-flex items-center select-none focus:outline-none shrink-0" aria-label="Seller Hub">
              <span className="inline-flex items-center rounded-xl dark:bg-white/95 dark:px-2 dark:py-0.5 dark:shadow-sm">
                <img src="/openslug-logo.png" alt="OpenSlug" className="h-7 sm:h-8 w-auto object-contain" />
              </span>
            </Link>
            <span className="hidden min-[400px]:inline-flex text-[9px] sm:text-[10px] font-black uppercase px-2 py-0.5 rounded-full nue-glass-pill whitespace-nowrap">
              SELLER HUB
            </span>
          </div>

          {/* Right Action Controls */}
          <div className="flex items-center gap-1 sm:gap-2.5 shrink-0">
            
            {/* Copy Store Link Button */}
            <button
              type="button"
              onClick={handleCopyStoreLink}
              className="inline-flex items-center gap-1.5 p-2 sm:px-3 sm:py-2 rounded-xl nue-glass-btn text-xs font-bold transition-all cursor-pointer active:scale-95 shrink-0 focus:outline-none"
              title="Copy shareable Store link"
              aria-label="Copy Store Link"
            >
              {copiedNavbarLink ? (
                <Check size={14} className="text-lime-600 dark:text-lime-400 shrink-0" />
              ) : (
                <Copy size={14} className="shrink-0" />
              )}
              <span className="hidden sm:inline whitespace-nowrap">
                {copiedNavbarLink ? 'Copied' : 'Copy Store Link'}
              </span>
            </button>

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 sm:p-2.5 rounded-xl nue-glass-btn transition-all cursor-pointer shrink-0 focus:outline-none"
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              aria-label="Toggle Theme"
            >
              {isDarkMode ? <Sun size={15} className="text-lime-400" /> : <Moon size={15} className="text-slate-600" />}
            </button>

            {/* Authenticated Seller / Admin Controls */}
            {isAuthenticated ? (
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                {/* Seller Dashboard Link */}
                <Link
                  to="/seller/dashboard"
                  className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl bg-slate-900 dark:bg-zinc-900 border border-lime-500/35 text-white hover:bg-black text-xs font-black shadow-md transition-all shrink-0 active:scale-95"
                  title="Seller Management Dashboard"
                >
                  <Store size={14} className="text-lime-400 shrink-0" />
                  <span className="hidden md:inline whitespace-nowrap">Seller Dashboard</span>
                </Link>

                {/* Admin Dashboard Link (if Admin) */}
                {isAdmin && (
                  <Link
                    to="/admin/dashboard"
                    className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-xl nue-glass-pill text-xs font-black shadow-md transition-all shrink-0 active:scale-95"
                    title="Platform Admin Hub"
                  >
                    <ShieldCheck size={14} className="shrink-0" />
                    <span className="hidden md:inline whitespace-nowrap">Admin Hub</span>
                  </Link>
                )}

                {/* Logout */}
                <button
                  type="button"
                  onClick={logout}
                  className="p-2 sm:px-3 sm:py-2 rounded-xl text-xs font-bold text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer shrink-0 active:scale-95"
                  title="Sign Out"
                  aria-label="Sign Out"
                >
                  <LogOut size={15} className="sm:hidden shrink-0" />
                  <span className="hidden sm:inline whitespace-nowrap">Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                {/* Log In */}
                <Link
                  to="/login"
                  className="text-xs font-bold text-[var(--text-muted)] hover:text-lime-600 dark:hover:text-lime-400 transition-colors px-2 sm:px-2.5 py-1.5 whitespace-nowrap shrink-0"
                >
                  Log In
                </Link>

                {/* Sign Up */}
                <Link
                  to="/signup?role=seller"
                  className="inline-flex items-center gap-1 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-2xl nue-glass-primary font-black text-xs transition-all shrink-0 whitespace-nowrap active:scale-95"
                >
                  <Store size={13} className="shrink-0" />
                  <span className="whitespace-nowrap">Sign Up</span>
                </Link>
              </div>
            )}

          </div>
        </div>
      </nav>

      {/* Main Content Area (Seller-Only Pages) */}
      <main className="flex-1 pt-16 flex flex-col">
        {children ? (
          children
        ) : outlet ? (
          outlet
        ) : (
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route index element={<SellerLanding />} />
              <Route path="/" element={<SellerLanding />} />
              <Route path="join" element={<SellerLanding />} />
              <Route path="login" element={<AuthPage initialMode="login" defaultRole="SELLER" />} />
              <Route path="signup" element={<AuthPage initialMode="signup" defaultRole="SELLER" />} />
              <Route path="dashboard" element={<SellerDashboard />} />
              <Route path="seller/dashboard" element={<SellerDashboard />} />
              <Route path="subscription" element={<SubscriptionPlans />} />
              <Route path="subscription/success" element={<SubscriptionPlans />} />
              <Route path="seller/subscription" element={<SubscriptionPlans />} />
              <Route path="seller/subscription/success" element={<SubscriptionPlans />} />
              <Route path="admin/dashboard" element={<AdminDashboard />} />
              <Route path="*" element={<SellerLanding />} />
            </Routes>
          </Suspense>
        )}
      </main>

      <Suspense fallback={null}>
        <GlobalStoreGraphicCardModal />
      </Suspense>

      {/* Minimal Seller Footer with Social Channels */}
      <footer className="border-t border-[var(--border-color)] py-6 text-center text-xs text-[var(--text-muted)]">
        <div className="max-w-6xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>© {new Date().getFullYear()} OpenSlug Merchant Hub. All rights reserved.</p>
          <div className="flex items-center gap-3">
            {OPENSLUG_SOCIALS.map((s) => (
              <a
                key={s.id}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`OpenSlug on ${s.name}`}
                title={`${s.name} (${s.handle})`}
                className="w-8 h-8 rounded-full nue-glass-btn flex items-center justify-center text-[var(--text-main)] hover:text-lime-600 dark:hover:text-lime-400 transition-colors"
              >
                <span className="scale-75 flex items-center justify-center">{s.icon}</span>
              </a>
            ))}
          </div>
          <p className="text-[11px] font-semibold text-[var(--text-muted)]">Seller Portal</p>
        </div>
      </footer>
    </div>
  );
}
