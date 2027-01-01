import React from 'react';
import { BrandMark } from './BrandLogo';

export const SkillXCapLoader: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'lg' }) => {
  const dims =
    size === 'sm'
      ? { box: 'w-8 h-8', mark: 'xs' as const }
      : size === 'md'
      ? { box: 'w-12 h-12', mark: 'sm' as const }
      : { box: 'w-20 h-20', mark: 'lg' as const };

  return (
    <div className={`relative ${dims.box} flex items-center justify-center shrink-0`}>
      {/* Subtle outer dashed counter-orbit */}
      <svg className="absolute inset-0 w-full h-full animate-orbit-reverse text-zinc-400/35 dark:text-zinc-600/50" viewBox="0 0 80 80" fill="none">
        <circle cx="40" cy="40" r="36" stroke="currentColor" strokeWidth="1.5" strokeDasharray="5 7" strokeLinecap="round" />
      </svg>

      {/* Primary sleek orbiting arc */}
      <svg className="absolute inset-0 w-full h-full animate-orbit" viewBox="0 0 80 80" fill="none">
        <defs>
          <linearGradient id="skillx-orbit-grad" x1="0" y1="0" x2="80" y2="80" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="currentColor" stopOpacity="1" />
            <stop offset="65%" stopColor="currentColor" stopOpacity="0.25" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <circle
          cx="40"
          cy="40"
          r="30"
          stroke="url(#skillx-orbit-grad)"
          className="text-sky-500 dark:text-sky-400"
          strokeWidth="3"
          strokeDasharray="110 85"
          strokeLinecap="round"
        />
      </svg>

      {/* Central Skillex Learning Geometric Emblem */}
      <div className="animate-cap-float relative z-10">
        <BrandMark size={dims.mark} />
      </div>
    </div>
  );
};

export const LoadingSpinner: React.FC<{ message?: string; fullPage?: boolean }> = ({
  message = 'Loading workspace...',
  fullPage = false,
}) => {
  if (fullPage) {
    return (
      <div className="min-h-[65vh] flex flex-col items-center justify-center gap-4 p-6 animate-fade-up">
        <SkillXCapLoader size="lg" />

        <div className="text-center space-y-1.5">
          <div className="text-xs font-bold tracking-[0.22em] uppercase inline-flex items-center gap-1.5">
            <span className="text-zinc-900 dark:text-white">SKILLEX</span>
            <span className="text-sky-600 dark:text-sky-400">LEARNING</span>
          </div>
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{message}</p>
        </div>

        {/* Sleek indeterminate progress bar */}
        <div className="w-40 h-1 rounded-full bg-zinc-300/70 dark:bg-zinc-800 overflow-hidden">
          <div className="h-full w-1/3 rounded-full bg-sky-500 dark:bg-sky-400 animate-progress-sweep" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center gap-3 py-6">
      <SkillXCapLoader size="sm" />
      <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">{message}</span>
    </div>
  );
};
