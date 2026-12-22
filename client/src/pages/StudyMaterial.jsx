import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { roadmapService } from '../services/api';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import {
  BookOpen,
  Youtube,
  Globe,
  Code2,
  ExternalLink,
  Search,
  Sparkles,
  Award,
  FileText,
  PlayCircle,
  Loader2,
  HelpCircle,
  Layers,
  X,
} from 'lucide-react';

const POPULAR_SEARCHES = [
  'JWT Authentication',
  'Dynamic Programming',
  'DBMS Normalization 3NF',
  'Docker Containers',
  'Spring Boot REST API',
  'TCP 3-Way Handshake',
  'Redis Caching',
  'Neural Networks & RAG',
];

export const StudyMaterial = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialSkill = searchParams.get('skill') || 'All';

  const [catalog, setCatalog] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedSkill, setSelectedSkill] = useState(initialSkill);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  // Unlimited dynamic topic search state
  const [searchingDynamic, setSearchingDynamic] = useState(false);
  const [dynamicPack, setDynamicPack] = useState(null);
  const [searchError, setSearchError] = useState('');

  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        setLoading(true);
        const res = await roadmapService.getResourcesCatalog(true);
        if (res.data.success) {
          setCatalog(res.data.data);
        }
      } catch (err) {
        console.error('Failed to load study material catalog:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchCatalog();
  }, []);

  useEffect(() => {
    const paramSkill = searchParams.get('skill');
    if (paramSkill) {
      setSelectedSkill(paramSkill);
      setSelectedCategory('All');
    }
  }, [searchParams]);

  const handleSelectSkill = (skillName) => {
    setSelectedSkill(skillName);
    if (skillName === 'All') {
      setSearchParams({});
    } else {
      setSearchParams({ skill: skillName });
    }
  };

  const triggerUnlimitedSearch = async (queryOverride) => {
    const q = (queryOverride !== undefined ? queryOverride : searchQuery).trim();
    if (q.length < 2) {
      setSearchError('Please enter at least 2 characters to search or generate a study pack.');
      return;
    }

    setSearchError('');
    setSearchingDynamic(true);
    try {
      const res = await roadmapService.searchStudyResources(q, true);
      if (res.data.success && res.data.data?.dynamicStudyPack) {
        setDynamicPack(res.data.data.dynamicStudyPack);
      }
    } catch (err) {
      setSearchError(err.response?.data?.message || 'Failed to fetch custom study material.');
    } finally {
      setSearchingDynamic(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    triggerUnlimitedSearch();
  };

  if (loading) {
    return <LoadingSpinner message="Loading Full CS, MCA & Placement Study Library..." />;
  }

  const normalizeCategoryGroup = (cat = '') => {
    const lower = cat.toLowerCase();
    if (lower.includes('frontend')) return 'Frontend';
    if (lower.includes('backend') || lower.includes('api') || lower.includes('programming')) return 'Backend & APIs';
    if (lower.includes('database') || lower.includes('sql')) return 'Databases';
    if (lower.includes('ai') || lower.includes('data')) return 'AI & Data';
    if (lower.includes('devops') || lower.includes('cloud')) return 'DevOps & Cloud';
    if (lower.includes('dsa') || lower.includes('core') || lower.includes('logic')) return 'Core CS & DSA';
    return 'Other';
  };

  const categories = ['All', 'Frontend', 'Backend & APIs', 'Databases', 'Core CS & DSA', 'AI & Data', 'DevOps & Cloud'];

  const categoryFilteredSkills = catalog.filter((entry) => {
    if (selectedCategory === 'All') return true;
    return normalizeCategoryGroup(entry.category) === selectedCategory;
  });

  const filteredSkills = categoryFilteredSkills.filter((entry) => {
    if (selectedSkill !== 'All' && entry.skill.toLowerCase() !== selectedSkill.toLowerCase()) {
      return false;
    }
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      entry.skill.toLowerCase().includes(q) ||
      entry.category?.toLowerCase().includes(q) ||
      entry.quickNotes?.toLowerCase().includes(q) ||
      (entry.topics || []).some(
        (t) => t.topic.toLowerCase().includes(q) || t.summary.toLowerCase().includes(q)
      ) ||
      (entry.resources || []).some((r) => r.title.toLowerCase().includes(q))
    );
  });

  const totalTopicsCount = catalog.reduce((sum, s) => sum + (s.topics?.length || 0), 0);

  const getResourceStyle = (resourceType) => {
    if (resourceType?.includes('YouTube')) {
      return {
        icon: Youtube,
        badge: 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100',
      };
    }
    if (resourceType === 'Practice') {
      return {
        icon: Code2,
        badge: 'bg-accent-50 text-accent-700 border-accent-200 hover:bg-accent-100',
      };
    }
    return {
      icon: Globe,
      badge: 'bg-brand-50 text-brand-700 border-brand-200 hover:bg-brand-100',
    };
  };

  const renderStudySubjectCard = (entry, isDynamicCard = false) => (
    <div
      key={`${isDynamicCard ? 'dyn-' : ''}${entry.skill}`}
      className={`rounded-3xl border p-6 shadow-sm space-y-5 ${
        isDynamicCard
          ? 'bg-gradient-to-br from-white to-brand-50/40 border-brand-300 ring-2 ring-brand-500/15'
          : 'bg-white border-slate-200/90'
      }`}
    >
      {/* Skill Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200">
              {entry.category || 'Technical Subject'}
            </span>
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-red-50 text-red-700 border border-red-200">
              {(entry.topics || []).length} Topics Linked to YouTube
            </span>
            {isDynamicCard && (
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
                On-Demand Search ({entry.source === 'gemini-ai' ? 'Gemini AI' : 'Knowledge Pack'})
              </span>
            )}
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 mt-1">{entry.skill} Study Material</h2>
        </div>

        <div className="flex items-center gap-2">
          {isDynamicCard ? (
            <button
              type="button"
              onClick={() => setDynamicPack(null)}
              className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 text-xs font-bold flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              Close Pack
            </button>
          ) : (
            <Link
              to={`/assessments/${encodeURIComponent(entry.skill.toLowerCase())}`}
              className="px-4 py-2 bg-slate-900 hover:bg-brand-600 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 w-fit transition-colors"
            >
              <Award className="w-3.5 h-3.5" />
              Explore / Test
            </Link>
          )}
        </div>
      </div>

      {/* Study Notes + Strategy */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 p-4 rounded-2xl bg-brand-50/50 border border-brand-100 space-y-1.5">
          <p className="text-[11px] font-extrabold uppercase text-brand-800 flex items-center gap-1.5">
            <FileText className="w-3.5 h-3.5 text-brand-600" />
            Quick Revision Notes &amp; Exam Cheat Sheet
          </p>
          <p className="text-xs text-slate-700 leading-relaxed">{entry.quickNotes}</p>
        </div>

        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-2 text-xs">
          <div>
            <span className="font-extrabold text-brand-700 uppercase text-[10px] block">
              Kaise Padhein (Strategy)
            </span>
            <p className="text-slate-600 mt-0.5">{entry.studyStrategy}</p>
          </div>
          <div className="pt-1 border-t border-slate-200">
            <span className="font-extrabold text-accent-700 uppercase text-[10px] block">
              Kitna Padhein (Target)
            </span>
            <p className="text-slate-700 font-semibold mt-0.5">{entry.milestoneTarget}</p>
          </div>
        </div>
      </div>

      {/* Every Topic Connected to YouTube + Docs */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
          <Sparkles className="w-3.5 h-3.5 text-red-500" />
          Topic-by-Topic Notes &amp; Direct YouTube Video Lectures
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {(entry.topics || []).map((t) => (
            <div
              key={t.topic}
              className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between space-y-3"
            >
              <div>
                <h4 className="text-sm font-extrabold text-slate-900">{t.topic}</h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{t.summary}</p>
              </div>
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <a
                  href={t.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-[11px] font-bold transition-colors shadow-sm"
                >
                  <PlayCircle className="w-3.5 h-3.5" />
                  <span>Watch on YouTube</span>
                </a>
                <a
                  href={t.docUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 border border-slate-200 text-[11px] font-bold transition-colors"
                >
                  <Globe className="w-3.5 h-3.5 text-brand-600" />
                  <span>Read Article / Docs</span>
                </a>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Interview Questions if present (from AI Study Pack) */}
      {Array.isArray(entry.interviewQuestions) && entry.interviewQuestions.length > 0 && (
        <div className="space-y-2.5 pt-2 border-t border-slate-100">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-purple-700 flex items-center gap-1.5">
            <HelpCircle className="w-3.5 h-3.5" />
            High-Probability Interview / Viva Questions
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {entry.interviewQuestions.map((qa, idx) => (
              <div key={idx} className="p-3.5 rounded-2xl bg-purple-50/60 border border-purple-200/80 text-xs space-y-1">
                <p className="font-bold text-slate-900">Q{idx + 1}. {qa.question}</p>
                <p className="text-slate-600 leading-relaxed">{qa.answer}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Curated Playlists, Websites & Practice Platforms */}
      <div className="pt-2 border-t border-slate-100 space-y-2">
        <p className="text-[10px] font-extrabold uppercase text-slate-400">
          Full Playlists, Recommended YouTube Channels &amp; Websites for {entry.skill}
        </p>
        <div className="flex flex-wrap gap-2">
          {(entry.resources || []).map((r, idx) => {
            const st = getResourceStyle(r.resourceType);
            const IconComp = st.icon;
            return (
              <a
                key={idx}
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-[11px] font-bold transition-colors ${st.badge}`}
              >
                <IconComp className="w-3.5 h-3.5 shrink-0" />
                <span>{r.title}</span>
                <ExternalLink className="w-3 h-3 opacity-70" />
              </a>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-red-50 text-red-700 border border-red-200">
              {catalog.length} Subjects • {totalTopicsCount}+ Topics
            </span>
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200">
              Unlimited AI Topic Search
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Unlimited Study Material &amp; YouTube Learning Hub
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">
            Browse {catalog.length} full CS/MCA/Full-Stack subjects or search literally <strong>any</strong> technical topic below to get instant revision notes, interview Q&amp;A, official docs, and YouTube lectures.
          </p>
        </div>

        <Link
          to="/roadmap"
          className="px-4 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold shadow-sm flex items-center gap-1.5 shrink-0"
        >
          <span>Open Career Roadmap</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Unlimited Search & Filter Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ANY topic (e.g., Spring Boot, Redis, Dynamic Programming, OS Deadlock, Kubernetes, RAG, JWT)..."
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-brand-500"
            />
          </div>
          <button
            type="submit"
            disabled={searchingDynamic}
            className="px-4 py-2 bg-brand-600 hover:bg-brand-700 disabled:opacity-60 text-white rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 shrink-0 shadow-sm"
          >
            {searchingDynamic ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Generating Study Pack...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>Search / Generate Material</span>
              </>
            )}
          </button>
        </form>

        {searchError && (
          <p className="text-xs text-red-600 font-semibold">{searchError}</p>
        )}

        {/* Quick Unlimited Topic Chips */}
        <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
          <span className="font-bold text-slate-400 mr-1">Try Any Topic:</span>
          {POPULAR_SEARCHES.map((topic) => (
            <button
              key={topic}
              type="button"
              onClick={() => {
                setSearchQuery(topic);
                setSelectedSkill('All');
                setSelectedCategory('All');
                triggerUnlimitedSearch(topic);
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-50 hover:bg-brand-50 text-slate-600 hover:text-brand-700 border border-slate-200 font-semibold transition-colors"
            >
              + {topic}
            </button>
          ))}
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
          <Layers className="w-3.5 h-3.5 text-slate-400 mr-1" />
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setSelectedCategory(cat);
                handleSelectSkill('All');
              }}
              className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-all ${
                selectedCategory === cat
                  ? 'bg-accent-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Subject Pills */}
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => handleSelectSkill('All')}
            className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-all ${
              selectedSkill === 'All'
                ? 'bg-slate-900 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All ({categoryFilteredSkills.length})
          </button>
          {categoryFilteredSkills.map((c) => (
            <button
              key={c.skill}
              onClick={() => handleSelectSkill(c.skill)}
              className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-all ${
                selectedSkill.toLowerCase() === c.skill.toLowerCase()
                  ? 'bg-brand-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {c.skill}
            </button>
          ))}
        </div>
      </div>

      {/* Dynamic On-Demand Search Result */}
      {dynamicPack && renderStudySubjectCard(dynamicPack, true)}

      {/* Curated Subjects Catalog */}
      <div className="space-y-6">
        {filteredSkills.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-10 text-center space-y-3">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm font-bold text-slate-800">
              No exact static match for &quot;{searchQuery}&quot; in the filtered view
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {searchQuery.trim().length >= 2 && (
                <button
                  type="button"
                  disabled={searchingDynamic}
                  onClick={() => triggerUnlimitedSearch()}
                  className="px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Generate Complete Study Pack for &quot;{searchQuery}&quot;
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSelectedCategory('All');
                  handleSelectSkill('All');
                }}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50"
              >
                Show All {catalog.length} Subjects
              </button>
            </div>
          </div>
        ) : (
          filteredSkills.map((entry) => renderStudySubjectCard(entry, false))
        )}
      </div>
    </div>
  );
};
