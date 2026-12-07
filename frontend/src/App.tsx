import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Toaster, toast } from 'react-hot-toast';
import { GXDialogHost } from './components/shared/ui/GXDialog';
import { ThemeProvider } from './context/ThemeContext';
import AppShell from './layout/AppShell';
import GlobalErrorBoundary from './components/shared/GlobalErrorBoundary';
import OpenSlugLogo from './components/shared/OpenSlugLogo';
import SmoothScroll from './components/motion/SmoothScroll';
import { useQRStore } from './store/qrStore';
import { useAuthStore } from './store/authStore';
import { useSellerStore } from './store/sellerStore';
import { isSellerUser, isSellerAllowedRoute } from './utils/sellerAccess';

// Lazy loaded heavy global overlays (only downloaded & parsed when triggered)
const QRScanModal = lazy(() => import('./components/qr/QRScanModal'));
const QRShareModal = lazy(() => import('./components/qr/QRShareModal'));
const GlobalStoreGraphicCardModal = lazy(() => import('./components/seller/GlobalStoreGraphicCardModal'));

// Lazy loaded page components
const Shop = lazy(() => import('./pages/Shop'));
const Feed = lazy(() => import('./pages/Feed'));
const GlobalDeals = lazy(() => import('./pages/GlobalDeals'));
const Cart = lazy(() => import('./pages/Cart'));
const PayAI = lazy(() => import('./pages/PayAI'));
const StorefrontRouter = lazy(() => import('./components/storefront/StorefrontRouter'));
const StorePreviewPage = lazy(() => import('./pages/StorePreviewPage'));
const AdminDashboard = lazy(() => import('./pages/admin/Dashboard'));
const BuyerDashboard = lazy(() => import('./pages/buyer/Dashboard'));
const AuthPage = lazy(() => import('./pages/auth/AuthPage'));
const RoleSelection = lazy(() => import('./pages/auth/RoleSelection'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword'));
const OTPVerification = lazy(() => import('./pages/auth/OTPVerification'));
const ProductDetails = lazy(() => import('./pages/ProductDetails'));
const SellerPortalShell = lazy(() => import('./layout/SellerPortalShell'));

// Fallback Loading Screen with 4X 3D Bag & Framer Motion Animation
const PageLoader = () => (
  <div className="min-h-[70vh] flex flex-col items-center justify-center p-6 text-center">
    <OpenSlugLogo size="4x" isLoading={true} loadingText="Loading OpenSlug Market..." />
  </div>
);

const SellerRouteRedirect = () => {
  useEffect(() => {
    toast.error('Seller accounts can only access Seller Dashboard, Your Store, and Feed.', {
      id: 'seller-route-guard',
    });
  }, []);
  return <Navigate to="/seller/dashboard" replace />;
};

// Android / Capacitor hardware back-button handler inside BrowserRouter
const AndroidBackHandler = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const isSeller = isAuthenticated && isSellerUser(user);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isRootRoute = isSeller
      ? location.pathname.startsWith('/seller/dashboard') || location.pathname === '/feed'
      : location.pathname === '/shop' || location.pathname === '/' || location.pathname === '/feed';
    const fallbackRoute = isSeller ? '/seller/dashboard' : '/shop';
    const handleBackButton = () => {
      if (!isRootRoute && window.history.length > 1) {
        navigate(-1);
      } else if (!isRootRoute) {
        navigate(fallbackRoute, { replace: true });
      }
    };

    const capacitor = (window as any).Capacitor;
    const appPlugin = capacitor?.Plugins?.App;
    let capHandle = null;
    if (capacitor?.isNativePlatform?.() && appPlugin?.addListener) {
      capHandle = appPlugin.addListener('backButton', ({ canGoBack }) => {
        if (canGoBack && !isRootRoute) {
          navigate(-1);
        } else if (!isRootRoute) {
          navigate(fallbackRoute, { replace: true });
        } else if (typeof appPlugin.exitApp === 'function') {
          appPlugin.exitApp();
        }
      });
    }

    document.addEventListener('backbutton', handleBackButton, false);
    return () => {
      document.removeEventListener('backbutton', handleBackButton, false);
      Promise.resolve(capHandle).then((h) => h?.remove?.()).catch(() => {});
    };
  }, [navigate, location.pathname, isSeller]);

  return null;
};

// App Routes Container
const AppRoutes = () => {
  const location = useLocation();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const user = useAuthStore((s) => s.user);
  const storeConfig = useSellerStore((s) => s.storeConfig);
  const isSeller = isAuthenticated && isSellerUser(user);

  if (isSeller && !isSellerAllowedRoute(location.pathname, user, storeConfig)) {
    return <SellerRouteRedirect />;
  }

  const isStore = location.pathname.startsWith('/store') || location.pathname.startsWith('/preview');
  const isSellerPortal = location.pathname.startsWith('/seller') || location.pathname.startsWith('/admin');

  // For individual public storefronts, render full standalone view without app shells
  if (isStore) {
    return (
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/store/:slug" element={<StorefrontRouter />} />
          <Route path="/store/:slug/:tier" element={<StorefrontRouter />} />
          <Route path="/preview/:engine/:storeId" element={<StorePreviewPage />} />
        </Routes>
      </Suspense>
    );
  }

  // Dedicated Seller Portal: Clean role separation where sellers ONLY see Sign Up, Log In, Seller Dashboard, Admin Dashboard
  if (isSellerPortal) {
    return (
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/seller" element={<SellerPortalShell />} />
          <Route path="/seller/*" element={<SellerPortalShell />} />
          <Route path="/admin" element={<SellerPortalShell><AdminDashboard /></SellerPortalShell>} />
          <Route path="/admin/dashboard" element={<SellerPortalShell><AdminDashboard /></SellerPortalShell>} />
          <Route path="/admin/*" element={<SellerPortalShell><AdminDashboard /></SellerPortalShell>} />
        </Routes>
      </Suspense>
    );
  }

  // Universal App Shell (authentic project12 Top Nav & Android Left Mobile Drawer)
  // Buyer experience: buyers ONLY see Discover Shop, Feed, Global Deals, Cart, and Store
  return (
    <AppShell>
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public Discovery & Social Commerce: Discover Shop, Feed, Global Deals, Cart */}
          <Route path="/" element={<Navigate to="/shop" replace />} />
          <Route path="/shop" element={<Shop />} />
          <Route path="/feed" element={<Feed />} />
          <Route path="/deals" element={<GlobalDeals />} />
          <Route path="/global-deals" element={<GlobalDeals />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/payai" element={<PayAI />} />
          <Route path="/product/:id" element={<ProductDetails />} />

          {/* Storefront Routes for Buyers */}
          <Route path="/store/:slug" element={<StorefrontRouter />} />
          <Route path="/store/:slug/:tier" element={<StorefrontRouter />} />

          {/* Store Previews */}
          <Route path="/preview/:engine/:storeId" element={<StorePreviewPage />} />

          {/* Authentication Routes */}
          <Route path="/login" element={<AuthPage initialMode="login" />} />
          <Route path="/signup" element={<AuthPage initialMode="signup" />} />
          <Route path="/auth" element={<Navigate to="/login" replace />} />
          <Route path="/role-selection" element={<RoleSelection />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/verify-otp" element={<OTPVerification />} />

          {/* Buyer Dashboard */}
          <Route path="/buyer/dashboard" element={<BuyerDashboard />} />
          <Route path="/buyer" element={<Navigate to="/buyer/dashboard" replace />} />
          <Route path="/buyer/orders" element={<BuyerDashboard />} />
          <Route path="/buyer/wishlist" element={<BuyerDashboard />} />
          <Route path="/buyer/wallet" element={<BuyerDashboard />} />

          {/* Fallback 404: route back to Discover Shop */}
          <Route path="*" element={<Navigate to="/shop" replace />} />
        </Routes>
      </Suspense>
    </AppShell>
  );
};

// On-demand Global Overlays: bundles only download when user opens the modal
const GlobalOverlays = () => {
  const isScannerOpen = useQRStore((s) => s.isScannerOpen);
  const isShareOpen = useQRStore((s) => s.isShareOpen);
  const isGraphicFlyerOpen = useQRStore((s) => s.isGraphicFlyerOpen);

  useEffect(() => {
    const idlePrefetch = () => {
      import('./pages/GlobalDeals').catch(() => {});
      import('./pages/Feed').catch(() => {});
    };
    if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
      const id = window.requestIdleCallback(idlePrefetch, { timeout: 2500 });
      return () => window.cancelIdleCallback(id);
    }
    const timer = setTimeout(idlePrefetch, 1500);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Suspense fallback={null}>
      {isScannerOpen && <QRScanModal />}
      {isShareOpen && <QRShareModal />}
      {isGraphicFlyerOpen && <GlobalStoreGraphicCardModal />}
    </Suspense>
  );
};

const captureOAuthHashToken = () => {
  if (typeof window === 'undefined' || !window.location.hash) return;
  const rawHash = window.location.hash.startsWith('#') ? window.location.hash.slice(1) : window.location.hash;
  const hashParams = new URLSearchParams(rawHash);
  const authToken = hashParams.get('auth_token');
  if (authToken) {
    try {
      localStorage.setItem('token', authToken);
    } catch {
      // ignore storage errors
    }
    hashParams.delete('auth_token');
    const remainingHash = hashParams.toString();
    const cleanUrl = window.location.pathname + window.location.search + (remainingHash ? `#${remainingHash}` : '');
    window.history.replaceState(null, '', cleanUrl);
  }
};

captureOAuthHashToken();

export default function App() {
  useEffect(() => {
    captureOAuthHashToken();
    useAuthStore.getState().checkAuth();
  }, []);

  return (
    <ThemeProvider>
      <GlobalErrorBoundary>
        <BrowserRouter>
          <AndroidBackHandler />
          <SmoothScroll>
            <div className="min-h-screen bg-[var(--bg-primary)] text-[var(--text-main)] font-sans">
              <Toaster 
                position="top-center" 
                toastOptions={{
                  duration: 4000,
                  style: {
                    background: 'var(--bg-secondary, #1f2937)',
                    color: 'var(--text-main, #ffffff)',
                    borderRadius: '1rem',
                    fontWeight: 700,
                    fontSize: '13px'
                  }
                }}
              />
              <GXDialogHost />
              <AppRoutes />
              <GlobalOverlays />
            </div>
          </SmoothScroll>
        </BrowserRouter>
      </GlobalErrorBoundary>
    </ThemeProvider>
  );
}
