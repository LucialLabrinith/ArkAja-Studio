import React from 'react';
import { motion, useReducedMotion } from 'motion/react';

export type SectionMotionVariant = 'rise' | 'drop' | 'jump';
export type SectionMotionPace = 'slow' | 'medium' | 'fast';

interface RevealSectionProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  variant?: SectionMotionVariant;
  pace?: SectionMotionPace;
}

export const RevealSection: React.FC<RevealSectionProps> = ({
  children,
  className = '',
  delay = 0,
  variant = 'rise',
  pace = 'medium',
}) => {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={className}>{children}</div>;
  }

  const paceDuration = pace === 'slow' ? 0.78 : pace === 'fast' ? 0.44 : 0.6;

  if (variant === 'drop') {
    return (
      <motion.div
        initial={{ opacity: 0, y: -38 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.04 }}
        transition={{
          type: 'spring',
          stiffness: pace === 'slow' ? 120 : pace === 'fast' ? 240 : 175,
          damping: 18,
          mass: pace === 'slow' ? 1.25 : 1,
          delay,
        }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  if (variant === 'jump') {
    return (
      <motion.div
        initial={{ opacity: 0, y: 42, scale: 0.985 }}
        whileInView={{ opacity: 1, y: 0, scale: 1 }}
        viewport={{ once: true, amount: 0.04 }}
        transition={{
          type: 'spring',
          stiffness: pace === 'fast' ? 260 : 210,
          damping: 16,
          delay,
        }}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.04 }}
      transition={{
        duration: paceDuration,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};
