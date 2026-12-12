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
    return <div className={`relative overflow-x-clip ${className}`}>{children}</div>;
  }

  const duration = pace === 'slow' ? 0.52 : pace === 'fast' ? 0.32 : 0.42;
  const initialY = variant === 'drop' ? -16 : variant === 'jump' ? 20 : 14;

  return (
    <motion.div
      initial={{ opacity: 0, y: initialY }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.03 }}
      transition={{
        duration,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={`relative overflow-x-clip ${className}`}
    >
      {children}
    </motion.div>
  );
};
