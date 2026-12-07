import { create } from 'zustand';

export const useSidebarStore = create((set, get) => ({
  isCollapsed: (() => {
    if (typeof window === 'undefined') return false;
    const stored = localStorage.getItem('openslug_sidebar_collapsed');
    return stored !== null ? stored === 'true' : false;
  })(),
  isMobileOpen: false,

  toggleCollapsed: () => {
    const next = !get().isCollapsed;
    if (typeof window !== 'undefined') {
      localStorage.setItem('openslug_sidebar_collapsed', String(next));
    }
    set({ isCollapsed: next });
  },

  setCollapsed: (collapsed) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('openslug_sidebar_collapsed', String(collapsed));
    }
    set({ isCollapsed: collapsed });
  },

  openMobile: () => set({ isMobileOpen: true }),
  closeMobile: () => set({ isMobileOpen: false }),
  toggleMobile: () => set((state) => ({ isMobileOpen: !state.isMobileOpen })),
}));

export default useSidebarStore;
