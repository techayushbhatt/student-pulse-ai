import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { dashboardService } from '../services/api';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  Calculator,
  RotateCcw,
  Sparkles,
  CheckCircle2,
  Clock,
  Target,
  ArrowRight,
  Sliders,
} from 'lucide-react';

export const ReadinessCalculator = () => {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  // Interactive What-If Calculator State
  const [simulatedSkills, setSimulatedSkills] = useState([]);
  const [roadmapPct, setRoadmapPct] = useState(0);
  const [weeklyHours, setWeeklyHours] = useState(10);
  const [mockInterviewScore, setMockInterviewScore] = useState(0);

  const loadBaseline = async () => {
    try {
      setLoading(true);
      const res = await dashboardService.getOverview();
      if (res.data.success) {
        const d = res.data.data;
        setOverview(d);

        const gaps = d.skillGaps?.gaps || [];
        if (gaps.length > 0) {
          setSimulatedSkills(
            gaps.map((g) => ({
              skillName: g.skillName,
              score: g.currentScore || 0,
              requiredScore: g.requiredScore || 70,
              weight: g.weight || 4,
              isMandatory: g.isMandatory !== false,
            }))
          );
        } else {
          // Default starter skills if student hasn't picked a career yet
          setSimulatedSkills([
            { skillName: 'JavaScript', score: 0, requiredScore: 75, weight: 5, isMandatory: true },
            { skillName: 'React', score: 0, requiredScore: 70, weight: 5, isMandatory: true },
            { skillName: 'SQL', score: 0, requiredScore: 70, weight: 4, isMandatory: true },
            { skillName: 'Data Structures', score: 0, requiredScore: 65, weight: 4, isMandatory: true },
            { skillName: 'Problem Solving', score: 0, requiredScore: 65, weight: 3, isMandatory: true },
          ]);
        }

        setRoadmapPct(d.roadmap?.progressPercentage || 0);
        setWeeklyHours(d.profile?.preferredStudyHoursPerWeek || 10);
        setMockInterviewScore(d.mockInterviews?.latestScore || 0);
      }
    } catch (err) {
      console.error('Failed to load calculator baseline:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBaseline();
  }, []);

  const handleReset = () => {
    if (!overview) return;
    const gaps = overview.skillGaps?.gaps || [];
    if (gaps.length > 0) {
      setSimulatedSkills(
        gaps.map((g) => ({
          skillName: g.skillName,
          score: g.currentScore || 0,
          requiredScore: g.requiredScore || 70,
          weight: g.weight || 4,
          isMandatory: g.isMandatory !== false,
        }))
      );
    }
    setRoadmapPct(overview.roadmap?.progressPercentage || 0);
    setWeeklyHours(overview.profile?.preferredStudyHoursPerWeek || 10);
    setMockInterviewScore(overview.mockInterviews?.latestScore || 0);
  };

  const calculation = useMemo(() => {
    let weightedMatch = 0;
    let totalWeights = 0;
    let mandatoryCovered = 0;
    let mandatoryTotal = 0;

    simulatedSkills.forEach((sk) => {
      const w = sk.weight || 3;
      totalWeights += w;
      if (sk.isMandatory) {
        mandatoryTotal++;
        if (sk.score > 0) mandatoryCovered++;
      }
      const attainment = Math.min(1.0, sk.score / (sk.requiredScore || 70));
      weightedMatch += attainment * w;
    });

    const proficiencyMatch = totalWeights > 0 ? Math.round((weightedMatch / totalWeights) * 100) : 0;
    const skillCoverage = mandatoryTotal > 0 ? Math.round((mandatoryCovered / mandatoryTotal) * 100) : 0;

    // Official explainable StudentPulse formula: 40% Proficiency + 35% Coverage + 25% Roadmap
    const coreScore = Math.min(
      100,
      Math.max(0, Math.round(proficiencyMatch * 0.4 + skillCoverage * 0.35 + roadmapPct * 0.25))
    );

    // Optional interview confidence boost preview
    const interviewBoost = mockInterviewScore >= 70 ? Math.round((mockInterviewScore - 60) * 0.15) : 0;
    const compositeWithInterview = Math.min(100, coreScore + interviewBoost);

    let tier = 'Beginning Preparation';
    if (coreScore >= 85) tier = 'Industry Ready & Placement Qualified';
    else if (coreScore >= 65) tier = 'Proficient & Interview Ready';
    else if (coreScore >= 40) tier = 'Developing Competencies';

    const pointsToTarget = Math.max(0, 85 - coreScore);
    const estimatedWeeks =
      pointsToTarget === 0 ? 0 : Math.max(1, Math.ceil((pointsToTarget * 1.4) / Math.max(4, weeklyHours)));

    return {
      coreScore,
      compositeWithInterview,
      proficiencyMatch,
      skillCoverage,
      roadmapPct,
      tier,
      estimatedWeeks,
      interviewBoost,
    };
  }, [simulatedSkills, roadmapPct, weeklyHours, mockInterviewScore]);

  if (loading) {
    return <LoadingSpinner message="Loading Interactive Career Readiness Calculator..." />;
  }

  const realScore = overview?.careerReadinessScore || 0;
  const delta = calculation.coreScore - realScore;

  const chartData = simulatedSkills.map((sk) => ({
    skill: sk.skillName.length > 10 ? sk.skillName.slice(0, 9) + '…' : sk.skillName,
    Simulated: sk.score,
    Target: sk.requiredScore,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200">
              Interactive Readiness Simulator
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Career Readiness Calculator
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">
            Loaded with your live database scores for{' '}
            <strong className="text-slate-700">{overview?.targetCareerTitle || 'Full Stack Developer'}</strong>. Adjust skill sliders and roadmap completion to calculate exactly how ready you are and what lifts you above 85%!
          </p>
        </div>

        <button
          onClick={handleReset}
          className="px-4 py-2 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset to Live DB Data ({realScore}%)
        </button>
      </div>

      {/* Top Score & Formula Output Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-gradient-to-br from-brand-900 via-brand-800 to-slate-900 text-white rounded-3xl p-6 shadow-md space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-brand-200 uppercase tracking-wider">Calculated Readiness</span>
            <Calculator className="w-5 h-5 text-accent-400" />
          </div>

          <div className="flex items-baseline gap-3">
            <span className="text-5xl font-black tracking-tight">{calculation.coreScore}%</span>
            {delta !== 0 && (
              <span
                className={`text-xs font-extrabold px-2 py-0.5 rounded-full ${
                  delta > 0 ? 'bg-accent-500/20 text-accent-300' : 'bg-amber-500/20 text-amber-300'
                }`}
              >
                {delta > 0 ? `+${delta}%` : `${delta}%`} vs current
              </span>
            )}
          </div>

          <div className="inline-block px-3 py-1 rounded-full bg-white/10 text-xs font-bold text-accent-300 border border-white/10">
            {calculation.tier}
          </div>

          <div className="pt-3 border-t border-white/10 space-y-1.5 text-xs">
            <div className="flex justify-between text-brand-100">
              <span>Proficiency Match (×0.40):</span>
              <strong>{calculation.proficiencyMatch}%</strong>
            </div>
            <div className="flex justify-between text-brand-100">
              <span>Mandatory Coverage (×0.35):</span>
              <strong>{calculation.skillCoverage}%</strong>
            </div>
            <div className="flex justify-between text-brand-100">
              <span>Roadmap Progress (×0.25):</span>
              <strong>{calculation.roadmapPct}%</strong>
            </div>
          </div>

          <div className="p-3 bg-white/10 rounded-2xl text-[11px] flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-accent-400" />
              Est. Time to 85% Ready:
            </span>
            <strong className="text-accent-300">
              {calculation.estimatedWeeks === 0 ? 'Goal Achieved!' : `~${calculation.estimatedWeeks} Week(s)`}
            </strong>
          </div>
        </div>

        {/* Visual Comparison Chart */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">Simulated Skills vs Career Target</h3>
              <p className="text-[11px] text-slate-500">
                Real-time graph updates as you drag sliders below
              </p>
            </div>
            {calculation.interviewBoost > 0 && (
              <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                With Mock Interview Confidence: {calculation.compositeWithInterview}%
              </span>
            )}
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 8, right: 10, left: -16, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                <XAxis dataKey="skill" tick={{ fontSize: 10, fill: '#475569' }} interval={0} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#64748b' }} />
                <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                <Legend wrapperStyle={{ fontSize: '11px' }} />
                <Bar dataKey="Simulated" name="Calculated Score %" fill="#0284c7" radius={[6, 6, 0, 0]} />
                <Bar dataKey="Target" name="Benchmark %" fill="#10b981" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Sliders Controls */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <Sliders className="w-4 h-4 text-brand-600" />
            Adjust Skill Proficiencies (0% – 100%)
          </h3>

          <div className="space-y-4">
            {simulatedSkills.map((sk, idx) => (
              <div key={sk.skillName} className="space-y-1">
                <div className="flex justify-between text-xs font-bold">
                  <span className="text-slate-800">
                    {sk.skillName}{' '}
                    <span className="text-[10px] font-semibold text-slate-400">
                      (Target: {sk.requiredScore}%)
                    </span>
                  </span>
                  <span className={sk.score >= sk.requiredScore ? 'text-accent-600' : 'text-brand-600'}>
                    {sk.score}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={5}
                  value={sk.score}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setSimulatedSkills((prev) =>
                      prev.map((item, i) => (i === idx ? { ...item, score: val } : item))
                    );
                  }}
                  className="w-full accent-brand-600 cursor-pointer"
                />
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-accent-600" />
              Study Pace, Roadmap & Interview Factor
            </h3>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-700">Learning Roadmap Completion</span>
                <span className="text-accent-600">{roadmapPct}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={roadmapPct}
                onChange={(e) => setRoadmapPct(Number(e.target.value))}
                className="w-full accent-accent-600 cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-700">Weekly Focused Study Hours</span>
                <span className="text-brand-600">{weeklyHours} hrs/wk</span>
              </div>
              <input
                type="range"
                min={2}
                max={30}
                step={1}
                value={weeklyHours}
                onChange={(e) => setWeeklyHours(Number(e.target.value))}
                className="w-full accent-brand-600 cursor-pointer"
              />
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between text-xs font-bold">
                <span className="text-slate-700">Mock Interview Confidence Score</span>
                <span className="text-purple-600">{mockInterviewScore}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                step={5}
                value={mockInterviewScore}
                onChange={(e) => setMockInterviewScore(Number(e.target.value))}
                className="w-full accent-purple-600 cursor-pointer"
              />
            </div>
          </div>

          <div className="bg-brand-50 rounded-3xl border border-brand-200 p-5 space-y-3">
            <h4 className="text-xs font-extrabold text-brand-900 flex items-center gap-1.5">
              <Target className="w-4 h-4 text-brand-600" />
              Turn This Simulation Into Real Progress
            </h4>
            <p className="text-[11px] text-brand-800 leading-relaxed">
              Every unassessed mandatory skill (`0%`) costs both Coverage (35% weight) and Proficiency (40% weight). Taking tests for unassessed skills gives the fastest readiness jump!
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <Link
                to="/assessments"
                className="px-3.5 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold flex items-center gap-1"
              >
                Take Assessments <ArrowRight className="w-3.5 h-3.5" />
              </Link>
              <Link
                to="/mock-interview"
                className="px-3.5 py-2 bg-white border border-brand-200 text-brand-700 rounded-xl text-xs font-bold hover:bg-brand-100"
              >
                Practice Mock Interview
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
