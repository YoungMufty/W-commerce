import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useSpring, useReducedMotion } from 'framer-motion';

/**
 * Parallax: Subtle, cinematic relative movement during scroll.
 * Features:
 * - Uses Framer Motion useScroll and useTransform
 * - Smoothed with spring physics to prevent jitter
 * - Automatically disables on reduced motion preference and small mobile viewports
 */
export const Parallax = ({
  children,
  className = '',
  speed = 0.2, // Positive = slower, Negative = faster / opposite
  offset = 40, // Max pixel displacement
  disableOnMobile = true,
  ...props
}) => {
  const ref = useRef(null);
  const prefersReducedMotion = useReducedMotion();

  // Track scroll position relative to the element container
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const range = offset * speed * 2;
  const rawY = useTransform(scrollYProgress, [0, 1], [-range / 2, range / 2]);
  const smoothY = useSpring(rawY, { stiffness: 300, damping: 30, restDelta: 0.001 });

  // Check if mobile (screen width < 768)
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;
  const isParallaxActive = !prefersReducedMotion && (!disableOnMobile || !isMobile);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`} {...props}>
      <motion.div
        style={{
          y: isParallaxActive ? smoothY : 0,
          willChange: isParallaxActive ? 'transform' : 'auto',
        }}
        className="w-full h-full"
      >
        {children}
      </motion.div>
    </div>
  );
};

export default Parallax;
