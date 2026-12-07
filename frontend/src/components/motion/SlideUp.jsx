import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * SlideUp: Fluid vertical entrance animation for headings, cards, and content blocks.
 */
export const SlideUp = ({
  children,
  className = '',
  distance = 30,
  delay = 0,
  duration = 0.6,
  threshold = 0.15,
  once = true,
  ...props
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.div
      initial={{
        opacity: 0,
        y: prefersReducedMotion ? 0 : distance,
      }}
      whileInView={{
        opacity: 1,
        y: 0,
      }}
      viewport={{ once, amount: threshold }}
      transition={{
        duration: prefersReducedMotion ? 0.2 : duration,
        delay,
        ease: [0.16, 1, 0.3, 1], // Apple-style fluid curve
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export default SlideUp;
