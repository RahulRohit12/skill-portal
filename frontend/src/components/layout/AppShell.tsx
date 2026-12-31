import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { ErrorBoundary } from '../common/ErrorBoundary';
import { MessageSquare, X, Send, Bot, Sparkles, Menu, GraduationCap } from 'lucide-react';

export const AppShell: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    { role: 'assistant', text: 'Hi! I am TAI, your AI Learning Assistant. How can I help you with your courses, DSA problems, or tests today?' }
  ]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    const q = chatInput.trim();
    setMessages((prev) => [...prev, { role: 'user', text: q }]);
    setChatInput('');

    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `Great question regarding "${q}"! To master this topic, check out the relevant modules under Courses and practice the related coding problems in the Assignments section.`
        }
      ]);
    }, 600);
  };

  return (
    <div className="min-h-screen bg-[#fafafa] dark:bg-[#0b0b0d] text-zinc-900 dark:text-zinc-100 flex transition-colors duration-200">
      {/* Mobile Top Header */}
      <div className="no-print lg:hidden fixed top-0 left-0 right-0 h-14 bg-white dark:bg-[#0e0e10] border-b border-zinc-200 dark:border-[#222226] z-30 px-4 flex items-center justify-between">
        <button
          onClick={() => setSidebarOpen(true)}
          className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg"
          aria-label="Open Sidebar"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg bg-blue-600 border border-blue-400/30 flex items-center justify-center text-white">
            <GraduationCap className="w-4 h-4 text-white" />
          </div>
          <span className="font-semibold text-sm tracking-tight text-slate-900 dark:text-slate-100 flex items-center">
            Skill<span className="text-blue-600 dark:text-blue-400 font-bold">X</span><span className="ml-1 text-slate-600 dark:text-slate-300 font-medium">Academy</span>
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
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>

      {/* Floating TAI Assistant Widget */}
      <div className="no-print fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40">
        {!chatOpen ? (
          <button
            onClick={() => setChatOpen(true)}
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-zinc-900 dark:bg-white hover:opacity-90 border border-zinc-700 dark:border-zinc-300 text-white dark:text-zinc-950 flex items-center justify-center shadow-lg shadow-black/40 transition-all hover:scale-105"
            title="Ask TAI Assistant"
          >
            <MessageSquare className="w-5 h-5" />
          </button>
        ) : (
          <div className="w-[calc(100vw-2rem)] sm:w-96 rounded-2xl bg-white dark:bg-[#111113] border border-slate-200 dark:border-[#1f1f24] shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
            {/* Chat Header */}
            <div className="px-4 py-3 bg-slate-50 dark:bg-[#16161a] border-b border-slate-200 dark:border-[#1f1f24] flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
                  <Bot className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1">
                    <span>Ask TAI</span>
                    <Sparkles className="w-3 h-3 text-blue-600 dark:text-sky-400" />
                  </h4>
                  <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-semibold">• Online</span>
                </div>
              </div>
              <button
                onClick={() => setChatOpen(false)}
                className="p-1 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Chat Body */}
            <div className="p-4 h-72 overflow-y-auto space-y-3 text-xs">
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[82%] px-3 py-2 rounded-xl leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-blue-600 text-white font-medium'
                        : 'bg-slate-100 dark:bg-[#18181c] text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-[#24242b]'
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
            </div>

            {/* Chat Input */}
            <form onSubmit={handleSendMessage} className="p-2 border-t border-slate-200 dark:border-[#1f1f24] flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask TAI a question..."
                className="flex-1 bg-slate-50 dark:bg-[#16161a] border border-slate-200 dark:border-[#24242b] focus:border-blue-500 text-slate-900 dark:text-slate-100 text-xs px-3 py-2 rounded-xl outline-none"
              />
              <button
                type="submit"
                className="px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};

