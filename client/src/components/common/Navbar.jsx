import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { LogOut, User, Sparkles, Target, Compass, Bell } from 'lucide-react';

export const Navbar = () => {
  const { user, profile, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo & Name */}
        <Link to={isAuthenticated ? "/dashboard" : "/"} className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-700 to-accent-500 p-0.5 shadow-md group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-white rounded-[10px] flex items-center justify-center">
              <span className="font-extrabold text-lg bg-gradient-to-r from-brand-700 to-accent-600 bg-clip-text text-transparent">
                SP
              </span>
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-lg text-slate-900 tracking-tight">StudentPulse</span>
              <span className="bg-brand-500 text-white text-[10px] uppercase font-extrabold px-1.5 py-0.5 rounded shadow-sm">AI</span>
            </div>
            <p className="text-[11px] text-slate-500 hidden sm:block">Bridging Skill Gaps with AI Profiling</p>
          </div>
        </Link>

        {/* Right Navigation & Profile */}
        <div className="flex items-center gap-3 sm:gap-4">
          {isAuthenticated ? (
            <>
              {/* Target Career Quick Pill */}
              <Link
                to="/careers"
                className="hidden md:flex items-center gap-2 px-3 py-1.5 bg-brand-50 hover:bg-brand-100 border border-brand-200 rounded-lg text-xs font-semibold text-brand-800 transition-colors"
                title="Current Target Career"
              >
                <Target className="w-3.5 h-3.5 text-brand-600" />
                <span>Goal: {profile?.targetCareerTitle || 'Select Career'}</span>
              </Link>

              {/* Readiness Score Badge -> links directly to Readiness Calculator */}
              <Link
                to="/readiness-calculator"
                className="flex items-center gap-1.5 px-3 py-1 bg-accent-50 hover:bg-accent-100 border border-accent-200 rounded-lg text-xs font-bold text-accent-700 transition-colors"
                title="Open Interactive Readiness Calculator"
              >
                <Sparkles className="w-3.5 h-3.5 text-accent-600" />
                <span>{profile?.readinessScore || 0}% Ready</span>
              </Link>

              {/* User Dropdown / Profile Link */}
              <Link
                to="/profile"
                className="flex items-center gap-2.5 p-1.5 hover:bg-slate-100 rounded-xl transition-colors"
              >
                <div className="w-8 h-8 rounded-full bg-brand-700 text-white flex items-center justify-center font-bold text-xs uppercase shadow-sm">
                  {user?.name ? user.name.charAt(0) : 'S'}
                </div>
                <div className="hidden lg:block text-left text-xs">
                  <p className="font-semibold text-slate-800 leading-tight">{user?.name}</p>
                  <p className="text-[10px] text-slate-500">{user?.degree || 'MCA Student'}</p>
                </div>
              </Link>

              {/* Logout Button */}
              <button
                onClick={handleLogout}
                className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </>
          ) : (
            <div className="flex items-center gap-3">
              <Link
                to="/login"
                className="text-xs sm:text-sm font-semibold text-slate-600 hover:text-brand-700 transition-colors px-3 py-1.5"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="text-xs sm:text-sm font-semibold bg-brand-600 hover:bg-brand-700 text-white px-4 py-2 rounded-lg shadow-sm transition-all"
              >
                Get Started
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
