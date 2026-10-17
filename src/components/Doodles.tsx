import React from 'react';

export interface DoodleProps {
  className?: string;
  style?: React.CSSProperties;
}

// Four-point sparkle doodle in Gen-Z Baby Pink
export const SparkleDoodle = ({ className = "w-6 h-6 text-[#FFB6D5]", style }: DoodleProps) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    className={className}
    style={style}
    aria-hidden="true"
  >
    <path d="M12 0C12 6.627 6.627 12 0 12C6.627 12 12 17.373 12 24C12 17.373 17.373 12 24 12C17.373 12 12 6.627 12 0Z" />
  </svg>
);

// Curved scribble arrow pointing toward action
export const ArrowDoodle = ({ className = "w-12 h-12 text-[#FFB6D5]", style }: DoodleProps) => (
  <svg 
    viewBox="0 0 80 50" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2.5" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
    style={style}
    aria-hidden="true"
  >
    <path d="M10 38 C 25 15, 55 10, 68 28" />
    <path d="M55 30 L 70 28 L 66 14" />
  </svg>
);

// Underline squiggle doodle for high-intent words
export const SquiggleDoodle = ({ className = "w-full h-3 text-[#FFB6D5]", style }: DoodleProps) => (
  <svg 
    viewBox="0 0 200 16" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="3.5" 
    strokeLinecap="round" 
    className={className}
    style={style}
    aria-hidden="true"
  >
    <path d="M4 11 Q 25 3, 50 11 T 100 11 T 150 11 T 196 11" />
  </svg>
);

// Starburst / Asterisk doodle
export const StarburstDoodle = ({ className = "w-6 h-6 text-[#FFB6D5]", style }: DoodleProps) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2.5" 
    strokeLinecap="round" 
    className={className}
    style={style}
    aria-hidden="true"
  >
    <path d="M12 2v20M2 12h20M4.93 4.93l14.14 14.14M4.93 19.07l14.14-14.14" />
  </svg>
);

// Crown doodle for top earners
export const CrownDoodle = ({ className = "w-6 h-6 text-[#FFB6D5]", style }: DoodleProps) => (
  <svg 
    viewBox="0 0 24 24" 
    fill="currentColor" 
    className={className}
    style={style}
    aria-hidden="true"
  >
    <path d="M2 18h20v2H2v-2zm1-14l4 7 5-8 5 8 4-7 1 12H2L3 4z" />
  </svg>
);

// Hand-drawn highlight circle
export const CircleDoodle = ({ className = "w-32 h-16 text-[#FFB6D5]", style }: DoodleProps) => (
  <svg 
    viewBox="0 0 160 80" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2.5" 
    strokeLinecap="round" 
    className={className}
    style={style}
    aria-hidden="true"
  >
    <path d="M14 42 C 14 18, 55 10, 100 12 C 145 14, 154 36, 142 56 C 130 72, 70 76, 26 66 C 10 62, 8 46, 24 38" />
  </svg>
);
