import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  LayoutDashboard,
  Target,
  Award,
  GitCompare,
  Map,
  Bot,
  UserCheck,
  TrendingUp,
  Calculator,
  Mic,
  FileSearch,
  Briefcase,
  BookOpen,
  Terminal,
  ShieldCheck,
} from 'lucide-react';

const baseNavItems = [
  { name: 'Dashboard', shortName: 'Home', path: '/dashboard', icon: LayoutDashboard },
  { name: 'AI Skill Gap Analyzer', shortName: 'Gaps', path: '/gap-analysis', icon: GitCompare },
  { name: 'Smart Assessments', shortName: 'Tests', path: '/assessments', icon: Award },
  { name: 'Coding Sandbox', shortName: 'Code', path: '/assessments/coding', icon: Terminal, badge: 'JS' },
  { name: 'Courses & Roadmap', shortName: 'Courses', path: '/roadmap', icon: Map },
  { name: 'Study Material & Videos', shortName: 'Study', path: '/study-material', icon: BookOpen, badge: 'YT' },
  { name: 'Readiness Calculator', shortName: 'Score', path: '/readiness-calculator', icon: Calculator },
  { name: 'AI Career Mentor', shortName: 'Mentor', path: '/chat', icon: Bot, badge: 'AI' },
  { name: 'AI Mock Interview', shortName: 'Interview', path: '/mock-interview', icon: Mic, badge: 'Voice' },
  { name: 'AI Resume Analyzer', shortName: 'Resume', path: '/resume-analyzer', icon: FileSearch },
  { name: 'Job & Placement Feed', shortName: 'Jobs', path: '/jobs', icon: Briefcase, badge: 'Live' },
  { name: 'Career Goals', shortName: 'Goals', path: '/careers', icon: Target },
  { name: 'Account & Profile', shortName: 'Account', path: '/profile', icon: UserCheck },
];

export const Sidebar = () => {
  const { user } = useAuth();
  const navItems = user?.role === 'admin'
    ? [{ name: 'Admin Placement Cell', shortName: 'Admin', path: '/admin', icon: ShieldCheck, badge: 'Admin' }, ...baseNavItems]
    : baseNavItems;
  return (
    <>
      {/* Desktop / Tablet Sidebar */}
      <aside className="hidden md:flex flex-col w-56 lg:w-64 bg-white border-r border-slate-200 shrink-0 min-h-[calc(100vh-4rem)] p-3 lg:p-4">
        <div className="space-y-1 flex-1">
          <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            StudentPulse Modules
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-brand-50 text-brand-700 shadow-sm border border-brand-200/80 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                  }`
                }
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.name}</span>
                </div>
                {item.badge && (
                  <span className="text-[9px] bg-accent-100 text-accent-700 font-extrabold px-1.5 py-0.5 rounded-full uppercase shrink-0 ml-1">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* Career Readiness Card */}
        <div className="mt-6 p-3.5 bg-gradient-to-br from-slate-900 to-brand-950 text-white rounded-2xl shadow-sm border border-slate-800">
          <div className="flex items-center gap-2 mb-1.5">
            <TrendingUp className="w-4 h-4 text-accent-400" />
            <p className="text-xs font-bold text-white">Career Readiness</p>
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed">
            Combine skill tests, AI mock interviews & resume optimization to qualify for top campus drives.
          </p>
        </div>
      </aside>

      {/* Mobile Scrollable Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md border-t border-slate-200 px-2 py-1.5 flex items-center gap-1.5 overflow-x-auto no-scrollbar shadow-lg">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center justify-center gap-0.5 px-2.5 py-1.5 min-w-[54px] rounded-lg text-[10px] font-semibold transition-colors shrink-0 ${
                  isActive ? 'text-brand-600 bg-brand-50' : 'text-slate-500'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              <span>{item.shortName}</span>
            </NavLink>
          );
        })}
      </nav>
    </>
  );
};
