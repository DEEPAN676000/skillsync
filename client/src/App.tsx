import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.js';
import { NotificationProvider } from './context/NotificationContext.js';
import { ToastProvider } from './context/ToastContext.js';
import { Navbar } from './components/common/Navbar.js';
import { Footer } from './components/common/Footer.js';
import { ProtectedRoute } from './components/common/ProtectedRoute.js';

// Core Pages
import { RoleSelectPage } from './pages/RoleSelectPage.js';
import { LandingPage } from './pages/LandingPage.js';
import { ExploreCoursesPage } from './pages/ExploreCoursesPage.js';
import { CourseDetailPage } from './pages/CourseDetailPage.js';
import { CourseLearnPage } from './pages/CourseLearnPage.js';
import { TeachersDirectoryPage } from './pages/TeachersDirectoryPage.js';
import { TeacherProfilePage } from './pages/TeacherProfilePage.js';
import { LiveClassesPage } from './pages/LiveClassesPage.js';
import { LoginPage } from './pages/LoginPage.js';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage.js';
import { ResetPasswordPage } from './pages/ResetPasswordPage.js';
import { InstructorRegisterPage } from './pages/InstructorRegisterPage.js';
import { LearnerRegisterPage } from './pages/LearnerRegisterPage.js';
import { NotificationsPage } from './pages/NotificationsPage.js';
import { NotFoundPage } from './pages/NotFoundPage.js';

// Lazy-loaded Heavy Pages
const ShowcaseFeedPage = lazy(() =>
  import('./pages/ShowcaseFeedPage.js').then((m) => ({ default: m.ShowcaseFeedPage }))
);
const SubscribePage = lazy(() =>
  import('./pages/SubscribePage.js').then((m) => ({ default: m.SubscribePage }))
);
const LearnerDashboard = lazy(() =>
  import('./pages/LearnerDashboard.js').then((m) => ({ default: m.LearnerDashboard }))
);
const TeacherDashboard = lazy(() =>
  import('./pages/TeacherDashboard.js').then((m) => ({ default: m.TeacherDashboard }))
);

const PageLoader: React.FC = () => (
  <div className="min-h-[60vh] flex flex-col items-center justify-center bg-[#FFFFFF] gap-3">
    <div className="w-10 h-10 border-2 border-[#111111] border-t-[#8655FF] rounded-none animate-spin" />
    <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#666666]">LOADING...</p>
  </div>
);

// Keep Find Teachers restricted to Learners and Guests (never in Teacher login interface)
const LearnerOrGuestFindTeachers: React.FC = () => {
  const { user, activeRole } = useAuth();
  if (user && activeRole === 'teacher') {
    return <Navigate to="/dashboard/teacher" replace />;
  }
  return <TeachersDirectoryPage />;
};

const AppContent: React.FC = () => {
  const location = useLocation();
  const isLearnPage = location.pathname.startsWith('/learn/');

  return (
    <div className="flex flex-col min-h-screen">
      {!isLearnPage && <Navbar />}
      <main className="flex-1">
        <Suspense fallback={<PageLoader />}>
          <Routes>
            <Route path="/" element={<RoleSelectPage />} />
            <Route path="/join" element={<RoleSelectPage />} />
            <Route path="/role-select" element={<RoleSelectPage />} />
            <Route path="/register" element={<RoleSelectPage />} />
            <Route path="/home" element={<LandingPage />} />
            <Route path="/explore" element={<ExploreCoursesPage />} />
            <Route path="/courses/:id" element={<CourseDetailPage />} />
            <Route
              path="/learn/:id"
              element={
                <ProtectedRoute roles={['learner', 'teacher']}>
                  <CourseLearnPage />
                </ProtectedRoute>
              }
            />
            <Route path="/teachers" element={<LearnerOrGuestFindTeachers />} />
            <Route path="/teachers/:id" element={<TeacherProfilePage />} />
            <Route path="/showcase" element={<ShowcaseFeedPage />} />
            <Route path="/reels" element={<ShowcaseFeedPage />} />
            <Route path="/live" element={<LiveClassesPage />} />
            <Route
              path="/notifications"
              element={
                <ProtectedRoute roles={['learner', 'teacher']}>
                  <NotificationsPage />
                </ProtectedRoute>
              }
            />
            <Route path="/subscribe/:teacherId" element={<SubscribePage />} />
            <Route path="/register/teacher" element={<InstructorRegisterPage />} />
            <Route path="/register/instructor" element={<InstructorRegisterPage />} />
            <Route path="/register/learner" element={<LearnerRegisterPage />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password/:token" element={<ResetPasswordPage />} />

            {/* Role-Protected Dashboards */}
            <Route
              path="/dashboard/learner"
              element={
                <ProtectedRoute roles={['learner']}>
                  <LearnerDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/dashboard/teacher"
              element={
                <ProtectedRoute roles={['teacher']}>
                  <TeacherDashboard />
                </ProtectedRoute>
              }
            />

            {/* 404 Fallback */}
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </main>
      {!isLearnPage && <Footer />}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <NotificationProvider>
            <AppContent />
          </NotificationProvider>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
};

export default App;
