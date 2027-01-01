import React, { useId } from 'react';

type MarkSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

const SIZE_MAP: Record<MarkSize, string> = {
  xs: 'w-5 h-5',
  sm: 'w-7 h-7',
  md: 'w-9 h-9',
  lg: 'w-12 h-12',
  xl: 'w-14 h-14 sm:w-16 sm:h-16',
};

interface BrandMarkProps {
  size?: MarkSize;
  glow?: boolean;
  className?: string;
}

/**
 * Custom Skillex Learning geometric prism-S monogram mark.
 * Crisp two-tone obsidian squircle with interlocking white + sky-cyan ribbon geometry.
 */
export const BrandMark: React.FC<BrandMarkProps> = ({
  size = 'md',
  glow = false,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `skl-bg-${uid}`;
  const borderId = `skl-border-${uid}`;
  const cyanId = `skl-cyan-${uid}`;

  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 ${className}`}>
      {glow && (
        <div className="absolute -inset-1.5 rounded-2xl bg-sky-500/25 blur-xl pointer-events-none" />
      )}
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${SIZE_MAP[size]} relative z-10 drop-shadow-sm`}
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={bgId} x1="4" y1="2" x2="36" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#1c202c" />
            <stop offset="55%" stopColor="#101218" />
            <stop offset="100%" stopColor="#08090d" />
          </linearGradient>
          <linearGradient id={borderId} x1="2" y1="2" x2="38" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.55" />
            <stop offset="50%" stopColor="#ffffff" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#0284c7" stopOpacity="0.35" />
          </linearGradient>
          <linearGradient id={cyanId} x1="11" y1="21" x2="29" y2="30" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38bdf8" />
            <stop offset="100%" stopColor="#0284c7" />
          </linearGradient>
        </defs>

        {/* Obsidian squircle frame */}
        <rect
          x="1.5"
          y="1.5"
          width="37"
          height="37"
          rx="10"
          fill={`url(#${bgId})`}
          stroke={`url(#${borderId})`}
          strokeWidth="1.25"
        />

        {/* Subtle top rim highlight */}
        <path
          d="M11 2.2H29"
          stroke="#ffffff"
          strokeOpacity="0.18"
          strokeWidth="0.9"
          strokeLinecap="round"
        />

        {/* Interlocking Skillex 'S' Upper Prism (Crisp White) */}
        <path
          d="M14 10.5H28.5L25.8 14.5H16.2L23.2 19.1H16.6L11.4 15.3V13.1L14 10.5Z"
          fill="#F8FAFC"
        />

        {/* Interlocking Skillex 'S' Lower Prism (Signature Electric Sky) */}
        <path
          d="M26 29.5H11.5L14.2 25.5H23.8L16.8 20.9H23.4L28.6 24.7V26.9L26 29.5Z"
          fill={`url(#${cyanId})`}
        />
      </svg>
    </div>
  );
};

interface BrandWordmarkProps {
  size?: 'sm' | 'md' | 'hero';
  subtitle?: string;
  className?: string;
}

/**
 * Clean, unified Skillex Learning typographic lockup without awkward mid-word splits.
 */
export const BrandWordmark: React.FC<BrandWordmarkProps> = ({
  size = 'md',
  subtitle,
  className = '',
}) => {
  if (size === 'hero') {
    return (
      <div className={`flex flex-col items-center text-center ${className}`}>
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-[-0.03em] leading-none inline-flex items-baseline justify-center gap-2.5 sm:gap-3">
          <span className="text-white">Skillex</span>
          <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-sky-400 via-cyan-300 to-sky-400">
            Learning
          </span>
        </h1>
        {subtitle && (
          <div className="mt-2.5 inline-flex items-center gap-2.5">
            <span className="h-px w-5 sm:w-8 bg-gradient-to-r from-transparent to-sky-500/60" />
            <p className="text-[10px] sm:text-xs font-semibold text-slate-400 tracking-[0.22em] uppercase">
              {subtitle}
            </p>
            <span className="h-px w-5 sm:w-8 bg-gradient-to-l from-transparent to-sky-500/60" />
          </div>
        )}
      </div>
    );
  }

  if (size === 'sm') {
    return (
      <span
        className={`inline-flex items-baseline gap-1 font-bold text-sm tracking-[-0.02em] leading-none whitespace-nowrap ${className}`}
      >
        <span className="text-zinc-950 dark:text-white">Skillex</span>
        <span className="font-semibold text-sky-600 dark:text-sky-400">Learning</span>
      </span>
    );
  }

  return (
    <div className={`flex flex-col overflow-hidden ${className}`}>
      <span className="inline-flex items-baseline gap-1.5 font-bold text-[15px] tracking-[-0.02em] leading-none whitespace-nowrap">
        <span className="text-zinc-950 dark:text-white">Skillex</span>
        <span className="font-semibold text-sky-600 dark:text-sky-400">Learning</span>
      </span>
      {subtitle && (
        <span className="text-[9.5px] text-zinc-500 dark:text-zinc-400 tracking-[0.14em] font-semibold uppercase mt-1 whitespace-nowrap">
          {subtitle}
        </span>
      )}
    </div>
  );
};
