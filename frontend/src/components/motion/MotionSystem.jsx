import React, { useState, useRef, useEffect } from 'react';
import { motion, useMotionValue, useSpring, useTransform, AnimatePresence } from 'framer-motion';
import { Heart } from 'lucide-react';

/**
 * 1. SpotlightCard (3D Tilt & Cursor Spotlight)
 * Hardware-accelerated 3D card tilt with dynamic radial spotlight reflection.
 */
export const SpotlightCard = ({
  children,
  className = '',
  spotlightColor = 'rgba(255, 255, 255, 0.12)',
  tiltAmount = 8,
  glowSize = 250,
  onClick,
  ...props
}) => {
  const cardRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);

  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  // Smooth springs for 3D tilt
  const springConfig = { stiffness: 350, damping: 25 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const rotateX = useTransform(smoothY, [-0.5, 0.5], [tiltAmount, -tiltAmount]);
  const rotateY = useTransform(smoothX, [-0.5, 0.5], [-tiltAmount, tiltAmount]);

  const [cursorPos, setCursorPos] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    setCursorPos({ x, y });

    // Normalized coordinates from -0.5 to 0.5
    const normX = x / rect.width - 0.5;
    const normY = y / rect.height - 0.5;

    mouseX.set(normX);
    mouseY.set(normY);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <motion.div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{
        transformStyle: 'preserve-3d',
        rotateX: isHovered ? rotateX : 0,
        rotateY: isHovered ? rotateY : 0,
      }}
      whileHover={{ scale: 1.015 }}
      whileTap={{ scale: 0.985 }}
      transition={{ duration: 0.2 }}
      className={`relative overflow-hidden ${className}`}
      {...props}
    >
      {/* Dynamic Cursor Spotlight Layer */}
      {isHovered && (
        <div
          className="pointer-events-none absolute inset-0 z-30 transition-opacity duration-300"
          style={{
            background: `radial-gradient(${glowSize}px circle at ${cursorPos.x}px ${cursorPos.y}px, ${spotlightColor}, transparent 70%)`,
          }}
        />
      )}
      {children}
    </motion.div>
  );
};

/**
 * 2. MagneticButton (Tactile Magnetic Cursor Spring)
 * Button subtly attracts toward the user cursor on hover.
 */
export const MagneticButton = ({
  children,
  className = '',
  strength = 0.25,
  onClick,
  ...props
}) => {
  const btnRef = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springConfig = { stiffness: 400, damping: 20 };
  const springX = useSpring(x, springConfig);
  const springY = useSpring(y, springConfig);

  const handleMouseMove = (e) => {
    if (!btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const distX = (e.clientX - centerX) * strength;
    const distY = (e.clientY - centerY) * strength;

    x.set(distX);
    y.set(distY);
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
  };

  return (
    <motion.button
      ref={btnRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{ x: springX, y: springY }}
      whileTap={{ scale: 0.93 }}
      className={`cursor-pointer transition-shadow ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
};

/**
 * 3. ScrollReveal (Smooth Viewport Reveal)
 * Smoothly cascades in as user scrolls down the page.
 */
export const ScrollReveal = ({
  children,
  className = '',
  delay = 0,
  direction = 'up',
  duration = 0.5,
  threshold = 0.1,
  once = true,
  ...props
}) => {
  const directions = {
    up: { y: 24, x: 0 },
    down: { y: -24, x: 0 },
    left: { x: 24, y: 0 },
    right: { x: -24, y: 0 },
    none: { x: 0, y: 0 },
  };

  const offset = directions[direction] || directions.up;

  return (
    <motion.div
      initial={{ opacity: 0, ...offset }}
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once, margin: '-30px', amount: threshold }}
      transition={{
        duration,
        delay,
        ease: [0.16, 1, 0.3, 1], // Apple-style smooth decelerate
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
};

/**
 * 4. TextReveal (Kinetic Typography - Word-by-Word Reveal)
 */
export const TextReveal = ({
  text = '',
  className = '',
  delay = 0,
  stagger = 0.04,
}) => {
  const words = text.split(' ');

  const container = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: stagger,
        delayChildren: delay,
      },
    },
  };

  const child = {
    hidden: { opacity: 0, y: 14, filter: 'blur(4px)' },
    visible: {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      transition: {
        type: 'spring',
        stiffness: 350,
        damping: 24,
      },
    },
  };

  return (
    <motion.span
      variants={container}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true }}
      className={`inline-block ${className}`}
    >
      {words.map((word, i) => (
        <motion.span
          key={i}
          variants={child}
          className="inline-block mr-[0.3em] last:mr-0"
        >
          {word}
        </motion.span>
      ))}
    </motion.span>
  );
};

/**
 * 5. AnimatedCounter (Smooth Metric Number Counter)
 */
export const AnimatedCounter = ({
  from = 0,
  to = 100,
  duration = 1.2,
  prefix = '',
  suffix = '',
  decimals = 0,
  className = '',
}) => {
  const [current, setCurrent] = useState(from);
  const ref = useRef(null);
  const [hasStarted, setHasStarted] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasStarted) {
          setHasStarted(true);
        }
      },
      { threshold: 0.1 }
    );

    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [hasStarted]);

  useEffect(() => {
    if (!hasStarted) return;
    let startTime = null;
    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
      // Ease out cubic
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      const val = from + (to - from) * easedProgress;
      setCurrent(val);

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        setCurrent(to);
      }
    };
    requestAnimationFrame(step);
  }, [hasStarted, from, to, duration]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {decimals > 0 ? current.toFixed(decimals) : Math.round(current).toLocaleString()}
      {suffix}
    </span>
  );
};

/**
 * 6. GradientText (Animated Shimmering Gradient)
 */
export const GradientText = ({
  children,
  className = '',
  gradient = 'from-emerald-500 via-teal-400 to-indigo-500',
}) => {
  return (
    <span
      className={`bg-clip-text text-transparent bg-gradient-to-r ${gradient} animate-text-gradient font-extrabold ${className}`}
    >
      {children}
    </span>
  );
};

/**
 * 7. HeartButton (Micro-interaction with Heart Burst & Particles)
 */
export const HeartButton = ({
  isLiked = false,
  onToggle,
  className = '',
  size = 18,
}) => {
  return (
    <motion.button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onToggle && onToggle();
      }}
      whileTap={{ scale: 0.75 }}
      className={`p-1.5 rounded-full transition-colors cursor-pointer select-none ${className}`}
      title={isLiked ? 'Remove from wishlist' : 'Save to wishlist'}
    >
      <motion.div
        animate={
          isLiked
            ? { scale: [1, 1.45, 0.9, 1.15, 1], rotate: [0, -12, 12, -4, 0] }
            : { scale: 1, rotate: 0 }
        }
        transition={{ duration: 0.45 }}
      >
        <Heart
          size={size}
          className={`transition-colors duration-200 ${
            isLiked
              ? 'fill-rose-500 text-rose-500 drop-shadow-[0_0_8px_rgba(244,63,94,0.6)]'
              : 'text-white/80 hover:text-white drop-shadow-sm'
          }`}
        />
      </motion.div>
    </motion.button>
  );
};

/**
 * 8. AmbientGlowMesh (Hero Section Aurora Background)
 */
export const AmbientGlowMesh = ({ className = '' }) => {
  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      {/* Orb 1: Emerald/Teal */}
      <div className="absolute -top-24 -left-20 w-80 h-80 rounded-full bg-emerald-500/15 dark:bg-emerald-500/20 blur-[90px] animate-aurora-mesh" />
      {/* Orb 2: Indigo/Blue */}
      <div className="absolute top-1/3 -right-20 w-96 h-96 rounded-full bg-blue-500/15 dark:bg-indigo-600/20 blur-[100px] animate-float-slow" />
      {/* Orb 3: Amber/Violet */}
      <div className="absolute -bottom-20 left-1/4 w-80 h-80 rounded-full bg-amber-500/10 dark:bg-purple-600/15 blur-[90px] animate-float-reverse" />
    </div>
  );
};
