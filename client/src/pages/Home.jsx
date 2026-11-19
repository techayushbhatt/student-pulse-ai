import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  Sparkles,
  ArrowRight,
  Target,
  Award,
  GitCompare,
  Map,
  Bot,
  CheckCircle,
  GraduationCap,
  Layers,
  ShieldCheck,
  TrendingUp,
  Cpu,
} from 'lucide-react';

export const Home = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div className="space-y-16 py-8 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Hero Section */}
      <section className="text-center space-y-6 pt-6 pb-10">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-50 border border-brand-200 text-brand-800 text-xs font-bold tracking-wide shadow-sm">
          <Sparkles className="w-3.5 h-3.5 text-brand-600" />
          <span>AI-Powered Skill Profiling & Career Roadmaps</span>
        </div>

        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight max-w-4xl mx-auto leading-tight">
          Bridging the Student{' '}
          <span className="bg-gradient-to-r from-brand-600 via-brand-700 to-accent-600 bg-clip-text text-transparent">
            Career-Readiness Gap
          </span>
        </h1>

        <p className="text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
          StudentPulse AI empowers MCA and engineering graduates to evaluate technical competencies,
          uncover skill gaps against industry benchmarks, and execute personalized learning roadmaps.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-4">
          <Link
            to={isAuthenticated ? "/dashboard" : "/register"}
            className="w-full sm:w-auto px-6 py-3.5 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 text-sm"
          >
            {isAuthenticated ? "Go to Dashboard" : "Start Your Skill Profiling"}
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to={isAuthenticated ? "/chat" : "/login"}
            className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-slate-50 text-slate-700 font-bold rounded-xl border border-slate-200 shadow-sm transition-all text-sm flex items-center justify-center gap-2"
          >
            <Bot className="w-4 h-4 text-brand-600" />
            Explore AI Career Assistant
          </Link>
        </div>

        {/* Academic Project Attribution Box */}
        <div className="pt-8">
          <div className="bg-white border border-slate-200/90 rounded-2xl p-4 max-w-3xl mx-auto shadow-sm flex flex-col md:flex-row items-center justify-between gap-4 text-left">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-100 text-brand-700 flex items-center justify-center shrink-0">
                <GraduationCap className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-800">MCA MSE-1 Project-Based Learning</p>
                <p className="text-[11px] text-slate-500">Academic Major Project Initiative | SmartBridge Let's Bridge the Gap</p>
              </div>
            </div>
            <div className="text-xs text-slate-600 text-right md:border-l md:pl-4 border-slate-200">
              <span className="font-semibold text-slate-800">Engineered by:</span> Broja kishor, Harsh Shukla, Ayush Bhatt, Harsh Kumar Singh
            </div>
          </div>
        </div>
      </section>

      {/* The Core Problem & 5W Framework (from user slides) */}
      <section className="bg-white rounded-3xl border border-slate-200/80 p-8 shadow-sm">
        <div className="max-w-3xl mx-auto text-center space-y-3 mb-10">
          <span className="text-xs font-extrabold uppercase tracking-wider text-brand-600 bg-brand-50 px-2.5 py-1 rounded-md">
            Empathise & Discover
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Solving the Student Career Preparation Dilemma
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            Empirical surveys reveal that over 78% of students struggle to accurately self-assess their technical competence versus real-world hiring expectations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-2.5">
            <div className="w-9 h-9 rounded-xl bg-red-100 text-red-600 flex items-center justify-center font-bold text-xs">
              01
            </div>
            <h3 className="text-sm font-bold text-slate-800">Skill Visibility Gap</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Students lack objective, validated insight into whether their knowledge of databases, algorithms, and frameworks meets industry thresholds.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center font-bold text-xs">
              02
            </div>
            <h3 className="text-sm font-bold text-slate-800">Roadmap Blindness</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Generic tutorials and unstructured YouTube playlists fail to provide role-specific milestones, curated project tasks, and measurable progression.
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-2.5">
            <div className="w-9 h-9 rounded-xl bg-accent-100 text-accent-700 flex items-center justify-center font-bold text-xs">
              03
            </div>
            <h3 className="text-sm font-bold text-slate-800">Unmeasurable Progress</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Without an explainable readiness scoring engine, students have no data-driven method to measure interview qualification over time.
            </p>
          </div>
        </div>
      </section>

      {/* Core Architectural Modules */}
      <section className="space-y-8">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Integrated Full-Stack Architecture
          </h2>
          <p className="text-xs sm:text-sm text-slate-500">
            A cohesive suite of real database-backed modules designed for production fidelity.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow space-y-3">
            <div className="w-10 h-10 rounded-xl bg-brand-50 text-brand-600 flex items-center justify-center">
              <Award className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">AI Skill Assessments</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Real multi-tier question bank across 10 domains with granular topic scoring, weak area identification, and attempt persistence.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow space-y-3">
            <div className="w-10 h-10 rounded-xl bg-accent-50 text-accent-600 flex items-center justify-center">
              <GitCompare className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Skill Gap Engine</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Mathematical comparison of assessed proficiency against 6 industry profiles, categorizing strong, partial, and missing skills.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow space-y-3">
            <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <Map className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Personalized Roadmaps</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              4-phase tailored learning path with interactive task tracking, curated resources, and live score recalculation upon completion.
            </p>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow space-y-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-50 text-cyan-600 flex items-center justify-center">
              <Bot className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-slate-900">Domain-Grounded AI</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Career assistant injected with your authorized database records and structured RAG curriculum context for precise mentorship.
            </p>
          </div>
        </div>
      </section>

      {/* Technical Stack Overview */}
      <section className="bg-slate-900 text-white rounded-3xl p-8 sm:p-10 shadow-lg">
        <div className="max-w-4xl mx-auto text-center space-y-4 mb-8">
          <div className="inline-flex items-center gap-1.5 text-accent-400 text-xs font-bold uppercase tracking-wider">
            <Cpu className="w-4 h-4" />
            Verified Production Stack
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Engineered for Scalability, Security, & Precision
          </h2>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/60">
            <p className="text-xs font-semibold text-brand-300 uppercase">Frontend</p>
            <p className="text-sm font-bold text-white mt-1">React + Vite</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Tailwind CSS & Axios</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/60">
            <p className="text-xs font-semibold text-accent-300 uppercase">Backend API</p>
            <p className="text-sm font-bold text-white mt-1">Node.js + Express</p>
            <p className="text-[11px] text-slate-400 mt-0.5">REST, JWT & Helmet</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/60">
            <p className="text-xs font-semibold text-purple-300 uppercase">Database</p>
            <p className="text-sm font-bold text-white mt-1">MongoDB</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Mongoose ODM Models</p>
          </div>

          <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/60">
            <p className="text-xs font-semibold text-cyan-300 uppercase">AI / ML Engine</p>
            <p className="text-sm font-bold text-white mt-1">Python + Scikit-learn</p>
            <p className="text-[11px] text-slate-400 mt-0.5">RAG & LLM Integration</p>
          </div>
        </div>
      </section>

      {/* Call to Action Footer */}
      <section className="text-center py-6">
        <div className="bg-gradient-to-r from-brand-50 to-accent-50 rounded-3xl p-8 border border-brand-100 max-w-4xl mx-auto space-y-4">
          <h2 className="text-2xl font-extrabold text-slate-900">
            Ready to Discover Your Career Readiness?
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 max-w-xl mx-auto">
            Create your account in under 30 seconds, select your target career goal, and baseline your technical skills with our structured assessments.
          </p>
          <div className="pt-2">
            <Link
              to="/register"
              className="inline-flex items-center gap-2 px-6 py-3 bg-brand-600 hover:bg-brand-700 text-white font-bold rounded-xl shadow-md text-sm transition-all"
            >
              Get Started Now <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
