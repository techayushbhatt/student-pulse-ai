import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { careerService } from '../services/api';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import {
  Target,
  CheckCircle2,
  Briefcase,
  TrendingUp,
  DollarSign,
  Layers,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

export const CareerGoals = () => {
  const { profile, refreshUser } = useAuth();
  const [careers, setCareers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectingId, setSelectingId] = useState(null);
  const [message, setMessage] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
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

    fetchCareers();
  }, []);

  const handleSelectCareer = async (careerId, title) => {
    try {
      setSelectingId(careerId);
      setMessage(null);
      const res = await careerService.selectCareer(careerId);
      if (res.data.success) {
        setMessage(`Target goal set to ${title}! Skill gaps and personalized roadmap generated.`);
        await refreshUser();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update target career.');
    } finally {
      setSelectingId(null);
    }
  };

  if (loading) {
    return <LoadingSpinner message="Loading curated career profiles & industry requirements..." />;
  }

  const activeCareerId = profile?.targetCareer?._id || profile?.targetCareer;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-brand-50 text-brand-700 border border-brand-200">
            Career Goal Selection
          </span>
        </div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
          Target Career Pathways
        </h1>
        <p className="text-xs text-slate-500 mt-1 max-w-2xl">
          Selecting a target career compares your evaluated skill levels against industry benchmarks,
          surfaces specific skill deficits, and dynamically shapes your learning roadmap.
        </p>
      </div>

      {message && (
        <div className="p-4 bg-accent-50 border border-accent-200 rounded-2xl flex items-center justify-between text-xs text-accent-800 font-bold shadow-sm">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-accent-600" />
            <span>{message}</span>
          </div>
          <button
            onClick={() => navigate('/gap-analysis')}
            className="px-3 py-1 bg-accent-600 hover:bg-accent-700 text-white rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors"
          >
            View Skill Gaps <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Career Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {careers.map((career) => {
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
    </div>
  );
};
