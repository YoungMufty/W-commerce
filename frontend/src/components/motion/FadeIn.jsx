import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * FadeIn: Soft cinematic opacity reveal with optional subtle scale or blur transition.
 */
export const FadeIn = ({
  children,
  className = '',
  delay = 0,
  duration = 0.55,
  scale = 0.98,
  blur = true,
  threshold = 0.1,
  once = true,
  ...props
}) => {
  const prefersReducedMotion = useReducedMotion();

  const initial = {
    opacity: 0,
    ...(!prefersReducedMotion && scale ? { scale } : {}),
    ...(!prefersReducedMotion && blur ? { filter: 'blur(5px)' } : {}),
  };

  const animateInView = {
    opacity: 1,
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
        ease: [0.25, 1, 0.5, 1],
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default FadeIn;
