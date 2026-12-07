import React from 'react';
import { useTheme } from '../context/ThemeContext';

interface LogoProps {
  variant?: 'full' | 'monogram';
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  forceTheme?: 'dark' | 'light';
}

export const Logo: React.FC<LogoProps> = ({
  variant = 'full',
  className = '',
  size = 'md',
  forceTheme,
}) => {
  const { isDark } = useTheme();
  const isDarkCanvas = forceTheme ? forceTheme === 'dark' : isDark;

  if (variant === 'monogram') {
    const sizePx = size === 'sm' ? 28 : size === 'lg' ? 46 : 36;
    return (
      <div className={`inline-flex items-center justify-center shrink-0 ${className}`}>
        <img
          src="/zynthe-icon.png"
          alt="Zynthe Studio Monogram"
          width={sizePx}
          height={sizePx}
          className="object-contain rounded-lg shadow-sm"
        />
      </div>
    );
  }

  // Full Wordmark + Official Zynthe Orbital Z Icon
  const monogramPx = size === 'sm' ? 28 : size === 'lg' ? 46 : 36;
  const dividerHeight = size === 'sm' ? 'h-5' : size === 'lg' ? 'h-9' : 'h-7';

  return (
    <div className={`inline-flex items-center gap-2.5 sm:gap-3 select-none whitespace-nowrap ${className}`}>
      <img
        src="/zynthe-icon.png"
        alt="Zynthe Studio"
        width={monogramPx}
        height={monogramPx}
        className="object-contain shrink-0 rounded-lg shadow-sm"
      />

      <span
        className={`w-[1px] ${dividerHeight} shrink-0 ${
          isDarkCanvas ? 'bg-[#C6A46A]/55' : 'bg-[#C6A46A]/70'
        }`}
        aria-hidden="true"
      />

      <div className="flex flex-col text-left justify-center whitespace-nowrap">
        <span
          className={`font-serif tracking-[0.2em] uppercase leading-none font-semibold transition-colors ${
            size === 'sm' ? 'text-sm sm:text-base' : size === 'lg' ? 'text-2xl' : 'text-lg sm:text-xl'
          } ${isDarkCanvas ? 'text-[#F4F0E8]' : 'text-[#171717]'}`}
        >
          ZYNTHE
        </span>
        <span
          className={`font-sans tracking-[0.38em] uppercase leading-none font-medium mt-1 transition-colors ${
            size === 'sm' ? 'text-[7.5px] sm:text-[8px]' : size === 'lg' ? 'text-[10px]' : 'text-[9px]'
          } ${isDarkCanvas ? 'text-[#C6A46A]' : 'text-[#8C6E33]'}`}
        >
          STUDIO
        </span>
      </div>
    </div>
  );
};
