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
  FileText,
  UploadCloud,
  Check,
  XCircle,
  Award,
  Zap,
  RotateCcw,
  BookOpen,
} from 'lucide-react';

const SAMPLE_MCA_RESUME = `HARSH SHUKLA
Email: harsh.shukla@mca.edu | Phone: +91 98765 43210
GitHub: github.com/harsh-shukla | LinkedIn: linkedin.com/in/harsh-shukla

EDUCATION
Master of Computer Applications (MCA) — 2024 - 2026 | CGPA: 8.6/10
Bachelor of Computer Applications (BCA) — 2021 - 2024 | First Class

TECHNICAL SKILLS
- Programming Languages: JavaScript (ES6+), Core Java, HTML5, CSS3
- Frontend Frameworks: React.js, Tailwind CSS, Redux, Context API
- Tools & Platforms: Git, GitHub, REST APIs, Postman, VS Code, Linux

ACADEMIC & INDUSTRY PROJECTS
1. CampusPlacementPortal — Full Stack Web Application
   - Architected responsive user interface using React.js and modern Tailwind CSS.
   - Designed modular REST API integration with authentication and secure session state.
   - Built candidate filtering algorithms in JavaScript with zero runtime errors.

2. Interactive Quiz & Assessment Engine
   - Implemented stateful quiz components using React hooks (useState, useEffect, useMemo).
   - Designed semantic HTML5 structure with high accessibility (a11y) standards.
   - Version-controlled codebase across team members using Git branches.`;

export const SkillGapAnalysis = () => {
  const [activeTab, setActiveTab] = useState('assessment'); // 'assessment' | 'resume'
  const [gapData, setGapData] = useState(null);
  const [mlData, setMlData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Resume Analyzer State
  const [resumeText, setResumeText] = useState('');
  const [resumeAnalysis, setResumeAnalysis] = useState(null);
  const [analyzingResume, setAnalyzingResume] = useState(false);
  const [resumeError, setResumeError] = useState(null);
  const [copiedSample, setCopiedSample] = useState(false);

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

        // Fetch previously saved resume analysis if available
        try {
          const resumeRes = await skillService.getResumeAnalysis();
          if (resumeRes.data.success && resumeRes.data.data) {
            setResumeAnalysis(resumeRes.data.data);
          }
        } catch (resErr) {
          console.warn('Resume analysis fetch non-critical:', resErr);
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to load skill gap report.');
      } finally {
        setLoading(false);
      }
    };

    fetchGapAnalysis();
  }, []);

  const handleAnalyzeResume = async (e) => {
    if (e) e.preventDefault();
    if (!resumeText || resumeText.trim().length < 20) {
      setResumeError('Please paste or upload at least 20 characters of resume content.');
      return;
    }

    try {
      setAnalyzingResume(true);
      setResumeError(null);
      const res = await skillService.analyzeResume(resumeText);
      if (res.data.success) {
        setResumeAnalysis(res.data.data);
      }
    } catch (err) {
      setResumeError(err.response?.data?.message || 'Failed to analyze resume. Please try again.');
    } finally {
      setAnalyzingResume(false);
    }
  };

  const handlePasteSampleResume = () => {
    setResumeText(SAMPLE_MCA_RESUME);
    setCopiedSample(true);
    setTimeout(() => setCopiedSample(false), 2000);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      setResumeText(event.target.result);
    };
    reader.onerror = () => {
      setResumeError('Failed to read the selected file. Please paste text directly.');
    };
    reader.readAsText(file);
  };

  if (loading) {
    return <LoadingSpinner message="Calculating mathematical skill gaps against career benchmark..." />;
  }

  if (!gapData?.hasSelectedCareer || !gapData?.data) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200/90 p-8 max-w-lg mx-auto text-center space-y-4 my-8">
        <Target className="w-12 h-12 text-brand-600 mx-auto" />
        <h2 className="text-xl font-extrabold text-slate-900">No Career Goal Selected</h2>
        <p className="text-xs text-slate-500 leading-relaxed">
          Skill gap analysis mathematically compares your competencies against an industry role.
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
            Evaluated against industry benchmarks for MCA & engineering placements.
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

      {/* Mode Navigation Tabs */}
      <div className="flex items-center gap-2 p-1.5 bg-slate-200/80 rounded-2xl w-fit">
        <button
          onClick={() => setActiveTab('assessment')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'assessment'
              ? 'bg-white text-brand-800 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <GitCompare className="w-3.5 h-3.5" />
          <span>Assessment Skill Gaps</span>
          <span className="text-[10px] bg-brand-100 text-brand-700 px-1.5 py-0.5 rounded-full font-extrabold">
            {gaps.length}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('resume')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
            activeTab === 'resume'
              ? 'bg-white text-purple-800 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileText className="w-3.5 h-3.5 text-purple-600" />
          <span>AI Resume ATS & Gap Analyzer</span>
          <span className="text-[10px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded-full font-extrabold uppercase">
            New
          </span>
        </button>
      </div>

      {/* ==================== TAB 1: ASSESSMENT SKILL GAPS ==================== */}
      {activeTab === 'assessment' && (
        <div className="space-y-6">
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

          {/* Granular Skill Gap Table */}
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
      )}

      {/* ==================== TAB 2: AI RESUME ATS & GAP ANALYZER ==================== */}
      {activeTab === 'resume' && (
        <div className="space-y-6">
          {/* Resume Upload / Input Card */}
          <div className="bg-white rounded-3xl border border-slate-200/90 p-6 sm:p-8 shadow-sm space-y-5">
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 bg-purple-100 text-purple-700 rounded-lg">
                    <FileText className="w-4 h-4" />
                  </span>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    Analyze Resume for {report.careerTitle}
                  </h2>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Evaluate ATS keywords, detect missing role proficiencies, and receive actionable formatting recommendations.
                </p>
              </div>

              {/* Sample resume helper */}
              <button
                type="button"
                onClick={handlePasteSampleResume}
                className="px-3.5 py-1.5 bg-purple-50 hover:bg-purple-100 text-purple-700 border border-purple-200 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5 shrink-0"
              >
                <Sparkles className="w-3.5 h-3.5 text-purple-600" />
                <span>{copiedSample ? 'Sample Loaded!' : 'Paste Sample MCA Resume'}</span>
              </button>
            </div>

            {resumeError && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl flex items-center gap-2 text-xs text-red-700">
                <AlertTriangle className="w-4 h-4 shrink-0 text-red-500" />
                <span>{resumeError}</span>
              </div>
            )}

            <form onSubmit={handleAnalyzeResume} className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-slate-700">
                    Paste Resume Text or Technical Summary:
                  </label>
                  <label className="cursor-pointer inline-flex items-center gap-1 text-[11px] font-bold text-brand-600 hover:text-brand-800">
                    <UploadCloud className="w-3.5 h-3.5" />
                    <span>Upload Text File (.txt, .md)</span>
                    <input
                      type="file"
                      accept=".txt,.md,.text"
                      onChange={handleFileUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <textarea
                  rows="9"
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  placeholder="Paste your resume contents, technical skills section, or project highlights here..."
                  className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl text-xs sm:text-sm font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all leading-relaxed"
                />
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
                <span className="text-[11px] text-slate-400">
                  {resumeText ? `${resumeText.trim().split(/\s+/).length} words detected` : 'No text entered'}
                </span>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  {resumeText && (
                    <button
                      type="button"
                      onClick={() => setResumeText('')}
                      className="px-4 py-2.5 text-xs font-semibold text-slate-500 hover:text-slate-800 transition-colors"
                    >
                      Clear
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={analyzingResume || !resumeText.trim()}
                    className="w-full sm:w-auto px-6 py-2.5 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-300 text-white rounded-xl text-xs font-bold transition-all shadow-md flex items-center justify-center gap-2"
                  >
                    <Zap className="w-4 h-4 text-amber-300" />
                    <span>{analyzingResume ? 'Analyzing Resume with AI...' : 'Analyze Resume with AI'}</span>
                  </button>
                </div>
              </div>
            </form>
          </div>

          {/* Analysis Results Display */}
          {resumeAnalysis && (
            <div className="space-y-6">
              {/* ATS Match Score Overview Card */}
              <div className="bg-gradient-to-r from-slate-900 via-purple-950 to-brand-950 rounded-3xl p-6 sm:p-8 text-white shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div>
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-xs font-bold text-purple-200 border border-white/10 mb-2">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    <span>ATS Matching Engine</span>
                  </div>
                  <h3 className="text-2xl font-black tracking-tight">
                    {resumeAnalysis.atsScore}% ATS Match Score
                  </h3>
                  <p className="text-xs text-purple-200/90 mt-1">
                    Suitability rating for <strong>{resumeAnalysis.targetRole}</strong> role •{' '}
                    <span className="text-accent-300 font-bold">{resumeAnalysis.matchTier}</span>
                  </p>
                </div>

                {/* Score badge */}
                <div className="bg-white/10 p-4 rounded-2xl border border-white/10 text-center shrink-0 w-full md:w-44">
                  <span className="text-3xl font-extrabold text-accent-300">
                    {resumeAnalysis.matchedSkills?.length || 0}
                  </span>
                  <span className="text-xs text-slate-300 block font-semibold mt-0.5">
                    Skills Matched
                  </span>
                  <span className="text-[11px] text-red-300 block mt-1">
                    {resumeAnalysis.missingSkills?.length || 0} Critical Missing
                  </span>
                </div>
              </div>

              {/* Matched vs Missing Skills Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Matched Skills */}
                <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-accent-700 uppercase tracking-wider flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4 text-accent-600" />
                      Detected Target Competencies ({resumeAnalysis.matchedSkills?.length || 0})
                    </h4>
                    <span className="text-[10px] font-bold bg-accent-50 text-accent-700 px-2 py-0.5 rounded border border-accent-200">
                      ATS Verified
                    </span>
                  </div>

                  {resumeAnalysis.matchedSkills && resumeAnalysis.matchedSkills.length > 0 ? (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {resumeAnalysis.matchedSkills.map((skill) => (
                        <span
                          key={skill}
                          className="px-3 py-1 bg-accent-50 text-accent-800 rounded-xl text-xs font-semibold border border-accent-200 flex items-center gap-1.5"
                        >
                          <Check className="w-3.5 h-3.5 text-accent-600" />
                          {skill}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 italic">No direct core skills detected in resume text.</p>
                  )}
                </div>

                {/* Missing Skills */}
                <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-xs font-bold text-red-700 uppercase tracking-wider flex items-center gap-1.5">
                      <XCircle className="w-4 h-4 text-red-600" />
                      Missing Role Requirements ({resumeAnalysis.missingSkills?.length || 0})
                    </h4>
                    <span className="text-[10px] font-bold bg-red-50 text-red-700 px-2 py-0.5 rounded border border-red-200">
                      ATS Filter Risk
                    </span>
                  </div>

                  {resumeAnalysis.missingSkills && resumeAnalysis.missingSkills.length > 0 ? (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {resumeAnalysis.missingSkills.map((m) => {
                        const skillName = typeof m === 'string' ? m : m.skillName;
                        return (
                          <div
                            key={skillName}
                            className="px-3 py-1 bg-red-50 text-red-800 rounded-xl text-xs font-semibold border border-red-200 flex items-center gap-2"
                          >
                            <span>{skillName}</span>
                            <Link
                              to={`/assessments/${encodeURIComponent(skillName.toLowerCase())}`}
                              className="text-[10px] bg-white text-red-700 px-1.5 py-0.5 rounded border border-red-200 font-bold hover:bg-red-100"
                              title={`Take ${skillName} technical assessment`}
                            >
                              Test →
                            </Link>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-accent-700 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4 text-accent-600" />
                      Outstanding! All required skills are referenced on your resume.
                    </p>
                  )}
                </div>
              </div>

              {/* Bonus Supporting Skills Detected */}
              {resumeAnalysis.bonusSkills && resumeAnalysis.bonusSkills.length > 0 && (
                <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm space-y-2">
                  <h4 className="text-xs font-bold text-brand-700 uppercase tracking-wider flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-brand-600" />
                    Supporting Tools & Industry Keywords Detected
                  </h4>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {resumeAnalysis.bonusSkills.map((tool) => (
                      <span
                        key={tool}
                        className="px-3 py-1 bg-brand-50 text-brand-800 rounded-xl text-xs font-semibold border border-brand-200"
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Actionable ATS Recommendations */}
              <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
                <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-purple-600" />
                  Actionable Resume Optimization Recommendations
                </h4>

                <div className="space-y-2.5">
                  {resumeAnalysis.recommendations?.map((rec, i) => (
                    <div
                      key={i}
                      className="p-3.5 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-700 leading-relaxed flex items-start gap-2.5"
                    >
                      <span className="w-5 h-5 rounded-full bg-purple-100 text-purple-700 font-bold text-[11px] flex items-center justify-center shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span>{rec}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* AI Executive Review & Critique */}
              {resumeAnalysis.aiCritique && (
                <div className="bg-purple-50/60 border border-purple-200 rounded-3xl p-6 shadow-sm space-y-3">
                  <h4 className="text-xs font-extrabold text-purple-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Zap className="w-4 h-4 text-purple-600" />
                    AI Placement Specialist Critique
                  </h4>
                  <div className="text-xs sm:text-sm text-purple-950 whitespace-pre-wrap leading-relaxed font-sans">
                    {resumeAnalysis.aiCritique}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
