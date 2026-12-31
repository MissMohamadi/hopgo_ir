import { lazy, Suspense } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from '@/src/components/ErrorBoundary';
import { OfflineBanner } from '@/src/components/OfflineBanner';
import { PageLoader } from '@/src/components/PageLoader';
import { AuthProvider } from '@/src/features/auth/AuthProvider';
import { ProtectedRoute } from '@/src/features/auth/ProtectedRoute';
import { ThemeProvider } from '@/src/features/theme/ThemeProvider';

const LandingPage = lazy(() => import('@/src/pages/LandingPage'));
const DogOwnerPage = lazy(() => import('@/src/pages/DogOwnerPage'));
const DogWalkerPage = lazy(() => import('@/src/pages/DogWalkerPage'));
const AboutPage = lazy(() => import('@/src/pages/AboutPage'));
const FaqPage = lazy(() => import('@/src/pages/FaqPage'));
const GuidePage = lazy(() => import('@/src/pages/GuidePage'));
const LegalPage = lazy(() => import('@/src/pages/LegalPage'));
const LoginPage = lazy(() => import('@/src/pages/LoginPage'));
const DashboardLayout = lazy(() =>
  import('@/src/features/dashboard/DashboardLayout').then((m) => ({ default: m.DashboardLayout }))
);
const HomePage = lazy(() => import('@/src/pages/dashboard/HomePage'));
const PetsPage = lazy(() => import('@/src/pages/dashboard/PetsPage'));
const WalksPage = lazy(() => import('@/src/pages/dashboard/WalksPage'));
const ActivityPage = lazy(() => import('@/src/pages/dashboard/ActivityPage'));
const HealthPage = lazy(() => import('@/src/pages/dashboard/HealthPage'));
const SettingsPage = lazy(() => import('@/src/pages/dashboard/SettingsPage'));

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <HashRouter>
            <Suspense fallback={<PageLoader />}>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/owner" element={<DogOwnerPage />} />
                <Route path="/walker" element={<DogWalkerPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/faq" element={<FaqPage />} />
                <Route path="/guide" element={<GuidePage />} />
                <Route path="/privacy" element={<LegalPage kind="privacy" />} />
                <Route path="/terms" element={<Navigate to="/privacy" replace />} />
                <Route path="/login" element={<LoginPage />} />

                <Route
                  path="/app"
                  element={
                    <ProtectedRoute>
                      <DashboardLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<HomePage />} />
                  <Route path="pets" element={<PetsPage />} />
                  <Route path="walks" element={<WalksPage />} />
                  <Route path="activity" element={<ActivityPage />} />
                  <Route path="health" element={<HealthPage />} />
                  <Route path="settings" element={<SettingsPage />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
            <OfflineBanner />
          </HashRouter>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
