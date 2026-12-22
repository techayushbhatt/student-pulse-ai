import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { careerService } from '../services/api';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import {
  CheckCircle2,
  Briefcase,
  DollarSign,
  ArrowRight,
  Sparkles,
  Search,
  PlusCircle,
  Loader2,
  Layers,
} from 'lucide-react';

const CUSTOM_SUGGESTIONS = [
  'Blockchain Developer',
  'Game Developer',
  'Site Reliability Engineer (SRE)',
  'SAP / ERP Developer',
  'AR / VR Unity Developer',
  'Technical Product Manager',
];

const mapCareerGroup = (category = '', isCustom = false) => {
  if (isCustom) return 'Custom Goals';
  const c = category.toLowerCase();
  if (c.includes('full stack') || c.includes('client-side')) return 'Web & Full Stack';
  if (c.includes('server-side') || c.includes('enterprise') || c.includes('automation') || c.includes('database')) {
    return 'Backend & DB';
  }
  if (c.includes('ai') || c.includes('data') || c.includes('analytics')) return 'AI & Data Science';
  if (c.includes('dsa') || c.includes('software')) return 'Core SDE';
  if (c.includes('cloud') || c.includes('security') || c.includes('quality')) return 'Cloud, QA & Security';
  if (c.includes('mobile')) return 'Mobile';
  return 'Other';
};

export const CareerGoals = () => {
  const { profile, refreshUser } = useAuth();
  const [careers, setCareers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectingId, setSelectingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedGroup, setSelectedGroup] = useState('All');

  // Custom career goal creation
  const [customTitle, setCustomTitle] = useState('');
  const [customFocus, setCustomFocus] = useState('');
  const [creatingCustom, setCreatingCustom] = useState(false);

  const [message, setMessage] = useState(null);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const fetchCareers = async () => {
    try {
      setLoading(true);
      const res = await careerService.getAll();
      if (res.data.success) {
        setCareers(res.data.data);
      }
    } catch (err) {
      console.error('Failed to load careers:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCareers();
  }, []);

  const handleSelectCareer = async (careerId, title) => {
    try {
      setSelectingId(careerId);
      setMessage(null);
      setError('');
      const res = await careerService.selectCareer(careerId);
      if (res.data.success) {
        setMessage(`Target goal set to ${title}! Skill gaps and personalized roadmap generated.`);
        await refreshUser();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update target career.');
    } finally {
      setSelectingId(null);
    }
  };

  const handleCreateCustomCareer = async (e) => {
    e.preventDefault();
    if (customTitle.trim().length < 3) {
      return setError('Please enter a career goal name (at least 3 characters).');
    }

    try {
      setCreatingCustom(true);
      setMessage(null);
      setError('');
      const res = await careerService.createCustom({
        title: customTitle.trim(),
        focusArea: customFocus.trim(),
      });
      if (res.data.success) {
        const created = res.data.data.career;
        setCareers((prev) => {
          const exists = prev.some((c) => c._id === created._id);
          return exists ? prev : [created, ...prev];
        });
        setMessage(res.data.message);
        setCustomTitle('');
        setCustomFocus('');
        await refreshUser();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Could not create custom career goal.');
    } finally {
      setCreatingCustom(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading 18+ career pathways & industry skill benchmarks..." />;
  }

  const activeCareerId = profile?.targetCareer?._id || profile?.targetCareer;

  const groups = [
    'All',
    'Web & Full Stack',
    'Backend & DB',
    'AI & Data Science',
    'Core SDE',
    'Cloud, QA & Security',
    'Mobile',
    ...(careers.some((c) => c.isCustom) ? ['Custom Goals'] : []),
  ];

  const filteredCareers = careers.filter((career) => {
    const group = mapCareerGroup(career.category, career.isCustom);
    if (selectedGroup !== 'All' && group !== selectedGroup) return false;
    if (!searchTerm.trim()) return true;

    const q = searchTerm.trim().toLowerCase();
    return (
      career.title.toLowerCase().includes(q) ||
      career.category?.toLowerCase().includes(q) ||
      career.description?.toLowerCase().includes(q) ||
      (career.popularFrameworks || []).some((f) => f.toLowerCase().includes(q)) ||
      (career.requiredSkills || []).some((s) => s.skillName.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200">
              {careers.length}+ Career Pathways + Custom Goal Builder
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Target Career Pathways
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">
            Choose from {careers.length} curated CS/MCA/Engineering roles or create your own custom career target. Selecting any goal calculates your Skill Gap Report and generates a personalized learning roadmap.
          </p>
        </div>
      </div>

      {/* Custom Career Goal Builder */}
      <div className="bg-gradient-to-br from-slate-900 via-brand-950 to-slate-900 text-white rounded-3xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-extrabold flex items-center gap-2">
              <PlusCircle className="w-4 h-4 text-accent-400" />
              Don&apos;t See Your Dream Role? Add Any Custom Career Goal
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">
              Type any role (e.g. Blockchain Developer, Game Developer, SRE, SAP Consultant) and StudentPulse AI builds its skill benchmark &amp; activates your roadmap.
            </p>
          </div>
        </div>

        <form onSubmit={handleCreateCustomCareer} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input
            type="text"
            required
            value={customTitle}
            onChange={(e) => setCustomTitle(e.target.value)}
            placeholder="Custom Career Title (e.g., Blockchain Developer)"
            className="md:col-span-5 px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-xs text-white placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-accent-400"
          />
          <input
            type="text"
            value={customFocus}
            onChange={(e) => setCustomFocus(e.target.value)}
            placeholder="Focus Stack (optional, e.g., Solidity, Web3, Node.js)"
            className="md:col-span-4 px-3.5 py-2.5 rounded-xl bg-white/10 border border-white/20 text-xs text-white placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-accent-400"
          />
          <button
            type="submit"
            disabled={creatingCustom}
            className="md:col-span-3 px-4 py-2.5 rounded-xl bg-accent-500 hover:bg-accent-400 disabled:opacity-60 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all"
          >
            {creatingCustom ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Building Goal...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Create &amp; Set Goal</span>
              </>
            )}
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="text-slate-400 font-semibold mr-1">Quick Ideas:</span>
          {CUSTOM_SUGGESTIONS.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setCustomTitle(s)}
              className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 border border-white/10 transition-colors"
            >
              + {s}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-xs text-red-700 font-semibold">
          {error}
        </div>
      )}

      {message && (
        <div className="p-4 bg-accent-50 border border-accent-200 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-accent-800 font-bold shadow-sm">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-accent-600 shrink-0" />
            <span>{message}</span>
          </div>
          <button
            onClick={() => navigate('/gap-analysis')}
            className="px-3 py-1.5 bg-accent-600 hover:bg-accent-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors w-fit"
          >
            View Skill Gaps <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Search & Category Filter */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search career roles, skills, or tools (e.g., AI/ML, MERN, DevOps, Docker, Cyber, QA, Java, SQL)..."
            className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-brand-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <Layers className="w-3.5 h-3.5 text-slate-400 mr-1" />
          {groups.map((grp) => (
            <button
              key={grp}
              type="button"
              onClick={() => setSelectedGroup(grp)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all ${
                selectedGroup === grp
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {grp}
            </button>
          ))}
        </div>
      </div>

      {/* Career Grid */}
      {filteredCareers.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-2">
          <p className="text-sm font-bold text-slate-800">No career matched &quot;{searchTerm}&quot;</p>
          <p className="text-xs text-slate-500">
            You can create &quot;{searchTerm}&quot; as a custom career goal in the card above, or reset filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchTerm('');
              setSelectedGroup('All');
            }}
            className="text-xs font-bold text-brand-600 hover:underline"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCareers.map((career) => {
            const isSelected = activeCareerId === career._id;

            return (
              <div
                key={career._id}
                className={`bg-white rounded-3xl border transition-all p-6 flex flex-col justify-between shadow-sm relative overflow-hidden ${
                  isSelected
                    ? 'border-brand-500 ring-2 ring-brand-500/20 shadow-md'
                    : 'border-slate-200/90 hover:border-slate-300 hover:shadow-md'
                }`}
              >
                {isSelected && (
                  <div className="absolute top-0 right-0 bg-brand-600 text-white text-[10px] font-extrabold uppercase px-3 py-1 rounded-bl-xl tracking-wider shadow-sm flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    Active Goal
                  </div>
                )}

                <div className="space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="w-11 h-11 rounded-2xl bg-brand-50 text-brand-700 flex items-center justify-center font-bold border border-brand-100">
                      <Briefcase className="w-5 h-5" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      {career.isCustom && (
                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">
                          Custom
                        </span>
                      )}
                      <span
                        className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                          career.demandLevel === 'Very High'
                            ? 'bg-red-50 text-red-700 border-red-200'
                            : 'bg-accent-50 text-accent-700 border-accent-200'
                        }`}
                      >
                        {career.demandLevel} Demand
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-base font-extrabold text-slate-900">{career.title}</h3>
                    <p className="text-[11px] font-semibold text-brand-600 uppercase tracking-wide mt-0.5">
                      {career.category}
                    </p>
                    <p className="text-xs text-slate-600 mt-2 leading-relaxed line-clamp-3">
                      {career.description}
                    </p>
                  </div>

                  {/* Salary benchmark */}
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                    <div className="flex items-center gap-1.5 text-xs text-slate-700 font-bold">
                      <DollarSign className="w-3.5 h-3.5 text-accent-600" />
                      <span>Compensation Benchmark</span>
                    </div>
                    <p className="text-[11px] text-slate-500">{career.salaryRange}</p>
                  </div>

                  {/* Popular Stack */}
                  {Array.isArray(career.popularFrameworks) && career.popularFrameworks.length > 0 && (
                    <div>
                      <p className="text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
                        Ecosystem &amp; Tools
                      </p>
                      <div className="flex flex-wrap gap-1">
                        {career.popularFrameworks.slice(0, 4).map((fw) => (
                          <span
                            key={fw}
                            className="text-[10px] bg-brand-50 text-brand-700 font-semibold px-2 py-0.5 rounded-md border border-brand-100"
                          >
                            {fw}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Required Skills Tags */}
                  <div>
                    <p className="text-[11px] font-bold text-slate-700 uppercase tracking-wider mb-2">
                      Core Skill Benchmarks ({career.requiredSkills?.length || 0})
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {career.requiredSkills?.slice(0, 5).map((req) => (
                        <span
                          key={req.skillName}
                          className="text-[11px] bg-slate-100 text-slate-700 font-medium px-2 py-0.5 rounded-lg border border-slate-200"
                        >
                          {req.skillName} ({req.requiredScore}%)
                        </span>
                      ))}
                      {career.requiredSkills?.length > 5 && (
                        <span className="text-[11px] text-slate-400 font-semibold px-1 py-0.5">
                          +{career.requiredSkills.length - 5} more
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Action Button */}
                <div className="pt-6">
                  {isSelected ? (
                    <button
                      disabled
                      className="w-full py-2.5 px-4 bg-accent-50 border border-accent-200 text-accent-700 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-default"
                    >
                      <CheckCircle2 className="w-4 h-4 text-accent-600" />
                      Current Active Goal
                    </button>
                  ) : (
                    <button
                      onClick={() => handleSelectCareer(career._id, career.title)}
                      disabled={selectingId === career._id}
                      className="w-full py-2.5 px-4 bg-slate-900 hover:bg-brand-600 text-white rounded-xl text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-1.5 disabled:bg-slate-400"
                    >
                      {selectingId === career._id ? 'Updating...' : 'Set as Career Goal'}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
