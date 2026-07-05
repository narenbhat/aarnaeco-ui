import React, { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate, Outlet } from "react-router";
import { useSelector } from "react-redux";
import { RootState } from "../store";
import { hasPermission } from "../../lib/utils";
import { LogoSpinner } from "../../components/common/LogoSpinner";
import { ErrorBoundary } from "../../components/common/ErrorBoundary";

// Lazy-loaded Pages
const Login = lazy(() => import("../../features/auth/pages/Login"));
const Register = lazy(() => import("../../features/auth/pages/Register"));
const ForgotPassword = lazy(() => import("../../features/auth/pages/ForgotPassword"));
const ResetPassword = lazy(() => import("../../features/auth/pages/ResetPassword"));
const VerifyEmail = lazy(() => import("../../features/auth/pages/VerifyEmail"));

const Dashboard = lazy(() => import("../../features/dashboard/pages/Dashboard"));
const UserList = lazy(() => import("../../features/users/pages/UserList"));
const RoleList = lazy(() => import("../../features/roles/pages/RoleList"));
const PermissionMatrix = lazy(() => import("../../features/permissions/pages/PermissionMatrix"));
const AuditLogsList = lazy(() => import("../../features/auditlogs/pages/AuditLogsList"));
const Profile = lazy(() => import("../../features/profile/pages/Profile"));
const Settings = lazy(() => import("../../features/settings/pages/Settings"));
const PickupList = lazy(() => import("../../features/pickups/pages/PickupList"));
const TankDashboard = lazy(() => import("../../features/tanks/pages/TankDashboard"));
const AuctionMarketplace = lazy(() => import("../../features/auctions/pages/AuctionMarketplace"));

const Onboarding = lazy(() => import("../../pages/Onboarding"));
const Suspended = lazy(() => import("../../pages/Suspended"));

// Zone Manager Pages
const Collectors = lazy(() => import("../../features/zone/pages/Collectors"));
const Donors = lazy(() => import("../../features/zone/pages/Donors"));
const Disputes = lazy(() => import("../../features/zone/pages/Disputes"));
const DisputeDetailZone = lazy(() => import("../../features/zone/pages/DisputeDetail"));
const AnalyticsZone = lazy(() => import("../../features/zone/pages/Analytics"));
const ZoneConfig = lazy(() => import("../../features/zone/pages/ZoneConfig"));
const Compliance = lazy(() => import("../../features/zone/pages/Compliance"));
const RequestsZone = lazy(() => import("../../features/zone/pages/Requests"));

// Collector Pages
const CollectorTasks = lazy(() => import("../../features/collector/pages/CollectorTasks"));
const CollectorCollections = lazy(() => import("../../features/collector/pages/CollectorCollections"));
const CollectorEarnings = lazy(() => import("../../features/collector/pages/CollectorEarnings"));
const CollectorProfile = lazy(() => import("../../features/collector/pages/CollectorProfile"));

// Donor Pages
const Requests = lazy(() => import("../../features/donor/pages/Requests"));
const Payouts = lazy(() => import("../../features/donor/pages/Payouts"));
const Community = lazy(() => import("../../features/donor/pages/Community"));
const ESGImpact = lazy(() => import("../../features/donor/pages/ESGImpact"));
const DisputeDetail = lazy(() => import("../../features/donor/pages/DisputeDetail"));

// Warehouse Admin Feature Sub-pages
const InboundQueue = lazy(() => import("../../features/warehouse/pages/InboundQueue"));
const WeighIn = lazy(() => import("../../features/warehouse/pages/WeighIn"));
const InboundLog = lazy(() => import("../../features/warehouse/pages/InboundLog"));
const DispatchSchedule = lazy(() => import("../../features/warehouse/pages/DispatchSchedule"));
const ManifestForm = lazy(() => import("../../features/warehouse/pages/ManifestForm"));
const OutboundLog = lazy(() => import("../../features/warehouse/pages/OutboundLog"));
const Reconciliation = lazy(() => import("../../features/warehouse/pages/Reconciliation"));
const QALab = lazy(() => import("../../features/warehouse/pages/QALab"));
const Lots = lazy(() => import("../../features/warehouse/pages/Lots"));
const Transfers = lazy(() => import("../../features/warehouse/pages/Transfers"));
const Staff = lazy(() => import("../../features/warehouse/pages/Staff"));
const Reports = lazy(() => import("../../features/warehouse/pages/Reports"));
const Emergency = lazy(() => import("../../features/warehouse/pages/Emergency"));

// Fallbacks & Layouts
const MainLayout = lazy(() => import("../../components/layout/MainLayout"));
const Forbidden = lazy(() => import("../../pages/Forbidden"));
const NotFound = lazy(() => import("../../pages/NotFound"));

// Root Redirect component to route users based on authentication status
export const RootRedirect = () => {
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);
  return <Navigate to={isAuthenticated ? "/dashboard" : "/login"} replace />;
};

// Auth Guard Wrapper (checks authentication and active status)
export const AuthGuard = () => {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user) {
    if (!user.is_active) return <Navigate to="/suspended" replace />;
  }
  return <Outlet />;
};

// Onboarding Guard (only lets non-onboarded active users see onboarding)
export const OnboardingGuard = () => {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user) {
    if (!user.is_active) return <Navigate to="/suspended" replace />;
    if (user.is_onboarded) return <Navigate to="/dashboard" replace />;

    // Restrict onboarding to donor, warehouse, recycler, zone manager, and collector roles
    const allowedOnboardingRoles = ["DONOR", "WAREHOUSE_ADMIN", "RECYCLER", "ZONE_MANAGER", "COLLECTOR"];
    const userRoles = user.roles || [];
    const hasOnboardingRole = userRoles.some((r) => allowedOnboardingRoles.includes(r));
    if (!hasOnboardingRole) {
      return <Navigate to="/dashboard" replace />;
    }
  }
  return <Outlet />;
};

// Suspended Guard (only lets inactive users see suspended screen)
export const SuspendedGuard = () => {
  const { isAuthenticated, user } = useSelector((state: RootState) => state.auth);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (user && user.is_active) return <Navigate to="/dashboard" replace />;
  return <Outlet />;
};

// Permission Guard Wrapper
interface PermissionGuardProps {
  allowedPermissions: string[];
  mode?: 'any' | 'all';
}

export const PermissionGuard: React.FC<PermissionGuardProps> = ({ allowedPermissions, mode = 'any' }) => {
  const { user } = useSelector((state: RootState) => state.auth);

  if (!user) return <Navigate to="/login" replace />;

  const userRoles = user.roles || [];
  const userPermissions = user.permissions || [];

  const isAuthorized = hasPermission(userRoles, userPermissions, allowedPermissions, mode);

  return isAuthorized ? <Outlet /> : <Navigate to="/403" replace />;
};

// Loading Screen
const LoadingScreen = () => (
  <LogoSpinner fullScreen size={64} />
);

export const AppRouter = () => {
  return (
    <BrowserRouter>
      <ErrorBoundary>
        <Suspense fallback={<LoadingScreen />}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<RootRedirect />} />

          {/* Public Authentication Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/verify-email" element={<VerifyEmail />} />

          {/* Onboarding & Suspended Protected Routes */}
          <Route element={<OnboardingGuard />}>
            <Route path="/onboarding" element={<Onboarding />} />
          </Route>
          <Route element={<SuspendedGuard />}>
            <Route path="/suspended" element={<Suspended />} />
          </Route>

          {/* Protected Routes (Main Application Shell) */}
          <Route element={<AuthGuard />}>
            <Route element={<MainLayout />}>
              <Route path="/dashboard" element={<Dashboard />} />
              
              {/* Profile & Settings (Accessible by all verified users) */}
              <Route path="/profile" element={<Profile />} />
              <Route path="/settings" element={<Settings />} />

              {/* Donor Sub-pages */}
              <Route element={<PermissionGuard allowedPermissions={["VIEW_COLLECTION_HISTORY"]} />}>
                <Route path="/donor/requests" element={<Requests />} />
                <Route path="/donor/community" element={<Community />} />
              </Route>
              <Route element={<PermissionGuard allowedPermissions={["VIEW_PAYOUT_HISTORY"]} />}>
                <Route path="/donor/payouts" element={<Payouts />} />
              </Route>
              <Route element={<PermissionGuard allowedPermissions={["DOWNLOAD_ESG_REPORTS"]} />}>
                <Route path="/donor/esg" element={<ESGImpact />} />
              </Route>
              <Route element={<PermissionGuard allowedPermissions={["RAISE_DISPUTES"]} />}>
                <Route path="/donor/disputes/:id" element={<DisputeDetail />} />
              </Route>

              {/* Pickup Requests */}
              <Route element={<PermissionGuard allowedPermissions={["VIEW_PICKUP_STATUS", "CREATE_PICKUP_REQUEST"]} />}>
                <Route path="/pickups" element={<PickupList />} />
              </Route>

              {/* Tank Inventory & Warehouse Operations */}
              <Route element={<PermissionGuard allowedPermissions={["MANAGE_WAREHOUSE_INVENTORY"]} />}>
                <Route path="/tanks" element={<TankDashboard />} />
                <Route path="/inbound/queue" element={<InboundQueue />} />
                <Route path="/inbound/weigh-in" element={<WeighIn />} />
                <Route path="/inbound/log" element={<InboundLog />} />
                <Route path="/outbound/schedule" element={<DispatchSchedule />} />
                <Route path="/outbound/manifest" element={<ManifestForm />} />
                <Route path="/outbound/log" element={<OutboundLog />} />
                <Route path="/inventory/tanks" element={<TankDashboard />} />
                <Route path="/inventory/reconciliation" element={<Reconciliation />} />
                <Route path="/qa-lab" element={<QALab />} />
                <Route path="/lots" element={<Lots />} />
                <Route path="/transfers" element={<Transfers />} />
                <Route path="/staff" element={<Staff />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/emergency" element={<Emergency />} />
              </Route>

              {/* Recycler Auctions */}
              <Route element={<PermissionGuard allowedPermissions={["BROWSE_UCO_LOTS", "CREATE_INVENTORY_LOT"]} />}>
                <Route path="/auctions" element={<AuctionMarketplace />} />
              </Route>

              {/* Users management */}
              <Route element={<PermissionGuard allowedPermissions={["READ_USER", "CREATE_USER", "UPDATE_USER", "DELETE_USER"]} mode="any" />}>
                <Route path="/users" element={<UserList />} />
              </Route>

              {/* Roles management */}
              <Route element={<PermissionGuard allowedPermissions={["MANAGE_ROLES"]} />}>
                <Route path="/roles" element={<RoleList />} />
              </Route>

              {/* Permissions management */}
              <Route element={<PermissionGuard allowedPermissions={["MANAGE_PERMISSIONS"]} />}>
                <Route path="/permissions" element={<PermissionMatrix />} />
              </Route>

              {/* Audit logs */}
              <Route element={<PermissionGuard allowedPermissions={["VIEW_AUDIT_LOGS"]} />}>
                <Route path="/audit-logs" element={<AuditLogsList />} />
              </Route>

              {/* Zone Manager features */}
              <Route element={<PermissionGuard allowedPermissions={["MONITOR_ZONE_PERFORMANCE"]} />}>
                <Route path="/zone/collectors" element={<Collectors />} />
                <Route path="/zone/donors" element={<Donors />} />
                <Route path="/zone/requests" element={<RequestsZone />} />
                <Route path="/zone/compliance" element={<Compliance />} />
              </Route>
              <Route element={<PermissionGuard allowedPermissions={["RESOLVE_DISPUTES"]} />}>
                <Route path="/zone/disputes" element={<Disputes />} />
                <Route path="/zone/disputes/:id" element={<DisputeDetailZone />} />
              </Route>
              <Route element={<PermissionGuard allowedPermissions={["VIEW_ZONE_ANALYTICS"]} />}>
                <Route path="/zone/analytics" element={<AnalyticsZone />} />
              </Route>
              <Route element={<PermissionGuard allowedPermissions={["ASSIGN_TERRITORY"]} />}>
                <Route path="/zone/config" element={<ZoneConfig />} />
              </Route>

              {/* Collector Logistics Features */}
              <Route element={<PermissionGuard allowedPermissions={["ACCEPT_COLLECTION_TASK", "UPDATE_PICKUP_STATUS"]} />}>
                <Route path="/collector/tasks" element={<CollectorTasks />} />
                <Route path="/collector/collections" element={<CollectorCollections />} />
                <Route path="/collector/earnings" element={<CollectorEarnings />} />
                <Route path="/collector/profile" element={<CollectorProfile />} />
              </Route>
            </Route>
          </Route>

          {/* Error Pages */}
          <Route path="/403" element={<Forbidden />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
      </ErrorBoundary>
    </BrowserRouter>
  );
};
