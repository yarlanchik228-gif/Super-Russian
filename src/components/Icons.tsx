import React from 'react';

interface IconProps {
  className?: string;
}

/** Crisp geometric winter contact mine with subtle festive star glint */
export const MineIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 2.2v3.2M12 18.6v3.2M2.2 12h3.2M18.6 12h3.2M5.1 5.1l2.25 2.25M16.65 16.65l2.25 2.25M18.9 5.1l-2.25 2.25M7.35 16.65l-2.25 2.25"
      stroke="currentColor"
      strokeWidth="2.1"
      strokeLinecap="round"
    />
    <circle cx="12" cy="12" r="5.5" fill="currentColor" />
    {/* Subtle warm gold festive glint inside the mine */}
    <path
      d="M12 8.7l.75 2.55L15.3 12l-2.55.75L12 15.3l-.75-2.55L8.7 12l2.55-.75L12 8.7z"
      fill="#F5D08A"
      fillOpacity="0.9"
    />
  </svg>
);

/** Winter ruby signal flag with small gold finial */
export const FlagIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M7 5v15M5 20h6"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="text-slate-700 dark:text-slate-200"
    />
    <circle cx="7" cy="3.8" r="1.35" fill="#D49B35" />
    <path
      d="M7.6 5.1L19 9.2L7.6 13.7V5.1Z"
      fill="#C8282B"
      stroke="#A61D20"
      strokeWidth="0.9"
      strokeLinejoin="round"
    />
    {/* Tiny crisp frost stripe accent */}
    <path d="M8.6 9.3h6.4" stroke="#FFE8E8" strokeOpacity="0.55" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

/** Crossed-out flag indicating a mistaken placement revealed after defeat */
export const WrongFlagIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M7 5v15M5 20h6"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      className="text-slate-500 dark:text-slate-400"
      opacity="0.65"
    />
    <path
      d="M7.5 5.1L18.5 9.2L7.5 13.5V5.1Z"
      fill="#C8282B"
      fillOpacity="0.28"
      stroke="#C8282B"
      strokeWidth="1"
      strokeLinejoin="round"
    />
    <path
      d="M5 5l14 14M19 5L5 19"
      stroke="#C8282B"
      strokeWidth="2.2"
      strokeLinecap="round"
    />
  </svg>
);

/** Minimalist winter spruce icon for brand lockup */
export const PineMark: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path d="M12 2.2l1.05 2.05L15.3 4.6l-1.6 1.55.38 2.25L12 7.3l-2.08 1.1.38-2.25L8.7 4.6l2.25-.35L12 2.2z" fill="#D49B35" />
    <path
      d="M12 8.2L7.5 14h2.2l-3 4.5h10.6l-3-4.5h2.2L12 8.2z"
      fill="#166534"
      className="dark:fill-[#22A06B]"
    />
    <path d="M11 18.5h2v2.8h-2z" fill="#8C5A34" />
  </svg>
);
