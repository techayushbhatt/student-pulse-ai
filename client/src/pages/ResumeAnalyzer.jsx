import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { careerService, skillService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import {
  FileText,
  UploadCloud,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Zap,
  Copy,
  Check,
  ArrowRight,
  Compass,
} from 'lucide-react';

export const ResumeAnalyzer = () => {
  const { profile } = useAuth();
  const [careers, setCareers] = useState([]);
  const [selectedCareerId, setSelectedCareerId] = useState('');
  const [resumeText, setResumeText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState(null);
  const [copiedIdx, setCopiedIdx] = useState(null);

  useEffect(() => {
    const loadInit = async () => {
      try {
        setLoading(true);
        const [carRes, prevRes] = await Promise.all([
          careerService.getAll(),
          skillService.getResumeAnalysis(),
        ]);
        if (carRes.data.success) setCareers(carRes.data.data);
        if (prevRes.data.success && prevRes.data.data && prevRes.data.data.atsScore > 0) {
          setAnalysis(prevRes.data.data);
        }
      } catch (err) {
        console.error('Resume analyzer load error:', err);
      } finally {
        setLoading(false);
      }
    };

    loadInit();
  }, []);

  useEffect(() => {
    const activeId = profile?.targetCareer?._id || profile?.targetCareer;
    if (activeId && !selectedCareerId) {
      setSelectedCareerId(activeId);
    }
  }, [profile, selectedCareerId]);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    setError(null);

    if (!selectedFile && (!resumeText || resumeText.trim().length < 20)) {
      setError('Please upload a PDF/DOCX/TXT resume OR paste at least 20 characters of resume text.');
      return;
    }

    try {
      setAnalyzing(true);
      let payload;
      if (selectedFile) {
        const fd = new FormData();
        fd.append('resumeFile', selectedFile);
        if (selectedCareerId) fd.append('targetCareerId', selectedCareerId);
        payload = fd;
      } else {
        payload = {
          resumeText,
          ...(selectedCareerId ? { targetCareerId: selectedCareerId } : {}),
        };
      }

      const res = await skillService.analyzeResume(payload);
      if (res.data.success) {
        setAnalysis(res.data.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to analyze resume. Please verify your file or text.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleCopyText = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1500);
  };

  if (loading) {
    return <LoadingSpinner message="Loading Dedicated AI Resume Analyzer..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-accent-50 text-accent-700 border border-accent-200">
              AI ATS & Recruiter Audit
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            AI Resume Analyzer & Optimizer
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">
            Upload your PDF, DOCX, TXT, or PNG/JPG resume screenshot (OCR supported) to get ATS compatibility scoring, section-by-section checks, what keywords/projects to add, and AI-rewritten bullet points.
          </p>
        </div>

        <Link
          to="/gap-analysis"
          className="px-4 py-2.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-800 rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-sm shrink-0"
        >
          <span>View Full Skill Gap Report</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input Form */}
        <form
          onSubmit={handleAnalyze}
          className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4 h-fit"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <FileText className="w-4 h-4 text-brand-600" />
              Resume Input
            </h2>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700">Evaluate Against Target Role</label>
            <select
              value={selectedCareerId}
              onChange={(e) => setSelectedCareerId(e.target.value)}
              className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:ring-2 focus:ring-brand-500"
            >
              <option value="">Auto-Match Best Career Role</option>
              {careers.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.title}
                </option>
              ))}
            </select>
          </div>

          <label className="block border-2 border-dashed border-slate-200 hover:border-brand-400 rounded-2xl p-4 text-center cursor-pointer bg-slate-50/70 transition-colors">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.docx,.txt,.png,.jpg,.jpeg"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              className="hidden"
            />
            <UploadCloud className="w-7 h-7 text-brand-600 mx-auto mb-1" />
            <p className="text-xs font-bold text-slate-700">
              {selectedFile ? `Uploaded: ${selectedFile.name}` : 'Upload Resume (PDF, DOCX, TXT, or PNG/JPG OCR)'}
            </p>
            <p className="text-[10px] text-slate-400">Max 5 MB • Parsed securely on server</p>
          </label>
          {selectedFile && (
            <button
              type="button"
              onClick={() => {
                setSelectedFile(null);
                if (fileInputRef.current) fileInputRef.current.value = '';
              }}
              className="text-[11px] font-bold text-red-600 hover:underline"
            >
              Remove selected file
            </button>
          )}

          <textarea
            rows={9}
            value={resumeText}
            onChange={(e) => setResumeText(e.target.value)}
            placeholder="Or paste your complete resume text here..."
            className="w-full p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs text-slate-800 focus:ring-2 focus:ring-brand-500 outline-none"
          />

          {error && (
            <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 p-2.5 rounded-xl">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={analyzing}
            className="w-full py-3 px-4 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-extrabold transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-60"
          >
            <Sparkles className="w-4 h-4" />
            {analyzing ? 'Auditing Resume with Gemini AI...' : 'Analyze Resume & Suggest Additions'}
          </button>
        </form>

        {/* Analysis Output */}
        <div className="lg:col-span-7 space-y-5">
          {!analysis ? (
            <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-3">
              <Zap className="w-12 h-12 text-slate-300 mx-auto" />
              <h3 className="text-base font-extrabold text-slate-800">Ready to Audit Your Resume</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                Upload a PDF/DOCX resume or paste text on the left. AI will evaluate ATS keyword coverage, missing sections, what additions will boost shortlisting, and rewrite weak project bullets.
              </p>
            </div>
          ) : (
            <>
              {/* Score Banner */}
              <div className="bg-gradient-to-r from-slate-900 to-brand-900 text-white rounded-3xl p-6 shadow-md flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-white/10 text-accent-300 border border-white/10">
                    {analysis.fileName ? `File: ${analysis.fileName}` : 'Analyzed Resume'} • {analysis.wordCount} words
                  </span>
                  <h3 className="text-xl font-extrabold mt-2">
                    ATS Match for {analysis.targetRole}
                  </h3>
                  <p className="text-xs text-brand-100 mt-0.5">{analysis.matchTier}</p>
                </div>
                <div className="bg-white/10 rounded-2xl px-6 py-4 text-center border border-white/10 shrink-0">
                  <p className="text-4xl font-black text-accent-400">{analysis.atsScore}%</p>
                  <p className="text-[10px] uppercase font-bold text-slate-300">ATS Score</p>
                </div>
              </div>

              {/* Matched vs Missing Skills */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
                <h4 className="text-sm font-extrabold text-slate-900">Keyword & Technical Skill Coverage</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-accent-50/50 border border-accent-200">
                    <p className="text-xs font-extrabold text-accent-800 mb-2">
                      Matched Skills ({analysis.matchedSkills?.length || 0})
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(analysis.matchedSkills || []).map((sk) => (
                        <span key={sk} className="px-2.5 py-1 rounded-full bg-white border border-accent-200 text-accent-700 text-[11px] font-bold">
                          ✓ {sk}
                        </span>
                      ))}
                      {(!analysis.matchedSkills || analysis.matchedSkills.length === 0) && (
                        <span className="text-xs text-slate-500">No role keywords matched yet.</span>
                      )}
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-red-50/50 border border-red-200">
                    <p className="text-xs font-extrabold text-red-800 mb-2">
                      Missing Skills to Add ({analysis.missingSkills?.length || 0})
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(analysis.missingSkills || []).map((m, i) => {
                        const name = typeof m === 'string' ? m : m.skillName;
                        return (
                          <span key={i} className="px-2.5 py-1 rounded-full bg-white border border-red-200 text-red-700 text-[11px] font-bold">
                            + {name}
                          </span>
                        );
                      })}
                      {(!analysis.missingSkills || analysis.missingSkills.length === 0) && (
                        <span className="text-xs text-accent-700 font-semibold">All required core skills detected!</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* What to Add & Section Audit */}
              <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
                <h4 className="text-sm font-extrabold text-slate-900">
                  What You Should Add & Fix in Your Resume
                </h4>

                <ul className="space-y-2">
                  {(analysis.suggestedAdditions || analysis.recommendations || []).map((item, idx) => (
                    <li
                      key={idx}
                      className="p-3 rounded-xl bg-brand-50/50 border border-brand-100 text-xs text-slate-800 font-medium flex items-start gap-2"
                    >
                      <Zap className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {analysis.sectionChecks && analysis.sectionChecks.length > 0 && (
                  <div className="pt-2 space-y-2">
                    <p className="text-xs font-extrabold text-slate-700">Section-by-Section Audit</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {analysis.sectionChecks.map((sec, idx) => (
                        <div key={idx} className="p-3 rounded-xl border border-slate-200 bg-slate-50/60 text-xs">
                          <div className="flex items-center gap-1.5 font-bold text-slate-800 mb-1">
                            {sec.status === 'present' ? (
                              <CheckCircle2 className="w-4 h-4 text-accent-600 shrink-0" />
                            ) : sec.status === 'partial' ? (
                              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                            ) : (
                              <XCircle className="w-4 h-4 text-red-500 shrink-0" />
                            )}
                            <span>{sec.section}</span>
                          </div>
                          <p className="text-[11px] text-slate-600">{sec.tip}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* AI Bullet Rewrites */}
              {analysis.bulletRewrites && analysis.bulletRewrites.length > 0 && (
                <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-3">
                  <h4 className="text-sm font-extrabold text-slate-900">
                    AI Bullet-Point Upgrades (Before → After)
                  </h4>
                  {analysis.bulletRewrites.map((rw, idx) => (
                    <div key={idx} className="p-4 rounded-2xl border border-slate-200 bg-slate-50 space-y-2 text-xs">
                      <p className="text-slate-500">
                        <strong className="text-red-600 uppercase text-[10px]">Before: </strong>
                        {rw.before}
                      </p>
                      <div className="flex items-start justify-between gap-3 pt-1 border-t border-slate-200">
                        <p className="text-slate-900 font-semibold">
                          <strong className="text-accent-600 uppercase text-[10px]">After (ATS-Ready): </strong>
                          {rw.after}
                        </p>
                        <button
                          type="button"
                          onClick={() => handleCopyText(rw.after, idx)}
                          className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[11px] font-bold text-slate-700 hover:bg-slate-100 shrink-0 flex items-center gap-1"
                        >
                          {copiedIdx === idx ? <Check className="w-3 h-3 text-accent-600" /> : <Copy className="w-3 h-3" />}
                          {copiedIdx === idx ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Qualitative AI Recruiter Critique */}
              {analysis.aiCritique && (
                <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-2">
                  <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-purple-600" />
                    AI Recruiter Critique
                  </h4>
                  <div className="text-xs text-slate-700 whitespace-pre-line leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
                    {analysis.aiCritique}
                  </div>
                </div>
              )}

              {/* Best Matching Career Paths */}
              {analysis.recommendedCareers && analysis.recommendedCareers.length > 0 && (
                <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-3">
                  <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
                    <Compass className="w-4 h-4 text-brand-600" />
                    Best Matching Career Roles for Your Resume
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {analysis.recommendedCareers.map((rc) => (
                      <div key={rc.careerId || rc.title} className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70">
                        <p className="text-xs font-extrabold text-slate-900">{rc.title}</p>
                        <p className="text-lg font-black text-brand-600 mt-0.5">{rc.matchPercentage}%</p>
                        <p className="text-[10px] text-slate-500 mt-1">{rc.reason}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
