import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { careerService, skillService } from '../services/api';
import { useAuth } from '../context/AuthContext';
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
  GitCompare,
  CheckCircle2,
  AlertTriangle,
  HelpCircle,
  ArrowRight,
  Target,
  Sparkles,
  Map,
  Compass,
  UploadCloud,
  FileText,
  Zap,
  Award,
  Youtube,
} from 'lucide-react';

export const SkillGapAnalysis = () => {
  const { refreshUser } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('known'); // 'known' | 'discover'
  const [careers, setCareers] = useState([]);
  const [selectedCareerId, setSelectedCareerId] = useState('');
  const [gapData, setGapData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applyingGoal, setApplyingGoal] = useState(false);

  // Discover Goal from Resume / Skills state
  const [resumeInput, setResumeInput] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const fileInputRef = useRef(null);
  const [discovering, setDiscovering] = useState(false);
  const [discoveryResult, setDiscoveryResult] = useState(null);
  const [discoveryError, setDiscoveryError] = useState(null);

  const loadAll = async () => {
    try {
      setLoading(true);
      const [gapRes, careersRes] = await Promise.all([
        skillService.getGapAnalysis(),
        careerService.getAll(),
      ]);

      if (careersRes.data.success) {
        setCareers(careersRes.data.data);
      }

      if (gapRes.data.success) {
        setGapData(gapRes.data);
        if (gapRes.data.data?.career) {
          setSelectedCareerId(gapRes.data.data.career);
        } else {
          // Default to Discover mode if student has not chosen any goal yet
          setMode('discover');
        }
      }
    } catch (err) {
      console.error('Failed loading gap analysis:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleApplyGoal = async (careerIdToApply) => {
    const cid = careerIdToApply || selectedCareerId;
    if (!cid) return;

    try {
      setApplyingGoal(true);
      const res = await skillService.applyGoalAndAnalyze(cid);
      if (res.data.success) {
        setSelectedCareerId(cid);
        setGapData({ hasSelectedCareer: true, data: res.data.data.gapReport });
        setMode('known');
        await refreshUser();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to compute skill gap for selected career.');
    } finally {
      setApplyingGoal(false);
    }
  };

  const handleDiscoverFromResume = async (e) => {
    e.preventDefault();
    setDiscoveryError(null);

    if (!resumeFile && (!resumeInput || resumeInput.trim().length < 15)) {
      setDiscoveryError('Please upload a PDF/DOCX/TXT resume OR type/paste your skills (min 15 chars).');
      return;
    }

    try {
      setDiscovering(true);
      let payload;
      if (resumeFile) {
        const fd = new FormData();
        fd.append('resumeFile', resumeFile);
        payload = fd;
      } else {
        payload = { resumeText: resumeInput };
      }

      const res = await skillService.recommendFromResume(payload);
      if (res.data.success) {
        setDiscoveryResult(res.data.data);
      }
    } catch (err) {
      setDiscoveryError(err.response?.data?.message || 'Failed to analyze resume for goal discovery.');
    } finally {
      setDiscovering(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading AI Skill Gap Analyzer..." />;
  }

  const report = gapData?.data;
  const gaps = report?.gaps || [];

  const chartData = gaps.map((g) => ({
    skill: g.skillName.length > 12 ? g.skillName.slice(0, 11) + '…' : g.skillName,
    Current: g.currentScore || 0,
    Target: g.requiredScore || 70,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200">
              AI Skill Gap & Goal Engine
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            AI Skill Gap Analyzer
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">
            Already know your target role? Pick it directly. Unsure about your career goal? Upload your resume or list your skills so AI discovers your best-fit role, gaps, and roadmap.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            to="/roadmap"
            className="px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center gap-1.5"
          >
            <Map className="w-4 h-4" />
            <span>Courses & Roadmap</span>
          </Link>
          <Link
            to="/resume-analyzer"
            className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
          >
            <FileText className="w-4 h-4" />
            <span>Deep Resume Audit</span>
          </Link>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="bg-white rounded-2xl border border-slate-200 p-2 inline-flex flex-wrap gap-2 shadow-sm">
        <button
          onClick={() => setMode('known')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            mode === 'known'
              ? 'bg-brand-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Target className="w-4 h-4" />
          I Know My Goal (Direct Gap & Roadmap)
        </button>
        <button
          onClick={() => setMode('discover')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
            mode === 'discover'
              ? 'bg-accent-600 text-white shadow-sm'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Compass className="w-4 h-4" />
          I Don&apos;t Know My Goal Yet (Discover from Resume)
        </button>
      </div>

      {/* ==================== MODE 2: DISCOVER GOAL FROM RESUME / SKILLS ==================== */}
      {mode === 'discover' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-accent-600" />
                Upload Resume or Enter Your Skills
              </h2>
            </div>

            <form onSubmit={handleDiscoverFromResume} className="space-y-4">
              <label className="block border-2 border-dashed border-slate-200 hover:border-brand-400 rounded-2xl p-4 text-center cursor-pointer bg-slate-50/70 transition-colors">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.txt,.png,.jpg,.jpeg"
                  onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                  className="hidden"
                />
                <UploadCloud className="w-7 h-7 text-brand-600 mx-auto mb-1.5" />
                <p className="text-xs font-bold text-slate-700">
                  {resumeFile ? `Selected: ${resumeFile.name}` : 'Click to Upload PDF, DOCX, TXT, or PNG/JPG Resume (OCR)'}
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">Or paste your skills & projects below</p>
              </label>
              {resumeFile && (
                <button
                  type="button"
                  onClick={() => {
                    setResumeFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                  }}
                  className="text-[11px] font-bold text-red-600 hover:underline"
                >
                  Remove selected file
                </button>
              )}

              <textarea
                rows={7}
                value={resumeInput}
                onChange={(e) => setResumeInput(e.target.value)}
                placeholder="Paste your resume text or list what you currently know (e.g., Java, SQL, Spring Boot, HTML, CSS, React, Python, Pandas)..."
                className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-800 focus:ring-2 focus:ring-accent-500 outline-none"
              />

              {discoveryError && (
                <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 p-2.5 rounded-xl">
                  {discoveryError}
                </p>
              )}

              <button
                type="submit"
                disabled={discovering}
                className="w-full py-3 px-4 bg-accent-600 hover:bg-accent-700 text-white rounded-xl text-xs font-extrabold transition-all shadow-sm flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <Zap className="w-4 h-4" />
                {discovering ? 'Matching Resume to Industry Careers...' : 'Discover My Best Career Goal & Skill Gaps'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-4">
            {!discoveryResult ? (
              <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-3 h-full flex flex-col items-center justify-center">
                <Compass className="w-12 h-12 text-slate-300" />
                <h3 className="text-base font-extrabold text-slate-800">Career Discovery Engine Ready</h3>
                <p className="text-xs text-slate-500 max-w-md leading-relaxed">
                  Upload your resume or list your technical skills on the left. AI will identify your strongest matching career paths, show missing skills for each, and let you generate a gap report + roadmap in one click.
                </p>
              </div>
            ) : (
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-5">
                <div>
                  <p className="text-[11px] font-bold uppercase text-slate-400 tracking-wider">
                    Detected Skills in Your Resume / Profile
                  </p>
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {discoveryResult.detectedCoreSkills?.length > 0 ? (
                      discoveryResult.detectedCoreSkills.map((sk) => (
                        <span
                          key={sk}
                          className="px-2.5 py-1 rounded-full bg-brand-50 text-brand-700 border border-brand-200 text-[11px] font-bold"
                        >
                          ✓ {sk}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-500">No specific core keywords matched — showing beginner-friendly paths.</span>
                    )}
                    {discoveryResult.detectedBonusSkills?.map((b) => (
                      <span
                        key={b}
                        className="px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 border border-slate-200 text-[11px] font-semibold"
                      >
                        + {b}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <h3 className="text-sm font-extrabold text-slate-900">
                    Top Recommended Career Goals for You
                  </h3>
                  {discoveryResult.recommendations?.map((rec, idx) => (
                    <div
                      key={rec.careerId}
                      className={`p-4 rounded-2xl border transition-all ${
                        idx === 0
                          ? 'bg-accent-50/40 border-accent-300'
                          : 'bg-slate-50 border-slate-200'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-slate-900 text-white">
                              #{idx + 1} Best Fit
                            </span>
                            <h4 className="text-sm font-extrabold text-slate-900">{rec.title}</h4>
                            <span className="text-xs font-extrabold text-accent-700">
                              {rec.matchPercentage}% Resume Match
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600 mt-1">{rec.reason}</p>
                          {rec.missingSkills?.length > 0 && (
                            <p className="text-[11px] text-amber-700 font-semibold mt-1">
                              Priority Gaps to Learn: {rec.missingSkills.join(', ')}
                            </p>
                          )}
                        </div>

                        <button
                          type="button"
                          disabled={applyingGoal}
                          onClick={() => handleApplyGoal(rec.careerId)}
                          className="px-4 py-2 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5 transition-all shadow-sm"
                        >
                          <span>Select Goal & Get Roadmap</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==================== MODE 1: KNOWN GOAL + QUANTITATIVE GAP ANALYSIS ==================== */}
      {mode === 'known' && (
        <div className="space-y-6">
          {/* Quick Inline Goal Switcher */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Target className="w-5 h-5 text-brand-600 shrink-0" />
              <div>
                <p className="text-xs font-bold text-slate-800">Active Career Goal for Gap Comparison</p>
                <p className="text-[11px] text-slate-500">Switch target career anytime to recalculate gaps & roadmap immediately</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <select
                value={selectedCareerId}
                onChange={(e) => setSelectedCareerId(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:ring-2 focus:ring-brand-500"
              >
                <option value="">-- Choose Target Career --</option>
                {careers.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.title} ({c.category})
                  </option>
                ))}
              </select>
              <button
                type="button"
                disabled={!selectedCareerId || applyingGoal}
                onClick={() => handleApplyGoal(selectedCareerId)}
                className="px-4 py-2 bg-slate-900 hover:bg-brand-600 text-white rounded-xl text-xs font-bold transition-all disabled:opacity-50"
              >
                {applyingGoal ? 'Calculating...' : 'Analyze Gaps'}
              </button>
            </div>
          </div>

          {!report ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-8 text-center space-y-3">
              <GitCompare className="w-10 h-10 text-brand-600 mx-auto" />
              <h3 className="text-base font-extrabold text-slate-900">Select a Career Above or Discover From Resume</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto">
                Choose any target role from the dropdown above and click &quot;Analyze Gaps&quot;, or switch to the &quot;Discover from Resume&quot; tab if you are undecided.
              </p>
            </div>
          ) : (
            <>
              {/* Summary Metrics */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
                  <p className="text-[11px] font-bold text-slate-500 uppercase">Target Role</p>
                  <p className="text-sm font-extrabold text-slate-900 mt-1">{report.careerTitle}</p>
                </div>
                <div className="bg-accent-50/70 rounded-2xl border border-accent-200 p-4 shadow-sm">
                  <p className="text-[11px] font-bold text-accent-700 uppercase">Strong Skills</p>
                  <p className="text-2xl font-extrabold text-accent-800 mt-0.5">{report.strongSkillsCount || 0}</p>
                </div>
                <div className="bg-amber-50/70 rounded-2xl border border-amber-200 p-4 shadow-sm">
                  <p className="text-[11px] font-bold text-amber-700 uppercase">Partial Gaps</p>
                  <p className="text-2xl font-extrabold text-amber-800 mt-0.5">{report.partialSkillsCount || 0}</p>
                </div>
                <div className="bg-slate-100 rounded-2xl border border-slate-200 p-4 shadow-sm">
                  <p className="text-[11px] font-bold text-slate-600 uppercase">Missing / Unassessed</p>
                  <p className="text-2xl font-extrabold text-slate-800 mt-0.5">{report.missingSkillsCount || 0}</p>
                </div>
              </div>

              {/* Gap Comparison Chart */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm">
                <h3 className="text-sm font-extrabold text-slate-900 mb-1">
                  Visual Deficit Chart: Current Proficiency vs Benchmark ({report.careerTitle})
                </h3>
                <p className="text-[11px] text-slate-500 mb-4">
                  Each bar compares your verified assessment score against the minimum industry target.
                </p>
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 10, right: 16, left: -15, bottom: 10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                      <XAxis dataKey="skill" tick={{ fontSize: 11, fill: '#475569' }} interval={0} />
                      <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#64748b' }} />
                      <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '12px' }} />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Bar dataKey="Current" name="Your Score %" fill="#0284c7" radius={[6, 6, 0, 0]} />
                      <Bar dataKey="Target" name="Benchmark Target %" fill="#10b981" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Skill-by-Skill Action Cards */}
              <div className="space-y-3">
                <h3 className="text-sm font-extrabold text-slate-900">Priority Skill Deficit Breakdown</h3>
                {gaps.map((gap) => {
                  const isStrong = gap.status === 'strong';
                  const isPartial = gap.status === 'partial';
                  return (
                    <div
                      key={gap.skillName}
                      className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {isStrong ? (
                            <CheckCircle2 className="w-4 h-4 text-accent-600" />
                          ) : isPartial ? (
                            <AlertTriangle className="w-4 h-4 text-amber-500" />
                          ) : (
                            <HelpCircle className="w-4 h-4 text-slate-400" />
                          )}
                          <span className="text-sm font-extrabold text-slate-900">{gap.skillName}</span>
                          <span
                            className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full border uppercase ${
                              isStrong
                                ? 'bg-accent-50 text-accent-700 border-accent-200'
                                : isPartial
                                ? 'bg-amber-50 text-amber-700 border-amber-200'
                                : 'bg-red-50 text-red-700 border-red-200'
                            }`}
                          >
                            {isStrong ? 'Strong (Goal Met)' : isPartial ? `Gap: -${gap.gapScore}%` : 'Missing / Unassessed'}
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                            Priority: {gap.priority}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600">{gap.recommendation}</p>
                        <div className="w-full max-w-md bg-slate-100 rounded-full h-2 overflow-hidden mt-1">
                          <div
                            className={`h-2 rounded-full ${
                              isStrong ? 'bg-accent-500' : isPartial ? 'bg-amber-500' : 'bg-slate-300'
                            }`}
                            style={{ width: `${gap.currentScore || 0}%` }}
                          />
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <div className="text-right mr-1">
                          <p className="text-xs font-extrabold text-slate-900">
                            {gap.currentScore || 0}% <span className="text-slate-400 font-semibold">/ {gap.requiredScore}%</span>
                          </p>
                          <p className="text-[10px] text-slate-500">{gap.currentLevel}</p>
                        </div>
                        <Link
                          to={`/study-material?skill=${encodeURIComponent(gap.skillName)}`}
                          className="px-3 py-2 rounded-xl text-xs font-bold bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 flex items-center gap-1 transition-all"
                          title="Open Notes & YouTube Tutorials"
                        >
                          <Youtube className="w-3.5 h-3.5" />
                          <span>Study</span>
                        </Link>
                        <button
                          onClick={() => navigate(`/assessments/${encodeURIComponent(gap.skillName.toLowerCase())}`)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
                            isStrong
                              ? 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                              : 'bg-brand-600 hover:bg-brand-700 text-white shadow-sm'
                          }`}
                        >
                          <Award className="w-3.5 h-3.5" />
                          <span>{isStrong ? 'Retest' : 'Take Test'}</span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  );
};
