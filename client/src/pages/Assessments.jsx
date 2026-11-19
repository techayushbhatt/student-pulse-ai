import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { assessmentService } from '../services/api';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import {
  Award,
  CheckCircle2,
  Clock,
  ArrowRight,
  Sparkles,
  HelpCircle,
  RotateCcw,
} from 'lucide-react';

export const Assessments = () => {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSkills = async () => {
      try {
        setLoading(true);
        const res = await assessmentService.getSkills();
        if (res.data.success) {
          setSkills(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load assessment skills:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSkills();
  }, []);

  if (loading) {
    return <LoadingSpinner message="Loading validated technical assessment modules..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200">
            Technical Competency Evaluation
          </span>
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          AI-Powered Skill Assessments
        </h1>
        <p className="text-xs text-slate-500 mt-1 max-w-2xl">
          Complete standardized technical assessments across 10 core computer science and web development domains.
          Scoring is validated against industry benchmarks to power your Skill Gap Report.
        </p>
      </div>

      {/* Assessment Guidelines Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent-50 text-accent-700 flex items-center justify-center font-bold">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800">Scoring & Evaluation Methodology</h4>
            <p className="text-[11px] text-slate-500">
              Each test contains realistic questions spanning Beginner to Advanced tiers. Scores automatically update your Career Readiness Index.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 shrink-0">
          <Clock className="w-4 h-4 text-slate-400" />
          <span>Approx. 4-6 mins per assessment</span>
        </div>
      </div>

      {/* Skills Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {skills.map((skill) => {
          const isAssessed = skill.isAssessed;
          const score = skill.scorePercentage;
          const isHigh = score >= 70;

          return (
            <div
              key={skill.skillName}
              className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center font-bold">
                    <Award className="w-5 h-5" />
                  </div>
                  {isAssessed ? (
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border ${
                        isHigh
                          ? 'bg-accent-50 text-accent-700 border-accent-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}
                    >
                      {skill.proficiencyLevel} ({score}%)
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 border border-slate-200">
                      Unassessed
                    </span>
                  )}
                </div>

                <h3 className="text-base font-extrabold text-slate-900">{skill.skillName}</h3>
                <p className="text-xs text-slate-500 mt-1">
                  {skill.totalQuestionsAvailable} verified technical questions in question bank
                </p>

                {isAssessed && (
                  <div className="mt-3 p-2.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                    <div className="flex justify-between text-[11px] font-semibold text-slate-600">
                      <span>Proficiency Score:</span>
                      <span className="font-extrabold text-slate-900">{score}%</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                      <div
                        className={`h-1.5 rounded-full ${isHigh ? 'bg-accent-500' : 'bg-amber-500'}`}
                        style={{ width: `${score}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Action Button */}
              <div className="pt-2">
                <Link
                  to={`/assessments/${encodeURIComponent(skill.skillName.toLowerCase())}`}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-sm ${
                    isAssessed
                      ? 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                      : 'bg-brand-600 hover:bg-brand-700 text-white'
                  }`}
                >
                  {isAssessed ? (
                    <>
                      <RotateCcw className="w-3.5 h-3.5" />
                      Retake Assessment
                    </>
                  ) : (
                    <>
                      <span>Start Assessment</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
