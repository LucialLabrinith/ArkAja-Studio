import React, { useMemo, useState, useEffect } from 'react';
import { motion, useReducedMotion, type HTMLMotionProps } from 'motion/react';
import { useTheme } from '../context/ThemeContext';

export type DropPace = 'slow' | 'medium' | 'fast' | 'heavy';
export type ImageRevealVariant = 'strips-v' | 'strips-h' | 'checker' | 'checker-diagonal';

// Crisp, contained gravity distances so cards NEVER overlap neighboring rows or headers
const PACE_TRANSITION: Record<
  DropPace,
  { duration: number; dropDistance: number; ease: [number, number, number, number] }
> = {
  slow: { duration: 0.62, dropDistance: -28, ease: [0.22, 1, 0.36, 1] },
  medium: { duration: 0.46, dropDistance: -24, ease: [0.22, 1, 0.36, 1] },
  fast: { duration: 0.32, dropDistance: -18, ease: [0.16, 1, 0.3, 1] },
  heavy: { duration: 0.54, dropDistance: -34, ease: [0.34, 1.32, 0.64, 1] },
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
 * Drops / falls from above into place at configurable paces with zero layout overlap.
 */
export const DropItem: React.FC<DropItemProps> = ({
  children,
  pace = 'medium',
  delay = 0,
  hoverJump = false,
  className = '',
  ...rest
}) => {
  const prefersReducedMotion = useReducedMotion();
  const cfg = PACE_TRANSITION[pace];

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: cfg.dropDistance }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{
        duration: cfg.duration,
        delay: Math.min(delay, 0.28),
        ease: cfg.ease,
      }}
      whileHover={
        hoverJump
          ? {
              y: -5,
              transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
            }
          : undefined
      }
      className={`relative z-0 hover:z-10 ${className}`}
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
 * Springs / jumps upward from below into place cleanly without colliding with neighbors.
 */
export const JumpItem: React.FC<JumpItemProps> = ({
  children,
  delay = 0,
  height = 28,
  bounce = 'lively',
  hoverJump = false,
  className = '',
  ...rest
}) => {
  const prefersReducedMotion = useReducedMotion();
  const clampedHeight = Math.min(height, 34);

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: clampedHeight }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{
        duration: bounce === 'lively' ? 0.46 : 0.52,
        delay: Math.min(delay, 0.28),
        ease: bounce === 'lively' ? [0.34, 1.35, 0.64, 1] : [0.22, 1, 0.36, 1],
      }}
      whileHover={
        hoverJump
          ? {
              y: -5,
              transition: { duration: 0.2, ease: [0.16, 1, 0.3, 1] },
            }
          : undefined
      }
      className={`relative z-0 hover:z-10 ${className}`}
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
 * Zero-JS-overhead CSS float wrapper for standalone floating accents.
 */
export const FloatWrapper: React.FC<FloatWrapperProps> = ({
  children,
  className = '',
}) => {
  return <div className={`zynthe-float ${className}`}>{children}</div>;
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
 * Lightweight word-by-word drop/jump headline reveal.
 */
export const DropWords: React.FC<DropWordsProps> = ({
  text,
  mode = 'drop',
  className = '',
  wordClassName = '',
  stagger = 0.035,
  delay = 0.03,
  immediate = false,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const words = useMemo(() => text.split(' '), [text]);

  if (prefersReducedMotion) {
    return <span className={className}>{text}</span>;
  }

  const fromY = mode === 'drop' ? -16 : 16;

  return (
    <span className={`inline ${className}`}>
      {words.map((word, idx) => {
        const wordDelay = delay + Math.min(idx * stagger, 0.32);

        const motionProps = immediate
          ? {
              initial: { opacity: 0, y: fromY },
              animate: { opacity: 1, y: 0 },
            }
          : {
              initial: { opacity: 0, y: fromY },
              whileInView: { opacity: 1, y: 0 },
              viewport: { once: true, amount: 0.15 },
            };

        return (
          <motion.span
            key={`${word}-${idx}`}
            {...motionProps}
            transition={{
              duration: 0.38,
              delay: wordDelay,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={`inline-block ${wordClassName}`}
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
 * High-performance image reveal using sliding strips or checkered box tiles.
 * Automatically unmounts curtain DOM layers the moment the reveal completes
 * so scrolling stays silky-smooth at 60fps on phones and laptops.
 */
export const KineticImage: React.FC<KineticImageProps> = ({
  src,
  alt,
  variant = 'strips-v',
  stripsCount = 5,
  cols = 4,
  rows = 3,
  delay = 0.05,
  immediate = false,
  revealKey,
  className = '',
  containerClassName = '',
  loading = 'lazy',
  onError,
}) => {
  const { isDark } = useTheme();
  const prefersReducedMotion = useReducedMotion();
  const [overlayDone, setOverlayDone] = useState(false);

  const effectiveKey = revealKey ?? `${src}-${variant}`;

  useEffect(() => {
    setOverlayDone(false);
  }, [effectiveKey]);

  const curtainBg = isDark ? 'bg-[#111317]' : 'bg-[#FAF8F5]';
  const curtainAltBg = isDark ? 'bg-[#171a21]' : 'bg-[#F0EBE1]';
  const borderAccent = isDark ? 'border-[#C6A46A]/20' : 'border-[#A58B55]/20';

  if (prefersReducedMotion) {
    return (
      <div className={`relative w-full h-full overflow-hidden ${containerClassName}`}>
        <img
          src={src}
          alt={alt}
          loading={loading}
          decoding="async"
          referrerPolicy="no-referrer"
          draggable={false}
          onError={onError}
          className={className}
        />
      </div>
    );
  }

  const clampedStrips = Math.min(stripsCount, 5);
  const clampedCols = Math.min(cols, 4);
  const clampedRows = Math.min(rows, 3);
  const safeDelay = Math.min(delay, 0.22);

  const triggerProps = immediate
    ? { animate: 'revealed' as const }
    : {
        whileInView: 'revealed' as const,
        viewport: { once: true, amount: 0.15 },
      };

  const isStripsV = variant === 'strips-v';
  const isStripsH = variant === 'strips-h';
  const isChecker = variant === 'checker' || variant === 'checker-diagonal';

  const strips = Array.from({ length: clampedStrips }, (_, i) => i);
  const cells = Array.from({ length: clampedCols * clampedRows }, (_, i) => ({
    index: i,
    row: Math.floor(i / clampedCols),
    col: i % clampedCols,
  }));

  const lastStripIndex = clampedStrips - 1;
  const lastCellIndex = clampedCols * clampedRows - 1;

  return (
    <motion.div
      key={effectiveKey}
      initial="hidden"
      {...triggerProps}
      className={`relative w-full h-full overflow-hidden ${containerClassName}`}
    >
      <img
        src={src}
        alt={alt}
        loading={loading}
        decoding="async"
        referrerPolicy="no-referrer"
        draggable={false}
        onError={onError}
        className={className}
      />

      {/* Mode 1: Vertical Shutter Strips — unmounts automatically after reveal */}
      {!overlayDone && isStripsV && (
        <div
          className="absolute inset-0 z-10 pointer-events-none grid"
          style={{ gridTemplateColumns: `repeat(${clampedStrips}, minmax(0, 1fr))` }}
          aria-hidden="true"
        >
          {strips.map((i) => {
            const fromTop = i % 2 === 0;
            return (
              <motion.div
                key={i}
                variants={{
                  hidden: { scaleY: 1 },
                  revealed: {
                    scaleY: 0,
                    transition: {
                      duration: 0.42 + (i % 2) * 0.08,
                      delay: safeDelay + i * 0.045,
                      ease: [0.76, 0, 0.24, 1],
                    },
                  },
                }}
                onAnimationComplete={
                  i === lastStripIndex ? () => setOverlayDone(true) : undefined
                }
                style={{ transformOrigin: fromTop ? 'top center' : 'bottom center' }}
                className={`h-full w-full border-r last:border-r-0 ${borderAccent} ${
                  i % 2 === 0 ? curtainBg : curtainAltBg
                }`}
              />
            );
          })}
        </div>
      )}

      {/* Mode 2: Horizontal Strips — unmounts automatically after reveal */}
      {!overlayDone && isStripsH && (
        <div
          className="absolute inset-0 z-10 pointer-events-none grid"
          style={{ gridTemplateRows: `repeat(${clampedStrips}, minmax(0, 1fr))` }}
          aria-hidden="true"
        >
          {strips.map((i) => {
            const fromLeft = i % 2 === 0;
            return (
              <motion.div
                key={i}
                variants={{
                  hidden: { scaleX: 1 },
                  revealed: {
                    scaleX: 0,
                    transition: {
                      duration: 0.42 + (i % 2) * 0.08,
                      delay: safeDelay + i * 0.045,
                      ease: [0.76, 0, 0.24, 1],
                    },
                  },
                }}
                onAnimationComplete={
                  i === lastStripIndex ? () => setOverlayDone(true) : undefined
                }
                style={{ transformOrigin: fromLeft ? 'left center' : 'right center' }}
                className={`w-full h-full border-b last:border-b-0 ${borderAccent} ${
                  i % 2 === 0 ? curtainBg : curtainAltBg
                }`}
              />
            );
          })}
        </div>
      )}

      {/* Mode 3 & 4: Checkered Boxes — unmounts automatically after reveal */}
      {!overlayDone && isChecker && (
        <div
          className="absolute inset-0 z-10 pointer-events-none grid"
          style={{
            gridTemplateColumns: `repeat(${clampedCols}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${clampedRows}, minmax(0, 1fr))`,
          }}
          aria-hidden="true"
        >
          {cells.map(({ index, row, col }) => {
            const isEvenChecker = (row + col) % 2 === 0;
            const tileDelay =
              variant === 'checker'
                ? safeDelay + (isEvenChecker ? 0.02 : 0.14) + col * 0.03
                : safeDelay + (row + col) * 0.045;

            return (
              <motion.div
                key={index}
                variants={{
                  hidden: { scale: 1, opacity: 1 },
                  revealed: {
                    scale: 0,
                    opacity: 0,
                    transition: {
                      duration: 0.34,
                      delay: tileDelay,
                      ease: [0.22, 1, 0.36, 1],
                    },
                  },
                }}
                onAnimationComplete={
                  index === lastCellIndex ? () => setOverlayDone(true) : undefined
                }
                className={`w-full h-full border ${borderAccent} ${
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
