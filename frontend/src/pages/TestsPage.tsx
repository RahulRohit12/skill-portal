import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileSpreadsheet,
  Clock,
  Award,
  AlertCircle,
  Play,
  CheckCircle2,
  HelpCircle,
  ShieldAlert,
  ArrowRight
} from 'lucide-react';
import api from '../api/client';
import { TestSummary } from '../types';
import { LoadingSpinner } from '../components/common/LoadingSpinner';

export const TestsPage: React.FC = () => {
  const [tests, setTests] = useState<TestSummary[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/tests')
      .then((res) => setTests(res.data.data))
      .catch((err) => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner fullPage message="Loading assessments & examinations..." />;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      <div>
        <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-slate-900 dark:text-white flex items-center gap-2.5">
          <FileSpreadsheet className="w-6 h-6 text-blue-600 dark:text-sky-400" />
          Assessments & Timed Tests
        </h1>
        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
          Timed examinations with coding problems, MCQs, and automated grading.
        </p>
      </div>

      {/* Tests Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {tests.map((t) => {
          const isFinished = t.attemptStatus === 'EVALUATED' || t.attemptStatus === 'AUTO_SUBMITTED' || t.attemptStatus === 'SUBMITTED';
          const inProgress = t.attemptStatus === 'IN_PROGRESS';

          return (
            <div
              key={t.id}
              className="p-6 rounded-2xl bg-white dark:bg-[#111113] border border-slate-200 dark:border-[#1f1f24] hover:border-blue-500/40 dark:hover:border-[#2c2c34] flex flex-col justify-between transition-all"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-blue-500/10 text-blue-600 dark:text-sky-400 border border-blue-500/20">
                    {t.durationMinutes} min
                  </span>
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    Pass: {t.passingPercentage}%
                  </span>
                </div>

                <h3 className="font-semibold text-base text-slate-900 dark:text-white">
                  {t.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">
                  {t.description}
                </p>

                <div className="mt-4 p-3.5 rounded-xl bg-slate-50 dark:bg-[#16161a] border border-slate-200 dark:border-[#24242b] space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Total Marks</span>
                    <strong className="text-slate-900 dark:text-white">{t.totalMarks}</strong>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-500 dark:text-slate-400">Status</span>
                    <strong
                      className={`font-semibold ${
                        isFinished
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : inProgress
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {t.attemptStatus || 'Not Attempted'}
                    </strong>
                  </div>

                  {isFinished && t.score !== null && (
                    <div className="flex items-center justify-between pt-1.5 border-t border-slate-200 dark:border-[#24242b]">
                      <span className="text-slate-500 dark:text-slate-400">Final Score</span>
                      <strong className="text-blue-600 dark:text-sky-400 font-semibold">
                        {t.score} / {t.totalMarks} ({t.percentage}%)
                      </strong>
                    </div>
                  )}
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-200 dark:border-[#1f1f24] flex items-center justify-end">
                {isFinished && t.attemptId ? (
                  <Link
                    to={`/tests/${t.id}/result/${t.attemptId}`}
                    className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-[#16161a] hover:bg-slate-200 dark:hover:bg-[#1c1c22] border border-slate-200 dark:border-[#24242b] text-slate-800 dark:text-slate-200 font-medium text-xs transition-colors flex items-center gap-1.5"
                  >
                    <span>Performance Review</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                ) : (
                  <Link
                    to={`/tests/${t.id}/workspace`}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs transition-colors flex items-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>{inProgress ? 'Resume Test' : 'Start Test'}</span>
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

