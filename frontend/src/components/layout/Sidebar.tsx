import React, { useState, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  BookOpen,
  FileCheck2,
  FileText,
  ScrollText,
  Building2,
  Briefcase,
  Video,
  Bookmark,
  Bot,
  User,
  ShieldCheck,
  QrCode,
  Bell,
  Search,
  Sun,
  Moon,
  LogOut,
  CheckCircle2,
  AlertCircle,
  ScanLine,
  TrendingUp,
  Award,
  Target,
  GraduationCap,
  X
} from 'lucide-react';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { StudentQrModal } from '../attendance/StudentQrModal';
import { StudentNotificationCenter } from '../notification/StudentNotificationCenter';

interface SidebarProps {
  isOpen: boolean;
  onCloseMobile: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onCloseMobile }) => {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [showQrModal, setShowQrModal] = useState(false);
  const [showReadinessModal, setShowReadinessModal] = useState(false);
  const [showNotificationsModal, setShowNotificationsModal] = useState(false);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const [isHovered, setIsHovered] = useState(false);
  // On desktop (lg), expansion is controlled by mouse hover (collapsed 84px -> expanded 288px)
  // On mobile devices (< lg), when the sidebar is open, it MUST always be fully expanded with text visible
  const isExpanded = isOpen || isHovered;

  const fetchUnreadCount = () => {
    api.get('/notifications')
      .then((res) => {
        if (res.data?.data?.unreadCount != null) {
          setUnreadCount(res.data.data.unreadCount);
        } else if (Array.isArray(res.data?.data)) {
          const count = res.data.data.filter((n: any) => !n.read && !n.isRead).length;
          setUnreadCount(count);
        } else if (res.data?.data?.notifications) {
          const count = res.data.data.notifications.filter((n: any) => !n.read && !n.isRead).length;
          setUnreadCount(count);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    fetchUnreadCount();
    const timer = setInterval(fetchUnreadCount, 30000);
    const onRefresh = () => fetchUnreadCount();
    window.addEventListener('refresh-notifications', onRefresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener('refresh-notifications', onRefresh);
    };
  }, []);

  // Student Initials
  const initials = user?.fullName
    ? user.fullName.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase()
    : 'PD';

  interface NavItem {
    to: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }

  interface NavSection {
    title: string;
    items: NavItem[];
  }

  const navSections: NavSection[] = [
    {
      title: 'LEARNING',
      items: [
        { to: '/', label: 'Dashboard', icon: LayoutDashboard },
        { to: '/courses', label: 'Courses', icon: BookOpen },
        { to: '/assignments', label: 'Assignments', icon: FileText },
        { to: '/tests', label: 'Tests', icon: FileCheck2 },
      ]
    },
    {
      title: 'CAREER & PLACEMENT',
      items: [
        { to: '/company-questions', label: 'Company Questions', icon: Building2 },
        { to: '/jobs', label: 'Jobs & Drives', icon: Briefcase },
        { to: '/mock-interview', label: 'Mock Interview', icon: Video },
        { to: '/resume', label: 'Resume Builder', icon: ScrollText },
        { to: '/attendance', label: 'Attendance', icon: QrCode },
      ]
    },
    {
      title: 'TOOLS & PROFILE',
      items: [
        { to: '/bookmarks', label: 'Bookmarks', icon: Bookmark },
        { to: '#ask-skillex', label: 'Ask Skillex', icon: Bot },
        { to: '/profile', label: 'Profile', icon: User },
      ]
    }
  ];

  if (user?.role === 'ROLE_ADMIN') {
    navSections.push({
      title: 'ADMINISTRATION',
      items: [
        { to: '/admin', label: 'Admin Console', icon: ShieldCheck },
        { to: '/admin/scanner', label: 'QR Scanner', icon: ScanLine },
      ]
    });
  }

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/70 backdrop-blur-sm z-40 lg:hidden"
        />
      )}

      {/* Sidebar Container: Collapsed (84px) on desktop, expands to 288px (w-72) on hover; Full drawer (w-72 sm:w-80) on mobile */}
      <aside
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className={`fixed top-0 bottom-0 left-0 z-50 h-screen bg-[#ebedf1] dark:bg-[#0e0e10] border-r border-[#c8ccd6] dark:border-[#222226] transition-all duration-300 ease-in-out flex flex-col justify-between select-none ${
          isOpen
            ? 'translate-x-0 w-72 sm:w-80 max-w-[85vw] shadow-2xl shadow-zinc-900/20 dark:shadow-black/90'
            : '-translate-x-full lg:translate-x-0 ' + (isHovered ? 'lg:w-72 shadow-2xl shadow-zinc-900/15 dark:shadow-black/90' : 'lg:w-[84px]')
        }`}
      >
        {/* Top Header & Navigation */}
        <div className="flex-1 flex flex-col min-h-0 overflow-y-auto no-scrollbar">
          {/* Brand Logo & Notification Header */}
          <div className="pt-4 px-3.5 pb-2 flex items-center justify-between">
            <NavLink
              to="/"
              onClick={onCloseMobile}
              className="flex items-center gap-3 group overflow-hidden"
            >
              <div className="relative shrink-0">
                <div className="w-9 h-9 rounded-xl bg-blue-600 border border-blue-400/30 flex items-center justify-center text-white shrink-0">
                  <GraduationCap className="w-5 h-5 text-white" />
                </div>
                {/* Dynamic Notification Badge on Logo (only when collapsed icon-only) */}
                {unreadCount > 0 && !isExpanded && (
                  <span className="absolute -top-1 -right-1.5 px-1.5 py-0.2 min-w-[18px] h-4.5 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center border-2 border-white dark:border-[#0c0e12] animate-pulse shadow-md">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </div>

              {isExpanded && (
                <div className="flex flex-col overflow-hidden animate-in fade-in duration-200">
                  <span className="font-semibold text-base tracking-tight text-slate-900 dark:text-slate-100 leading-none whitespace-nowrap flex items-center">
                    <span>Skill</span>
                    <span className="text-blue-600 dark:text-blue-400 font-bold">ex</span>
                    <span className="ml-1.5 text-slate-600 dark:text-slate-300 font-medium">
                      Learning
                    </span>
                  </span>
                  <span className="text-[10px] text-slate-500 tracking-wider font-medium uppercase mt-1 whitespace-nowrap">
                    Engineering Portal
                  </span>
                </div>
              )}
            </NavLink>

            {/* Actions in Header (Notification bell & mobile close X) */}
            <div className="flex items-center gap-1">
              {isExpanded && (
                <div className="relative animate-in fade-in duration-200">
                  <button
                    onClick={() => setShowNotificationsModal(true)}
                    className="p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#141722] rounded-xl transition-colors relative"
                    title={unreadCount > 0 ? `${unreadCount} unread notification(s)` : 'Notifications'}
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 px-1.5 min-w-[18px] h-4.5 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center border-2 border-white dark:border-[#0c0e12] shadow-md animate-pulse">
                        {unreadCount > 99 ? '99+' : unreadCount}
                      </span>
                    )}
                  </button>
                </div>
              )}

              {/* Close Button on Mobile Devices */}
              <button
                onClick={onCloseMobile}
                className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-[#141722] rounded-xl transition-colors lg:hidden"
                aria-label="Close Sidebar"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Dedicated Collapsed Mode Notification Bell Button (Desktop only when not expanded) */}
          {!isExpanded && (
            <div className="flex justify-center pb-2">
              <button
                onClick={() => setShowNotificationsModal(true)}
                className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-[#141722] hover:bg-slate-200 dark:hover:bg-[#1c2232] border border-slate-200 dark:border-[#1e2535] hover:border-blue-500/40 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-all relative group shadow-sm"
                title={unreadCount > 0 ? `${unreadCount} unread notification(s)` : 'Notifications'}
              >
                <Bell className="w-5 h-5 group-hover:text-blue-600 dark:group-hover:text-sky-400 transition-colors" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 px-1.5 min-w-[18px] h-4.5 rounded-full bg-rose-500 text-white text-[10px] font-black flex items-center justify-center border-2 border-white dark:border-[#0c0e12] shadow-md animate-pulse">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
            </div>
          )}

          {/* Quick Search Bar */}
          <div className="px-3 pb-2">
            {isExpanded ? (
              <div className="relative flex items-center animate-in fade-in duration-200">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5" />
                <input
                  type="text"
                  placeholder="Search portal, courses, topics..."
                  className="w-full bg-slate-100 dark:bg-[#141722] border border-slate-200 dark:border-[#1e2535] focus:border-blue-500 text-slate-900 dark:text-slate-100 text-sm pl-10 pr-3 py-2 rounded-xl outline-none transition-all placeholder:text-slate-500 dark:placeholder:text-slate-400 font-medium"
                />
              </div>
            ) : (
              <div className="flex justify-center">
                <button
                  onClick={() => setIsHovered(true)}
                  className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-[#141722] hover:bg-slate-200 dark:hover:bg-[#1c2232] border border-slate-200 dark:border-[#1e2535] flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors"
                  title="Search"
                >
                  <Search className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>

          {/* Quick QR Code / Scanner Action */}
          <div className="px-3 py-1">
            {user?.role === 'ROLE_ADMIN' ? (
              isExpanded ? (
                <NavLink
                  to="/admin/scanner"
                  onClick={onCloseMobile}
                  className="w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium text-blue-700 dark:text-blue-300 hover:text-blue-900 dark:hover:text-white bg-blue-50 dark:bg-blue-950/35 hover:bg-blue-100 dark:hover:bg-blue-900/40 border border-blue-200 dark:border-blue-800/40 rounded-xl transition-all text-left animate-in fade-in duration-200"
                >
                  <ScanLine className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
                  <span className="whitespace-nowrap font-semibold">Admin Scanner</span>
                </NavLink>
              ) : (
                <div className="flex justify-center">
                  <NavLink
                    to="/admin/scanner"
                    className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-950/35 border border-blue-200 dark:border-blue-800/40 flex items-center justify-center text-blue-600 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition-colors"
                    title="Admin Scanner"
                  >
                    <ScanLine className="w-5 h-5" />
                  </NavLink>
                </div>
              )
            ) : isExpanded ? (
              <button
                onClick={() => {
                  onCloseMobile();
                  setShowQrModal(true);
                }}
                className="w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-[#141722] hover:bg-slate-200 dark:hover:bg-[#1c2232] border border-slate-200 dark:border-[#1e2535] rounded-xl transition-all text-left animate-in fade-in duration-200"
              >
                <QrCode className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
                <span className="whitespace-nowrap font-medium">My Attendance QR</span>
              </button>
            ) : (
              <div className="flex justify-center">
                <button
                  onClick={() => setShowQrModal(true)}
                  className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-[#141722] hover:bg-slate-200 dark:hover:bg-[#1c2232] border border-slate-200 dark:border-[#1e2535] flex items-center justify-center text-blue-600 dark:text-blue-400 transition-colors"
                  title="My Attendance QR"
                >
                  <QrCode className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>

          {/* Grouped Navigation Links */}
          <nav className="px-3 flex-1 mt-2 space-y-3">
            {navSections.map((section, sIdx) => (
              <div key={section.title} className="space-y-1">
                {/* Section Title when Hovered / Expanded */}
                {isExpanded ? (
                  <div className="px-3 pt-2 pb-1 text-xs font-black tracking-wider text-slate-500 dark:text-slate-400 uppercase select-none animate-in fade-in duration-200">
                    {section.title}
                  </div>
                ) : (
                  sIdx > 0 && <div className="w-8 h-px bg-slate-200 dark:bg-[#1a202c] mx-auto my-2" />
                )}

                {/* Items in section */}
                <div className="space-y-1.5">
                  {section.items.map((item) => {
                    const Icon = item.icon;
                    if (item.to === '#ask-skillex') {
                      return (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => {
                            onCloseMobile();
                            window.dispatchEvent(new Event('open-skillex-assistant'));
                          }}
                          className={`flex items-center ${
                            isExpanded
                              ? 'w-full gap-3.5 px-3.5 py-2.5 sm:py-3 justify-start'
                              : 'justify-center w-12 h-12 mx-auto'
                          } rounded-xl text-sm transition-all font-bold group select-none text-zinc-700 dark:text-zinc-300 hover:text-zinc-950 dark:hover:text-white hover:bg-zinc-200/80 dark:hover:bg-[#17171a] border border-transparent`}
                          title={!isExpanded ? item.label : undefined}
                        >
                          <Icon className="w-5 h-5 shrink-0 text-zinc-600 dark:text-zinc-400 group-hover:text-zinc-950 dark:group-hover:text-white transition-colors" />
                          {isExpanded && (
                            <span className="truncate whitespace-nowrap text-sm font-bold animate-in fade-in duration-200">
                              {item.label}
                            </span>
                          )}
                        </button>
                      );
                    }
                    return (
                      <NavLink
                        key={item.to}
                        to={item.to}
                        end={item.to === '/'}
                        onClick={onCloseMobile}
                        className={({ isActive }) =>
                          `flex items-center ${
                            isExpanded
                              ? 'gap-3.5 px-3.5 py-2.5 sm:py-3 justify-start'
                              : 'justify-center w-12 h-12 mx-auto'
                          } rounded-xl text-sm transition-all font-bold group select-none ${
                            isActive
                              ? 'bg-zinc-900 dark:bg-[#1f1f23] text-white font-semibold border border-zinc-800 dark:border-[#2e2e34]'
                              : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white hover:bg-zinc-100 dark:hover:bg-[#17171a] border border-transparent'
                          }`
                        }
                        title={!isExpanded ? item.label : undefined}
                      >
                        {({ isActive }) => (
                          <>
                            <Icon
                              className={`w-5 h-5 shrink-0 transition-colors ${
                                isActive ? 'text-white' : 'text-zinc-500 dark:text-zinc-400 group-hover:text-zinc-900 dark:group-hover:text-zinc-200'
                              }`}
                            />
                            {isExpanded && (
                              <span className="truncate whitespace-nowrap text-sm font-bold animate-in fade-in duration-200">
                                {item.label}
                              </span>
                            )}
                          </>
                        )}
                      </NavLink>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>
        </div>

        {/* Bottom Section: Placement Readiness Score, Theme Switcher & Profile Card */}
        <div className="p-3 border-t border-[#c8ccd6] dark:border-[#222226] space-y-2.5 bg-[#e4e6eb] dark:bg-[#0b0b0d] shrink-0">
          {/* Placement Readiness Score Widget */}
          {isExpanded ? (
            <div
              onClick={() => {
                onCloseMobile();
                setShowReadinessModal(true);
              }}
              className="flex items-center justify-between p-3 rounded-2xl bg-white dark:bg-[#12151c] border border-emerald-200 dark:border-emerald-500/30 hover:border-emerald-400 dark:hover:border-emerald-500/60 transition-all cursor-pointer group shadow-sm animate-in fade-in duration-200"
              title="Click to view detailed Placement Readiness breakdown"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative w-9 h-9 rounded-full bg-emerald-500/10 border-2 border-emerald-500/40 flex items-center justify-center text-xs font-black text-emerald-600 dark:text-emerald-400 shrink-0 group-hover:scale-105 transition-transform">
                  85
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[10px] font-black text-emerald-600 dark:text-emerald-400 tracking-wider flex items-center gap-1 uppercase whitespace-nowrap">
                    <span>PLACEMENT READINESS</span>
                  </span>
                  <span className="text-sm font-black text-slate-900 dark:text-white flex items-center gap-1">
                    85% <span className="text-xs text-slate-500 dark:text-slate-400 font-normal">/ 100</span>
                  </span>
                </div>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[10px] font-black shrink-0 border border-emerald-500/30">
                Ready
              </span>
            </div>
          ) : (
            <div className="flex justify-center">
              <button
                onClick={() => setShowReadinessModal(true)}
                className="w-12 h-12 rounded-full bg-emerald-500/10 border-2 border-emerald-500/40 flex items-center justify-center text-xs font-black text-emerald-600 dark:text-emerald-400 hover:scale-105 transition-transform shadow-sm"
                title="Placement Readiness: 85/100"
              >
                85
              </button>
            </div>
          )}

          {/* Light / Dark Mode Pill Toggle */}
          {isExpanded ? (
            <div className="p-1 rounded-xl bg-slate-200/70 dark:bg-[#12151c] border border-slate-200 dark:border-[#1e2330] flex items-center justify-between text-xs animate-in fade-in duration-200">
              <button
                onClick={() => theme === 'dark' && toggleTheme()}
                className={`flex-1 py-1.5 px-3 rounded-lg font-bold flex items-center justify-center gap-2 transition-all text-xs ${
                  theme === 'light'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Sun className={`w-4 h-4 ${theme === 'light' ? 'text-amber-500' : ''}`} />
                <span>Light</span>
              </button>
              <button
                onClick={() => theme === 'light' && toggleTheme()}
                className={`flex-1 py-1.5 px-3 rounded-lg font-bold flex items-center justify-center gap-2 transition-all text-xs ${
                  theme === 'dark'
                    ? 'bg-[#000000] text-white shadow-sm border border-slate-700'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                <Moon className="w-4 h-4 text-sky-400" />
                <span>Dark</span>
              </button>
            </div>
          ) : (
            <div className="flex justify-center">
              <button
                onClick={toggleTheme}
                className="w-12 h-12 rounded-xl bg-white dark:bg-[#12151c] hover:bg-slate-100 dark:hover:bg-[#1a202c] border border-slate-200 dark:border-[#1e2330] flex items-center justify-center text-amber-500 dark:text-sky-400 hover:scale-105 transition-transform shadow-sm"
                title={`Switch to ${theme === 'dark' ? 'Light' : 'Dark'} Mode`}
              >
                {theme === 'dark' ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
              </button>
            </div>
          )}

          {/* Student Profile User Bar */}
          {isExpanded ? (
            <div className="pt-1 flex items-center justify-between gap-2.5 animate-in fade-in duration-200">
              <div className="flex items-center gap-3 min-w-0">
                {user?.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.fullName || 'Student'}
                    className="w-10 h-10 rounded-full object-cover shrink-0 border border-blue-500/40"
                  />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center text-sm font-bold shrink-0 border border-blue-400/30">
                    {initials}
                  </div>
                )}
                <div className="flex flex-col min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-black text-slate-900 dark:text-slate-100 uppercase truncate whitespace-nowrap">
                      {user?.fullName || 'PRAJWAL'}
                    </span>
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 fill-emerald-500/20" />
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 truncate whitespace-nowrap">
                    {user?.email || 'student@skillportal.com'}
                  </span>
                </div>
              </div>

              <button
                onClick={() => {
                  onCloseMobile();
                  handleLogout();
                }}
                className="p-2 text-slate-500 dark:text-slate-400 hover:text-rose-500 hover:bg-slate-200/70 dark:hover:bg-[#1a1f2c] rounded-xl transition-colors shrink-0"
                title="Sign Out"
              >
                <LogOut className="w-4.5 h-4.5" />
              </button>
            </div>
          ) : (
            <div className="flex justify-center">
              <button
                onClick={() => navigate('/profile')}
                className="w-12 h-12 rounded-full bg-blue-600 hover:ring-2 hover:ring-blue-400 text-white flex items-center justify-center text-sm font-bold shrink-0 transition-all hover:scale-105 border border-blue-400/30 overflow-hidden"
                title={user?.fullName || 'Profile'}
              >
                {user?.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.fullName || 'Student'} className="w-full h-full object-cover" />
                ) : (
                  initials
                )}
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* Official Student QR Identity Modal */}
      <StudentQrModal isOpen={showQrModal} onClose={() => setShowQrModal(false)} />

      {/* Student Notification Center Drawer */}
      <StudentNotificationCenter
        isOpen={showNotificationsModal}
        onClose={() => {
          setShowNotificationsModal(false);
          fetchUnreadCount();
        }}
        onRefreshUnreadCount={fetchUnreadCount}
      />

      {/* Placement Readiness Score Breakdown Modal */}
      {showReadinessModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={() => setShowReadinessModal(false)}
        >
          <div
            className="bg-[#0e1118] border border-[#1f2430] w-full max-w-md rounded-3xl p-6 space-y-5 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-[#1f2430]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                  <Award className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white">Placement Readiness Score</h3>
                  <p className="text-[11px] text-slate-400">Official Campus & Off-Campus Hiring Index</p>
                </div>
              </div>
              <button
                onClick={() => setShowReadinessModal(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-[#181c26]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Big Score Gauge Card */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-emerald-950/30 via-[#12151c] to-[#12151c] border border-emerald-500/30 flex items-center justify-between">
              <div>
                <div className="text-3xl font-black text-emerald-400 flex items-baseline gap-1">
                  85 <span className="text-sm font-semibold text-slate-400">/ 100</span>
                </div>
                <div className="text-xs font-bold text-slate-200 mt-0.5">
                  Tier-1 Placement Ready ⭐
                </div>
                <p className="text-[11px] text-slate-400 mt-1 max-w-[200px]">
                  Eligible for top product company drives & interview shortlists.
                </p>
              </div>
              <div className="w-16 h-16 rounded-full bg-emerald-500/10 border-4 border-emerald-500/50 flex flex-col items-center justify-center shadow-lg shadow-emerald-950/40">
                <span className="text-base font-black text-emerald-400">85%</span>
                <span className="text-[8px] font-bold text-slate-400">INDEX</span>
              </div>
            </div>

            {/* Score Breakdown Factors */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                Evaluation Factors & Weights
              </h4>

              {/* Attendance */}
              <div className="p-3 rounded-xl bg-[#131620] border border-[#1f2430] space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                    <span>📅</span> Lecture & Live Class Attendance
                  </span>
                  <span className="font-black text-emerald-400">92%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500 rounded-full" style={{ width: '92%' }} />
                </div>
                <span className="text-[10px] text-slate-500">Weight: 35% • Consistent daily attendance</span>
              </div>

              {/* Coding & Assignments */}
              <div className="p-3 rounded-xl bg-[#131620] border border-[#1f2430] space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                    <span>💻</span> Coding Labs & Assignments
                  </span>
                  <span className="font-black text-sky-400">84%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-sky-500 rounded-full" style={{ width: '84%' }} />
                </div>
                <span className="text-[10px] text-slate-500">Weight: 35% • High test case pass rate</span>
              </div>

              {/* Assessments */}
              <div className="p-3 rounded-xl bg-[#131620] border border-[#1f2430] space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-300 font-semibold flex items-center gap-1.5">
                    <span>📝</span> Assessments & MCQ Quizzes
                  </span>
                  <span className="font-black text-purple-400">78%</span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-purple-500 rounded-full" style={{ width: '78%' }} />
                </div>
                <span className="text-[10px] text-slate-500">Weight: 30% • Above batch benchmark</span>
              </div>
            </div>

            {/* Recruiter Badge */}
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Student profile is actively tagged as <strong>Placement Ready</strong> for 2026 hiring recruiters.</span>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

