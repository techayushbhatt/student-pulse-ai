import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { assessmentService } from '../services/api';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import {
  Award,
  CheckCircle2,
  XCircle,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  Clock,
  Sparkles,
  RotateCcw,
  Youtube,
  BookOpen,
} from 'lucide-react';

export const AssessmentResult = () => {
  const { attemptId } = useParams();
  const navigate = useNavigate();

  const [attempt, setAttempt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAttempt = async () => {
      try {
        setLoading(true);
        const res = await assessmentService.getAttemptDetail(attemptId);
        if (res.data.success) {
          setAttempt(res.data.data);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load assessment result details.');
      } finally {
        setLoading(false);
      }
    };

    fetchAttempt();
  }, [attemptId]);

  if (loading) {
    return <LoadingSpinner message="Retrieving assessment attempt breakdown..." />;
  }

  if (error || !attempt) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200/90 p-8 max-w-lg mx-auto text-center space-y-4">
        <AlertTriangle className="w-10 h-10 text-red-500 mx-auto" />
        <h3 className="text-base font-bold text-slate-800">Result Not Found</h3>
        <p className="text-xs text-slate-500">{error || 'Could not find this assessment record.'}</p>
        <Link to="/assessments" className="inline-block px-5 py-2.5 bg-brand-600 text-white rounded-xl text-xs font-bold">
          Return to Assessments
        </Link>
      </div>
    );
  }

  const isPassing = (attempt.scorePercentage || 0) >= 70;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Result Card */}
      <div className="bg-gradient-to-r from-slate-900 via-brand-950 to-brand-900 rounded-3xl p-6 sm:p-8 text-white shadow-md space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-xs font-bold text-brand-200 border border-white/10 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-accent-400" />
              <span>Assessment Completed & Verified</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {attempt.skill} Competency Report
            </h1>
            <p className="text-xs text-slate-300 mt-1">
              Attempt recorded on {new Date(attempt.createdAt).toLocaleString()}
            </p>
          </div>

          <div className="text-right sm:text-right bg-white/10 p-4 rounded-2xl border border-white/10 shrink-0">
            <span className="text-3xl sm:text-4xl font-black text-accent-400">
              {attempt.scorePercentage}%
            </span>
            <p className="text-[11px] font-bold uppercase tracking-wider text-brand-200 mt-0.5">
              {attempt.proficiencyLevel} Tier
            </p>
          </div>
        </div>

        {/* Quick Stats Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-white/10 text-xs">
          <div>
            <span className="text-slate-400 block text-[11px]">Correct Answers</span>
            <span className="font-bold text-white text-sm">
              {attempt.correctCount} / {attempt.totalQuestions}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Proficiency Status</span>
            <span className={`font-bold text-sm ${isPassing ? 'text-accent-400' : 'text-amber-400'}`}>
              {isPassing ? 'Benchmark Achieved' : 'Needs Practice'}
            </span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Duration</span>
            <span className="font-bold text-white text-sm">
              {Math.floor((attempt.timeSpentSeconds || 0) / 60)}m {(attempt.timeSpentSeconds || 0) % 60}s
            </span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Database Sync</span>
            <span className="font-bold text-accent-400 text-sm flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> Synced
            </span>
          </div>
        </div>
      </div>

      {/* Strong & Weak Topics Feedback Box */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Strong Topics */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-2">
          <h3 className="text-xs font-bold text-accent-700 uppercase tracking-wider flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-accent-600" />
            Demonstrated Strengths
          </h3>
          {attempt.strongTopics && attempt.strongTopics.length > 0 ? (
            <div className="flex flex-wrap gap-1.5 pt-1">
              {attempt.strongTopics.map((topic) => (
                <span
                  key={topic}
                  className="px-2.5 py-1 bg-accent-50 text-accent-800 rounded-lg text-xs font-semibold border border-accent-200"
                >
                  {topic}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 italic">No specific strong topics captured in this attempt.</p>
          )}
        </div>

        {/* Weak Topics */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-2">
          <h3 className="text-xs font-bold text-amber-700 uppercase tracking-wider flex items-center gap-1.5">
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            Priority Focus Areas
          </h3>
          {attempt.weakTopics && attempt.weakTopics.length > 0 ? (
            <div className="space-y-2 pt-1">
              <div className="flex flex-wrap gap-2">
                {attempt.weakTopics.map((topic) => (
                  <a
                    key={topic}
                    href={`https://www.youtube.com/results?search_query=${encodeURIComponent(
                      `${attempt.skill} ${topic} tutorial`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-red-50 hover:bg-red-100 text-red-800 rounded-lg text-xs font-bold border border-red-200 transition-colors"
                    title="Watch YouTube lecture on this topic"
                  >
                    <Youtube className="w-3.5 h-3.5 text-red-600" />
                    <span>{topic}</span>
                  </a>
                ))}
              </div>
              <Link
                to={`/study-material?skill=${encodeURIComponent(attempt.skill)}`}
                className="inline-flex items-center gap-1 text-[11px] font-bold text-brand-600 hover:underline"
              >
                <BookOpen className="w-3.5 h-3.5" />
                Open {attempt.skill} Notes &amp; Study Material →
              </Link>
            </div>
          ) : (
            <p className="text-xs text-slate-500 italic">Outstanding! You scored 100% with no weak topics.</p>
          )}
        </div>
      </div>

      {/* Action Next Steps */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 p-4 bg-brand-50 border border-brand-200 rounded-2xl shadow-sm">
        <p className="text-xs text-brand-900 font-bold">
          Your skill profile and career gap analysis have been automatically recalculated.
        </p>
        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/gap-analysis"
            className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
          >
            Review Skill Gaps <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link
            to={
              attempt.skill?.toLowerCase().includes('mixed')
                ? '/assessments/mixed'
                : `/assessments/${encodeURIComponent(attempt.skill.toLowerCase())}`
            }
            className="px-3 py-2 bg-white hover:bg-slate-100 text-slate-700 rounded-xl text-xs font-bold border border-slate-200 transition-all flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Retake
          </Link>
        </div>
      </div>

      {/* Detailed Question Review */}
      <div className="space-y-4">
        <h3 className="text-base font-extrabold text-slate-900">
          Question-by-Question Technical Review
        </h3>

        <div className="space-y-4">
          {attempt.answers?.map((ans, idx) => {
            const isCorrect = ans.isCorrect;
            return (
              <div
                key={idx}
                className={`bg-white rounded-2xl border p-5 sm:p-6 shadow-sm space-y-3 ${
                  isCorrect ? 'border-accent-200' : 'border-red-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-500">#{idx + 1}</span>
                    <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                      {ans.topic}
                    </span>
                  </div>
                  <span
                    className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border flex items-center gap-1 ${
                      isCorrect
                        ? 'bg-accent-50 text-accent-700 border-accent-200'
                        : 'bg-red-50 text-red-700 border-red-200'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-3 h-3 text-accent-600" /> Correct
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3 h-3 text-red-600" /> Incorrect
                      </>
                    )}
                  </span>
                </div>

                <p className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                  {ans.questionText}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs pt-1">
                  <div className={`p-2.5 rounded-xl border ${isCorrect ? 'bg-accent-50/60 border-accent-200' : 'bg-red-50/60 border-red-200'}`}>
                    <span className="text-[10px] font-bold uppercase text-slate-400 block mb-0.5">Your Selected Answer:</span>
                    <span className="font-semibold text-slate-800">
                      Option {ans.selectedOptionId ? ans.selectedOptionId.toUpperCase() : 'None'}
                    </span>
                  </div>

                  <div className="p-2.5 rounded-xl border bg-slate-50 border-slate-200">
                    <span className="text-[10px] font-bold uppercase text-slate-400 block mb-0.5">Correct Answer:</span>
                    <span className="font-semibold text-accent-700">
                      Option {ans.correctOptionId ? ans.correctOptionId.toUpperCase() : 'N/A'}
                    </span>
                  </div>
                </div>

                {ans.explanation && (
                  <div className="p-3 bg-brand-50/50 rounded-xl border border-brand-100 text-xs text-brand-900 leading-relaxed">
                    <strong className="font-bold text-brand-950 block mb-0.5">Concept Explanation:</strong>
                    {ans.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
