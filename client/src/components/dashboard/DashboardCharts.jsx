import React from 'react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { BarChart3, PieChart as PieIcon, Activity, Compass } from 'lucide-react';

const STATUS_COLORS = ['#10b981', '#f59e0b', '#cbd5e1'];

export const DashboardCharts = ({
  gaps = [],
  skillGapsSummary = null,
  assessmentTrend = [],
  targetCareerTitle = '',
}) => {
  const barData = gaps.map((g) => ({
    skill: g.skillName.length > 12 ? g.skillName.slice(0, 11) + '…' : g.skillName,
    fullSkill: g.skillName,
    YourScore: g.currentScore || 0,
    Benchmark: g.requiredScore || 70,
  }));

  const radarData = gaps.slice(0, 7).map((g) => ({
    subject: g.skillName.length > 11 ? g.skillName.slice(0, 10) + '.' : g.skillName,
    Student: g.currentScore || 0,
    Target: g.requiredScore || 70,
  }));

  const pieData = skillGapsSummary
    ? [
        { name: 'Strong (Goal Met)', value: skillGapsSummary.strongCount || 0 },
        { name: 'Partial Gap', value: skillGapsSummary.partialCount || 0 },
        { name: 'Missing / Unassessed', value: skillGapsSummary.missingCount || 0 },
      ].filter((d) => d.value > 0)
    : [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* 1. Bar Chart: Skill Score vs Target Benchmark */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-sm min-w-0">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
              <BarChart3 className="w-4 h-4 text-brand-600" />
              Skill Proficiency vs Industry Benchmark
            </h3>
            <p className="text-[11px] text-slate-500">
              {targetCareerTitle !== 'Not Selected'
                ? `Comparing your scores against ${targetCareerTitle} targets`
                : 'Select a target career to visualize benchmarks'}
            </p>
          </div>
        </div>

        {barData.length > 0 ? (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData} margin={{ top: 8, right: 8, left: -18, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="skill" tick={{ fontSize: 10, fill: '#64748b' }} interval={0} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: '12px',
                    border: '1px solid #e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="YourScore" name="Your Score %" fill="#0284c7" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Benchmark" name="Required %" fill="#cbd5e1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-56 flex items-center justify-center text-xs text-slate-400">
            Select a career goal & take assessments to generate your comparison graph.
          </div>
        )}
      </div>

      {/* 2. Radar Chart: Competency Footprint */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-sm min-w-0">
        <div className="mb-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
            <Compass className="w-4 h-4 text-accent-600" />
            Role Competency Radar
          </h3>
          <p className="text-[11px] text-slate-500">
            Multi-skill coverage shape against industry expectations
          </p>
        </div>

        {radarData.length >= 3 ? (
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="72%" data={radarData}>
                <PolarGrid stroke="#e2e8f0" />
                <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: '#475569' }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fontSize: 9, fill: '#94a3b8' }} />
                <Radar
                  name="Target"
                  dataKey="Target"
                  stroke="#94a3b8"
                  fill="#cbd5e1"
                  fillOpacity={0.28}
                />
                <Radar
                  name="Your Profile"
                  dataKey="Student"
                  stroke="#059669"
                  fill="#10b981"
                  fillOpacity={0.45}
                />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-56 flex items-center justify-center text-xs text-slate-400">
            Radar chart unlocks once a target career with 3+ skills is selected.
          </div>
        )}
      </div>

      {/* 3. Area Chart: Assessment Score Progression Over Time */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-sm min-w-0">
        <div className="mb-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
            <Activity className="w-4 h-4 text-brand-600" />
            Assessment Performance Trend
          </h3>
          <p className="text-[11px] text-slate-500">
            Historical scores across your completed skill evaluations
          </p>
        </div>

        {assessmentTrend.length > 0 ? (
          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={assessmentTrend} margin={{ top: 8, right: 12, left: -18, bottom: 5 }}>
                <defs>
                  <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0284c7" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#0284c7" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="attemptLabel" tick={{ fontSize: 10, fill: '#64748b' }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip
                  formatter={(value) => [`${value}%`, 'Score']}
                  contentStyle={{ borderRadius: '12px', fontSize: '12px' }}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="#0284c7"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#scoreGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-56 flex items-center justify-center text-xs text-slate-400">
            Complete your first MCQ skill assessment to see score progression.
          </div>
        )}
      </div>

      {/* 4. Donut Chart: Skill Readiness Distribution */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 sm:p-5 shadow-sm min-w-0">
        <div className="mb-4">
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
            <PieIcon className="w-4 h-4 text-amber-500" />
            Skill Gap Distribution
          </h3>
          <p className="text-[11px] text-slate-500">
            Breakdown of Strong, Partial, and Missing career requirements
          </p>
        </div>

        {pieData.length > 0 ? (
          <div className="h-56 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={48}
                  outerRadius={78}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((entry, idx) => {
                    const colorIdx =
                      entry.name.includes('Strong') ? 0 : entry.name.includes('Partial') ? 1 : 2;
                    return <Cell key={entry.name} fill={STATUS_COLORS[colorIdx]} />;
                  })}
                </Pie>
                <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-56 flex items-center justify-center text-xs text-slate-400">
            No gap breakdown available yet. Choose a career goal first.
          </div>
        )}
      </div>
    </div>
  );
};
