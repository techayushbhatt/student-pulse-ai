import React from 'react';
import { Outlet } from 'react-router-dom';
import { AcademicBanner } from '../components/common/AcademicBanner';
import { Navbar } from '../components/common/Navbar';

export const PublicLayout = () => {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-['Plus_Jakarta_Sans',sans-serif]">
      <AcademicBanner />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
};
