/**
 * AppModeContext — Detects ?ref=seller or /seller/join in URL
 * Stores mode ('buyer' | 'seller') in React context + sessionStorage
 * Usage: const { isSellerMode } = useAppMode();
 */
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';

const AppModeContext = createContext({ mode: 'buyer', isSellerMode: false });

export function AppModeProvider({ children }) {
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const detectMode = () => {
    // Check URL param: ?ref=seller
    if (searchParams.get('ref') === 'seller') {
      sessionStorage.setItem('appMode', 'seller');
      return 'seller';
    }
    // Check path: /seller/join or /join/seller
    if (
      location.pathname.startsWith('/seller/join') ||
      location.pathname.startsWith('/join/seller')
    ) {
      sessionStorage.setItem('appMode', 'seller');
      return 'seller';
    }
    // Persist from session (stays seller until tab closes)
    const persisted = sessionStorage.getItem('appMode');
    if (persisted === 'seller') return 'seller';
    return 'buyer';
  };

  const [mode, setMode] = useState(detectMode);

  useEffect(() => {
    setMode(detectMode());
  }, [location.pathname, location.search]);

  return (
    <AppModeContext.Provider value={{ mode, isSellerMode: mode === 'seller' }}>
      {children}
    </AppModeContext.Provider>
  );
}

export const useAppMode = () => useContext(AppModeContext);
