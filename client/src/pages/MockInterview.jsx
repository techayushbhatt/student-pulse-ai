import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { careerService, interviewService } from '../services/api';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import {
  Mic,
  MicOff,
  Volume2,
  Play,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Sparkles,
  Award,
  MessageSquare,
  Lightbulb,
  History,
  RotateCcw,
  AlertCircle,
} from 'lucide-react';

export const MockInterview = () => {
  const { profile } = useAuth();
  const [phase, setPhase] = useState('setup'); // 'setup' | 'active' | 'result'
  const [careers, setCareers] = useState([]);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  // Setup config
  const [targetRole, setTargetRole] = useState('');
  const [interviewType, setInterviewType] = useState('Mixed'); // 'Technical' | 'Non-Technical / HR' | 'Mixed'
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [starting, setStarting] = useState(false);

  // Active interview state
  const [session, setSession] = useState(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answersMap, setAnswersMap] = useState({}); // { [qIndex]: { text, mode, durationSeconds } }
  const [showHint, setShowHint] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Voice Recognition, Web Audio Meter & Speech Synthesis state
  const [isListening, setIsListening] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [voiceSupported, setVoiceSupported] = useState(true);
  const [voiceError, setVoiceError] = useState(null);
  const recognitionRef = useRef(null);
  const questionStartRef = useRef(Date.now());
  const audioCtxRef = useRef(null);
  const micStreamRef = useRef(null);
  const rafRef = useRef(null);

  const computeVoiceMetrics = (text = '', durationSeconds = 0) => {
    const clean = text.trim();
    const words = clean ? clean.split(/\s+/).length : 0;
    const fillerMatches = clean.match(/\b(um+|uh+|like|basically|actually|you know)\b/gi);
    const fillerCount = fillerMatches ? fillerMatches.length : 0;
    const wpm = words > 0 && durationSeconds > 0 ? Math.round((words / Math.max(durationSeconds, 1)) * 60) : 0;
    return { words, wpm, fillerCount };
  };

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceSupported(false);
    }

    const loadInit = async () => {
      try {
        setLoading(true);
        const [carRes, histRes] = await Promise.all([
          careerService.getAll(),
          interviewService.getHistory(),
        ]);
        if (carRes.data.success) setCareers(carRes.data.data);
        if (histRes.data.success) setHistory(histRes.data.data);
      } catch (err) {
        console.error('Mock interview init error:', err);
      } finally {
        setLoading(false);
      }
    };

    loadInit();

    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop();
        } catch (e) {}
      }
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (micStreamRef.current) micStreamRef.current.getTracks().forEach((t) => t.stop());
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        audioCtxRef.current.close().catch(() => {});
      }
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  useEffect(() => {
    if (profile?.targetCareerTitle && profile.targetCareerTitle !== 'Not Selected' && !targetRole) {
      setTargetRole(profile.targetCareerTitle);
    }
  }, [profile, targetRole]);

  const stopAudioMeter = () => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setMicLevel(0);
  };

  const startAudioMeter = async () => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 128;
      source.connect(analyser);
      const dataArray = new Uint8Array(analyser.frequencyBinCount);

      const tick = () => {
        analyser.getByteFrequencyData(dataArray);
        const avg = dataArray.reduce((sum, val) => sum + val, 0) / dataArray.length;
        setMicLevel(Math.min(100, Math.round((avg / 128) * 100)));
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch {
      // Gracefully skip mic meter if blocked while SpeechRecognition still runs
    }
  };

  const stopVoiceRecording = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {}
      recognitionRef.current = null;
    }
    stopAudioMeter();
    setIsListening(false);
  };

  const startVoiceRecording = (qIndex) => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceError('Speech recognition is not supported in this browser. Please type your answer.');
      return;
    }

    setVoiceError(null);
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN';
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      let transcriptChunk = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          transcriptChunk += event.results[i][0].transcript + ' ';
        }
      }
      if (transcriptChunk.trim()) {
        setAnswersMap((prev) => {
          const existing = prev[qIndex]?.text || '';
          const updatedText = (existing ? existing.trim() + ' ' : '') + transcriptChunk.trim();
          return {
            ...prev,
            [qIndex]: {
              text: updatedText,
              mode: 'voice',
              durationSeconds: Math.round((Date.now() - questionStartRef.current) / 1000),
            },
          };
        });
      }
    };

    recognition.onerror = (event) => {
      setVoiceError(`Microphone error (${event.error}). Check browser mic permissions or type below.`);
      stopAudioMeter();
      setIsListening(false);
    };

    recognition.onend = () => {
      stopAudioMeter();
      setIsListening(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    startAudioMeter();
    setIsListening(true);
  };

  const speakQuestion = (text) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.98;
    window.speechSynthesis.speak(utterance);
  };

  const handleStartInterview = async (e) => {
    e.preventDefault();
    try {
      setStarting(true);
      const res = await interviewService.start({
        targetRole: targetRole || 'Full Stack Developer',
        interviewType,
        difficulty,
      });
      if (res.data.success) {
        setSession(res.data.data);
        setAnswersMap({});
        setCurrentIdx(0);
        setShowHint(false);
        questionStartRef.current = Date.now();
        setPhase('active');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Could not start mock interview.');
    } finally {
      setStarting(false);
    }
  };

  const handleTextChange = (qIndex, text) => {
    setAnswersMap((prev) => ({
      ...prev,
      [qIndex]: {
        text,
        mode: prev[qIndex]?.mode === 'voice' ? 'voice' : 'text',
        durationSeconds: Math.round((Date.now() - questionStartRef.current) / 1000),
      },
    }));
  };

  const goToQuestion = (nextIdx) => {
    stopVoiceRecording();
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    setShowHint(false);
    questionStartRef.current = Date.now();
    setCurrentIdx(nextIdx);
  };

  const handleSubmitInterview = async () => {
    stopVoiceRecording();
    if (window.speechSynthesis) window.speechSynthesis.cancel();

    const formattedAnswers = (session?.questions || []).map((q) => {
      const text = answersMap[q.index]?.text || '';
      const durationSeconds = answersMap[q.index]?.durationSeconds || 0;
      const metrics = computeVoiceMetrics(text, durationSeconds);
      return {
        questionIndex: q.index,
        answerText: text,
        answerMode: answersMap[q.index]?.mode || 'text',
        durationSeconds,
        wpm: metrics.wpm,
        fillerCount: metrics.fillerCount,
      };
    });

    const unanswered = formattedAnswers.filter((a) => !a.answerText.trim()).length;
    if (unanswered > 0) {
      const ok = window.confirm(
        `You have ${unanswered} blank answer(s). Finish interview and get your scorecard now?`
      );
      if (!ok) return;
    }

    try {
      setSubmitting(true);
      const res = await interviewService.submit(session._id, formattedAnswers);
      if (res.data.success) {
        setSession(res.data.data);
        setPhase('result');
        const histRes = await interviewService.getHistory();
        if (histRes.data.success) setHistory(histRes.data.data);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to evaluate interview.');
    } finally {
      setSubmitting(false);
    }
  };

  const openPastSession = async (id) => {
    try {
      setLoading(true);
      const res = await interviewService.getDetail(id);
      if (res.data.success) {
        setSession(res.data.data);
        setPhase('result');
      }
    } catch (err) {
      alert('Failed to load interview report.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading AI Mock Interview Studio..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
              Voice + Text AI Interviewer
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            AI Mock Interview Simulator
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">
            Practice Technical, Coding, System Design, and Non-Technical HR rounds tailored to your career goal. Answer via Voice (Mic) or Text and receive your instant AI scorecard.
          </p>
        </div>

        {phase !== 'setup' && (
          <button
            onClick={() => {
              stopVoiceRecording();
              setPhase('setup');
              setSession(null);
            }}
            className="px-4 py-2 bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            New Interview Session
          </button>
        )}
      </div>

      {/* ==================== PHASE 1: SETUP & PAST HISTORY ==================== */}
      {phase === 'setup' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleStartInterview}
            className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 sm:p-7 shadow-sm space-y-5"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center">
                <Mic className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-extrabold text-slate-900">Configure Your Mock Interview</h2>
                <p className="text-[11px] text-slate-500">5 dynamic questions • Voice & Text enabled • Instant AI grading</p>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Target Job Role</label>
              <select
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:ring-2 focus:ring-purple-500"
              >
                <option value="">Auto-detect ({profile?.targetCareerTitle || 'Full Stack Developer'})</option>
                {careers.map((c) => (
                  <option key={c._id} value={c.title}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Interview Round Type</label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {[
                  { id: 'Technical', label: 'Technical & Coding', desc: 'Architecture, DSA & core tech' },
                  { id: 'Non-Technical / HR', label: 'Non-Technical / HR', desc: 'STAR behavioral & soft skills' },
                  { id: 'Mixed', label: 'Mixed Placement', desc: '3 Tech + 2 HR questions' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setInterviewType(opt.id)}
                    className={`p-3.5 rounded-2xl border text-left transition-all ${
                      interviewType === opt.id
                        ? 'bg-purple-50 border-purple-500 ring-2 ring-purple-500/20'
                        : 'bg-slate-50 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    <p className="text-xs font-extrabold text-slate-900">{opt.label}</p>
                    <p className="text-[10px] text-slate-500 mt-0.5">{opt.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700">Difficulty Level</label>
              <div className="flex gap-2">
                {['Beginner', 'Intermediate', 'Advanced'].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setDifficulty(lvl)}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-bold border transition-all ${
                      difficulty === lvl
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={starting}
              className="w-full py-3.5 px-5 bg-purple-600 hover:bg-purple-700 text-white rounded-xl text-xs font-extrabold transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <Play className="w-4 h-4" />
              {starting ? 'Generating Personalized Questions...' : 'Start Mock Interview Session'}
            </button>
          </form>

          {/* Past Interview History */}
          <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <History className="w-4 h-4 text-brand-600" />
              Completed Interview Reports ({history.length})
            </h3>

            {history.length === 0 ? (
              <div className="py-10 text-center space-y-2 text-xs text-slate-500">
                <MessageSquare className="w-9 h-9 text-slate-300 mx-auto" />
                <p className="font-semibold">No mock interviews completed yet.</p>
                <p>Start a session on the left to practice Voice or Text answers!</p>
              </div>
            ) : (
              <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
                {history.map((item) => (
                  <button
                    key={item._id}
                    onClick={() => openPastSession(item._id)}
                    className="w-full text-left p-3.5 rounded-2xl border border-slate-200 hover:border-purple-300 hover:bg-purple-50/30 transition-all flex items-center justify-between"
                  >
                    <div>
                      <p className="text-xs font-extrabold text-slate-900">{item.targetRole}</p>
                      <p className="text-[11px] text-slate-500">
                        {item.interviewType} • {item.difficulty}
                      </p>
                      <p className="text-[10px] text-slate-400 mt-0.5">
                        {new Date(item.completedAt || item.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="text-right">
                      <span
                        className={`text-sm font-black ${
                          item.overallScore >= 70 ? 'text-accent-600' : 'text-amber-600'
                        }`}
                      >
                        {item.overallScore}%
                      </span>
                      <p className="text-[10px] font-bold text-brand-600">View Report →</p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== PHASE 2: ACTIVE INTERVIEW ROOM ==================== */}
      {phase === 'active' && session && (
        <div className="max-w-4xl mx-auto space-y-5">
          {/* Progress Header */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-extrabold text-slate-900">
                {session.targetRole} — {session.interviewType} ({session.difficulty})
              </p>
              <p className="text-[11px] text-slate-500">
                Question {currentIdx + 1} of {session.questions.length}
              </p>
            </div>

            <div className="flex items-center gap-1.5">
              {session.questions.map((q, idx) => (
                <button
                  key={q.index}
                  onClick={() => goToQuestion(idx)}
                  className={`w-8 h-8 rounded-lg text-xs font-extrabold border transition-all ${
                    idx === currentIdx
                      ? 'bg-purple-600 text-white border-purple-600'
                      : answersMap[q.index]?.text?.trim()
                      ? 'bg-accent-50 text-accent-700 border-accent-300'
                      : 'bg-slate-50 text-slate-500 border-slate-200'
                  }`}
                >
                  {q.index}
                </button>
              ))}
            </div>
          </div>

          {/* Question Panel */}
          {(() => {
            const q = session.questions[currentIdx];
            const ans = answersMap[q.index] || { text: '', mode: 'text' };

            return (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                      {q.category}
                    </span>
                    <span className="text-xs font-bold text-slate-500">{q.topic}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => speakQuestion(q.question)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-[11px] font-bold flex items-center gap-1.5"
                    >
                      <Volume2 className="w-3.5 h-3.5 text-brand-600" />
                      Read Aloud
                    </button>
                    {q.hint && (
                      <button
                        type="button"
                        onClick={() => setShowHint((h) => !h)}
                        className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-[11px] font-bold flex items-center gap-1.5"
                      >
                        <Lightbulb className="w-3.5 h-3.5" />
                        {showHint ? 'Hide Hint' : 'Show Hint'}
                      </button>
                    )}
                  </div>
                </div>

                <h2 className="text-lg font-extrabold text-slate-900 leading-snug">{q.question}</h2>

                {showHint && q.hint && (
                  <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
                    <strong>Interviewer Hint:</strong> {q.hint}
                  </div>
                )}

                {/* Voice + Text Input Bar */}
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold text-slate-700">
                      Your Answer ({ans.mode === 'voice' ? '🎙 Voice Transcribed' : '⌨ Text Mode'})
                    </span>

                    {voiceSupported ? (
                      <button
                        type="button"
                        onClick={() =>
                          isListening ? stopVoiceRecording() : startVoiceRecording(q.index)
                        }
                        className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-all shadow-sm ${
                          isListening
                            ? 'bg-red-600 hover:bg-red-700 text-white animate-pulse'
                            : 'bg-brand-50 hover:bg-brand-100 text-brand-700 border border-brand-200'
                        }`}
                      >
                        {isListening ? (
                          <>
                            <MicOff className="w-4 h-4" />
                            Stop Voice Recording
                          </>
                        ) : (
                          <>
                            <Mic className="w-4 h-4" />
                            Speak Answer (Voice Mic)
                          </>
                        )}
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-400">
                        Voice Mic unsupported in this browser — type answer below
                      </span>
                    )}
                  </div>

                  {isListening && (
                    <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-bold text-emerald-800">
                        <span>Live Mic Input Signal</span>
                        <span>{micLevel}%</span>
                      </div>
                      <div className="w-full h-2 bg-emerald-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 transition-all duration-75"
                          style={{ width: `${Math.max(6, micLevel)}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {voiceError && (
                    <p className="text-xs text-red-600 bg-red-50 border border-red-200 p-2.5 rounded-xl flex items-center gap-1.5">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      {voiceError}
                    </p>
                  )}

                  <textarea
                    rows={6}
                    value={ans.text}
                    onChange={(e) => handleTextChange(q.index, e.target.value)}
                    placeholder="Speak into your microphone or type your structured answer here (explain core concepts, trade-offs, or STAR examples)..."
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm text-slate-800 focus:ring-2 focus:ring-purple-500 outline-none leading-relaxed"
                  />

                  {(() => {
                    const m = computeVoiceMetrics(ans.text, ans.durationSeconds);
                    return (
                      <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500">
                        <span>Words: <strong className="text-slate-700">{m.words}</strong></span>
                        <span>Speaking Pace: <strong className="text-slate-700">{m.wpm ? `${m.wpm} WPM` : '—'}</strong></span>
                        <span>Filler Words: <strong className={m.fillerCount > 3 ? 'text-amber-700' : 'text-slate-700'}>{m.fillerCount}</strong></span>
                      </div>
                    );
                  })()}
                </div>

                {/* Footer Controls */}
                <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5 pt-2">
                  <button
                    type="button"
                    disabled={currentIdx === 0}
                    onClick={() => goToQuestion(currentIdx - 1)}
                    className="px-4 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-xl text-xs font-bold disabled:opacity-40 flex items-center justify-center gap-1.5"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Previous
                  </button>

                  <div className="flex flex-wrap items-center justify-end gap-2">
                    {currentIdx < session.questions.length - 1 && (
                      <button
                        type="button"
                        onClick={() => goToQuestion(currentIdx + 1)}
                        className="flex-1 sm:flex-initial px-5 py-2.5 bg-slate-900 hover:bg-brand-600 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5"
                      >
                        Next Question
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={submitting}
                      onClick={handleSubmitInterview}
                      className="flex-1 sm:flex-initial px-5 sm:px-6 py-2.5 bg-accent-600 hover:bg-accent-700 text-white rounded-xl text-xs font-extrabold shadow-md flex items-center justify-center gap-1.5 disabled:opacity-60"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      {submitting ? 'Evaluating Interview...' : 'Finish & View Instant Result'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      )}

      {/* ==================== PHASE 3: INSTANT SCORECARD RESULT ==================== */}
      {phase === 'result' && session && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-slate-900 via-purple-950 to-brand-900 text-white rounded-3xl p-6 sm:p-8 shadow-md grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7 space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[11px] font-bold text-accent-300 border border-white/10">
                <Sparkles className="w-3.5 h-3.5" />
                Evaluated by {session.evaluationSource === 'gemini-ai' ? 'Gemini AI Evaluator' : 'Rubric Evaluator'}
              </div>
              <h2 className="text-2xl font-extrabold">
                {session.targetRole} — {session.interviewType} Result
              </h2>
              <p className="text-xs text-slate-200 leading-relaxed">{session.overallFeedback}</p>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10 text-center">
                <p className="text-[10px] uppercase font-bold text-slate-300">Overall</p>
                <p className="text-2xl font-black text-accent-400">{session.overallScore}%</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10 text-center">
                <p className="text-[10px] uppercase font-bold text-slate-300">Technical</p>
                <p className="text-2xl font-black text-white">{session.technicalScore}%</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10 text-center">
                <p className="text-[10px] uppercase font-bold text-slate-300">Communication</p>
                <p className="text-2xl font-black text-brand-300">{session.communicationScore}%</p>
              </div>
              <div className="p-3.5 rounded-2xl bg-white/10 border border-white/10 text-center">
                <p className="text-[10px] uppercase font-bold text-slate-300">Confidence</p>
                <p className="text-2xl font-black text-purple-300">{session.confidenceScore}%</p>
              </div>
            </div>
          </div>

          {/* Per-question score graph + Strengths/Improvements */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
              <h3 className="text-sm font-extrabold text-slate-900 mb-3 flex items-center gap-2">
                <Award className="w-4 h-4 text-purple-600" />
                Question-by-Question Score Breakdown
              </h3>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={(session.responses || []).map((r) => ({
                      q: `Q${r.questionIndex}`,
                      Score: r.score,
                    }))}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                    <XAxis dataKey="q" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                    <Bar dataKey="Score" fill="#7c3aed" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
              <div>
                <h4 className="text-xs font-extrabold uppercase text-accent-700 mb-1.5">Key Strengths</h4>
                <ul className="space-y-1 text-xs text-slate-700">
                  {(session.strengths || []).map((s, i) => (
                    <li key={i}>• {s}</li>
                  ))}
                </ul>
              </div>
              <div className="pt-2 border-t border-slate-100">
                <h4 className="text-xs font-extrabold uppercase text-amber-700 mb-1.5">Actionable Improvements</h4>
                <ul className="space-y-1 text-xs text-slate-700">
                  {(session.improvements || []).map((imp, i) => (
                    <li key={i}>• {imp}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Detailed Q&A Review */}
          <div className="space-y-4">
            <h3 className="text-sm font-extrabold text-slate-900">Detailed Question Feedback & Ideal Answers</h3>
            {(session.responses || []).map((resp) => (
              <div key={resp.questionIndex} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-slate-900 text-white">
                      Q{resp.questionIndex}
                    </span>
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-purple-50 text-purple-700">
                      {resp.category}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-400">
                      Mode: {resp.answerMode === 'voice' ? '🎙 Voice' : '⌨ Text'}
                      {resp.wpm ? ` • ${resp.wpm} WPM` : ''}
                      {typeof resp.fillerCount === 'number' && resp.answerMode === 'voice'
                        ? ` • ${resp.fillerCount} fillers`
                        : ''}
                    </span>
                  </div>
                  <span
                    className={`text-sm font-black ${
                      resp.score >= 70 ? 'text-accent-600' : resp.score >= 45 ? 'text-amber-600' : 'text-red-600'
                    }`}
                  >
                    {resp.score}/100
                  </span>
                </div>

                <p className="text-sm font-bold text-slate-900">{resp.questionText}</p>

                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                  <strong className="text-slate-900 block mb-0.5">Your Answer:</strong>
                  {resp.answerText || <span className="italic text-slate-400">No answer submitted.</span>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="p-3 rounded-xl bg-accent-50/50 border border-accent-200 text-accent-900">
                    <strong className="block text-[10px] uppercase text-accent-700 mb-0.5">What Worked</strong>
                    {resp.strengthFeedback}
                  </div>
                  <div className="p-3 rounded-xl bg-amber-50/50 border border-amber-200 text-amber-900">
                    <strong className="block text-[10px] uppercase text-amber-700 mb-0.5">How to Improve</strong>
                    {resp.improvementFeedback}
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-brand-50/50 border border-brand-200 text-xs text-brand-950">
                  <strong className="block text-[10px] uppercase text-brand-700 mb-0.5">Ideal Sample Answer</strong>
                  {resp.idealAnswer}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
