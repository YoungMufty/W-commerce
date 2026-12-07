import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * PageTransition: Cinematic yet crisp transition between routes.
 * Fast duration (~0.28s) ensures navigation stays snappy and responsive.
 */
export const PageTransition = ({ children, className = '' }) => {
  const prefersReducedMotion = useReducedMotion();

  const variants = {
    initial: {
      opacity: 0,
      y: prefersReducedMotion ? 0 : 12,
      scale: prefersReducedMotion ? 1 : 0.995,
    },
    animate: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: prefersReducedMotion ? 0.15 : 0.28,
        ease: [0.16, 1, 0.3, 1], // Smooth Apple deceleration
      },
    },
    exit: {
      opacity: 0,
      y: prefersReducedMotion ? 0 : -8,
      scale: prefersReducedMotion ? 1 : 0.995,
      transition: {
        duration: prefersReducedMotion ? 0.1 : 0.18,
        ease: [0.4, 0, 1, 1],
      },
    },
  };

  return (
    <motion.div
      variants={variants}
      initial="initial"
      animate="animate"
      exit="exit"
      className={`w-full min-h-0 ${className}`}
    >
      {children}
    </motion.div>
  );
};

export default PageTransition;
