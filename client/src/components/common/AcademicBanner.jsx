import React from 'react';
import { GraduationCap, Users } from 'lucide-react';

export const AcademicBanner = () => {
  return (
    <div className="bg-gradient-to-r from-brand-900 via-brand-800 to-brand-700 text-white text-xs py-2 px-3 sm:px-4 shadow-sm border-b border-brand-600/30">
      <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-center justify-between gap-1.5 sm:gap-2">
        <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 font-medium text-center">
          <GraduationCap className="w-4 h-4 text-accent-400 shrink-0" />
          <span className="bg-white/10 px-2 py-0.5 rounded text-[10px] sm:text-[11px] font-semibold tracking-wide uppercase border border-white/10">
            MCA MSE-1 Project-Based Learning
          </span>
          <span className="hidden md:inline text-brand-200">
            SmartBridge Academic Track & Industry Readiness Initiative
          </span>
        </div>

        <div className="flex items-center gap-x-2 gap-y-0.5 text-[10px] sm:text-[11px] text-brand-100 flex-wrap justify-center text-center">
          <Users className="w-3.5 h-3.5 text-accent-400 shrink-0" />
          <span className="font-semibold text-white">Project Team:</span>
          <span>Broja kishor (2628mca0247)</span>
          <span className="hidden sm:inline text-brand-300">|</span>
          <span className="text-white font-medium">Harsh Shukla (2628mca0141)</span>
          <span className="hidden sm:inline text-brand-300">|</span>
          <span>Ayush Bhatt (2628mca0093)</span>
          <span className="hidden sm:inline text-brand-300">|</span>
          <span>Harsh Kumar Singh (2628mca0250)</span>
        </div>
      </div>
    </div>
  );
};
