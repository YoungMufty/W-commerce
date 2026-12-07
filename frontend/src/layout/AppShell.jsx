import React, { useEffect } from 'react';
import { Outlet, useLocation, useOutlet } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import Navbar from '../components/shared/Navbar';
import DesktopSidebar from '../components/shared/DesktopSidebar';
import BottomNav from '../components/shared/BottomNav';
import OfflineBanner from '../components/shared/OfflineBanner';
import QlooAssistPopup from '../components/shared/QlooAssistPopup';
import { notificationService } from '../services/notificationService';
import { useAuthStore } from '../store/authStore';
import { useSidebarStore } from '../store/sidebarStore';

/**
 * Universal App Shell for W-Commerce.
 * Provides consistent theme background, text colors, and page transitions.
 */
export const AppShell = ({ children = null, className = '' }) => {
  const location = useLocation();
  const { user } = useAuthStore();
  const { isCollapsed } = useSidebarStore();
  const outlet = useOutlet();
  const prefersReducedMotion = useReducedMotion();
  const isFeedRoute = location.pathname.startsWith('/feed');

  useEffect(() => {
    // Initialize OneSignal when the app loads
    notificationService.init();
  }, []);

  useEffect(() => {
    // Log in to OneSignal when user is authenticated, otherwise log out
    if (user && user.id) {
      notificationService.loginUser(user.id);
    } else {
      notificationService.logoutUser();
    }
  }, [user]);

  return (
    <div className={`min-h-screen bg-[var(--bg-primary)] app-dark-canvas text-[var(--text-main)] transition-colors duration-300 flex flex-col box-border ${className}`}>
      <Navbar />
      <DesktopSidebar />
      <OfflineBanner />
      <motion.div 
        key={location.pathname}
        initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={prefersReducedMotion ? { duration: 0.1 } : { duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className={`flex-grow flex flex-col w-full min-w-0 min-h-0 relative overflow-x-clip pt-16 ${
          isFeedRoute ? 'pb-0' : 'pb-24 lg:pb-0'
        } transition-[padding-left] duration-300 ease-in-out ${
          isCollapsed ? 'lg:pl-20' : 'lg:pl-64'
        }`}
      >
        {children ? children : (outlet ? React.cloneElement(outlet, { key: location.pathname }) : null)}
      </motion.div>
      <BottomNav />
      <QlooAssistPopup />
    </div>
  );
};
export default AppShell;
