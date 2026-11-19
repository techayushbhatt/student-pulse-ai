import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Target,
  Award,
  GitCompare,
  Map,
  Bot,
  UserCheck,
  TrendingUp,
} from 'lucide-react';

const navItems = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Career Goals', path: '/careers', icon: Target },
  { name: 'Skill Assessment', path: '/assessments', icon: Award },
  { name: 'Gap Analysis', path: '/gap-analysis', icon: GitCompare },
  { name: 'Personalized Roadmap', path: '/roadmap', icon: Map },
  { name: 'AI Career Chatbot', path: '/chat', icon: Bot, badge: 'AI' },
  { name: 'Profile & Settings', path: '/profile', icon: UserCheck },
];

export const Sidebar = () => {
  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200 shrink-0 min-h-[calc(100vh-4rem-33px)] p-4">
        <div className="space-y-1.5 flex-1">
          <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-2">
            Navigation
          </p>
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-brand-50 text-brand-700 shadow-sm border border-brand-200/80 font-bold'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4 shrink-0 text-slate-500 group-hover:text-brand-600" />
                  <span>{item.name}</span>
                </div>
                {item.badge && (
                  <span className="text-[10px] bg-accent-100 text-accent-700 font-extrabold px-1.5 py-0.5 rounded-full uppercase">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* MCA Quick Stats Card */}
        <div className="mt-6 p-3.5 bg-gradient-to-br from-slate-900 to-brand-950 text-white rounded-2xl shadow-sm border border-slate-800">
          <div className="flex items-center gap-2 mb-1.5">
            <TrendingUp className="w-4 h-4 text-accent-400" />
            <p className="text-xs font-bold text-white">Career Readiness</p>
          </div>
          <p className="text-[11px] text-slate-300 leading-relaxed">
            Continuous skill gap profiling helps MCA students qualify for competitive campus and industry placements.
          </p>
        </div>
      </aside>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-white border-t border-slate-200 px-2 py-1.5 flex items-center justify-around shadow-lg">
        {navItems.slice(0, 5).map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) =>
                `flex flex-col items-center gap-1 p-1 text-[10px] font-semibold transition-colors ${
                  isActive ? 'text-brand-600' : 'text-slate-500'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              <span>{item.name.split(' ')[0]}</span>
            </NavLink>
          );
        })}
        {/* Chatbot icon */}
        <NavLink
          to="/chat"
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 p-1 text-[10px] font-semibold transition-colors ${
              isActive ? 'text-accent-600' : 'text-slate-500'
            }`
          }
        >
          <Bot className="w-4 h-4" />
          <span>AI Chat</span>
        </NavLink>
      </nav>
    </>
  );
};
