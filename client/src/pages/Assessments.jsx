import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { assessmentService } from '../services/api';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import {
  Award,
  Clock,
  ArrowRight,
  Sparkles,
  RotateCcw,
  Zap,
  Filter,
  History,
  Terminal,
} from 'lucide-react';

export const Assessments = () => {
  const [skills, setSkills] = useState([]);
  const [history, setHistory] = useState([]);
  const [difficultyFilter, setDifficultyFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [skillsRes, histRes] = await Promise.all([
          assessmentService.getSkills(),
          assessmentService.getHistory(),
        ]);
        if (skillsRes.data.success) setSkills(skillsRes.data.data);
        if (histRes.data.success) setHistory(histRes.data.data.slice(0, 4));
      } catch (err) {
        console.error('Failed to load assessments:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <LoadingSpinner message="Loading Smart Assessments question bank..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200">
              Smart MCQ & Placement Prep
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Smart Skill Assessments
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">
            Take skill-wise MCQ tests across 10 core CS domains or launch a Goal-Based Mixed Mock Quiz with instant scoring, topic analytics, and explanations.
          </p>
        </div>

        {/* Difficulty Filter */}
        <div className="flex items-center gap-2 bg-white px-3 py-2 rounded-xl border border-slate-200 shadow-sm">
          <Filter className="w-3.5 h-3.5 text-slate-500" />
          <span className="text-[11px] font-bold text-slate-600">Test Difficulty:</span>
          <select
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value)}
            className="text-xs font-bold text-brand-700 bg-transparent outline-none cursor-pointer"
          >
            <option value="">All Levels (Mixed)</option>
            <option value="Beginner">Beginner</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Advanced">Advanced</option>
          </select>
        </div>
      </div>

      {/* Featured Smart Mixed Role Quiz Banner */}
      <div className="bg-gradient-to-r from-brand-900 via-brand-800 to-slate-900 rounded-3xl p-6 text-white shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-accent-500/20 text-accent-300 text-[10px] font-extrabold uppercase border border-accent-400/30">
            <Zap className="w-3 h-3" />
            Smart Placement Simulation
          </div>
          <h2 className="text-lg font-extrabold">Goal-Aligned Mixed Placement Mock Test</h2>
          <p className="text-xs text-brand-100/80 max-w-xl">
            Automatically picks multi-topic MCQs matched to your Target Career Goal (up to 10 questions) with countdown timer, review flags, and detailed explanations.
          </p>
        </div>
        <button
          onClick={() => navigate('/assessments/mixed')}
          className="px-5 py-3 bg-accent-500 hover:bg-accent-600 text-slate-950 font-extrabold rounded-xl text-xs transition-all shadow-md flex items-center gap-2 shrink-0"
        >
          <span>Launch Mixed Mock Test</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Interactive Coding Practice Sandbox Card */}
      <div className="bg-slate-900 rounded-3xl p-5 text-white shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-slate-800">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <Terminal className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-white">Interactive JavaScript & DSA Coding Sandbox</h3>
            <p className="text-xs text-slate-300 mt-0.5">
              Solve classic interview coding challenges (Two Sum, Valid Parentheses, Kadane) and execute live unit test assertions in-browser.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => navigate('/assessments/coding')}
          className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold rounded-xl text-xs transition-all flex items-center gap-1.5 shrink-0"
        >
          <span>Open Coding Sandbox</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* Methodology Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-accent-50 text-accent-700 flex items-center justify-center">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-800">Automatic Gap Sync & Explanations</h4>
            <p className="text-[11px] text-slate-500">
              Every completed skill assessment updates your Skill Gap Report, Readiness Score, and Roadmap priorities automatically.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 bg-slate-50 px-3 py-1.5 rounded-xl border border-slate-200 shrink-0">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          <span>Timed MCQ Mode + Review Palette</span>
        </div>
      </div>

      {/* Skills Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {skills.map((skill) => {
          const isAssessed = skill.isAssessed;
          const score = skill.scorePercentage;
          const isHigh = score >= 70;
          const targetUrl = `/assessments/${encodeURIComponent(skill.skillName.toLowerCase())}${
            difficultyFilter ? `?difficulty=${encodeURIComponent(difficultyFilter)}` : ''
          }`;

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
                  {skill.totalQuestionsAvailable} verified MCQs in bank
                </p>

                {isAssessed && (
                  <div className="mt-3 p-2.5 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                    <div className="flex justify-between text-[11px] font-semibold text-slate-600">
                      <span>Current Proficiency:</span>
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

              <div className="pt-2">
                <Link
                  to={targetUrl}
                  className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all shadow-sm ${
                    isAssessed
                      ? 'bg-slate-100 hover:bg-slate-200 text-slate-800'
                      : 'bg-brand-600 hover:bg-brand-700 text-white'
                  }`}
                >
                  {isAssessed ? (
                    <>
                      <RotateCcw className="w-3.5 h-3.5" />
                      Retake {difficultyFilter || 'Assessment'}
                    </>
                  ) : (
                    <>
                      <span>Start {difficultyFilter || 'Assessment'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Assessment Results Strip */}
      {history.length > 0 && (
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <History className="w-4 h-4 text-brand-600" />
            Your Recent Assessment Attempts
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {history.map((att) => (
              <Link
                key={att._id}
                to={`/assessments/results/${att._id}`}
                className="p-3 rounded-xl border border-slate-200 hover:border-brand-300 bg-slate-50/70 transition-all"
              >
                <div className="flex justify-between items-center text-xs font-bold text-slate-800">
                  <span className="truncate pr-2">{att.skill}</span>
                  <span className={att.scorePercentage >= 70 ? 'text-accent-600' : 'text-amber-600'}>
                    {att.scorePercentage}%
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  {att.correctCount}/{att.totalQuestions} correct • Review answers →
                </p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
