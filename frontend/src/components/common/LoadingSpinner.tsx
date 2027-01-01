import React from 'react';
import { GraduationCap } from 'lucide-react';

export const SkillXCapLoader: React.FC<{ size?: 'sm' | 'md' | 'lg' }> = ({ size = 'lg' }) => {
  const dims =
    size === 'sm'
      ? { box: 'w-8 h-8', icon: 'w-3.5 h-3.5', emblem: 'w-5 h-5' }
      : size === 'md'
      ? { box: 'w-12 h-12', icon: 'w-5 h-5', emblem: 'w-8 h-8' }
      : { box: 'w-20 h-20', icon: 'w-7 h-7', emblem: 'w-12 h-12' };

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
          className="text-zinc-900 dark:text-white"
          strokeWidth="3"
          strokeDasharray="110 85"
          strokeLinecap="round"
        />
      </svg>

      {/* Central SkillX Graduation Cap Emblem */}
      <div
        className={`${dims.emblem} rounded-2xl bg-zinc-900 dark:bg-white text-white dark:text-zinc-950 flex items-center justify-center shadow-lg border border-zinc-700/40 dark:border-zinc-200 animate-cap-float relative z-10`}
      >
        <GraduationCap className={dims.icon} />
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
          <div className="text-xs font-semibold tracking-[0.2em] uppercase text-zinc-900 dark:text-white">
            SKILLEX LEARNING
          </div>
          <p className="text-xs font-medium text-zinc-500 dark:text-zinc-400">{message}</p>
        </div>

        {/* Sleek indeterminate progress bar */}
        <div className="w-40 h-1 rounded-full bg-zinc-300/70 dark:bg-zinc-800 overflow-hidden">
          <div className="h-full w-1/3 rounded-full bg-zinc-900 dark:bg-white animate-progress-sweep" />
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
