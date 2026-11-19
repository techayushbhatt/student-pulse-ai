import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { PublicLayout } from './layouts/PublicLayout';
import { DashboardLayout } from './layouts/DashboardLayout';

// Pages
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { Dashboard } from './pages/Dashboard';
import { CareerGoals } from './pages/CareerGoals';
import { Assessments } from './pages/Assessments';
import { AssessmentTake } from './pages/AssessmentTake';
import { AssessmentResult } from './pages/AssessmentResult';
import { SkillGapAnalysis } from './pages/SkillGapAnalysis';
import { Roadmap } from './pages/Roadmap';
import { AIChatbot } from './pages/AIChatbot';
import { Profile } from './pages/Profile';

function App() {
  return (
    <AuthProvider>
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Route>

        {/* Protected Dashboard Routes */}
        <Route element={<DashboardLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/careers" element={<CareerGoals />} />
          <Route path="/assessments" element={<Assessments />} />
          <Route path="/assessments/:skill" element={<AssessmentTake />} />
          <Route path="/assessments/results/:attemptId" element={<AssessmentResult />} />
          <Route path="/gap-analysis" element={<SkillGapAnalysis />} />
          <Route path="/roadmap" element={<Roadmap />} />
          <Route path="/chat" element={<AIChatbot />} />
          <Route path="/profile" element={<Profile />} />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  );
}

export default App;
