import React, { useMemo } from 'react';
import { motion, useReducedMotion, type HTMLMotionProps } from 'motion/react';
import { useTheme } from '../context/ThemeContext';

export type DropPace = 'slow' | 'medium' | 'fast' | 'heavy';
export type ImageRevealVariant = 'strips-v' | 'strips-h' | 'checker' | 'checker-diagonal';

const PACE_SPRING: Record<
  DropPace,
  { stiffness: number; damping: number; mass: number; dropDistance: number }
> = {
  slow: { stiffness: 105, damping: 16, mass: 1.35, dropDistance: -72 },
  medium: { stiffness: 195, damping: 17, mass: 1.0, dropDistance: -58 },
  fast: { stiffness: 310, damping: 20, mass: 0.78, dropDistance: -46 },
  heavy: { stiffness: 150, damping: 13, mass: 1.65, dropDistance: -84 },
};

interface DropItemProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  pace?: DropPace;
  delay?: number;
  tilt?: number;
  hoverJump?: boolean;
  className?: string;
}

/**
 * Drops / falls from above into place at configurable gravity paces with a subtle spring settle.
 */
export const DropItem: React.FC<DropItemProps> = ({
  children,
  pace = 'medium',
  delay = 0,
  tilt = 0,
  hoverJump = false,
  className = '',
  ...rest
}) => {
  const prefersReducedMotion = useReducedMotion();
  const cfg = PACE_SPRING[pace];

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: cfg.dropDistance, rotate: tilt, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, rotate: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        type: 'spring',
        stiffness: cfg.stiffness,
        damping: cfg.damping,
        mass: cfg.mass,
        delay,
      }}
      whileHover={
        hoverJump
          ? {
              y: -7,
              transition: { type: 'spring', stiffness: 420, damping: 18 },
            }
          : undefined
      }
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
};

interface JumpItemProps extends HTMLMotionProps<'div'> {
  children: React.ReactNode;
  delay?: number;
  height?: number;
  bounce?: 'soft' | 'lively';
  hoverJump?: boolean;
  className?: string;
}

/**
 * Springs / jumps upward from below into place with buoyant overshoot.
 */
export const JumpItem: React.FC<JumpItemProps> = ({
  children,
  delay = 0,
  height = 56,
  bounce = 'lively',
  hoverJump = false,
  className = '',
  ...rest
}) => {
  const prefersReducedMotion = useReducedMotion();
  const spring =
    bounce === 'lively'
      ? { stiffness: 260, damping: 14, mass: 0.9 }
      : { stiffness: 210, damping: 19, mass: 1.0 };

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: height, scale: 0.95 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{
        type: 'spring',
        ...spring,
        delay,
      }}
      whileHover={
        hoverJump
          ? {
              y: -8,
              transition: { type: 'spring', stiffness: 430, damping: 16 },
            }
          : undefined
      }
      className={className}
      {...rest}
    >
      {children}
    </motion.div>
  );
};

interface FloatWrapperProps {
  children: React.ReactNode;
  amplitude?: number;
  duration?: number;
  delay?: number;
  className?: string;
}

/**
 * Weightless continuous vertical float using GPU-only transform.
 */
export const FloatWrapper: React.FC<FloatWrapperProps> = ({
  children,
  amplitude = 7,
  duration = 5.4,
  delay = 0,
  className = '',
}) => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      animate={{ y: [0, -amplitude, 0] }}
      transition={{
        duration,
        delay,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface DropWordsProps {
  text: string;
  mode?: 'drop' | 'jump';
  className?: string;
  wordClassName?: string;
  stagger?: number;
  delay?: number;
  immediate?: boolean;
}

/**
 * Splits a headline into words that drop from above or jump up sequentially at varied beats.
 */
export const DropWords: React.FC<DropWordsProps> = ({
  text,
  mode = 'drop',
  className = '',
  wordClassName = '',
  stagger = 0.055,
  delay = 0.05,
  immediate = false,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const words = useMemo(() => text.split(' '), [text]);

  if (prefersReducedMotion) {
    return <span className={className}>{text}</span>;
  }

  return (
    <span className={`inline ${className}`}>
      {words.map((word, idx) => {
        // Alternate slight pace variation so words feel choreographed, not robotic
        const fromY = mode === 'drop' ? (idx % 2 === 0 ? -38 : -24) : idx % 2 === 0 ? 34 : 22;
        const springDamping = idx % 3 === 0 ? 13 : 16;
        const wordDelay = delay + idx * stagger;

        const motionProps = immediate
          ? {
              initial: { opacity: 0, y: fromY },
              animate: { opacity: 1, y: 0 },
            }
          : {
              initial: { opacity: 0, y: fromY },
              whileInView: { opacity: 1, y: 0 },
              viewport: { once: true, amount: 0.25 },
            };

        return (
          <motion.span
            key={`${word}-${idx}`}
            {...motionProps}
            transition={{
              type: 'spring',
              stiffness: 230,
              damping: springDamping,
              delay: wordDelay,
            }}
            className={`inline-block will-change-transform ${wordClassName}`}
          >
            {word}
            {idx < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        );
      })}
    </span>
  );
};

interface KineticImageProps {
  src: string;
  alt: string;
  variant?: ImageRevealVariant;
  stripsCount?: number;
  cols?: number;
  rows?: number;
  delay?: number;
  immediate?: boolean;
  revealKey?: string | number;
  className?: string;
  containerClassName?: string;
  loading?: 'lazy' | 'eager';
  onError?: React.ReactEventHandler<HTMLImageElement>;
}

/**
 * Reveals images through either vertical/horizontal sliding strips or checkered box tiles.
 * Uses compositor-only transform + opacity curtains over the live <img> so imagery is
 * crisp, responsive, and never distorts object-cover geometry.
 */
export const KineticImage: React.FC<KineticImageProps> = ({
  src,
  alt,
  variant = 'strips-v',
  stripsCount = 6,
  cols = 5,
  rows = 3,
  delay = 0.08,
  immediate = false,
  revealKey,
  className = '',
  containerClassName = '',
  loading = 'lazy',
  onError,
}) => {
  const { isDark } = useTheme();
  const prefersReducedMotion = useReducedMotion();

  const curtainBg = isDark ? 'bg-[#111317]' : 'bg-[#FAF8F5]';
  const curtainAltBg = isDark ? 'bg-[#171a21]' : 'bg-[#F0EBE1]';
  const borderAccent = isDark ? 'border-[#C6A46A]/25' : 'border-[#A58B55]/25';

  if (prefersReducedMotion) {
    return (
      <div className={`relative w-full h-full overflow-hidden ${containerClassName}`}>
        <img
          src={src}
          alt={alt}
          loading={loading}
          referrerPolicy="no-referrer"
          draggable={false}
          onError={onError}
          className={className}
        />
      </div>
    );
  }

  const triggerProps = immediate
    ? { animate: 'revealed' as const }
    : {
        whileInView: 'revealed' as const,
        viewport: { once: true, amount: 0.2 },
      };

  const isStripsV = variant === 'strips-v';
  const isStripsH = variant === 'strips-h';
  const isChecker = variant === 'checker' || variant === 'checker-diagonal';

  const strips = Array.from({ length: stripsCount }, (_, i) => i);
  const cells = Array.from({ length: cols * rows }, (_, i) => ({
    index: i,
    row: Math.floor(i / cols),
    col: i % cols,
  }));

  return (
    <motion.div
      key={revealKey ?? `${src}-${variant}`}
      initial="hidden"
      {...triggerProps}
      className={`relative w-full h-full overflow-hidden ${containerClassName}`}
    >
      {/* Underlying crisp image gently settles from slight zoom as curtains open */}
      <motion.img
        src={src}
        alt={alt}
        loading={loading}
        referrerPolicy="no-referrer"
        draggable={false}
        onError={onError}
        variants={{
          hidden: { scale: 1.09, opacity: 0.72 },
          revealed: {
            scale: 1,
            opacity: 1,
            transition: {
              duration: 0.82,
              delay: delay + 0.05,
              ease: [0.22, 1, 0.36, 1],
            },
          },
        }}
        className={className}
      />

      {/* Mode 1: Vertical Shutter Strips — alternating drop-down & pull-up at staggered paces */}
      {isStripsV && (
        <div
          className="absolute inset-0 z-10 pointer-events-none grid"
          style={{ gridTemplateColumns: `repeat(${stripsCount}, minmax(0, 1fr))` }}
          aria-hidden="true"
        >
          {strips.map((i) => {
            const fromTop = i % 2 === 0;
            const paceDuration = 0.56 + (i % 3) * 0.1;
            const stripDelay = delay + i * 0.065;
            return (
              <motion.div
                key={i}
                variants={{
                  hidden: { scaleY: 1, opacity: 1 },
                  revealed: {
                    scaleY: 0,
                    opacity: 0.92,
                    transition: {
                      duration: paceDuration,
                      delay: stripDelay,
                      ease: [0.76, 0, 0.24, 1],
                    },
                  },
                }}
                style={{ transformOrigin: fromTop ? 'top center' : 'bottom center' }}
                className={`h-full w-full will-change-transform border-r last:border-r-0 ${borderAccent} ${
                  i % 2 === 0 ? curtainBg : curtainAltBg
                }`}
              />
            );
          })}
        </div>
      )}

      {/* Mode 2: Horizontal Venetian Strips — sliding alternately left and right */}
      {isStripsH && (
        <div
          className="absolute inset-0 z-10 pointer-events-none grid"
          style={{ gridTemplateRows: `repeat(${stripsCount}, minmax(0, 1fr))` }}
          aria-hidden="true"
        >
          {strips.map((i) => {
            const fromLeft = i % 2 === 0;
            const paceDuration = 0.55 + (i % 3) * 0.09;
            const stripDelay = delay + i * 0.065;
            return (
              <motion.div
                key={i}
                variants={{
                  hidden: { scaleX: 1, opacity: 1 },
                  revealed: {
                    scaleX: 0,
                    opacity: 0.92,
                    transition: {
                      duration: paceDuration,
                      delay: stripDelay,
                      ease: [0.76, 0, 0.24, 1],
                    },
                  },
                }}
                style={{ transformOrigin: fromLeft ? 'left center' : 'right center' }}
                className={`w-full h-full will-change-transform border-b last:border-b-0 ${borderAccent} ${
                  i % 2 === 0 ? curtainBg : curtainAltBg
                }`}
              />
            );
          })}
        </div>
      )}

      {/* Mode 3 & 4: Checkered Boxes / Mosaic Tiles — two-phase checkerboard or diagonal wave */}
      {isChecker && (
        <div
          className="absolute inset-0 z-10 pointer-events-none grid"
          style={{
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
          }}
          aria-hidden="true"
        >
          {cells.map(({ index, row, col }) => {
            const isEvenChecker = (row + col) % 2 === 0;
            const tileDelay =
              variant === 'checker'
                ? delay + (isEvenChecker ? 0.03 : 0.19) + (col * 0.045 + row * 0.035)
                : delay + (row + col) * 0.065;

            return (
              <motion.div
                key={index}
                variants={{
                  hidden: { scale: 1, opacity: 1, rotate: 0 },
                  revealed: {
                    scale: 0,
                    opacity: 0,
                    rotate: isEvenChecker ? -8 : 8,
                    transition: {
                      duration: 0.46,
                      delay: tileDelay,
                      ease: [0.22, 1, 0.36, 1],
                    },
                  },
                }}
                className={`w-full h-full will-change-transform border ${borderAccent} ${
                  isEvenChecker ? curtainBg : curtainAltBg
                }`}
              />
            );
          })}
        </div>
      )}
    </motion.div>
  );
};
