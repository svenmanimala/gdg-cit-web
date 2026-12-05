import React from 'react';

interface GdgMarkProps {
  className?: string;
  size?: number;
}

/**
 * Crisp geometric Google Developer Groups "<>" bracket emblem in official Google brand colors.
 */
export const GdgMark: React.FC<GdgMarkProps> = ({ className = '', size = 36 }) => {
  const height = Math.round(size * 0.56);
  return (
    <svg
      width={size}
      height={height}
      viewBox="0 0 64 36"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Left chevron: Red top arm underneath, Blue bottom arm overlapping on top at (9, 18) */}
      <path
        d="M24.5 7L9 18"
        stroke="#EA4335"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M9 18L24.5 29"
        stroke="#4285F4"
        strokeWidth="7"
        strokeLinecap="round"
      />
      {/* Right chevron: Yellow bottom arm underneath, Green top arm overlapping cleanly at (55, 18) */}
      <path
        d="M39.5 29L55 18"
        stroke="#FBBC04"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <path
        d="M39.5 7L55 18"
        stroke="#34A853"
        strokeWidth="7"
        strokeLinecap="round"
      />
    </svg>
  );
};

export const GoogleFourDots: React.FC<{ className?: string; dotClassName?: string }> = ({
  className = 'inline-flex items-center gap-1.5',
  dotClassName = 'w-1.5 h-1.5 rounded-full',
}) => (
  <span className={className} aria-hidden="true">
    <span className={`${dotClassName} bg-[#4285F4]`} />
    <span className={`${dotClassName} bg-[#EA4335]`} />
    <span className={`${dotClassName} bg-[#FBBC04]`} />
    <span className={`${dotClassName} bg-[#34A853]`} />
  </span>
);
