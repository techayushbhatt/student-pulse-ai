import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { jobService } from '../services/api';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import {
  Briefcase,
  MapPin,
  Bookmark,
  ExternalLink,
  CheckCircle2,
  Search,
  Sparkles,
  Info,
  Clock,
  IndianRupee,
  Globe,
  X,
  Send,
} from 'lucide-react';

export const JobsFeed = () => {
  const [jobs, setJobs] = useState([]);
  const [meta, setMeta] = useState({ targetCareer: 'Not Selected', readiness: 0 });
  const [loading, setLoading] = useState(true);

  // Filters
  const [typeFilter, setTypeFilter] = useState('All');
  const [workModeFilter, setWorkModeFilter] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [bookmarkedOnly, setBookmarkedOnly] = useState(false);
  const [includeLive, setIncludeLive] = useState(false);
  const [applyModalJob, setApplyModalJob] = useState(null);
  const [applyNote, setApplyNote] = useState('');
  const [applyResumeLink, setApplyResumeLink] = useState('');
  const [applySubmitting, setApplySubmitting] = useState(false);

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const res = await jobService.getFeed({
        type: typeFilter,
        workMode: workModeFilter,
        search: searchTerm,
        bookmarkedOnly,
        includeLive,
      });
      if (res.data.success) {
        setJobs(res.data.data);
        setMeta({
          targetCareer: res.data.studentTargetCareer,
          readiness: res.data.studentReadinessScore,
        });
      }
    } catch (err) {
      console.error('Failed to load placement feed:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [typeFilter, workModeFilter, bookmarkedOnly, includeLive]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  const handleToggleBookmark = async (jobId) => {
    try {
      const res = await jobService.toggleBookmark(jobId);
      if (res.data.success) {
        setJobs((prev) =>
          prev.map((j) => (j._id === jobId ? { ...j, isBookmarked: res.data.isBookmarked } : j))
        );
      }
    } catch (err) {
      alert('Failed to update bookmark.');
    }
  };

  const openApplyModal = (job) => {
    setApplyModalJob(job);
    setApplyNote('');
    setApplyResumeLink('');
  };

  const handleConfirmApply = async (e) => {
    e.preventDefault();
    if (!applyModalJob) return;
    setApplySubmitting(true);
    try {
      await jobService.markApplied(applyModalJob._id, {
        note: applyNote.trim(),
        resumeLink: applyResumeLink.trim(),
      });
      setJobs((prev) =>
        prev.map((j) => (j._id === applyModalJob._id ? { ...j, isApplied: true } : j))
      );
      const targetUrl = applyModalJob.applyUrl;
      setApplyModalJob(null);
      if (targetUrl) {
        window.open(targetUrl, '_blank', 'noopener,noreferrer');
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Could not record application.');
    } finally {
      setApplySubmitting(false);
    }
  };

  const savedCount = jobs.filter((j) => j.isBookmarked).length;
  const appliedCount = jobs.filter((j) => j.isApplied).length;
  const highMatchCount = jobs.filter((j) => j.matchesTargetGoal).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200">
              Role-Matched Placement Feed
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Job Updates & Placement Feed
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">
            Curated campus & off-campus openings ranked automatically using your live Skill Profile, Resume Match, and Target Career ({meta.targetCareer}).
          </p>
        </div>

        <div className="w-full md:w-auto bg-white px-4 py-2.5 rounded-2xl border border-slate-200 shadow-sm text-xs flex flex-wrap items-center justify-between sm:justify-start gap-3 sm:gap-4 shrink-0">
          <div>
            <span className="text-slate-400 block text-[10px] font-bold uppercase">Your Readiness</span>
            <strong className="text-brand-700 text-sm">{meta.readiness}%</strong>
          </div>
          <div className="h-6 w-px bg-slate-200" />
          <div>
            <span className="text-slate-400 block text-[10px] font-bold uppercase">Goal Matches</span>
            <strong className="text-accent-600 text-sm">{highMatchCount} roles</strong>
          </div>
          <div className="h-6 w-px bg-slate-200" />
          <div>
            <span className="text-slate-400 block text-[10px] font-bold uppercase">Saved / Applied</span>
            <strong className="text-slate-800 text-sm">{savedCount} / {appliedCount}</strong>
          </div>
        </div>
      </div>

      {/* Academic Sample Benchmark Notice */}
      <div className="bg-brand-50/70 border border-brand-200 rounded-2xl p-3.5 text-xs text-brand-900 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-brand-600 shrink-0 mt-0.5" />
        <p>
          <strong>Curated Academic Benchmark Feed:</strong> Openings below represent structured fresher/MCA job profiles with official company career portal links. Skill Match % and Readiness eligibility are computed dynamically from your real MongoDB profile.
        </p>
      </div>

      {/* Search & Filters Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="flex flex-col md:flex-row gap-3">
          <form onSubmit={handleSearchSubmit} className="flex-1 flex flex-wrap sm:flex-nowrap gap-2 min-w-0">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by role, company, location, or skill (e.g., React, Java, Bengaluru)..."
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-slate-900 hover:bg-brand-600 text-white rounded-xl text-xs font-bold transition-all"
            >
              Search
            </button>
            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  jobService.getFeed({ type: typeFilter, workMode: workModeFilter, search: '', bookmarkedOnly, includeLive }).then((res) => {
                    if (res.data.success) setJobs(res.data.data);
                  });
                }}
                className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition-all"
              >
                Clear
              </button>
            )}
          </form>

          <button
            type="button"
            onClick={() => setIncludeLive((v) => !v)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all ${
              includeLive
                ? 'bg-blue-50 border-blue-300 text-blue-800'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            {includeLive ? 'Live External On' : 'Include Live Jobs'}
          </button>

          <button
            type="button"
            onClick={() => setBookmarkedOnly((b) => !b)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition-all ${
              bookmarkedOnly
                ? 'bg-amber-50 border-amber-300 text-amber-800'
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            <Bookmark className={`w-3.5 h-3.5 ${bookmarkedOnly ? 'fill-amber-500 text-amber-500' : ''}`} />
            Saved Only
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {['All', 'Full-Time', 'Internship', 'Campus Drive', 'Off-Campus'].map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all ${
                  typeFilter === t
                    ? 'bg-brand-600 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[11px] font-bold text-slate-400">Mode:</span>
            {['All', 'Remote', 'Hybrid', 'On-site'].map((m) => (
              <button
                key={m}
                onClick={() => setWorkModeFilter(m)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                  workModeFilter === m
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-50 text-slate-600 border border-slate-200'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Job Feed List */}
      {loading ? (
        <LoadingSpinner message="Matching placement feed to your skill profile..." />
      ) : jobs.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-2">
          <Briefcase className="w-10 h-10 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-800">No jobs matched your current filter</p>
          <p className="text-xs text-slate-500">Try clearing filters or searching another role/skill.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {jobs.map((job) => (
            <div
              key={job._id}
              className={`bg-white rounded-3xl border p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-4 ${
                job.matchesTargetGoal ? 'border-brand-300' : 'border-slate-200'
              }`}
            >
              <div className="space-y-3">
                {/* Card Top */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-brand-600 to-slate-900 text-white font-black text-sm flex items-center justify-center shrink-0">
                      {job.companyInitials}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {job.matchesTargetGoal && (
                          <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-brand-50 text-brand-700 border border-brand-200 flex items-center gap-1">
                            <Sparkles className="w-2.5 h-2.5" />
                            Goal Match
                          </span>
                        )}
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                          {job.jobType}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-accent-50 text-accent-700">
                          {job.workMode}
                        </span>
                      </div>
                      <h3 className="text-base font-extrabold text-slate-900 mt-1">{job.title}</h3>
                      <p className="text-xs font-semibold text-slate-600">{job.company}</p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleBookmark(job._id)}
                    className={`p-2 rounded-xl border transition-all ${
                      job.isBookmarked
                        ? 'bg-amber-50 border-amber-200 text-amber-600'
                        : 'bg-slate-50 border-slate-200 text-slate-400 hover:text-slate-700'
                    }`}
                    title="Save Job"
                  >
                    <Bookmark className={`w-4 h-4 ${job.isBookmarked ? 'fill-amber-500' : ''}`} />
                  </button>
                </div>

                {/* Metadata row */}
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-600">
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    {job.location}
                  </span>
                  <span className="flex items-center gap-1 font-bold text-slate-800">
                    <IndianRupee className="w-3.5 h-3.5 text-accent-600" />
                    {job.salaryLpa}
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-slate-400" />
                    {job.deadline}
                  </span>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">{job.description}</p>

                {/* Skill Match Breakdown */}
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-slate-700">Your Skill Compatibility</span>
                    <span className={job.skillMatchPct >= 60 ? 'text-accent-600' : 'text-amber-600'}>
                      {job.skillMatchPct}% Match
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {job.requiredSkills.map((sk) => {
                      const matched = job.matchedSkills.includes(sk);
                      return (
                        <span
                          key={sk}
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            matched
                              ? 'bg-accent-50 text-accent-700 border-accent-200'
                              : 'bg-white text-slate-500 border-slate-200'
                          }`}
                        >
                          {matched ? '✓ ' : ''}
                          {sk}
                        </span>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Footer Actions */}
              <div className="flex items-center justify-between gap-3 pt-2 border-t border-slate-100">
                <div className="text-[11px]">
                  {job.meetsReadiness ? (
                    <span className="font-bold text-accent-700 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Readiness Benchmark Met ({job.minReadinessScore}%+)
                    </span>
                  ) : (
                    <Link to="/readiness-calculator" className="font-semibold text-amber-700 hover:underline">
                      Target Readiness: {job.minReadinessScore}%+ →
                    </Link>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => openApplyModal(job)}
                  className={`px-4 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition-all shadow-sm ${
                    job.isApplied
                      ? 'bg-accent-600 hover:bg-accent-700 text-white'
                      : 'bg-brand-600 hover:bg-brand-700 text-white'
                  }`}
                >
                  <span>{job.isApplied ? 'Applied (Update / Portal)' : 'Apply & Track'}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {applyModalJob && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border border-slate-200 max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">Apply to {applyModalJob.company}</h3>
                <p className="text-xs text-slate-500">{applyModalJob.title}</p>
              </div>
              <button
                type="button"
                onClick={() => setApplyModalJob(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleConfirmApply} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Resume / GitHub / Portfolio Link</label>
                <input
                  type="url"
                  value={applyResumeLink}
                  onChange={(e) => setApplyResumeLink(e.target.value)}
                  placeholder="https://drive.google.com/... or github.com/..."
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Application Note (Optional)</label>
                <textarea
                  rows={3}
                  value={applyNote}
                  onChange={(e) => setApplyNote(e.target.value)}
                  placeholder="Highlight your readiness score, key project, or referral note..."
                  className="w-full px-3 py-2 text-xs border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setApplyModalJob(null)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={applySubmitting}
                  className="px-4 py-2 rounded-xl text-xs font-extrabold bg-brand-600 hover:bg-brand-700 text-white flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  {applySubmitting ? 'Saving...' : 'Save Application & Open Portal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
