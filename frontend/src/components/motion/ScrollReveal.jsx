import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * ScrollReveal: Premium viewport-triggered animation component.
 * Automatically animates elements when they enter the viewport.
 * Uses GPU-accelerated transforms and respects prefers-reduced-motion.
 */
export const ScrollReveal = ({
  children,
  className = '',
  direction = 'up', // 'up' | 'down' | 'left' | 'right' | 'none'
  distance = 28,
  duration = 0.65,
  delay = 0,
  blur = false,
  scale = 1,
  threshold = 0.15,
  once = true,
  ease = [0.16, 1, 0.3, 1], // Cinematic cubic bezier
  ...props
}) => {
  const prefersReducedMotion = useReducedMotion();

  const getInitialPosition = () => {
    if (prefersReducedMotion) return { x: 0, y: 0 };
    switch (direction) {
      case 'up':
        return { x: 0, y: distance };
      case 'down':
        return { x: 0, y: -distance };
      case 'left':
        return { x: distance, y: 0 };
      case 'right':
        return { x: -distance, y: 0 };
      case 'none':
      default:
        return { x: 0, y: 0 };
    }
  };

  const initial = {
    opacity: 0,
    ...getInitialPosition(),
    ...(scale !== 1 && !prefersReducedMotion ? { scale } : {}),
    ...(blur && !prefersReducedMotion ? { filter: 'blur(6px)' } : {}),
  };

  const animateInView = {
    opacity: 1,
    x: 0,
    y: 0,
    scale: 1,
    filter: 'blur(0px)',
  };

  return (
    <motion.div
      initial={initial}
      whileInView={animateInView}
      viewport={{ once, amount: threshold }}
      transition={{
        duration: prefersReducedMotion ? 0.2 : duration,
        delay,
        ease,
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default ScrollReveal;
