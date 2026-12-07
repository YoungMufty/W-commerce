import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * AnimatedCard: Micro-interaction container for product and store cards.
 * Provides subtle elevation lift and smooth hover physics.
 */
export const AnimatedCard = ({
  children,
  className = '',
  lift = 4,
  onClick,
  ...props
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      onClick={onClick}
      whileHover={!prefersReducedMotion ? { y: -lift } : {}}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className={`group transition-shadow duration-300 ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default AnimatedCard;
