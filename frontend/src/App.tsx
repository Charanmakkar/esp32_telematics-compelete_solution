import { Navigate, Outlet, Route, Routes, useLocation } from "react-router-dom";
import { lazy, Suspense } from "react";
import { Radio } from "lucide-react";
import { AuthProvider, useAuth } from "./hooks/useAuth";
import { TelemetryProvider } from "./hooks/useTelemetry";
import { Layout } from "./components/Layout";
import { LoginPage } from "./pages/LoginPage";
import { DashboardPage } from "./pages/DashboardPage";
import { AnalyticsPage } from "./pages/AnalyticsPage";
import { ControlsPage } from "./pages/ControlsPage";
import { AccountPage } from "./pages/AccountPage";
import { CanPage } from "./pages/CanPage";
import { BmsPage } from "./pages/BmsPage";
import { OtaPage } from "./pages/OtaPage";
import { OtaBmsPage } from "./pages/OtaBmsPage";
import { ActivityPage } from "./pages/ActivityPage";
import { SystemArchitecturePage } from "./pages/SystemArchitecturePage";

const BatteryAnalyticsPage = lazy(() => import("./pages/BatteryAnalyticsPage"));
const ProjectGuidePage = lazy(() => import("./pages/ProjectGuidePage").then(
  ({ ProjectGuidePage }) => ({ default: ProjectGuidePage }),
));

function Protected() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading)
    return (
      <div className="app-loading" role="status">
        <Radio size={34} />
        <strong>Connecting to your workspace…</strong>
      </div>
    );
  if (!user)
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  return (
    <TelemetryProvider>
      <Outlet />
    </TelemetryProvider>
  );
}
export function App() {
  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route element={<Protected />}>
          <Route element={<Layout />}>
            <Route index element={<DashboardPage />} />
            <Route path="analytics/battery" element={<Suspense fallback={<p role="status">Loading battery analytics…</p>}><BatteryAnalyticsPage /></Suspense>} />
            <Route path="analytics/:channelId" element={<AnalyticsPage />} />
            <Route path="controls" element={<ControlsPage />} />
            <Route path="can" element={<CanPage />} />
            <Route path="bms" element={<BmsPage />} />
            <Route path="ota" element={<OtaPage />} />
            <Route path="ota-bms" element={<OtaBmsPage />} />
            <Route path="account" element={<AccountPage />} />
            <Route path="activity" element={<ActivityPage />} />
            <Route path="guide" element={<Suspense fallback={<p role="status">Loading project guide…</p>}><ProjectGuidePage /></Suspense>} />
            <Route path="system-architecture" element={<SystemArchitecturePage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Route>
      </Routes>
    </AuthProvider>
  );
}
