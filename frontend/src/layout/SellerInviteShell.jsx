/**
 * SellerInviteShell — Minimal shell shown when ?ref=seller or /seller/join
 * Only shows: Logo, Login, Signup (default role SELLER), Seller/Admin dashboards
 */
import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import OpenSlugLogo from '../components/shared/OpenSlugLogo';
import { useAuthStore } from '../store/authStore';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon, Store, ShieldCheck, ArrowRight } from 'lucide-react';

const AuthPage = lazy(() => import('../pages/auth/AuthPage'));
const SellerDashboard = lazy(() => import('../pages/seller/Dashboard'));
const AdminDashboard = lazy(() => import('../pages/admin/Dashboard'));

const PageLoader = () => (
  <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
    <OpenSlugLogo size="4x" isLoading={true} loadingText="Loading OpenSlug Seller Portal..." />
  </div>
);

export default function SellerInviteShell() {
  const { isAuthenticated, user } = useAuthStore();
  const { theme, toggleTheme } = useTheme();
  const isDarkMode = theme === 'dark';

  const exitSellerMode = () => {
    sessionStorage.removeItem('appMode');
    window.location.href = '/shop';
  };

  return (
    <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-main)] font-sans flex flex-col">
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 4000,
          style: {
            background: 'var(--bg-secondary, #1f2937)',
            color: 'var(--text-main, #ffffff)',
            borderRadius: '1rem',
            fontWeight: 700,
            fontSize: '13px',
          },
        }}
      />

      {/* Minimal Seller Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[var(--bg-primary)]/95 backdrop-blur-md border-b border-[var(--border-color)]">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          {/* Brand */}
          <Link to="/login" className="inline-flex items-center select-none">
            <OpenSlugLogo size="sm" showBadge={true} showTagline={false} />
          </Link>

          {/* Seller Portal Links */}
          <div className="flex items-center gap-2">
            {isAuthenticated && (
              <>
                <Link
                  to="/seller/dashboard"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0f172a] text-white text-xs font-black hover:bg-black transition-all"
                >
                  <Store size={14} className="text-emerald-400" />
                  <span>Seller Dashboard</span>
                </Link>
                {user?.role === 'ADMIN' && (
                  <Link
                    to="/admin/dashboard"
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-700 text-white text-xs font-black hover:bg-purple-800 transition-all"
                  >
                    <ShieldCheck size={14} />
                    <span>Admin Hub</span>
                  </Link>
                )}
              </>
            )}

            {/* Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              className="p-2 rounded-xl bg-[var(--bg-primary)] text-[var(--text-main)] shadow-sm hover:text-emerald-500 transition-all cursor-pointer"
              aria-label="Toggle Theme"
            >
              {isDarkMode ? <Sun size={16} className="text-amber-400" /> : <Moon size={16} className="text-slate-600" />}
            </button>

            {/* Auth Buttons */}
            {!isAuthenticated && (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="text-xs font-bold text-[var(--text-muted)] hover:text-emerald-500 transition-colors px-2"
                >
                  Sign In
                </Link>
                <Link
                  to="/signup"
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs shadow-md transition-all"
                >
                  <Store size={13} />
                  <span>Open Free Store</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      </nav>

      {/* Invite Banner */}
      <div className="mt-16 bg-gradient-to-r from-emerald-600 to-emerald-500 text-white text-center py-2.5 px-4 text-xs sm:text-sm font-bold flex items-center justify-center gap-3">
        <span>🏪 You are viewing the <span className="font-black">OpenSlug Seller Portal</span></span>
        <button
          type="button"
          onClick={exitSellerMode}
          className="text-white/90 hover:text-white underline text-xs font-bold cursor-pointer inline-flex items-center gap-1"
        >
          <span>Switch to Buyer Mode</span>
          <ArrowRight size={12} />
        </button>
      </div>

      {/* Routes — Seller-only pages */}
      <main className="flex-1">
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<Navigate to="/signup" replace />} />
            <Route path="/login" element={<AuthPage initialMode="login" defaultRole="SELLER" />} />
            <Route path="/signup" element={<AuthPage initialMode="signup" defaultRole="SELLER" />} />
            <Route path="/seller/dashboard" element={<SellerDashboard />} />
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/seller/join" element={<Navigate to="/signup" replace />} />
            <Route path="/join/seller" element={<Navigate to="/signup" replace />} />
            {/* Redirect everything else to signup */}
            <Route path="*" element={<Navigate to="/signup" replace />} />
          </Routes>
        </Suspense>
      </main>
    </div>
  );
}
