import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { assessmentService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import {
  Award,
  Clock,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Flag,
} from 'lucide-react';

export const AssessmentTake = () => {
  const { skill } = useParams();
  const [searchParams] = useSearchParams();
  const difficulty = searchParams.get('difficulty') || '';
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  const [quizTitle, setQuizTitle] = useState(skill);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [markedForReview, setMarkedForReview] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [tabSwitchCount, setTabSwitchCount] = useState(0);
  const [examWarning, setExamWarning] = useState('');
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        setLoading(true);
        const res =
          skill === 'mixed'
            ? await assessmentService.getMixedRoleQuiz()
            : await assessmentService.getQuestions(skill, difficulty);

        if (res.data.success) {
          setQuestions(res.data.data);
          setQuizTitle(res.data.skill || skill);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load questions for this skill.');
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [skill, difficulty]);

  // Timer + Recommended countdown
  useEffect(() => {
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const totalAllowedSeconds = Math.max(180, questions.length * 60);
  const remainingSeconds = Math.max(0, totalAllowedSeconds - elapsedSeconds);
  const autoSubmittedRef = useRef(false);

  // Tab-switch exam integrity detector
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && questions.length > 0 && !loading && !submitting) {
        setTabSwitchCount((prev) => {
          const next = prev + 1;
          setExamWarning(
            `Exam Integrity Notice: Tab switch detected (${next}x). Please remain on this assessment tab until submission.`
          );
          return next;
        });
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [questions.length, loading, submitting]);

  // Auto-submit when countdown hits 0
  useEffect(() => {
    if (!loading && questions.length > 0 && remainingSeconds === 0 && !submitting && !autoSubmittedRef.current) {
      autoSubmittedRef.current = true;
      handleSubmit(true);
    }
  }, [loading, questions.length, remainingSeconds, submitting]);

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

  const toggleReviewFlag = (questionId) => {
    setMarkedForReview((prev) => ({
      ...prev,
      [questionId]: !prev[questionId],
    }));
  };

  const handleSubmit = async (forceAutoSubmit = false) => {
    const isAuto = forceAutoSubmit === true;
    const answersPayload = questions.map((q) => ({
      questionId: q._id,
      selectedOptionId: selectedAnswers[q._id] || null,
    }));

    const unansweredCount = answersPayload.filter((a) => !a.selectedOptionId).length;
    if (!isAuto && unansweredCount > 0) {
      const confirmSubmit = window.confirm(
        `You have ${unansweredCount} unanswered question(s). Submit assessment anyway?`
      );
      if (!confirmSubmit) return;
    }

    try {
      setSubmitting(true);
      const submitSkillName = skill === 'mixed' ? quizTitle : questions[0]?.skill || skill;
      const res = await assessmentService.submit({
        skill: submitSkillName,
        answers: answersPayload,
        timeSpentSeconds: elapsedSeconds,
      });

      if (res.data.success) {
        await refreshUser();
        navigate(`/assessments/results/${res.data.data.attemptId}`);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit assessment.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message={`Preparing Smart Assessment for ${skill}...`} />;
  }

  if (error || questions.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200/90 p-8 max-w-lg mx-auto text-center space-y-4">
        <AlertCircle className="w-10 h-10 text-red-500 mx-auto" />
        <h3 className="text-base font-bold text-slate-800">Assessment Unavailable</h3>
        <p className="text-xs text-slate-500">{error || 'No questions available for this domain/difficulty.'}</p>
        <button
          onClick={() => navigate('/assessments')}
          className="px-5 py-2.5 bg-brand-600 text-white rounded-xl text-xs font-bold"
        >
          Return to Smart Assessments
        </button>
      </div>
    );
  }

  const currentQ = questions[currentIndex];
  const totalQ = questions.length;
  const progressPercent = Math.round(((currentIndex + 1) / totalQ) * 100);
  const selectedOptionId = selectedAnswers[currentQ._id];
  const answeredCount = Object.keys(selectedAnswers).length;
  const isFlagged = !!markedForReview[currentQ._id];

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-700 flex items-center justify-center font-bold">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              {skill === 'mixed' ? quizTitle : `${currentQ.skill} Assessment`}
            </h2>
            <p className="text-[11px] text-slate-500">
              Skill: <span className="font-semibold text-slate-700">{currentQ.skill}</span> • Topic:{' '}
              <span className="font-semibold text-slate-700">{currentQ.topic}</span> • {currentQ.difficulty}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 text-xs">
          <div
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono font-bold border ${
              remainingSeconds < 60
                ? 'bg-red-50 text-red-700 border-red-200'
                : 'bg-slate-100 text-slate-700 border-slate-200'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Left: {formatTimer(remainingSeconds)}</span>
          </div>
          <span className="text-xs text-slate-500 font-semibold">
            {answeredCount}/{totalQ} answered
          </span>
        </div>
      </div>

      {/* Question Navigator Palette */}
      {examWarning && (
        <div className="bg-amber-50 border border-amber-300 text-amber-900 rounded-2xl px-4 py-3 text-xs font-semibold flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
            <span>{examWarning}</span>
          </div>
          <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-amber-200/70">
            Switches: {tabSwitchCount}
          </span>
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {questions.map((q, idx) => {
            const answered = !!selectedAnswers[q._id];
            const flagged = !!markedForReview[q._id];
            const isCurrent = idx === currentIndex;
            return (
              <button
                key={q._id}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                className={`w-8 h-8 rounded-lg text-xs font-extrabold transition-all border relative ${
                  isCurrent
                    ? 'bg-brand-600 text-white border-brand-600 ring-2 ring-brand-500/30'
                    : answered
                    ? 'bg-accent-50 text-accent-700 border-accent-300'
                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {idx + 1}
                {flagged && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-500 border border-white" />
                )}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => toggleReviewFlag(currentQ._id)}
          className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border flex items-center gap-1.5 transition-all ${
            isFlagged
              ? 'bg-amber-50 text-amber-700 border-amber-300'
              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Flag className="w-3.5 h-3.5" />
          {isFlagged ? 'Flagged for Review' : 'Mark for Review'}
        </button>
      </div>

      {/* Progress Bar */}
      <div className="space-y-1">
        <div className="flex justify-between text-[11px] font-semibold text-slate-500">
          <span>Question {currentIndex + 1} of {totalQ}</span>
          <span>{progressPercent}% Progress</span>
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
            Question #{currentIndex + 1} • {currentQ.difficulty}
          </span>
          <h3 className="text-base sm:text-lg font-bold text-slate-900 mt-3 leading-snug">
            {currentQ.question}
          </h3>
        </div>

        {currentQ.codeSnippet && currentQ.codeSnippet.trim() !== '' && (
          <div className="bg-slate-900 text-slate-100 rounded-2xl p-4 font-mono text-xs overflow-x-auto shadow-inner border border-slate-800">
            <pre><code>{currentQ.codeSnippet}</code></pre>
          </div>
        )}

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

      {/* Controls */}
      <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-2">
        <button
          type="button"
          disabled={currentIndex === 0}
          onClick={() => setCurrentIndex((prev) => Math.max(0, prev - 1))}
          className="px-4 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-bold hover:bg-slate-50 disabled:opacity-40 transition-all flex items-center justify-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Previous
        </button>

        <div className="flex flex-wrap items-center justify-end gap-2">
          {currentIndex < totalQ - 1 && (
            <button
              type="button"
              onClick={() => setCurrentIndex((prev) => Math.min(totalQ - 1, prev + 1))}
              className="flex-1 sm:flex-initial px-5 py-2.5 bg-slate-900 hover:bg-brand-600 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5"
            >
              Next Question
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmit}
            className="flex-1 sm:flex-initial px-5 sm:px-6 py-2.5 bg-accent-600 hover:bg-accent-700 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1.5 disabled:bg-accent-400"
          >
            {submitting ? 'Evaluating...' : 'Submit Assessment'}
            <CheckCircle2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
