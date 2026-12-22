import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dashboardService, skillService } from '../services/api';
import { ReadinessGauge } from '../components/dashboard/ReadinessGauge';
import { SkillBreakdownChart } from '../components/dashboard/SkillBreakdownChart';
import { DashboardCharts } from '../components/dashboard/DashboardCharts';
import { RecentAttemptsTable } from '../components/dashboard/RecentAttemptsTable';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import {
  Target,
  Award,
  Map,
  Bot,
  ArrowRight,
  Cpu,
  CheckCircle,
  AlertTriangle,
  Mic,
  FileSearch,
  Briefcase,
  Calculator,
} from 'lucide-react';

export const Dashboard = () => {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [mlInsights, setMlInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const res = await dashboardService.getOverview();
      if (res.data.success) {
        setData(res.data.data);
      }

      try {
        const mlRes = await skillService.getPredictiveInsights();
        if (mlRes.data.success) {
          setMlInsights(mlRes.data.data);
        }
      } catch (mlErr) {
        console.warn('ML insights non-critical error:', mlErr);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load student dashboard records.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) {
    return <LoadingSpinner message="Calculating career readiness metrics from MongoDB..." />;
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center text-xs text-red-700">
        <AlertTriangle className="w-6 h-6 text-red-500 mx-auto mb-2" />
        <p className="font-bold">{error}</p>
        <button
          onClick={fetchDashboardData}
          className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg font-bold"
        >
          Retry
        </button>
      </div>
    );
  }

  const onboarding = data?.onboarding;
  const targetCareerTitle = data?.targetCareerTitle || 'Not Selected';
  const gapsList = data?.skillGaps?.gaps || [];

  return (
    <div className="space-y-6">
      {/* Top Welcome & Profile Summary Bar */}
      <div className="bg-gradient-to-r from-brand-900 via-brand-800 to-slate-900 rounded-3xl p-6 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-accent-500/20 text-accent-300 border border-accent-400/30">
              Verified Student Record
            </span>
            <span className="text-xs text-brand-200">
              {data?.student?.degree || 'MCA'} • Class of {data?.student?.graduationYear || 2026}
            </span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Welcome back, {data?.student?.name || user?.name || 'Student'}! 👋
          </h1>
          <p className="text-xs text-brand-100/80 mt-1 max-w-xl">
            {targetCareerTitle !== 'Not Selected'
              ? `Preparing for ${targetCareerTitle}. Track live skill benchmarks, interactive graphs, mock interviews, and job readiness below.`
              : 'Select your target career goal or upload your resume in AI Skill Gap Analyzer to unlock tailored analytics.'}
          </p>
        </div>

        <div className="w-full md:w-auto flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 bg-white/10 p-3 rounded-2xl border border-white/10 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-accent-500/20 text-accent-400 flex items-center justify-center shrink-0">
              <Target className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[10px] text-brand-200 uppercase font-bold tracking-wider">Target Role</p>
              <p className="text-sm font-bold text-white truncate max-w-[180px] sm:max-w-[240px]">{targetCareerTitle}</p>
            </div>
          </div>
          <Link
            to="/careers"
            className="px-3 py-1.5 bg-white text-slate-900 hover:bg-slate-100 text-xs font-bold rounded-xl transition-all shadow-sm shrink-0"
          >
            Change
          </Link>
        </div>
      </div>

      {/* Quick KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <Link
          to="/assessments"
          className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm hover:border-brand-300 transition-all flex items-center justify-between"
        >
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase">Assessed Skills</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-0.5">
              {data?.skills?.assessedCount || 0}
              <span className="text-xs font-semibold text-slate-400 ml-1">/ 10</span>
            </p>
            <p className="text-[11px] text-brand-600 font-semibold mt-0.5">
              Avg: {data?.skills?.averageScore || 0}%
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
            <Award className="w-5 h-5" />
          </div>
        </Link>

        <Link
          to="/mock-interview"
          className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm hover:border-purple-300 transition-all flex items-center justify-between"
        >
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase">Mock Interviews</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-0.5">
              {data?.mockInterviews?.count || 0}
            </p>
            <p className="text-[11px] text-purple-600 font-semibold mt-0.5">
              {data?.mockInterviews?.latestScore !== null && data?.mockInterviews?.latestScore !== undefined
                ? `Latest: ${data.mockInterviews.latestScore}%`
                : 'Try Voice / Text'}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <Mic className="w-5 h-5" />
          </div>
        </Link>

        <Link
          to="/resume-analyzer"
          className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm hover:border-accent-300 transition-all flex items-center justify-between"
        >
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase">Resume ATS</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-0.5">
              {data?.resumeSummary?.atsScore ? `${data.resumeSummary.atsScore}%` : '—'}
            </p>
            <p className="text-[11px] text-accent-600 font-semibold mt-0.5">
              {data?.resumeSummary?.matchTier || 'Scan Resume Now'}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-accent-50 text-accent-600 flex items-center justify-center">
            <FileSearch className="w-5 h-5" />
          </div>
        </Link>

        <Link
          to="/jobs"
          className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm hover:border-amber-300 transition-all flex items-center justify-between"
        >
          <div>
            <p className="text-[11px] font-bold text-slate-500 uppercase">Placement Feed</p>
            <p className="text-2xl font-extrabold text-slate-900 mt-0.5">
              {data?.savedJobsCount || 0}
              <span className="text-xs font-semibold text-slate-400 ml-1">saved</span>
            </p>
            <p className="text-[11px] text-amber-600 font-semibold mt-0.5">Explore Matched Jobs →</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Briefcase className="w-5 h-5" />
          </div>
        </Link>
      </div>

      {/* Onboarding Guidance */}
      {onboarding?.needsOnboarding && (
        <div className="bg-amber-50 border border-amber-200/90 rounded-2xl p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-amber-800 font-bold text-sm">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            Complete Your Student Onboarding Steps
          </div>
          <p className="text-xs text-amber-700">
            StudentPulse AI calculates analytics strictly from your genuine activity. Complete these steps:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div
              className={`p-3 rounded-xl border flex items-center justify-between ${
                onboarding.hasCareer ? 'bg-accent-50 border-accent-200 text-accent-800' : 'bg-white border-amber-200 text-slate-800'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold">
                <CheckCircle className={`w-4 h-4 ${onboarding.hasCareer ? 'text-accent-600' : 'text-slate-300'}`} />
                <span>Step 1: Select or Discover Career Goal</span>
              </div>
              {!onboarding.hasCareer && (
                <Link to="/gap-analysis" className="text-xs font-bold text-brand-600 hover:underline">
                  Analyze Now →
                </Link>
              )}
            </div>

            <div
              className={`p-3 rounded-xl border flex items-center justify-between ${
                onboarding.hasAssessments ? 'bg-accent-50 border-accent-200 text-accent-800' : 'bg-white border-amber-200 text-slate-800'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold">
                <CheckCircle className={`w-4 h-4 ${onboarding.hasAssessments ? 'text-accent-600' : 'text-slate-300'}`} />
                <span>Step 2: Take Smart Assessment</span>
              </div>
              {!onboarding.hasAssessments && (
                <Link to="/assessments" className="text-xs font-bold text-brand-600 hover:underline">
                  Start Test →
                </Link>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Primary Readiness & Skill Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 space-y-6 min-w-0">
          <ReadinessGauge
            score={data?.careerReadinessScore}
            level={data?.readinessLevel}
            breakdown={data?.readinessBreakdown}
          />

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <Cpu className="w-4 h-4 text-purple-600" />
                ML Predictive Insights
              </div>
              <span className="text-[10px] bg-purple-50 text-purple-700 font-extrabold px-2 py-0.5 rounded-full border border-purple-200 uppercase">
                Cohort Model
              </span>
            </div>

            <div className="p-3 bg-purple-50/50 rounded-xl border border-purple-100 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-600 font-semibold">Predicted Readiness:</span>
                <span className="font-extrabold text-purple-700 text-sm">
                  {mlInsights?.predictedReadinessScore ?? data?.careerReadinessScore ?? 0}%
                </span>
              </div>
              <div className="text-[11px] text-slate-600">
                <span className="font-bold text-slate-800">Peer Cohort: </span>
                {mlInsights?.cohortCluster || 'Active Learner'}
              </div>
            </div>

            <Link
              to="/readiness-calculator"
              className="w-full py-2 px-3 bg-slate-900 hover:bg-brand-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors"
            >
              <Calculator className="w-3.5 h-3.5" />
              Open Interactive Readiness Calculator
            </Link>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6 min-w-0">
          <SkillBreakdownChart gaps={gapsList} targetCareerTitle={targetCareerTitle} />

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <Map className="w-4 h-4 text-brand-600" />
                  Courses & Learning Roadmap Progress
                </h3>
                <p className="text-[11px] text-slate-500">
                  {data?.roadmap?.title || 'No active roadmap generated yet.'}
                </p>
              </div>
              <Link to="/roadmap" className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1">
                Open Courses & Roadmap <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {data?.roadmap ? (
              <div className="space-y-3">
                <div className="flex justify-between items-center text-xs font-semibold">
                  <span className="text-slate-600">
                    Tasks Completed: <strong className="text-slate-900">{data.roadmap.completedTasks}</strong> of{' '}
                    {data.roadmap.totalTasks}
                  </span>
                  <span className="text-brand-600 font-extrabold">{data.roadmap.progressPercentage}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                  <div
                    className="bg-brand-600 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${data.roadmap.progressPercentage}%` }}
                  />
                </div>
                <div className="flex justify-between items-center text-[11px] text-slate-500 pt-1">
                  <span>Estimated duration: {data.roadmap.estimatedWeeks} weeks</span>
                  <span className="text-accent-600 font-semibold">Includes YouTube playlists, Docs & Labs</span>
                </div>
              </div>
            ) : (
              <div className="py-4 text-center">
                <p className="text-xs text-slate-500 mb-2">Select a career goal to generate your personalized path.</p>
                <Link to="/careers" className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700">
                  Choose Career Goal <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Rich Interactive Graphs Section */}
      <DashboardCharts
        gaps={gapsList}
        skillGapsSummary={data?.skillGaps}
        assessmentTrend={data?.assessmentTrend || []}
        targetCareerTitle={targetCareerTitle}
      />

      {/* Bottom Grid: Recent Attempts & Quick AI Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RecentAttemptsTable attempts={data?.recentAttempts} />
        </div>

        <div className="lg:col-span-1 bg-gradient-to-br from-brand-50 to-accent-50 rounded-2xl border border-brand-100 p-5 shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center mb-3 shadow-sm">
              <Bot className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">AI Career Mentor & Mock Interview</h3>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Ask coding/career doubts to your Gemini mentor or practice live Voice & Text Technical + HR mock interviews.
            </p>
          </div>

          <div className="space-y-2 pt-2">
            <Link
              to="/chat"
              className="w-full py-2.5 px-4 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all"
            >
              Ask AI Career Mentor
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              to="/mock-interview"
              className="w-full py-2.5 px-4 bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all"
            >
              <Mic className="w-3.5 h-3.5 text-purple-600" />
              Start AI Mock Interview
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
