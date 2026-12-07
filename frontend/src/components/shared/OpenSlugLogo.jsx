import React, { useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

/**
 * OpenSlugLogo - Chrome 3D O-Arrow + Slug Brand Lockup.
 * Uses the clean `/openslug-logo.png` asset with crisp platinum framing in dark mode
 * and smooth 3D hover tilt / splash screen levitation.
 */
const OpenSlugLogo = ({
  size = 'md',
  isLoading = false,
  showText = false,
  showBadge = true,
  showTagline = true,
  loadingText = 'Loading OpenSlug Store...',
  className = '',
  onClick = undefined,
}) => {
  const containerRef = useRef(null);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 20, stiffness: 260 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [10, -10]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-10, 10]);

  const handleMouseMove = (e) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    mouseX.set(x);
    mouseY.set(y);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  const sizeMap = {
    sm: {
      img: 'h-6 sm:h-7 w-auto',
      wrap: 'px-2 py-1 rounded-xl',
      text: 'text-sm',
      badge: 'text-[9px] px-1.5 py-0.5',
    },
    md: {
      img: 'h-7 sm:h-8 w-auto',
      wrap: 'px-2 py-1 rounded-xl',
      text: 'text-base',
      badge: 'text-[10px] px-2 py-0.5',
    },
    lg: {
      img: 'h-9 sm:h-10 w-auto',
      wrap: 'px-2.5 py-1.5 rounded-2xl',
      text: 'text-lg',
      badge: 'text-[11px] px-2.5 py-0.5',
    },
    xl: {
      img: 'h-12 sm:h-14 w-auto',
      wrap: 'px-3.5 py-2 rounded-2xl',
      text: 'text-xl',
      badge: 'text-xs px-3 py-1',
    },
    '4x': {
      img: 'h-20 sm:h-24 w-auto',
      wrap: 'px-6 py-5 rounded-3xl',
      text: 'text-3xl',
      badge: 'text-xs px-3 py-1',
    },
  };

  const activeSizeKey = isLoading ? '4x' : (sizeMap[size] ? size : 'md');
  const currentSize = sizeMap[activeSizeKey];

  // Render 4X Loading Screen Variant
  if (isLoading) {
    return (
      <div className={`flex flex-col items-center justify-center text-center select-none ${className}`}>
        <div className="relative flex items-center justify-center mb-6" style={{ perspective: 1000 }}>
          <motion.div
            animate={{
              opacity: [0.22, 0.45, 0.22],
              scale: [0.97, 1.03, 0.97],
            }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute -inset-2 rounded-3xl bg-gradient-to-tr from-lime-400/20 via-slate-300/20 to-emerald-400/20 blur-lg pointer-events-none"
          />

          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 12 }}
            animate={{
              scale: 1,
              opacity: 1,
              y: [0, -8, 0],
            }}
            transition={{
              scale: { duration: 0.45, ease: 'easeOut' },
              opacity: { duration: 0.45 },
              y: { duration: 3.4, repeat: Infinity, ease: 'easeInOut' },
            }}
            className={`relative overflow-hidden ${currentSize.wrap} bg-gradient-to-b from-white via-slate-50 to-slate-100 border border-slate-200/90 shadow-[0_18px_40px_rgba(0,0,0,0.22)] flex items-center justify-center`}
          >
            <img
              src="/openslug-logo.png"
              alt="OpenSlug"
              className={`${currentSize.img} object-contain select-none`}
            />

            <motion.div
              aria-hidden="true"
              className="absolute inset-0 w-[60%] h-[250%] bg-gradient-to-r from-transparent via-white/55 to-transparent pointer-events-none -top-1/2"
              style={{ transform: 'rotate(28deg)' }}
              animate={{ x: ['-200%', '300%'] }}
              transition={{ duration: 2.8, repeat: Infinity, repeatDelay: 1.2, ease: [0.4, 0, 0.2, 1] }}
            />
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.35 }}
          className="flex flex-col items-center"
        >
          <div className="flex items-center gap-2 mb-2">
            <span className="font-black tracking-tight text-[var(--text-main)] text-xl">
              Open<span className="text-lime-600 dark:text-lime-400">Slug</span>
            </span>
            <span className="font-black tracking-wider uppercase text-[10px] px-2 py-0.5 rounded-full bg-lime-500/15 text-lime-700 dark:text-lime-300 border border-lime-500/35 flex items-center gap-1 shadow-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-lime-500 dark:bg-lime-400 animate-pulse" />
              MARKET
            </span>
          </div>

          <p className="font-semibold text-xs text-[var(--text-muted)] tracking-wide">
            {loadingText}
          </p>

          <div className="w-48 h-1.5 bg-black/10 dark:bg-white/10 rounded-full mt-4 overflow-hidden relative">
            <motion.div
              className="absolute top-0 bottom-0 left-0 bg-gradient-to-r from-lime-400 via-lime-500 to-lime-400 rounded-full w-full"
              animate={{ x: ['-100%', '100%'] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            />
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      className={`inline-flex items-center gap-2 sm:gap-2.5 group select-none cursor-pointer ${className}`}
      style={{ perspective: 800 }}
    >
      <motion.div
        className="relative shrink-0"
        style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
        whileHover={{ scale: 1.04 }}
        whileTap={{ scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 400, damping: 24 }}
      >
        <div className="inline-flex items-center justify-center rounded-xl dark:bg-white/95 dark:px-2 dark:py-0.5 dark:shadow-sm transition-colors">
          <img
            src="/openslug-logo.png"
            alt="OpenSlug"
            className={`${currentSize.img} object-contain select-none`}
          />
        </div>
      </motion.div>

      {(showBadge || (showText && showTagline)) && (
        <div className="flex flex-col min-w-0">
          {showBadge && (
            <span className={`inline-flex font-black tracking-wider uppercase rounded-full bg-lime-500/15 text-lime-700 dark:text-lime-300 border border-lime-500/35 items-center gap-1 shrink-0 ${currentSize.badge}`}>
              <span className="w-1.5 h-1.5 rounded-full bg-lime-500 dark:bg-lime-400 animate-pulse" />
              <span>PRO</span>
            </span>
          )}
          {showText && showTagline && (
            <span className="text-[10px] font-bold tracking-normal text-[var(--text-muted)] leading-tight hidden md:block whitespace-nowrap">
              Open Commerce <span className="text-lime-600 dark:text-lime-400">•</span> Instant Direct Orders
            </span>
          )}
        </div>
      )}
    </div>
  );
};

export default OpenSlugLogo;
