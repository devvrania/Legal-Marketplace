import { Navigate, Route, Routes } from 'react-router-dom';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/auth/LoginPage';
import { SignupClientPage } from './pages/auth/SignupClientPage';
import { SignupLawyerPage } from './pages/auth/SignupLawyerPage';
import { ClientDashboardPage } from './pages/client/ClientDashboardPage';
import { ClientCaseDetailPage } from './pages/client/ClientCaseDetailPage';
import { ClientCreateCasePage } from './pages/client/ClientCreateCasePage';
import { LawyerMarketplacePage } from './pages/lawyer/LawyerMarketplacePage';
import { LawyerMyQuotesPage } from './pages/lawyer/LawyerMyQuotesPage';
import { useAuthStore } from './store/auth-store';
import { ProtectedRoute } from './components/ProtectedRoute';
import { Role } from './types/domain';
import { Layout } from './components/Layout';

export const App = () => {
  const { isAuthenticated } = useAuthStore();

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={isAuthenticated ? <Navigate to="/home" replace /> : <LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup/client" element={<SignupClientPage />} />
        <Route path="/signup/lawyer" element={<SignupLawyerPage />} />
        <Route
          path="/home"
          element={
            <ProtectedRoute>
              <HomeRedirect />
            </ProtectedRoute>
          }
        />
        <Route
          path="/client/dashboard"
          element={
            <ProtectedRoute allowRoles={[Role.CLIENT]}>
              <ClientDashboardPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/client/cases/new"
          element={
            <ProtectedRoute allowRoles={[Role.CLIENT]}>
              <ClientCreateCasePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/client/cases/:caseId"
          element={
            <ProtectedRoute allowRoles={[Role.CLIENT]}>
              <ClientCaseDetailPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/lawyer/marketplace"
          element={
            <ProtectedRoute allowRoles={[Role.LAWYER]}>
              <LawyerMarketplacePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/lawyer/my-quotes"
          element={
            <ProtectedRoute allowRoles={[Role.LAWYER]}>
              <LawyerMyQuotesPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
};

const HomeRedirect = () => {
  const { user } = useAuthStore();
  if (user?.role === Role.CLIENT) {
    return <Navigate to="/client/dashboard" replace />;
  }
  if (user?.role === Role.LAWYER) {
    return <Navigate to="/lawyer/marketplace" replace />;
  }
  return <Navigate to="/" replace />;
};


