import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { roadmapService } from '../services/api';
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
  Code2,
  FileCode,
  Layers,
  ArrowRight,
  Target,
} from 'lucide-react';

export const Roadmap = () => {
  const [roadmap, setRoadmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingTaskId, setUpdatingTaskId] = useState(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState(null);

  const fetchRoadmap = async () => {
    try {
      setLoading(true);
      const res = await roadmapService.getActive();
      if (res.data.success && res.data.hasRoadmap) {
        setRoadmap(res.data.data);
      } else {
        setRoadmap(null);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load personalized roadmap.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRoadmap();
  }, []);

  const handleToggleTask = async (taskId) => {
    try {
      setUpdatingTaskId(taskId);
      const res = await roadmapService.toggleTask(taskId);
      if (res.data.success) {
        // Optimistically update local roadmap state
        setRoadmap((prev) => {
          if (!prev) return prev;
          const updatedPhases = prev.phases.map((phase) => {
            const updatedTasks = phase.tasks.map((task) => {
              if (task._id === taskId) {
                return {
                  ...task,
                  isCompleted: res.data.data.task.isCompleted,
                  completedAt: res.data.data.task.completedAt,
                };
              }
              return task;
            });
            return { ...phase, tasks: updatedTasks };
          });

          return {
            ...prev,
            phases: updatedPhases,
            progressPercentage: res.data.data.roadmapProgress,
            completedTasks: res.data.data.completedTasks,
            totalTasks: res.data.data.totalTasks,
          };
        });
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
    return <LoadingSpinner message="Constructing personalized learning roadmap..." />;
  }

  if (!roadmap) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200/90 p-8 max-w-lg mx-auto text-center space-y-4 my-8">
        <Target className="w-12 h-12 text-brand-600 mx-auto" />
        <h2 className="text-xl font-extrabold text-slate-900">No Active Roadmap Found</h2>
        <p className="text-xs text-slate-500 leading-relaxed">
          Your roadmap is dynamically generated from your selected career goal and current technical assessments.
          Please select a career goal to begin.
        </p>
        <div className="pt-2">
          <Link
            to="/careers"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-600 hover:bg-brand-700 text-white rounded-xl text-xs font-bold transition-all shadow-md"
          >
            Select Career Goal <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const getResourceIcon = (type) => {
    switch (type) {
      case 'Project':
        return Code2;
      case 'Coding Challenge':
        return FileCode;
      case 'Course':
      case 'Documentation':
      default:
        return BookOpen;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-slate-900 via-brand-950 to-brand-900 rounded-3xl p-6 sm:p-8 text-white shadow-md space-y-5">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-xs font-bold text-brand-200 border border-white/10 mb-2">
              <Sparkles className="w-3.5 h-3.5 text-accent-400" />
              <span>AI-Tailored Learning Curriculum</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {roadmap.title}
            </h1>
            <p className="text-xs text-slate-300 mt-1">
              Phased roadmap built from your evaluated deficits in {roadmap.careerTitle}.
            </p>
          </div>

          <button
            onClick={handleRegenerateRoadmap}
            disabled={generating}
            className="px-4 py-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-2 shrink-0 disabled:opacity-50"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${generating ? 'animate-spin' : ''}`} />
            <span>{generating ? 'Rebuilding...' : 'Regenerate Roadmap'}</span>
          </button>
        </div>

        {/* Progress Bar & Task Completion Counter */}
        <div className="space-y-2 pt-2 border-t border-white/10">
          <div className="flex justify-between items-center text-xs font-semibold">
            <span className="text-slate-300">
              Completed Tasks: <strong className="text-white font-extrabold">{roadmap.completedTasks}</strong> of{' '}
              {roadmap.totalTasks}
            </span>
            <span className="text-accent-400 font-black text-sm">{roadmap.progressPercentage}% Completed</span>
          </div>
          <div className="w-full bg-white/10 rounded-full h-3 overflow-hidden">
            <div
              className="bg-accent-400 h-3 rounded-full transition-all duration-500 shadow-sm"
              style={{ width: `${roadmap.progressPercentage}%` }}
            />
          </div>
          <div className="flex justify-between items-center text-[11px] text-slate-400 pt-1">
            <span>Estimated Timeline: ~{roadmap.estimatedWeeks} Weeks of Structured Study</span>
            <span className="text-accent-300 font-semibold">Marking tasks complete elevates your Career Readiness Index</span>
          </div>
        </div>
      </div>

      {/* Sequential Phases */}
      <div className="space-y-6">
        {roadmap.phases?.map((phase) => (
          <div
            key={phase.phaseNumber}
            className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4"
          >
            {/* Phase Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-6 h-6 rounded-full bg-brand-100 text-brand-700 font-extrabold text-xs flex items-center justify-center">
                    {phase.phaseNumber}
                  </span>
                  <h3 className="text-base font-extrabold text-slate-900">{phase.name}</h3>
                </div>
                <p className="text-xs text-slate-500 mt-1 pl-8">{phase.description}</p>
              </div>
              <div className="flex items-center gap-2 pl-8 sm:pl-0 shrink-0">
                <span className="text-[11px] font-bold text-slate-500 bg-slate-100 px-2.5 py-1 rounded-lg">
                  ~{phase.durationWeeks} Weeks
                </span>
              </div>
            </div>

            {/* Task Cards */}
            <div className="space-y-3">
              {phase.tasks?.map((task) => {
                const isCompleted = task.isCompleted;
                const isUpdating = updatingTaskId === task._id;
                const ResourceIcon = getResourceIcon(task.resourceType);

                return (
                  <div
                    key={task._id}
                    className={`p-4 rounded-2xl border transition-all flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 ${
                      isCompleted
                        ? 'bg-accent-50/40 border-accent-200'
                        : 'bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/60'
                    }`}
                  >
                    <div className="flex items-start gap-3.5 flex-1">
                      {/* Checkbox */}
                      <button
                        type="button"
                        disabled={isUpdating}
                        onClick={() => handleToggleTask(task._id)}
                        className={`mt-0.5 w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border transition-colors ${
                          isCompleted
                            ? 'bg-accent-600 border-accent-600 text-white'
                            : 'border-slate-300 hover:border-brand-500 bg-white text-transparent'
                        }`}
                        title={isCompleted ? 'Mark task as pending' : 'Mark task as completed'}
                      >
                        <CheckCircle2 className="w-4 h-4" />
                      </button>

                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4
                            className={`text-xs sm:text-sm font-bold ${
                              isCompleted ? 'line-through text-slate-400' : 'text-slate-900'
                            }`}
                          >
                            {task.title}
                          </h4>
                          <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-100">
                            {task.skillTarget}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 leading-relaxed">{task.description}</p>
                      </div>
                    </div>

                    {/* Resource pill & estimated hours */}
                    <div className="flex items-center gap-3 shrink-0 pl-9 sm:pl-0">
                      <div className="flex items-center gap-1 text-[11px] text-slate-400 font-semibold">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{task.estimatedHours}h</span>
                      </div>

                      {task.resourceUrl && (
                        <a
                          href={task.resourceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1.5 bg-slate-100 hover:bg-brand-50 hover:text-brand-700 text-slate-700 rounded-xl text-xs font-bold transition-all border border-slate-200 flex items-center gap-1.5"
                        >
                          <ResourceIcon className="w-3.5 h-3.5 text-brand-600" />
                          <span>{task.resourceType}</span>
                          <ExternalLink className="w-3 h-3 text-slate-400" />
                        </a>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
