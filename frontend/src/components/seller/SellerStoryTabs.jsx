import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Sparkles,
  MessageCircle,
  TrendingUp,
  Globe,
  FileText,
  QrCode,
  Palette,
  ArrowRight,
  ExternalLink,
  Store,
  ShieldCheck,
} from 'lucide-react';
import { useAuthStore } from '../../store/authStore';

export const OPENSLUG_SOCIALS = [
  {
    id: 'youtube',
    name: 'YouTube',
    handle: '@openslug',
    story: '3-minute store setup guides & live seller demos.',
    url: 'https://www.youtube.com/@openslug',
    accent: 'from-red-500/25 to-rose-600/10 border-red-500/35 hover:border-red-400/70',
    iconBg: 'bg-[#FF0000] text-white shadow-red-500/30',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" aria-hidden="true">
        <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
      </svg>
    ),
  },
  {
    id: 'tiktok',
    name: 'TikTok',
    handle: '@openslug',
    story: 'Viral product drops & quick storefront growth tips.',
    url: 'https://www.tiktok.com/@openslug',
    accent: 'from-cyan-500/20 via-slate-900/60 to-pink-500/20 border-cyan-400/30 hover:border-cyan-300/70',
    iconBg: 'bg-black text-white border border-white/25 shadow-cyan-500/25',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" aria-hidden="true">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1v-3.5a6.37 6.37 0 0 0-.79-.05A6.34 6.34 0 0 0 3.15 15a6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.87a8.26 8.26 0 0 0 4.76 1.5v-3.4a4.85 4.85 0 0 1-1-.28z" />
      </svg>
    ),
  },
  {
    id: 'instagram',
    name: 'Instagram',
    handle: '@openslug',
    story: 'Merchant reels, brand spotlights & catalog stories.',
    url: 'https://www.instagram.com/openslug',
    accent: 'from-fuchsia-500/20 via-rose-500/15 to-amber-500/20 border-pink-400/30 hover:border-pink-300/70',
    iconBg: 'bg-gradient-to-tr from-amber-500 via-pink-500 to-purple-600 text-white shadow-pink-500/30',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" aria-hidden="true">
        <path d="M7.8 2h8.4C19.4 2 22 4.6 22 7.8v8.4a5.8 5.8 0 0 1-5.8 5.8H7.8C4.6 22 2 19.4 2 16.2V7.8A5.8 5.8 0 0 1 7.8 2m-.2 2A3.6 3.6 0 0 0 4 7.6v8.8C4 18.39 5.61 20 7.6 20h8.8a3.6 3.6 0 0 0 3.6-3.6V7.6C20 5.61 18.39 4 16.4 4H7.6m9.65 1.5a1.25 1.25 0 0 1 1.25 1.25A1.25 1.25 0 0 1 17.25 8 1.25 1.25 0 0 1 16 6.75a1.25 1.25 0 0 1 1.25-1.25M12 7a5 5 0 0 1 5 5 5 5 0 0 1-5 5 5 5 0 0 1-5-5 5 5 0 0 1 5-5m0 2a3 3 0 0 0-3 3 3 3 0 0 0 3 3 3 3 0 0 0 3-3 3 3 0 0 0-3-3z" />
      </svg>
    ),
  },
  {
    id: 'facebook',
    name: 'Facebook',
    handle: 'OpenSlug Official',
    story: 'Merchant community, promos & platform updates.',
    url: 'https://www.facebook.com/openslug',
    accent: 'from-blue-500/25 to-indigo-600/10 border-blue-400/35 hover:border-blue-300/70',
    iconBg: 'bg-[#1877F2] text-white shadow-blue-500/30',
    icon: (
      <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" aria-hidden="true">
        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
      </svg>
    ),
  },
];

const STORY_NODES = [
  {
    id: 'launch',
    step: '01',
    title: 'Open in 3 Minutes',
    story: 'Start your 3-day unlimited Pro trial free. Pick a theme, logo & banner—zero setup fees.',
    icon: Store,
    align: 'self-start sm:ml-6',
  },
  {
    id: 'sell',
    step: '02',
    title: 'Direct WhatsApp Orders',
    story: 'Share one bio link or QR flyer so buyers browse galleries and send verified WhatsApp orders.',
    icon: MessageCircle,
    align: 'self-end sm:mr-6',
  },
  {
    id: 'grow',
    step: '03',
    title: 'Grow Across Feeds',
    story: 'Sync products to OpenSlug Feed & Global Deals with automated receipts and live analytics.',
    icon: TrendingUp,
    align: 'self-start sm:ml-6',
  },
];

const TabDots = ({ activeIndex, onSelect }) => (
  <div className="flex items-center gap-1.5" role="group" aria-label="Step indicators">
    {[0, 1, 2].map((idx) => (
      <button
        key={idx}
        type="button"
        onClick={() => onSelect(idx)}
        aria-label={`Go to tab ${idx + 1}`}
        className={`h-1.5 rounded-full transition-all cursor-pointer ${
          activeIndex === idx ? 'w-6 bg-emerald-300' : 'w-1.5 bg-emerald-300/35 hover:bg-emerald-300/60'
        }`}
      />
    ))}
  </div>
);

/**
 * SellerStoryTabView renders Tab 2 (Story Flow) or Tab 3 (Bento & Socials)
 * full-page on mobile and neatly framed on desktop/tablet.
 */
export default function SellerStoryTabs({ mode = 'story', onSelectTab }) {
  const { isAuthenticated } = useAuthStore();

  return (
    <div className="w-full sm:max-w-2xl mx-auto flex-1 flex flex-col justify-between min-h-[calc(100dvh-120px)] sm:min-h-[680px] sm:rounded-[2rem] bg-gradient-to-br from-[#073624] via-[#041b12] to-[#020c08] border-y sm:border border-emerald-400/25 shadow-[0_24px_60px_-15px_rgba(6,78,59,0.55)] p-5 sm:p-8 relative overflow-hidden text-white">
      {/* Top-left emerald luminous glow matching Image 3 */}
      <div
        aria-hidden="true"
        className="absolute -top-24 -left-24 w-72 h-72 rounded-full bg-emerald-400/25 blur-3xl pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute -bottom-24 -right-24 w-64 h-64 rounded-full bg-teal-400/15 blur-3xl pointer-events-none"
      />

      {mode === 'story' ? (
        /* ── TAB 2: Staggered Circular Story Nodes (Image 3 Left Screen) ── */
        <motion.div
          key="story-tab-flow"
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -18 }}
          transition={{ duration: 0.24, ease: 'easeOut' }}
          className="relative z-10 flex-1 flex flex-col justify-between"
        >
          <div className="text-center mb-4 sm:mb-6">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-400/10 border border-emerald-300/25 text-emerald-300 text-[10px] font-black uppercase tracking-widest mb-2">
              <Sparkles size={11} />
              How Your Store Works
            </span>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              From Sign-Up to Instant Verified Orders
            </h2>
          </div>

          {/* Staggered Circular Orbs with Curved Arrows */}
          <div className="relative flex flex-col gap-4 sm:gap-2 max-w-lg mx-auto w-full py-2 my-auto">
            {STORY_NODES.map((node, idx) => {
              const Icon = node.icon;
              return (
                <React.Fragment key={node.id}>
                  <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.08 }}
                    className={`${node.align} w-[228px] sm:w-[244px] aspect-square rounded-full bg-gradient-to-b from-emerald-400/15 via-emerald-900/35 to-black/45 border border-emerald-300/25 backdrop-blur-md shadow-[0_12px_32px_rgba(0,0,0,0.4)] flex flex-col items-center justify-center text-center p-5 relative`}
                  >
                    <div className="w-10 h-10 rounded-full bg-emerald-400/20 border border-emerald-300/30 flex items-center justify-center text-emerald-200 mb-2 shadow-inner">
                      <Icon size={18} />
                    </div>
                    <span className="text-[10px] font-black tracking-widest text-emerald-300/80 uppercase mb-0.5">
                      Step {node.step}
                    </span>
                    <h3 className="text-sm sm:text-base font-black text-white leading-tight mb-1.5">
                      {node.title}
                    </h3>
                    <p className="text-[11px] sm:text-xs text-emerald-100/75 leading-relaxed">
                      {node.story}
                    </p>
                  </motion.div>

                  {/* Curved Connector Arrows matching Image 3 */}
                  {idx === 0 && (
                    <svg
                      viewBox="0 0 120 60"
                      className="hidden sm:block w-24 h-12 self-center -my-6 text-emerald-400/55 pointer-events-none translate-x-10"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path d="M10 8 C 65 8, 95 25, 95 52" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                      <path d="M89 46 L95 53 L101 46" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                  {idx === 1 && (
                    <svg
                      viewBox="0 0 120 60"
                      className="hidden sm:block w-24 h-12 self-center -my-6 text-emerald-400/55 pointer-events-none -translate-x-10"
                      fill="none"
                      aria-hidden="true"
                    >
                      <path d="M110 8 C 55 8, 25 25, 25 52" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                      <path d="M19 46 L25 53 L31 46" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </React.Fragment>
              );
            })}
          </div>

          {/* Bottom Pagination Dots + Mint Continue Pill */}
          <div className="mt-6 flex flex-col items-center gap-3.5">
            <TabDots activeIndex={1} onSelect={(i) => onSelectTab?.(i)} />
            <button
              type="button"
              onClick={() => onSelectTab?.(2)}
              className="w-full max-w-sm py-3.5 px-6 rounded-full bg-gradient-to-r from-[#5eead4] via-[#4ade80] to-[#34d399] hover:brightness-105 text-emerald-950 font-black text-sm shadow-[0_10px_28px_rgba(52,211,153,0.35)] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>Continue to Studio &amp; Socials</span>
              <ArrowRight size={16} />
            </button>
          </div>
        </motion.div>
      ) : (
        /* ── TAB 3: Dark Emerald Bento Grid + Social Channels (Image 3 Right Screen) ── */
        <motion.div
          key="story-tab-bento"
          initial={{ opacity: 0, x: 18 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -18 }}
          transition={{ duration: 0.24, ease: 'easeOut' }}
          className="relative z-10 flex-1 flex flex-col justify-between"
        >
          <div className="text-center mb-5">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-400/10 border border-emerald-300/25 text-emerald-300 text-[10px] font-black uppercase tracking-widest mb-2">
              <ShieldCheck size={11} />
              Everything Inside OpenSlug Pro
            </span>
            <h2 className="text-xl sm:text-2xl font-black tracking-tight text-white">
              Built to Showcase, Convert &amp; Connect
            </h2>
          </div>

          {/* Image 3 Bento Layout: 2-col top + 1 full-width Globe card + 2-col bottom */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-left">
            {/* Tile 1: Pro Store Studio */}
            <div className="rounded-2xl bg-white/[0.06] border border-emerald-300/20 p-4 flex flex-col justify-between min-h-[145px] hover:bg-white/[0.09] transition-colors">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-lime-400 to-emerald-600 flex items-center justify-center shadow-lg text-emerald-950">
                  <Palette size={20} />
                </div>
                <div className="flex -space-x-2">
                  <span className="w-7 h-7 rounded-lg bg-amber-400/80 border border-white/30 rotate-[-8deg]" />
                  <span className="w-7 h-7 rounded-lg bg-emerald-400/80 border border-white/30 rotate-[6deg]" />
                </div>
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-black text-white">Pro Store Studio</h3>
                <p className="text-xs text-emerald-100/75 mt-1 leading-relaxed">
                  Design storefronts with custom themes, free logo picker &amp; promo banners—free for 3 days.
                </p>
              </div>
            </div>

            {/* Tile 2: QR Flyers & Media */}
            <div className="rounded-2xl bg-white/[0.06] border border-emerald-300/20 p-4 flex flex-col justify-between min-h-[145px] hover:bg-white/[0.09] transition-colors">
              <div className="flex items-center justify-between mb-3">
                <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-cyan-400 to-emerald-500 flex items-center justify-center shadow-lg text-slate-950">
                  <QrCode size={20} />
                </div>
                <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-400/15 text-emerald-300 border border-emerald-300/25">
                  1-Click Flyer
                </span>
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-black text-white">QR Flyers &amp; Galleries</h3>
                <p className="text-xs text-emerald-100/75 mt-1 leading-relaxed">
                  Upload HD product galleries and auto-generate scannable QR cards for WhatsApp &amp; social bios.
                </p>
              </div>
            </div>

            {/* Tile 3 (Full Width): Ask The Web -> One Link Worldwide */}
            <div className="sm:col-span-2 rounded-2xl bg-white/[0.06] border border-emerald-300/20 p-5 relative overflow-hidden flex items-center justify-between gap-4 min-h-[130px] hover:bg-white/[0.09] transition-colors">
              <div className="relative z-10 max-w-md">
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-300">
                  Marketplace &amp; Feed Reach
                </span>
                <h3 className="text-base sm:text-lg font-black text-white mt-0.5">
                  One Link. Live Discovery Everywhere.
                </h3>
                <p className="text-xs text-emerald-100/80 mt-1.5 leading-relaxed">
                  Every product you publish appears in OpenSlug Marketplace, Live Feed &amp; Global Deals—turning views into direct, escrow-protected orders.
                </p>
              </div>
              <div className="shrink-0 text-emerald-300/30 sm:text-emerald-300/45 pointer-events-none">
                <Globe size={72} strokeWidth={1.25} />
              </div>
            </div>

            {/* Tile 4: Digital Receipts & Analytics */}
            <div className="rounded-2xl bg-white/[0.06] border border-emerald-300/20 p-4 flex flex-col justify-between min-h-[140px] hover:bg-white/[0.09] transition-colors">
              <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-slate-200 to-slate-400 flex items-center justify-center shadow-lg text-slate-900 mb-3">
                <FileText size={20} />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-black text-white">Verified Receipts &amp; Ledger</h3>
                <p className="text-xs text-emerald-100/75 mt-1 leading-relaxed">
                  Automated digital receipts, live order tracking &amp; merchant earnings dashboard built in.
                </p>
              </div>
            </div>

            {/* Tile 5: YouTube Featured Channel (Image 3 Bottom-Right Tile) */}
            <a
              href="https://www.youtube.com/@openslug"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-2xl bg-gradient-to-br from-red-500/20 via-white/[0.05] to-black/30 border border-red-400/35 hover:border-red-400/75 p-4 flex flex-col justify-between min-h-[140px] transition-all group cursor-pointer"
            >
              <div className="flex items-center justify-between mb-3">
                <div className="w-12 h-9 rounded-xl bg-[#FF0000] text-white flex items-center justify-center shadow-lg shadow-red-600/30 group-hover:scale-105 transition-transform">
                  {OPENSLUG_SOCIALS[0].icon}
                </div>
                <ExternalLink size={14} className="text-white/60 group-hover:text-white transition-colors" />
              </div>
              <div>
                <h3 className="text-sm sm:text-base font-black text-white">YouTube</h3>
                <p className="text-xs text-emerald-100/80 mt-1 leading-relaxed">
                  Watch seller tutorials, store launch stories &amp; walkthroughs on @openslug.
                </p>
              </div>
            </a>
          </div>

          {/* Linked Social Story Row: YouTube, TikTok, Instagram, Facebook */}
          <div className="mt-5 pt-4 border-t border-emerald-400/15">
            <p className="text-[11px] font-black uppercase tracking-wider text-emerald-300/90 text-center mb-3">
              Connect With Us — Watch Stories &amp; Updates
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {OPENSLUG_SOCIALS.map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Follow OpenSlug on ${social.name}`}
                  className={`rounded-2xl bg-gradient-to-br ${social.accent} border p-3 flex flex-col gap-2 transition-all hover:-translate-y-0.5 cursor-pointer group`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`w-8 h-8 rounded-xl flex items-center justify-center shadow-md ${social.iconBg}`}>
                      {social.icon}
                    </span>
                    <ExternalLink size={12} className="text-white/50 group-hover:text-white transition-colors" />
                  </div>
                  <div>
                    <div className="text-xs font-black text-white">{social.name}</div>
                    <p className="text-[10px] text-emerald-100/75 leading-snug mt-0.5">
                      {social.story}
                    </p>
                  </div>
                </a>
              ))}
            </div>
          </div>

          {/* Bottom Pagination Dots + Mint Continue Pill */}
          <div className="mt-6 flex flex-col items-center gap-3.5">
            <TabDots activeIndex={2} onSelect={(i) => onSelectTab?.(i)} />
            <Link
              to={isAuthenticated ? '/seller/dashboard' : '/signup?role=seller'}
              className="w-full max-w-sm py-3.5 px-6 rounded-full bg-gradient-to-r from-[#5eead4] via-[#4ade80] to-[#34d399] hover:brightness-105 text-emerald-950 font-black text-sm shadow-[0_10px_28px_rgba(52,211,153,0.35)] active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <span>{isAuthenticated ? 'Go to Seller Dashboard' : 'Continue — Open Free Store'}</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        </motion.div>
      )}
    </div>
  );
}
