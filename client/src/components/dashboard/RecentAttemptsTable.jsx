import React from 'react';
import { Link } from 'react-router-dom';
import { History, Eye, ArrowRight } from 'lucide-react';

export const RecentAttemptsTable = ({ attempts = [] }) => {
  if (!attempts || attempts.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm text-center py-6">
        <p className="text-xs text-slate-500">No assessment attempts recorded yet.</p>
        <Link
          to="/assessments"
          className="mt-3 inline-flex items-center text-xs font-bold text-brand-600 hover:text-brand-700"
        >
          Take your first technical assessment <ArrowRight className="w-3.5 h-3.5 ml-1" />
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
            <History className="w-4 h-4 text-brand-600" />
            Recent Assessment History
          </h3>
          <p className="text-[11px] text-slate-500">Validated performance records saved in MongoDB</p>
        </div>
        <Link to="/assessments" className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1">
          Take Assessment <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[480px] text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <th className="py-2.5 px-3">Skill</th>
              <th className="py-2.5 px-3">Score</th>
              <th className="py-2.5 px-3">Proficiency</th>
              <th className="py-2.5 px-3">Date</th>
              <th className="py-2.5 px-3 text-right">Review</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {attempts.map((att) => {
              const dateStr = att.createdAt ? new Date(att.createdAt).toLocaleDateString() : 'Recent';
              const isHigh = (att.scorePercentage || 0) >= 70;

              return (
                <tr key={att._id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-2.5 px-3 font-bold text-slate-800">{att.skill}</td>
                  <td className="py-2.5 px-3">
                    <span className={`font-bold ${isHigh ? 'text-accent-600' : 'text-slate-700'}`}>
                      {att.scorePercentage}%
                    </span>
                    <span className="text-[10px] text-slate-400 ml-1">
                      ({att.correctCount}/{att.totalQuestions})
                    </span>
                  </td>
                  <td className="py-2.5 px-3">
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                        isHigh
                          ? 'bg-accent-50 text-accent-700 border-accent-200'
                          : 'bg-brand-50 text-brand-700 border-brand-200'
                      }`}
                    >
                      {att.proficiencyLevel}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-500 text-[11px]">{dateStr}</td>
                  <td className="py-2.5 px-3 text-right">
                    <Link
                      to={`/assessments/results/${att._id}`}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-600 hover:text-brand-800 bg-brand-50 px-2 py-1 rounded-lg border border-brand-100 hover:bg-brand-100 transition-colors"
                    >
                      <Eye className="w-3 h-3" />
                      View
                    </Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
