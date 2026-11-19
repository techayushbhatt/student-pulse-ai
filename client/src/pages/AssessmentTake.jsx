import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { assessmentService } from '../services/api';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import {
  Award,
  Clock,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
} from 'lucide-react';

export const AssessmentTake = () => {
  const { skill } = useParams();
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        setLoading(true);
        const res = await assessmentService.getQuestions(skill);
        if (res.data.success) {
          setQuestions(res.data.data);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load questions for this skill.');
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [skill]);

  // Assessment Timer
  useEffect(() => {
    const interval = setInterval(() => {
      setTimerSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTimer = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSelectOption = (questionId, optionId) => {
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionId]: optionId,
    }));
  };

  const handleSubmit = async () => {
    // Format answers array [{ questionId, selectedOptionId }]
    const answersPayload = questions.map((q) => ({
      questionId: q._id,
      selectedOptionId: selectedAnswers[q._id] || null,
    }));

    const unansweredCount = answersPayload.filter((a) => !a.selectedOptionId).length;
    if (unansweredCount > 0) {
      const confirmSubmit = window.confirm(
        `You have ${unansweredCount} unanswered question(s). Are you sure you want to submit your assessment?`
      );
      if (!confirmSubmit) return;
    }

    try {
      setSubmitting(true);
      const res = await assessmentService.submit({
        skill: questions[0]?.skill || skill,
        answers: answersPayload,
        timeSpentSeconds: timerSeconds,
      });

      if (res.data.success) {
        navigate(`/assessments/results/${res.data.data.attemptId}`);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit assessment.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message={`Preparing technical questions for ${skill}...`} />;
  }

  if (error || questions.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200/90 p-8 max-w-lg mx-auto text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
        <h3 className="text-base font-bold text-slate-800">Assessment Unavailable</h3>
        <p className="text-xs text-slate-500">{error || 'No questions available for this domain.'}</p>
        <button
          onClick={() => navigate('/assessments')}
          className="px-5 py-2.5 bg-brand-600 text-white rounded-xl text-xs font-bold"
        >
          Return to Skill Assessments
        </button>
      </div>
    );
  }

  const currentQ = questions[currentIndex];
  const totalQ = questions.length;
  const progressPercent = Math.round(((currentIndex + 1) / totalQ) * 100);
  const selectedOptionId = selectedAnswers[currentQ._id];
  const answeredCount = Object.keys(selectedAnswers).length;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Test Header */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center font-bold">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900">{currentQ.skill} Assessment</h2>
            <p className="text-[11px] text-slate-500">
              Topic: <span className="font-semibold text-slate-700">{currentQ.topic}</span> • Difficulty: {currentQ.difficulty}
            </p>
          </div>
        </div>

        {/* Timer & Answered Count */}
        <div className="flex items-center gap-3 text-xs">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 rounded-xl font-mono font-bold text-slate-700 border border-slate-200">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>{formatTimer(timerSeconds)}</span>
          </div>
          <span className="hidden sm:inline text-xs text-slate-500 font-semibold">
            {answeredCount}/{totalQ} answered
          </span>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1">
        <div className="flex justify-between text-[11px] font-semibold text-slate-500">
          <span>Question {currentIndex + 1} of {totalQ}</span>
          <span>{progressPercent}% Complete</span>
        </div>
        <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
          <div
            className="bg-brand-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-6">
        <div>
          <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded bg-brand-50 text-brand-700 border border-brand-200">
            Question #{currentIndex + 1}
          </span>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-3 leading-snug">
            {currentQ.question}
          </h3>
        </div>

        {/* Code Snippet Box (if question contains code) */}
        {currentQ.codeSnippet && currentQ.codeSnippet.trim() !== '' && (
          <div className="bg-slate-900 text-slate-100 rounded-2xl p-4 font-mono text-xs overflow-x-auto shadow-inner border border-slate-800">
            <pre><code>{currentQ.codeSnippet}</code></pre>
          </div>
        )}

        {/* Options List */}
        <div className="space-y-3">
          {currentQ.options?.map((opt) => {
            const isSelected = selectedOptionId === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => handleSelectOption(currentQ._id, opt.id)}
                className={`w-full text-left p-4 rounded-2xl border text-xs sm:text-sm font-medium transition-all flex items-start gap-3.5 ${
                  isSelected
                    ? 'bg-brand-50/70 border-brand-500 text-brand-900 ring-2 ring-brand-500/20 shadow-sm'
                    : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div
                  className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-[11px] font-bold border transition-colors ${
                    isSelected
                      ? 'bg-brand-600 border-brand-600 text-white'
                      : 'border-slate-300 text-slate-400 bg-white'
                  }`}
                >
                  {opt.id.toUpperCase()}
                </div>
                <span className="leading-relaxed flex-1">{opt.text}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Navigation Controls */}
      <div className="flex items-center justify-between gap-3 pt-2">
        <button
          type="button"
          disabled={currentIndex === 0}
          onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
          className="px-4 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-50 disabled:opacity-40 transition-all flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Previous
        </button>

        {currentIndex < totalQ - 1 ? (
          <button
            type="button"
            onClick={() => setCurrentIndex((prev) => Math.min(totalQ - 1, prev + 1))}
            className="px-5 py-2.5 bg-slate-900 hover:bg-brand-600 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
          >
            Next Question
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        ) : (
          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmit}
            className="px-6 py-2.5 bg-accent-600 hover:bg-accent-700 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center gap-1.5 disabled:bg-accent-400"
          >
            {submitting ? 'Evaluating Answers...' : 'Submit Assessment'}
            <CheckCircle2 className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
