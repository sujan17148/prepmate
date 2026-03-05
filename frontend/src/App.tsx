import { Route, Routes } from 'react-router-dom';
import HomePage from './features/public/pages/HomePage';
import Login from './features/auth/pages/login';
import Register from './features/auth/pages/register';
import { useAuthContext } from './context/authContext';
import { Loader } from 'lucide-react';
import PublicLayout from '@/components/layout/publicLayout';
import ForgotPassword from '@/features/auth/pages/forgotPassword';
import Dashboard from '@/features/dashboard/pages/dashborad';
import Settings from '@/features/settings/setting';
import ProtectedRoute from '@/app/ProtectedRoute';
import InterviewSchedule from '@/features/interview/pages/schedule';
import Interview from '@/features/interview/pages/interview';
import InterviewFeedback from '@/features/interview/pages/feedback';
import InterviewHistory from '@/features/interview/pages/history';
import SkillGapAnalysis from '@/features/resume/pages/skillGapAnalysis';
import ResumeAnalysisResult from '@/features/resume/pages/analysisResult';

function App() {
  const { isLoading } = useAuthContext();
  if (isLoading)
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader className="size-5 animate-spin" />
        <p>Loading...</p>
      </div>
    );
  return (
    <Routes>
      {/* user protected rotes  */}
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<PublicLayout />}>
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="settings" element={<Settings />} />
          <Route path="/interview" element={<InterviewHistory />} />
          <Route path="interview/schedule" element={<InterviewSchedule />} />
          <Route path="/interview/:id/feedback" element={<InterviewFeedback />} />
          <Route path="/resume/analysis" element={<SkillGapAnalysis />} />
          <Route path="/resume/analysis-result" element={<ResumeAnalysisResult />} />
        </Route>
        <Route path="/interview/:id" element={<Interview />} />
      </Route>

      {/* public pages   */}
      <Route path="/" element={<PublicLayout />}>
        <Route index element={<HomePage />} />
        <Route path="auth">
          <Route path="login" element={<Login />} />
          <Route path="register" element={<Register />} />
          <Route path="forgot-password" element={<ForgotPassword />} />
        </Route>
      </Route>
    </Routes>
  );
}

export default App;
