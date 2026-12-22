import React from 'react';
import { Link } from 'react-router-dom';
import { Award, ArrowRight } from 'lucide-react';

export const SkillBreakdownChart = ({ gaps = [], targetCareerTitle = '' }) => {
  if (!gaps || gaps.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm text-center py-8">
        <p className="text-xs text-slate-500">Select a career path to view skill requirements and gap analysis.</p>
        <Link to="/careers" className="mt-3 inline-flex items-center text-xs font-bold text-brand-600 hover:text-brand-700">
          Browse Career Goals <ArrowRight className="w-3.5 h-3.5 ml-1" />
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
            <Award className="w-4 h-4 text-accent-600" />
            Skill Gap Breakdown ({targetCareerTitle})
          </h3>
          <p className="text-[11px] text-slate-500">Current Assessed Score vs Required Industry Benchmark</p>
        </div>
        <Link to="/gap-analysis" className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1">
          Full Analysis <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="space-y-3.5">
        {gaps.slice(0, 6).map((gap) => {
          const current = gap.currentScore || 0;
          const required = gap.requiredScore || 70;
          const status = gap.status; // 'strong', 'partial', 'missing'

          let statusBadge = (
            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
              Missing
            </span>
          );

          if (status === 'strong') {
            statusBadge = (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-accent-50 text-accent-700 border border-accent-200">
                Meets Goal
              </span>
            );
          } else if (status === 'partial') {
            statusBadge = (
              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200">
                Gap: {gap.gapScore}%
              </span>
            );
          }

          return (
            <div key={gap.skillName} className="p-2.5 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-100 transition-colors">
              <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs font-semibold mb-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-slate-800 font-bold">{gap.skillName}</span>
                  {statusBadge}
                </div>
                <div className="text-[11px] text-slate-500">
                  <span className="font-bold text-slate-800">{current}%</span> / {required}% target
                </div>
              </div>

              {/* Stacked comparison bar */}
              <div className="relative w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                {/* Target benchmark indicator line */}
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-slate-400 z-10"
                  style={{ left: `${required}%` }}
                  title={`Target: ${required}%`}
                />
                {/* Current progress */}
                <div
                  className={`h-full rounded-full transition-all duration-500 ${
                    status === 'strong'
                      ? 'bg-accent-500'
                      : status === 'partial'
                      ? 'bg-amber-500'
                      : 'bg-slate-300'
                  }`}
                  style={{ width: `${current}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
