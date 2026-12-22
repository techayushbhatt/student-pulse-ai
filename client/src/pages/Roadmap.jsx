import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { roadmapService } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import {
  Map,
  CheckCircle2,
  Circle,
  ExternalLink,
  RotateCcw,
  Clock,
  Sparkles,
  BookOpen,
  Youtube,
  Globe,
  Code2,
  ArrowRight,
  Target,
  Search,
  GraduationCap,
} from 'lucide-react';

export const Roadmap = () => {
  const { refreshUser } = useAuth();
  const [activeTab, setActiveTab] = useState('roadmap'); // 'roadmap' | 'courses'
  const [roadmap, setRoadmap] = useState(null);
  const [catalog, setCatalog] = useState([]);
  const [skillFilter, setSkillFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [updatingTaskId, setUpdatingTaskId] = useState(null);
  const [generating, setGenerating] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const [rmRes, catRes] = await Promise.all([
        roadmapService.getActive(),
        roadmapService.getResourcesCatalog(),
      ]);
      if (rmRes.data.success && rmRes.data.hasRoadmap) {
        setRoadmap(rmRes.data.data);
      } else {
        setRoadmap(null);
      }
      if (catRes.data.success) {
        setCatalog(catRes.data.data);
      }
    } catch (err) {
      console.error('Failed to load courses & roadmap:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleToggleTask = async (taskId) => {
    try {
      setUpdatingTaskId(taskId);
      const res = await roadmapService.toggleTask(taskId);
      if (res.data.success) {
        setRoadmap((prev) => {
          if (!prev) return prev;
          const updatedPhases = prev.phases.map((phase) => ({
            ...phase,
            tasks: phase.tasks.map((task) =>
              task._id === taskId
                ? {
                    ...task,
                    isCompleted: res.data.data.task.isCompleted,
                    completedAt: res.data.data.task.completedAt,
                  }
                : task
            ),
          }));

          return {
            ...prev,
            phases: updatedPhases,
            progressPercentage: res.data.data.roadmapProgress,
            completedTasks: res.data.data.completedTasks,
            totalTasks: res.data.data.totalTasks,
          };
        });
        refreshUser();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update task status.');
    } finally {
      setUpdatingTaskId(null);
    }
  };

  const handleRegenerateRoadmap = async () => {
    try {
      setGenerating(true);
      const res = await roadmapService.generate();
      if (res.data.success) {
        setRoadmap(res.data.data);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to regenerate roadmap.');
    } finally {
      setGenerating(false);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading Personalized Courses & Learning Roadmap..." />;
  }

  const getBadgeStyle = (resourceType) => {
    if (resourceType?.includes('YouTube')) {
      return {
        icon: Youtube,
        classes: 'bg-red-50 text-red-700 border-red-200 hover:bg-red-100',
      };
    }
    if (resourceType === 'Practice') {
      return {
        icon: Code2,
        classes: 'bg-accent-50 text-accent-700 border-accent-200 hover:bg-accent-100',
      };
    }
    return {
      icon: Globe,
      classes: 'bg-brand-50 text-brand-700 border-brand-200 hover:bg-brand-100',
    };
  };

  const filteredCatalog = catalog.filter((item) => {
    const matchesSearch =
      !skillFilter ||
      item.skill.toLowerCase().includes(skillFilter.toLowerCase()) ||
      item.resources.some((r) => r.title.toLowerCase().includes(skillFilter.toLowerCase()));
    return matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200">
              Where, How & How Much to Study
            </span>
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
            Courses & Learning Roadmap
          </h1>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">
            Step-by-step personalized roadmap with exact YouTube channels, free websites, study methods, and milestone study hours.
          </p>
        </div>

        {/* Tab Switcher */}
        <div className="bg-white rounded-2xl border border-slate-200 p-1.5 flex flex-wrap sm:inline-flex gap-1.5 shadow-sm w-full md:w-auto">
          <button
            onClick={() => setActiveTab('roadmap')}
            className={`flex-1 sm:flex-initial px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'roadmap' ? 'bg-brand-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Map className="w-3.5 h-3.5 shrink-0" />
            <span>My Career Roadmap</span>
          </button>
          <button
            onClick={() => setActiveTab('courses')}
            className={`flex-1 sm:flex-initial px-3 sm:px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
              activeTab === 'courses' ? 'bg-accent-600 text-white' : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5 shrink-0" />
            <span>YouTube & Course Library</span>
          </button>
        </div>
      </div>

      {/* ==================== TAB 1: PERSONALIZED ROADMAP ==================== */}
      {activeTab === 'roadmap' && (
        <>
          {!roadmap ? (
            <div className="bg-white rounded-3xl border border-slate-200/90 p-8 max-w-lg mx-auto text-center space-y-4 my-8">
              <Target className="w-12 h-12 text-brand-600 mx-auto" />
              <h2 className="text-xl font-extrabold text-slate-900">No Active Roadmap Found</h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                Select a target career goal (or discover one from your resume) to unlock your phased roadmap with curated YouTube & website links.
              </p>
              <div className="pt-2 flex justify-center gap-3">
                <Link
                  to="/gap-analysis"
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition-all shadow-md"
                >
                  Open AI Skill Gap Analyzer <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Banner */}
              <div className="bg-gradient-to-r from-slate-900 via-brand-950 to-brand-900 rounded-3xl p-6 sm:p-8 text-white shadow-md space-y-5">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div>
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-xs font-bold text-brand-200 border border-white/10 mb-2">
                      <Sparkles className="w-3.5 h-3.5 text-accent-400" />
                      <span>Tailored Study Plan • Kaha se, Kaise & Kitna Padhna Hai</span>
                    </div>
                    <h2 className="text-2xl font-extrabold tracking-tight">{roadmap.title}</h2>
                    <p className="text-xs text-slate-300 mt-1">
                      Generated dynamically from your skill deficits in {roadmap.careerTitle}.
                    </p>
                  </div>

                  <button
                    onClick={handleRegenerateRoadmap}
                    disabled={generating}
                    className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 disabled:opacity-50"
                  >
                    <RotateCcw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
                    <span>{generating ? 'Refreshing...' : 'Sync Roadmap With Latest Scores'}</span>
                  </button>
                </div>

                <div className="space-y-2 pt-2 border-t border-white/10">
                  <div className="flex justify-between items-center text-xs font-semibold">
                    <span className="text-slate-300">
                      Completed Modules: <strong className="text-white font-extrabold">{roadmap.completedTasks}</strong> of{' '}
                      {roadmap.totalTasks}
                    </span>
                    <span className="text-accent-400 font-black text-sm">{roadmap.progressPercentage}% Completed</span>
                  </div>
                  <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
                    <div
                      className="bg-accent-400 h-3 rounded-full transition-all duration-500"
                      style={{ width: `${roadmap.progressPercentage}%` }}
                    />
                  </div>
                  <div className="flex justify-between items-center text-[11px] text-slate-400 pt-1">
                    <span>Estimated Duration: ~{roadmap.estimatedWeeks} Weeks</span>
                    <span className="text-accent-300 font-semibold">Checking off tasks updates your Career Readiness Index live</span>
                  </div>
                </div>
              </div>

              {/* Phases */}
              <div className="space-y-6">
                {roadmap.phases?.map((phase) => (
                  <div
                    key={phase.phaseNumber}
                    className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="w-7 h-7 rounded-full bg-brand-100 text-brand-700 font-extrabold text-xs flex items-center justify-center">
                            {phase.phaseNumber}
                          </span>
                          <h3 className="text-base font-extrabold text-slate-900">{phase.name}</h3>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">{phase.description}</p>
                      </div>
                      <span className="text-[11px] font-bold px-3 py-1 bg-slate-100 text-slate-700 rounded-full border border-slate-200 flex items-center gap-1 shrink-0">
                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                        ~{phase.durationWeeks} Weeks
                      </span>
                    </div>

                    <div className="space-y-3">
                      {phase.tasks?.map((task) => {
                        const isDone = task.isCompleted;
                        const isUpdating = updatingTaskId === task._id;
                        const taskResources =
                          task.resources && task.resources.length > 0
                            ? task.resources
                            : task.resourceUrl
                            ? [{ title: 'Open Study Resource', url: task.resourceUrl, platform: 'Web', resourceType: 'Website' }]
                            : [];

                        return (
                          <div
                            key={task._id}
                            className={`p-4 sm:p-5 rounded-2xl border transition-all ${
                              isDone ? 'bg-accent-50/40 border-accent-200' : 'bg-slate-50/60 border-slate-200/90'
                            }`}
                          >
                            <div className="flex items-start gap-3.5">
                              <button
                                type="button"
                                disabled={isUpdating}
                                onClick={() => handleToggleTask(task._id)}
                                className={`mt-0.5 shrink-0 transition-transform active:scale-90 ${
                                  isDone ? 'text-accent-600' : 'text-slate-300 hover:text-brand-600'
                                }`}
                                title={isDone ? 'Mark Incomplete' : 'Mark Completed'}
                              >
                                {isDone ? (
                                  <CheckCircle2 className="w-6 h-6 fill-accent-100" />
                                ) : (
                                  <Circle className="w-6 h-6" />
                                )}
                              </button>

                              <div className="flex-1 space-y-2.5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <h4
                                    className={`text-sm font-extrabold ${
                                      isDone ? 'line-through text-slate-400' : 'text-slate-900'
                                    }`}
                                  >
                                    {task.title}
                                  </h4>
                                  <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200">
                                      {task.skillTarget}
                                    </span>
                                    <span className="text-[10px] font-bold text-slate-500">
                                      ⏱ {task.estimatedHours} hrs
                                    </span>
                                  </div>
                                </div>

                                <p className="text-xs text-slate-600 leading-relaxed">{task.description}</p>

                                {/* Kaise & Kitna Study Guide */}
                                {(task.studyStrategy || task.milestoneTarget) && (
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 bg-white p-3 rounded-xl border border-slate-200/80 text-[11px]">
                                    {task.studyStrategy && (
                                      <div>
                                        <span className="font-extrabold text-brand-700 uppercase text-[10px] block">
                                          Kaise Padhein (How to Study)
                                        </span>
                                        <span className="text-slate-600">{task.studyStrategy}</span>
                                      </div>
                                    )}
                                    {task.milestoneTarget && (
                                      <div>
                                        <span className="font-extrabold text-accent-700 uppercase text-[10px] block">
                                          Kitna Padhein (Target Milestone)
                                        </span>
                                        <span className="text-slate-600">{task.milestoneTarget}</span>
                                      </div>
                                    )}
                                  </div>
                                )}

                                {/* Kaha Se Padhein — Curated Links */}
                                {taskResources.length > 0 && (
                                  <div className="pt-1">
                                    <p className="text-[10px] font-extrabold uppercase text-slate-400 mb-1.5">
                                      Kaha Se Padhein (Recommended YouTube, Docs & Practice Links):
                                    </p>
                                    <div className="flex flex-wrap gap-2">
                                      {taskResources.map((resItem, rIdx) => {
                                        const badge = getBadgeStyle(resItem.resourceType);
                                        const IconComp = badge.icon;
                                        return (
                                          <a
                                            key={rIdx}
                                            href={resItem.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border text-[11px] font-bold transition-colors ${badge.classes}`}
                                          >
                                            <IconComp className="w-3.5 h-3.5 shrink-0" />
                                            <span>{resItem.title}</span>
                                            <ExternalLink className="w-3 h-3 opacity-70" />
                                          </a>
                                        );
                                      })}
                                    </div>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* ==================== TAB 2: CURATED YOUTUBE & WEBSITE COURSE DIRECTORY ==================== */}
      {activeTab === 'courses' && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-2.5" />
              <input
                type="text"
                value={skillFilter}
                onChange={(e) => setSkillFilter(e.target.value)}
                placeholder="Search skill or resource (e.g., React, Java, SQL, Striver, Chai aur Code)..."
                className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs outline-none focus:ring-2 focus:ring-brand-500"
              />
            </div>

            <div className="flex items-center gap-1.5">
              {['All', 'YouTube', 'Website', 'Practice'].map((t) => (
                <button
                  key={t}
                  onClick={() => setTypeFilter(t)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                    typeFilter === t
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {filteredCatalog.map((item) => {
              const visibleRes = item.resources.filter((r) => {
                if (typeFilter === 'All') return true;
                if (typeFilter === 'YouTube') return r.resourceType.includes('YouTube');
                if (typeFilter === 'Website') return r.resourceType === 'Website' || r.resourceType === 'Documentation' || r.resourceType === 'Course';
                if (typeFilter === 'Practice') return r.resourceType === 'Practice';
                return true;
              });

              return (
                <div key={item.skill} className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-brand-600" />
                      {item.skill} Complete Study Guide
                    </h3>
                    <Link
                      to={`/study-material?skill=${encodeURIComponent(item.skill)}`}
                      className="text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 shrink-0"
                    >
                      Notes + {(item.topics || []).length} YouTube Topics →
                    </Link>
                  </div>

                  <div className="space-y-2 text-xs bg-slate-50 p-3.5 rounded-2xl border border-slate-200/70">
                    <p className="text-slate-700">
                      <strong className="text-brand-700">Kaise Padhein: </strong>
                      {item.studyStrategy}
                    </p>
                    <p className="text-slate-700">
                      <strong className="text-accent-700">Kitna Padhein: </strong>
                      {item.milestoneTarget}
                    </p>
                  </div>

                  {item.topics && item.topics.length > 0 && (
                    <div className="space-y-1.5">
                      <p className="text-[10px] font-extrabold uppercase text-slate-400">
                        Direct YouTube Topic Lectures ({item.topics.length})
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {item.topics.map((tp) => (
                          <a
                            key={tp.topic}
                            href={tp.youtubeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-[11px] font-bold transition-colors"
                          >
                            <Youtube className="w-3 h-3" />
                            <span>{tp.topic}</span>
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="space-y-2">
                    <p className="text-[10px] font-extrabold uppercase text-slate-400">
                      Verified Channels, Docs & Platforms
                    </p>
                    <div className="grid grid-cols-1 gap-2">
                      {visibleRes.map((r, i) => {
                        const badge = getBadgeStyle(r.resourceType);
                        const IconComp = badge.icon;
                        return (
                          <a
                            key={i}
                            href={r.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 hover:border-brand-300 hover:bg-slate-50 transition-all text-xs"
                          >
                            <div className="flex items-center gap-2.5 min-w-0">
                              <span className={`p-1.5 rounded-lg border ${badge.classes}`}>
                                <IconComp className="w-3.5 h-3.5" />
                              </span>
                              <div className="truncate">
                                <p className="font-bold text-slate-800 truncate">{r.title}</p>
                                <p className="text-[10px] text-slate-500">
                                  {r.platform} • {r.resourceType}
                                </p>
                              </div>
                            </div>
                            <ExternalLink className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-2" />
                          </a>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
