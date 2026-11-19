import React from 'react';
import { GraduationCap, Users } from 'lucide-react';

export const AcademicBanner = () => {
  return (
    <div className="bg-gradient-to-r from-brand-900 via-brand-800 to-brand-700 text-white text-xs py-2 px-4 shadow-sm border-b border-brand-600/30">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-2 font-medium">
          <GraduationCap className="w-4 h-4 text-accent-400" />
          <span className="bg-white/10 px-2 py-0.5 rounded text-[11px] font-semibold tracking-wide uppercase border border-white/10">
            MCA MSE-1 Project-Based Learning
          </span>
          <span className="hidden md:inline text-brand-200">
            SmartBridge Academic Track & Industry Readiness Initiative
          </span>
        </div>

        <div className="flex items-center gap-2 text-[11px] text-brand-100 flex-wrap justify-center">
          <Users className="w-3.5 h-3.5 text-accent-400 shrink-0" />
          <span className="font-semibold text-white">Project Team:</span>
          <span>Broja kishor (2628mca0247)</span>
          <span className="text-brand-300">|</span>
          <span className="text-white font-medium">Harsh Shukla (2628mca0141)</span>
          <span className="text-brand-300">|</span>
          <span>Ayush Bhatt (2628mca0093)</span>
          <span className="text-brand-300">|</span>
          <span>Harsh Kumar Singh (2628mca0250)</span>
        </div>
      </div>
    </div>
  );
};
