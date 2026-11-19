import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { skillService } from '../services/api';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import {
  GitCompare,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  ArrowRight,
  Target,
  Sparkles,
  Map,
  Cpu,
  Layers,
} from 'lucide-react';

export const SkillGapAnalysis = () => {
  const [gapData, setGapData] = useState(null);
  const [mlData, setMlData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchGapAnalysis = async () => {
      try {
        setLoading(true);
        const res = await skillService.getGapAnalysis();
        if (res.data.success) {
          setGapData(res.data);
        }

        // Fetch ML predictive insights
        try {
          const mlRes = await skillService.getPredictiveInsights();
          if (mlRes.data.success) {
            setMlData(mlRes.data.data);
          }
        } catch (mlErr) {
          console.warn('ML insights non-critical error:', mlErr);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load skill gap report.');
      } finally {
        setLoading(false);
      }
    };

    fetchGapAnalysis();
  }, []);

  if (loading) {
    return <LoadingSpinner message="Calculating mathematical skill gaps against career benchmark..." />;
  }

  if (!gapData?.hasSelectedCareer || !gapData?.data) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200/90 p-8 max-w-lg mx-auto text-center space-y-4 my-8">
        <Target className="w-12 h-12 text-brand-600 mx-auto" />
        <h2 className="text-xl font-extrabold text-slate-900">No Career Goal Selected</h2>
        <p className="text-xs text-slate-500 leading-relaxed">
          Skill gap analysis mathematically compares your assessment scores against a target industry benchmark.
          Please choose a target career path to run the analysis.
        </p>
        <div className="pt-2">
          <Link
            to="/careers"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition-all shadow-md"
          >
            Select Target Career <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const report = gapData.data;
  const gaps = report.gaps || [];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200">
              Quantitative Deficit Analysis
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Skill Gap Report: {report.careerTitle}
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Evaluated against industry benchmarks for MCA & engineering entry/mid-level qualifications.
          </p>
        </div>

        <Link
          to="/roadmap"
          className="px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-2 shrink-0"
        >
          <Map className="w-4 h-4" />
          <span>Open Personalized Roadmap</span>
        </Link>
      </div>

      {/* Top 4 Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Overall Readiness</span>
          <p className="text-2xl font-extrabold text-brand-700">{report.overallReadinessScore}%</p>
          <span className="text-[10px] font-bold text-slate-500">{report.readinessLevel}</span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm space-y-1">
          <span className="text-[11px] font-bold text-accent-700 uppercase tracking-wider">Strong Skills (Met)</span>
          <p className="text-2xl font-extrabold text-accent-600">{report.strongSkillsCount}</p>
          <span className="text-[10px] font-semibold text-slate-500">Benchmark satisfied</span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm space-y-1">
          <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">Partial Deficits</span>
          <p className="text-2xl font-extrabold text-amber-600">{report.partialSkillsCount}</p>
          <span className="text-[10px] font-semibold text-slate-500">Requires targeted review</span>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm space-y-1">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Missing / Unassessed</span>
          <p className="text-2xl font-extrabold text-slate-700">{report.missingSkillsCount}</p>
          <span className="text-[10px] font-semibold text-slate-500">Baseline test needed</span>
        </div>
      </div>

      {/* Scikit-Learn Machine Learning Peer Clustering Banner */}
      {mlData && (
        <div className="bg-gradient-to-r from-purple-900 to-slate-900 text-white rounded-2xl p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center font-bold border border-purple-400/30">
              <Cpu className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-white">Scikit-Learn Predictive Model</span>
                <span className="text-[10px] bg-purple-500/30 text-purple-200 px-2 py-0.5 rounded-full font-mono">
                  Cohort: {mlData.cohortCluster}
                </span>
              </div>
              <p className="text-[11px] text-purple-200/80 mt-0.5">
                AI Recommendation: {mlData.recommendation || 'Complete pending roadmap tasks to accelerate readiness.'}
              </p>
            </div>
          </div>
          <div className="text-right text-xs shrink-0 bg-white/10 px-3 py-1.5 rounded-xl border border-white/10">
            <span className="text-slate-300 block text-[10px]">Predicted Success Probability</span>
            <span className="font-extrabold text-accent-300 text-base">{mlData.predictedReadinessScore}%</span>
          </div>
        </div>
      )}

      {/* Granular Skill Gap Table & Action Recommendations */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
        <div>
          <h3 className="text-base font-extrabold text-slate-900">
            Role Requirements vs Evaluated Proficiency
          </h3>
          <p className="text-xs text-slate-500">
            Sorted by Priority: High Priority deficits must be addressed first in your personalized learning roadmap.
          </p>
        </div>

        <div className="space-y-4">
          {gaps.map((item) => {
            const current = item.currentScore || 0;
            const required = item.requiredScore || 70;
            const status = item.status;
            const isHighPriority = item.priority === 'High';

            return (
              <div
                key={item.skillName}
                className="p-4 rounded-2xl border border-slate-200 hover:border-slate-300 transition-all space-y-3"
              >
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="text-sm font-extrabold text-slate-900">{item.skillName}</span>
                    <span
                      className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                        status === 'strong'
                          ? 'bg-accent-50 text-accent-700 border-accent-200'
                          : status === 'partial'
                          ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}
                    >
                      {status === 'strong' ? 'Meets Goal' : status === 'partial' ? `Deficit: ${item.gapScore}%` : 'Unassessed'}
                    </span>
                    {item.isMandatory && (
                      <span className="text-[10px] font-bold text-red-600 bg-red-50 border border-red-100 px-1.5 py-0.5 rounded">
                        Mandatory
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-2 text-xs">
                    <span className="text-slate-500">
                      Score: <strong className="text-slate-900">{current}%</strong> / {required}% target
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        isHighPriority ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {item.priority} Priority
                    </span>
                  </div>
                </div>

                {/* Progress bar comparison */}
                <div className="relative w-full bg-slate-100 rounded-full h-3 overflow-hidden">
                  <div
                    className="absolute top-0 bottom-0 w-0.5 bg-slate-500 z-10"
                    style={{ left: `${required}%` }}
                    title={`Required Benchmark: ${required}%`}
                  />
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

                {/* Recommendation & Action CTA */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <p className="text-slate-600 leading-relaxed">
                    <strong className="text-slate-800">Action:</strong> {item.recommendation}
                  </p>
                  <Link
                    to={`/assessments/${encodeURIComponent(item.skillName.toLowerCase())}`}
                    className="text-[11px] font-bold text-brand-600 hover:text-brand-800 shrink-0 flex items-center gap-1 hover:underline"
                  >
                    Take {item.skillName} Test →
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
