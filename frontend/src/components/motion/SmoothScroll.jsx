import React, { createContext, useContext, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';

const LenisContext = createContext(null);

export const useLenis = () => useContext(LenisContext);

/**
 * Lightweight native smooth-scroll provider (no external Lenis dependency required).
 * Preserves the useLenis() API, smooth anchor links, prefers-reduced-motion,
 * and route-change scroll restoration.
 */
export const SmoothScroll = ({ children = null }) => {
  const location = useLocation();

  const scrollController = useMemo(
    () => ({
      scrollTo(target, options = {}) {
        if (typeof window === 'undefined') return;
        const behavior = options?.immediate ? 'auto' : 'smooth';
        const offset = Number(options?.offset || 0);

        if (typeof target === 'number') {
          window.scrollTo({ top: Math.max(0, target + offset), behavior });
          return;
        }
        if (target && typeof target.getBoundingClientRect === 'function') {
          const top = target.getBoundingClientRect().top + window.scrollY + offset;
          window.scrollTo({ top: Math.max(0, top), behavior });
        }
      },
      start() {},
      stop() {},
      destroy() {},
    }),
    []
  );

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches;
    window.__lenis = scrollController;

    const handleAnchorClick = (e) => {
      const anchor = e.target?.closest?.('a[href^="#"]');
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || href.length <= 1) return;
      try {
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          scrollController.scrollTo(target, {
            offset: -80,
            immediate: Boolean(prefersReducedMotion),
          });
        }
      } catch {
        // Invalid selector fallback
      }
    };

    document.addEventListener('click', handleAnchorClick);
    return () => {
      document.removeEventListener('click', handleAnchorClick);
      window.__lenis = null;
    };
  }, [scrollController]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    if (location.hash && location.hash.length > 1) {
      try {
        const rawId = location.hash.slice(1);
        const decodedId = decodeURIComponent(rawId);
        const target =
          document.getElementById(decodedId) ||
          (!rawId.includes('=') ? document.querySelector(location.hash) : null);
        if (target) {
          scrollController.scrollTo(target, { offset: -80 });
          return;
        }
      } catch {
        // Ignore non-selector hashes such as OAuth #auth_token=...
      }
    }

    window.scrollTo(0, 0);
  }, [location.pathname, location.hash, scrollController]);

  return (
    <LenisContext.Provider value={scrollController}>
      {children}
    </LenisContext.Provider>
  );
};

export default SmoothScroll;
