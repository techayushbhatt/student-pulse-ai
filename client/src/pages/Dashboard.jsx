import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dashboardService, skillService } from '../services/api';
import { ReadinessGauge } from '../components/dashboard/ReadinessGauge';
import { SkillBreakdownChart } from '../components/dashboard/SkillBreakdownChart';
import { RecentAttemptsTable } from '../components/dashboard/RecentAttemptsTable';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import {
  Target,
  Award,
  Map,
  Bot,
  ArrowRight,
  TrendingUp,
  Cpu,
  CheckCircle,
  AlertTriangle,
  Sparkles,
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

      // Fetch Scikit-learn ML Predictive Insights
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
            <span className="text-xs text-brand-200">{data?.student?.degree || 'MCA'} • Class of {data?.student?.graduationYear || 2026}</span>
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Welcome back, {data?.student?.name || 'Student'}! 👋
          </h1>
          <p className="text-xs text-brand-100/80 mt-1 max-w-xl">
            {targetCareerTitle !== 'Not Selected'
              ? `You are preparing for the ${targetCareerTitle} role. Here is your current evaluated readiness.`
              : 'Select your target career goal below to unlock customized skill gap analysis and automated roadmaps.'}
          </p>
        </div>

        {/* Quick Goal Action Badge */}
        <div className="flex items-center gap-3 bg-white/10 p-3 rounded-2xl border border-white/10 shrink-0">
          <div className="w-10 h-10 rounded-xl bg-accent-500/20 text-accent-400 flex items-center justify-center">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[10px] text-brand-200 uppercase font-bold tracking-wider">Target Role</p>
            <p className="text-sm font-bold text-white">{targetCareerTitle}</p>
          </div>
          <Link
            to="/careers"
            className="ml-2 px-3 py-1.5 bg-white text-slate-900 hover:bg-slate-100 text-xs font-bold rounded-xl transition-all shadow-sm"
          >
            Change
          </Link>
        </div>
      </div>

      {/* Onboarding State Guidance (shown if user has not selected career or taken tests) */}
      {onboarding?.needsOnboarding && (
        <div className="bg-amber-50 border border-amber-200/90 rounded-2xl p-5 shadow-sm space-y-3">
          <div className="flex items-center gap-2 text-amber-800 font-bold text-sm">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            Complete Your Student Onboarding Steps
          </div>
          <p className="text-xs text-amber-700">
            StudentPulse AI calculates all analytics from your genuine activity. Follow these 2 simple steps:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div
              className={`p-3 rounded-xl border flex items-center justify-between ${
                onboarding.hasCareer ? 'bg-accent-50 border-accent-200 text-accent-800' : 'bg-white border-amber-200 text-slate-800'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-bold">
                <CheckCircle className={`w-4 h-4 ${onboarding.hasCareer ? 'text-accent-600' : 'text-slate-300'}`} />
                <span>Step 1: Select Target Career</span>
              </div>
              {!onboarding.hasCareer && (
                <Link to="/careers" className="text-xs font-bold text-brand-600 hover:underline">
                  Select Now →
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
                <span>Step 2: Take Technical Assessment</span>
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

      {/* Primary Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Readiness Index Gauge & Breakdown */}
        <div className="lg:col-span-1 space-y-6">
          <ReadinessGauge
            score={data?.careerReadinessScore}
            level={data?.readinessLevel}
            breakdown={data?.readinessBreakdown}
          />

          {/* Scikit-Learn Predictive Intelligence Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <Cpu className="w-4 h-4 text-purple-600" />
                Scikit-Learn ML Insights
              </div>
              <span className="text-[10px] bg-purple-50 text-purple-700 font-extrabold px-2 py-0.5 rounded-full border border-purple-200 uppercase">
                Random Forest
              </span>
            </div>

            <div className="p-3 bg-purple-50/50 rounded-xl border border-purple-100 space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-600 font-semibold">Predicted Readiness:</span>
                <span className="font-extrabold text-purple-700 text-sm">
                  {mlInsights?.predictedReadinessScore || data?.careerReadinessScore || 0}%
                </span>
              </div>
              <div className="text-[11px] text-slate-600">
                <span className="font-bold text-slate-800">Peer Cohort: </span>
                {mlInsights?.cohortCluster || 'Active Learner'}
              </div>
            </div>

            <div className="space-y-1.5 pt-1">
              <p className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                Top ML Feature Importance
              </p>
              {mlInsights?.featureImportance &&
                Object.entries(mlInsights.featureImportance).slice(0, 3).map(([feature, weight]) => (
                  <div key={feature} className="flex justify-between text-xs text-slate-600">
                    <span>{feature}</span>
                    <span className="font-bold text-slate-800">{weight}%</span>
                  </div>
                ))}
            </div>
          </div>
        </div>

        {/* Right Column: Skill Gaps and Roadmap Quick Glance */}
        <div className="lg:col-span-2 space-y-6">
          {/* Skill Breakdown Chart */}
          <SkillBreakdownChart
            gaps={gapsList}
            targetCareerTitle={targetCareerTitle}
          />

          {/* Active Learning Roadmap Status Card */}
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <Map className="w-4 h-4 text-brand-600" />
                  Active Learning Roadmap Progress
                </h3>
                <p className="text-[11px] text-slate-500">
                  {data?.roadmap?.title || 'No active roadmap generated yet.'}
                </p>
              </div>
              <Link to="/roadmap" className="text-xs font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1">
                Open Roadmap <ArrowRight className="w-3.5 h-3.5" />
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
                  <span className="text-accent-600 font-semibold">
                    Each task completed directly improves your readiness score!
                  </span>
                </div>
              </div>
            ) : (
              <div className="py-4 text-center">
                <p className="text-xs text-slate-500 mb-2">Select a career goal to generate your personalized path.</p>
                <Link
                  to="/careers"
                  className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:text-brand-700"
                >
                  Choose Career Goal <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Grid: Recent Assessment History & AI Assistant Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RecentAttemptsTable attempts={data?.recentAttempts} />
        </div>

        {/* AI Career Advisor Fast Prompt Card */}
        <div className="lg:col-span-1 bg-gradient-to-br from-brand-50 to-accent-50 rounded-2xl border border-brand-100 p-5 shadow-sm space-y-4 flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-brand-600 text-white flex items-center justify-center mb-3 shadow-sm">
              <Bot className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Ask Your AI Career Assistant</h3>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Your assistant has access to your live assessment results and skill gaps. Ask for technical explanations, interview questions, or study strategies.
            </p>
          </div>

          <div className="space-y-2 pt-2">
            <Link
              to="/chat"
              className="w-full py-2.5 px-4 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all"
            >
              Start AI Mentorship Session
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
