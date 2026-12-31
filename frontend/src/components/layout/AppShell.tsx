import React, { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { ErrorBoundary } from '../common/ErrorBoundary';
import { SkillXCapLoader } from '../common/LoadingSpinner';
import { SkillexAssistant } from '../common/SkillexAssistant';
import { Menu, GraduationCap } from 'lucide-react';

export const AppShell: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [routeTransitioning, setRouteTransitioning] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setRouteTransitioning(true);
    const timer = setTimeout(() => setRouteTransitioning(false), 380);
    return () => clearTimeout(timer);
  }, [location.pathname]);

  return (
    <div className="min-h-screen bg-[#e1e3e8] dark:bg-[#0b0b0d] text-zinc-950 dark:text-zinc-100 flex transition-colors duration-200">
      {/* Top Route-Transition Bar + SkillX Cap Indicator when switching pages */}
      {routeTransitioning && (
        <div className="no-print fixed top-0 left-0 right-0 z-[70] pointer-events-none">
          <div className="h-[2.5px] w-full bg-zinc-300/40 dark:bg-zinc-800/70 overflow-hidden">
            <div className="h-full w-1/3 bg-zinc-900 dark:bg-white animate-progress-sweep" />
          </div>
          <div className="flex justify-center mt-3">
            <div className="px-3 py-1.5 rounded-full bg-white/95 dark:bg-[#141416]/95 border border-zinc-200 dark:border-[#2a2a30] shadow-lg backdrop-blur-md flex items-center gap-2 animate-fade-up">
              <SkillXCapLoader size="sm" />
              <span className="text-[11px] font-medium text-zinc-700 dark:text-zinc-200">
                Loading page...
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Top Header */}
      <div className="no-print lg:hidden fixed top-0 left-0 right-0 h-14 bg-[#ebedf1] dark:bg-[#0e0e10] border-b border-[#c8ccd6] dark:border-[#222226] z-30 px-4 flex items-center justify-between">
        <button
          onClick={() => setSidebarOpen(true)}
          className="p-1.5 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white rounded-lg"
          aria-label="Open Sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-zinc-900 dark:bg-white border border-zinc-700/30 flex items-center justify-center text-white dark:text-zinc-950">
            <GraduationCap className="w-4 h-4" />
          </div>
          <span className="font-semibold text-sm tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center">
            Skill<span className="font-bold ml-0.5">X</span><span className="ml-1 text-zinc-500 dark:text-zinc-400 font-medium">Academy</span>
          </span>
        </div>
        <div className="w-6" />
      </div>

      {/* Full-Height Left Sidebar */}
      <div className="no-print">
        <Sidebar isOpen={sidebarOpen} onCloseMobile={() => setSidebarOpen(false)} />
      </div>

      {/* Main Workspace Frame */}
      <div className="print-reset-layout flex-1 lg:pl-[84px] min-w-0 flex flex-col min-h-screen pt-14 lg:pt-0 overflow-x-hidden">
        <main className="print-reset-layout flex-1 p-3 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto min-w-0">
          <ErrorBoundary>
            <div key={location.pathname} className="animate-fade-up">
              <Outlet />
            </div>
          </ErrorBoundary>
        </main>
      </div>

      {/* Floating Hovering Skillex Gemini Assistant */}
      <SkillexAssistant />
    </div>
  );
};
