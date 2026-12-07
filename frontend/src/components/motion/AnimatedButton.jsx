import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

/**
 * AnimatedButton: Micro-interaction button with subtle tactile spring feedback on hover and press.
 */
export const AnimatedButton = ({
  children,
  className = '',
  onClick,
  disabled = false,
  scaleOnHover = 1.025,
  tapScale = 0.96,
  type = 'button',
  ...props
}) => {
  const prefersReducedMotion = useReducedMotion();

  return (
    <motion.button
      type={type}
      onClick={onClick}
      disabled={disabled}
      whileHover={!disabled && !prefersReducedMotion ? { scale: scaleOnHover, y: -1 } : {}}
      whileTap={!disabled && !prefersReducedMotion ? { scale: tapScale } : {}}
      transition={{ type: 'spring', stiffness: 450, damping: 25 }}
      className={`cursor-pointer transition-colors ${disabled ? 'opacity-50 cursor-not-allowed' : ''} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
};

export default AnimatedButton;
