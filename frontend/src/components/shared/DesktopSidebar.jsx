import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  ShoppingBag, Flame, Globe, Store, 
  User, Sun, Moon, QrCode, LogOut, ChevronLeft, ChevronRight,
  ExternalLink, LayoutDashboard
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';
import { useSellerStore } from '../../store/sellerStore';
import { useSidebarStore } from '../../store/sidebarStore';
import { useQRStore } from '../../store/qrStore';
import { useTheme } from '../../context/ThemeContext';
import { isSellerUser, getSellerStorePath } from '../../utils/sellerAccess';

export default function DesktopSidebar() {
  const location = useLocation();
  const { isAuthenticated, user, logout } = useAuthStore();
  const { isCollapsed, toggleCollapsed } = useSidebarStore();
  const { openScanner } = useQRStore();
  const { theme, toggleTheme } = useTheme();

  const isDarkMode = theme === 'dark';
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

  // Seller Navigation: STRICTLY ONLY ALLOWED PAGES (Seller Dashboard, Their Store, Feed Page)
  const sellerNavItems = [
    {
      title: 'Seller Dashboard',
      path: '/seller/dashboard',
      icon: Store,
      color: 'text-lime-600 dark:text-slate-100',
    },
    {
      title: 'Their Store',
      path: myStorePath,
      icon: ExternalLink,
      color: 'text-lime-600 dark:text-slate-100',
    },
    {
      title: 'Feed Page',
      path: '/feed',
      icon: Flame,
      color: 'text-lime-600 dark:text-slate-100',
    },
  ];

  // Buyer Navigation: STRICTLY ONLY (Buyer Dashboard, Shop Page, Global Page, Feed Page) - WITHOUT Cart
  const buyerNavItems = [
    ...(isAuthenticated ? [{
      title: 'Buyer Dashboard',
      path: '/buyer/dashboard',
      icon: LayoutDashboard,
      color: 'text-lime-600 dark:text-slate-100',
    }] : []),
    {
      title: 'Marketplace',
      path: '/shop',
      icon: ShoppingBag,
      color: 'text-lime-600 dark:text-slate-100',
    },
    {
      title: 'Global Deals',
      path: '/deals',
      icon: Globe,
      color: 'text-lime-600 dark:text-slate-100',
    },
    {
      title: 'Live Feed',
      path: '/feed',
      icon: Flame,
      color: 'text-lime-600 dark:text-slate-100',
    },
  ];

  const currentNavItems = isSeller ? sellerNavItems : buyerNavItems;

  return (
    <aside
      className={`hidden lg:flex flex-col fixed top-16 left-0 bottom-0 z-40 bg-[var(--bg-primary)]/90 backdrop-blur-2xl border-r border-[var(--border-color)] shadow-[6px_0_24px_-10px_rgba(15,23,42,0.08)] dark:shadow-[8px_0_28px_-10px_rgba(0,0,0,0.65)] transition-all duration-300 ease-in-out select-none ${
        isCollapsed ? 'w-20' : 'w-64'
      }`}
      aria-label="Desktop Navigation Sidebar"
    >
      {/* Top Toggle Header */}
      <div className={`h-12 px-4 flex items-center border-b border-[var(--border-color)]/60 ${isCollapsed ? 'justify-center' : 'justify-between'}`}>
        {!isCollapsed && (
          <span className="text-[11px] font-black uppercase tracking-wider text-[var(--text-muted)]">
            {isSeller ? 'Seller Hub' : 'Navigation'}
          </span>
        )}
        <button
          type="button"
          onClick={toggleCollapsed}
          className="p-1.5 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-black/5 dark:hover:bg-white/5 transition-colors cursor-pointer"
          aria-label={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
          title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Main Role-Based Navigation Items */}
      <div className="flex-1 py-5 px-3.5 space-y-2.5 overflow-y-auto overflow-x-hidden custom-scrollbar">
        {currentNavItems.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.path);

          return (
            <Link
              key={item.path}
              to={item.path}
              className={`flex items-center gap-3 px-3.5 py-3 rounded-2xl font-bold text-xs transition-all duration-200 group relative ${
                active
                  ? 'nue-glass-pill shadow-[var(--neu-shadow-sm)]'
                  : 'nue-glass-btn text-[var(--text-main)]'
              } ${isCollapsed ? 'justify-center px-0' : ''}`}
              title={isCollapsed ? item.title : undefined}
            >
              <Icon size={18} className={`shrink-0 ${active ? 'text-lime-600 dark:text-slate-100' : item.color} group-hover:scale-110 transition-transform`} />
              {!isCollapsed && (
                <span className="truncate flex-1 font-bold">{item.title}</span>
              )}
            </Link>
          );
        })}
      </div>

      {/* Bottom Utility Controls */}
      <div className="p-3.5 border-t border-[var(--border-color)]/60 space-y-2.5">
        {/* Theme Toggle */}
        <button
          type="button"
          onClick={toggleTheme}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold nue-glass-btn cursor-pointer ${
            isCollapsed ? 'justify-center px-0' : ''
          }`}
          title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {isDarkMode ? <Sun size={17} className="text-slate-100 shrink-0" /> : <Moon size={17} className="text-slate-600 shrink-0" />}
          {!isCollapsed && <span>{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>}
        </button>

        {/* QR Scanner Trigger */}
        <button
          type="button"
          onClick={() => openScanner()}
          className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold nue-glass-btn cursor-pointer ${
            isCollapsed ? 'justify-center px-0' : ''
          }`}
          title="Scan Store QR Code"
        >
          <QrCode size={17} className="shrink-0 text-lime-600 dark:text-slate-100" />
          {!isCollapsed && <span>Scan QR</span>}
        </button>

        {/* User Account / Logout */}
        {isAuthenticated ? (
          <div className="pt-2 border-t border-[var(--border-color)]/40 flex items-center justify-between">
            <Link
              to={isSeller ? "/seller/dashboard" : isAdmin ? "/admin/dashboard" : "/buyer/dashboard"}
              className={`flex items-center gap-2.5 px-2 py-1.5 rounded-xl text-xs font-bold text-[var(--text-main)] hover:bg-black/5 dark:hover:bg-white/5 transition-colors min-w-0 ${
                isCollapsed ? 'justify-center w-full px-0' : 'flex-1'
              }`}
              title={user?.name || 'Account'}
            >
              <div className="w-7 h-7 rounded-lg bg-lime-500/20 dark:bg-white/15 text-lime-700 dark:text-white flex items-center justify-center font-black text-xs shrink-0">
                {(user?.name || user?.fullName || 'U').charAt(0).toUpperCase()}
              </div>
              {!isCollapsed && (
                <span className="truncate">{user?.name || user?.fullName || 'Account'}</span>
              )}
            </Link>

            {!isCollapsed && (
              <button
                type="button"
                onClick={logout}
                className="p-1.5 rounded-lg text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer shrink-0"
                title="Log Out"
              >
                <LogOut size={16} />
              </button>
            )}
          </div>
        ) : (
          <Link
            to="/login"
            className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-2xl nue-glass-primary font-black text-xs transition-all justify-center ${
              isCollapsed ? 'px-0' : ''
            }`}
          >
            <User size={15} />
            {!isCollapsed && <span>Sign In</span>}
          </Link>
        )}
      </div>
    </aside>
  );
}
