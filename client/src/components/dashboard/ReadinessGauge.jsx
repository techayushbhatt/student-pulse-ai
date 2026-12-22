import React from 'react';
import { Sparkles, CheckCircle2, AlertCircle, Clock } from 'lucide-react';

export const ReadinessGauge = ({ score = 0, level = 'Beginning Preparation', breakdown = {} }) => {
  const normalizedScore = Math.min(100, Math.max(0, score));
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (normalizedScore / 100) * circumference;

  let colorClass = 'text-amber-500';
  let bgClass = 'bg-amber-50 text-amber-700 border-amber-200';
  if (normalizedScore >= 80) {
    colorClass = 'text-accent-500';
    bgClass = 'bg-accent-50 text-accent-700 border-accent-200';
  } else if (normalizedScore >= 50) {
    colorClass = 'text-brand-500';
    bgClass = 'bg-brand-50 text-brand-700 border-brand-200';
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm min-w-0">
      <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
        <div className="min-w-0">
          <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-brand-600 shrink-0" />
            <span>Career Readiness Index</span>
          </h3>
          <p className="text-[11px] text-slate-500">Explainable multi-factor scoring model</p>
        </div>
        <span className={`text-[10px] uppercase font-extrabold px-2.5 py-0.5 rounded-full border whitespace-nowrap shrink-0 ${bgClass}`}>
          {level}
        </span>
      </div>

      <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row items-center gap-5 justify-between py-2">
        {/* Circular SVG Gauge */}
        <div className="relative w-32 h-32 sm:w-36 sm:h-36 flex items-center justify-center shrink-0">
          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 160 160">
            {/* Background Track */}
            <circle
              cx="80"
              cy="80"
              r={radius}
              stroke="currentColor"
              strokeWidth="12"
              fill="transparent"
              className="text-slate-100"
            />
            {/* Progress Stroke */}
            <circle
              cx="80"
              cy="80"
              r={radius}
              stroke="currentColor"
              strokeWidth="12"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              fill="transparent"
              className={`${colorClass} transition-all duration-1000 ease-out`}
            />
          </svg>
          <div className="absolute flex flex-col items-center justify-center text-center">
            <span className="text-3xl font-extrabold text-slate-900 tracking-tight leading-none">
              {normalizedScore}%
            </span>
            <span className="text-[10px] text-slate-400 font-semibold uppercase mt-1">Readiness</span>
          </div>
        </div>

        {/* Explainable Factor Breakdown */}
        <div className="space-y-3 w-full flex-1 min-w-0">
          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span className="text-slate-600 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-brand-600" />
                Proficiency Match (40%)
              </span>
              <span className="text-slate-800 font-bold">{breakdown.proficiencyMatch || 0}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
              <div
                className="bg-brand-600 h-2 rounded-full transition-all duration-500"
                style={{ width: `${breakdown.proficiencyMatch || 0}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span className="text-slate-600 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 text-accent-600" />
                Skill Coverage (35%)
              </span>
              <span className="text-slate-800 font-bold">{breakdown.skillCoverage || 0}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
              <div
                className="bg-accent-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${breakdown.skillCoverage || 0}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span className="text-slate-600 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-amber-500" />
                Roadmap Progress (25%)
              </span>
              <span className="text-slate-800 font-bold">{breakdown.roadmapProgress || 0}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
              <div
                className="bg-amber-500 h-2 rounded-full transition-all duration-500"
                style={{ width: `${breakdown.roadmapProgress || 0}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
