import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Code2,
  BookOpen,
  ArrowRight,
  Trash2
} from 'lucide-react';
import api from '../api/client';
import { BookmarkItem } from '../types';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

export const BookmarksPage: React.FC = () => {
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadBookmarks = () => {
    api.get('/bookmarks')
      .then((res) => setBookmarks(res.data.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBookmarks();
  }, []);

  const removeBookmark = async (id: number) => {
    try {
      await api.delete(`/bookmarks/${id}`);
      setBookmarks((prev) => prev.filter((b: any) => b.id !== id));
    } catch (e) {}
  };

  if (loading) return <LoadingSpinner fullPage message="Loading your personal bookmarks library..." />;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div>
        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5">
          <Bookmark className="w-6 h-6 text-blue-600 dark:text-sky-400" />
          Saved Bookmarks
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
          Quick revision list of saved problems, MCQs, and topic notes.
        </p>
      </div>

      {bookmarks.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-white dark:bg-[#111113] border border-slate-200 dark:border-[#1f1f24]">
          <Bookmark className="w-10 h-10 text-slate-400 dark:text-slate-600 mx-auto mb-3" />
          <h3 className="font-semibold text-sm text-slate-900 dark:text-white">
            No Bookmarks Saved Yet
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Bookmark any coding problem or lecture note to review it quickly here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {bookmarks.map((b: any) => (
            <div
              key={b.id}
              className="p-5 rounded-2xl bg-white dark:bg-[#111113] border border-slate-200 dark:border-[#1f1f24] hover:border-blue-500/40 dark:hover:border-[#2c2c34] flex items-center justify-between gap-4 transition-all"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/25 flex items-center justify-center shrink-0">
                  <Bookmark className="w-5 h-5 fill-current" />
                </div>
                <div className="min-w-0">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {b.targetType || b.itemType}
                  </span>
                  <h3 className="font-semibold text-xs sm:text-sm text-slate-900 dark:text-white truncate">
                    {b.title}
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {b.description || b.subtitle}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => removeBookmark(b.id)}
                  className="p-2 text-slate-400 hover:text-rose-500 hover:bg-slate-100 dark:hover:bg-[#16161a] rounded-lg transition-colors"
                  title="Remove bookmark"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <Link
                  to={b.linkUrl}
                  className="px-3.5 py-1.5 rounded-lg bg-slate-100 dark:bg-[#16161a] hover:bg-blue-600 hover:text-white border border-slate-200 dark:border-[#24242b] text-slate-700 dark:text-slate-200 font-medium text-xs transition-colors flex items-center gap-1"
                >
                  <span>Open</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

