import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bell,
  CheckCheck,
  Megaphone,
  FileText,
  FileCheck2,
  BookOpen,
  AlertCircle,
  ExternalLink,
  Clock,
  Search,
  Filter,
  ArrowRight,
  CheckCircle2,
  Trash2,
  Sparkles
} from 'lucide-react';
import api from '../api/client';
import { NotificationItem } from '../components/notification/StudentNotificationCenter';

export const NotificationsPage: React.FC = () => {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState<'ALL' | 'UNREAD' | 'ANNOUNCEMENT' | 'ACADEMIC'>('ALL');
  const [markingAll, setMarkingAll] = useState(false);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await api.get('/notifications');
      const rawList = res.data?.data?.notifications || (Array.isArray(res.data?.data) ? res.data.data : []);
      const normalized = rawList.map((n: any) => ({
        ...n,
        read: Boolean(n.read ?? n.isRead),
      }));
      setNotifications(normalized);
    } catch (err) {
      console.warn('Failed to load notifications page:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const onRefresh = () => fetchNotifications();
    window.addEventListener('refresh-notifications', onRefresh);
    return () => window.removeEventListener('refresh-notifications', onRefresh);
  }, []);

  const markSingleAsRead = async (id: number) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read: true } : n))
      );
      window.dispatchEvent(new Event('refresh-notifications'));
    } catch (err) {
      console.warn('Failed to mark read:', err);
    }
  };

  const markAllAsRead = async () => {
    setMarkingAll(true);
    try {
      await api.post('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      window.dispatchEvent(new Event('refresh-notifications'));
    } catch (err) {
      console.warn('Failed to mark all as read:', err);
    } finally {
      setMarkingAll(false);
    }
  };

  const filteredList = notifications.filter((item) => {
    if (filterType === 'UNREAD' && item.read) return false;
    if (filterType === 'ANNOUNCEMENT') {
      const t = (item.type || '').toUpperCase();
      if (t !== 'ANNOUNCEMENT' && t !== 'BROADCAST' && t !== 'ALERT') return false;
    }
    if (filterType === 'ACADEMIC') {
      const t = (item.type || '').toUpperCase();
      if (t !== 'ASSIGNMENT' && t !== 'TEST' && t !== 'COURSE') return false;
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = item.title?.toLowerCase().includes(q);
      const matchMsg = item.message?.toLowerCase().includes(q);
      if (!matchTitle && !matchMsg) return false;
    }
    return true;
  });

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-5 max-w-5xl mx-auto pb-12">
      {/* Top Banner Header */}
      <div className="p-6 rounded-2xl bg-white dark:bg-[#111113] border border-slate-200 dark:border-[#1f1f24] relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-600 flex items-center justify-center text-white shrink-0">
              <Bell className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white tracking-tight">
                  Notifications
                </h1>
                {unreadCount > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-500 text-white text-xs font-semibold">
                    {unreadCount} Unread
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5 max-w-xl">
                Official announcements, batch broadcasts, and assignment deadlines.
              </p>
            </div>
          </div>

          {unreadCount > 0 && (
            <button
              onClick={markAllAsRead}
              disabled={markingAll}
              className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-[#16161a] hover:bg-slate-200 dark:hover:bg-[#1c1c22] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-[#24242b] text-xs font-medium transition-colors flex items-center gap-2 shrink-0 self-start sm:self-auto"
            >
              <CheckCheck className="w-4 h-4 text-blue-600 dark:text-sky-400" />
              <span>Mark All Read</span>
            </button>
          )}
        </div>
      </div>

      {/* Toolbar: Search & Filter Tabs */}
      <div className="p-3.5 rounded-2xl bg-white dark:bg-[#111113] border border-slate-200 dark:border-[#1f1f24] flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notifications..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-50 dark:bg-[#16161a] border border-slate-200 dark:border-[#24242b] focus:border-blue-500 text-slate-900 dark:text-slate-100 text-xs outline-none transition-colors placeholder:text-slate-400"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 self-start sm:self-auto overflow-x-auto w-full sm:w-auto">
          {[
            { id: 'ALL', label: 'All' },
            { id: 'UNREAD', label: `Unread (${unreadCount})` },
            { id: 'ANNOUNCEMENT', label: 'Broadcasts' },
            { id: 'ACADEMIC', label: 'Academic' }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterType(tab.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors whitespace-nowrap ${
                filterType === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#16161a]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Notifications List */}
      <div className="space-y-3">
        {loading && notifications.length === 0 ? (
          <div className="py-24 text-center space-y-3 bg-white dark:bg-[#111113] rounded-2xl border border-slate-200 dark:border-[#1f1f24]">
            <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-slate-500 dark:text-slate-400">Loading notifications...</p>
          </div>
        ) : filteredList.length === 0 ? (
          <div className="py-20 text-center space-y-3 bg-white dark:bg-[#111113] rounded-2xl border border-slate-200 dark:border-[#1f1f24] p-6">
            <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-[#16161a] border border-slate-200 dark:border-[#24242b] flex items-center justify-center text-slate-400 mx-auto">
              <Bell className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">No Notifications Found</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
              {searchQuery
                ? `No notifications matching "${searchQuery}".`
                : 'Your inbox is clean. Updates from faculty and admins appear here.'}
            </p>
          </div>
        ) : (
          filteredList.map((item) => (
            <div
              key={item.id}
              className={`p-5 rounded-2xl border transition-all duration-200 relative ${
                !item.read
                  ? 'bg-blue-50/60 dark:bg-[#121927] border-blue-200 dark:border-blue-500/35'
                  : 'bg-white dark:bg-[#111113] border-slate-200 dark:border-[#1f1f24] hover:border-slate-300 dark:hover:border-[#2c2c34]'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-[#16161a] border border-slate-200 dark:border-[#24242b] flex items-center justify-center shrink-0">
                    {item.type === 'ALERT' ? (
                      <AlertCircle className="w-5 h-5 text-rose-500" />
                    ) : item.type === 'ASSIGNMENT' ? (
                      <FileText className="w-5 h-5 text-blue-600 dark:text-sky-400" />
                    ) : item.type === 'TEST' ? (
                      <FileCheck2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                    ) : (
                      <Megaphone className="w-5 h-5 text-blue-600 dark:text-sky-400" />
                    )}
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-[#18181c] text-slate-700 dark:text-slate-300 text-[10px] font-semibold border border-slate-200 dark:border-[#24242b] uppercase">
                        {item.type || 'NOTICE'}
                      </span>
                      {!item.read && (
                        <span className="px-2 py-0.5 rounded-md bg-blue-600 text-white text-[10px] font-semibold">
                          NEW
                        </span>
                      )}
                      <span className="text-[11px] text-slate-500 font-medium flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {new Date(item.createdAt).toLocaleString([], {
                          month: 'short',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>

                    <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line max-w-3xl">
                      {item.message}
                    </p>
                  </div>
                </div>

                {/* Right Actions */}
                <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                  {item.linkUrl && (
                    <button
                      onClick={() => {
                        if (item.linkUrl?.startsWith('http')) {
                          window.open(item.linkUrl, '_blank');
                        } else if (item.linkUrl) {
                          navigate(item.linkUrl);
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium flex items-center gap-1.5 transition-colors"
                    >
                      <span>Open</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}

                  {!item.read && (
                    <button
                      onClick={() => markSingleAsRead(item.id)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#16161a] hover:bg-slate-200 dark:hover:bg-[#1c1c22] text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-[#24242b] text-xs font-medium flex items-center gap-1.5 transition-colors"
                      title="Mark as read"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                      <span>Mark Read</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
