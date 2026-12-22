import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { PublicLayout } from './layouts/PublicLayout';
import { DashboardLayout } from './layouts/DashboardLayout';
import { LoadingSpinner } from './components/common/LoadingSpinner';

const lazyPage = (importer, exportName) =>
  lazy(() => importer().then((m) => ({ default: m[exportName] || m.default })));

const Home = lazyPage(() => import('./pages/Home'), 'Home');
const Login = lazyPage(() => import('./pages/Login'), 'Login');
const Register = lazyPage(() => import('./pages/Register'), 'Register');
const Dashboard = lazyPage(() => import('./pages/Dashboard'), 'Dashboard');
const CareerGoals = lazyPage(() => import('./pages/CareerGoals'), 'CareerGoals');
const Assessments = lazyPage(() => import('./pages/Assessments'), 'Assessments');
const CodingPractice = lazyPage(() => import('./pages/CodingPractice'), 'CodingPractice');
const AssessmentTake = lazyPage(() => import('./pages/AssessmentTake'), 'AssessmentTake');
const AssessmentResult = lazyPage(() => import('./pages/AssessmentResult'), 'AssessmentResult');
const SkillGapAnalysis = lazyPage(() => import('./pages/SkillGapAnalysis'), 'SkillGapAnalysis');
const Roadmap = lazyPage(() => import('./pages/Roadmap'), 'Roadmap');
const StudyMaterial = lazyPage(() => import('./pages/StudyMaterial'), 'StudyMaterial');
const ReadinessCalculator = lazyPage(() => import('./pages/ReadinessCalculator'), 'ReadinessCalculator');
const AIChatbot = lazyPage(() => import('./pages/AIChatbot'), 'AIChatbot');
const MockInterview = lazyPage(() => import('./pages/MockInterview'), 'MockInterview');
const ResumeAnalyzer = lazyPage(() => import('./pages/ResumeAnalyzer'), 'ResumeAnalyzer');
const JobsFeed = lazyPage(() => import('./pages/JobsFeed'), 'JobsFeed');
const Profile = lazyPage(() => import('./pages/Profile'), 'Profile');
const AdminPanel = lazyPage(() => import('./pages/AdminPanel'), 'AdminPanel');

function App() {
  return (
    <AuthProvider>
      <Suspense fallback={<LoadingSpinner message="Loading StudentPulse module..." />}>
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
            <Route path="/admin" element={<AdminPanel />} />
            <Route path="/careers" element={<CareerGoals />} />
            <Route path="/assessments" element={<Assessments />} />
            <Route path="/assessments/coding" element={<CodingPractice />} />
            <Route path="/assessments/:skill" element={<AssessmentTake />} />
            <Route path="/assessments/results/:attemptId" element={<AssessmentResult />} />
            <Route path="/gap-analysis" element={<SkillGapAnalysis />} />
            <Route path="/roadmap" element={<Roadmap />} />
            <Route path="/study-material" element={<StudyMaterial />} />
            <Route path="/readiness-calculator" element={<ReadinessCalculator />} />
            <Route path="/chat" element={<AIChatbot />} />
            <Route path="/mock-interview" element={<MockInterview />} />
            <Route path="/resume-analyzer" element={<ResumeAnalyzer />} />
            <Route path="/jobs" element={<JobsFeed />} />
            <Route path="/profile" element={<Profile />} />
          </Route>

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </AuthProvider>
  );
}

export default App;
