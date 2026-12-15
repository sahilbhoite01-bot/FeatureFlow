import { lazy, Suspense, useState } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import Header, { authPaths } from "./components/Header";
import { MotionConfig, motion, useReducedMotion } from "framer-motion";
import { Skeleton } from "./components/Interface";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import ScrollToTop from "./components/ScrollToTop";
import PageErrorBoundary from "./components/PageErrorBoundary";
import Onboarding from "./components/Onboarding";
import SupportChat from "./components/SupportChat";
import { useAuth } from "./context/AuthContext";

const Home = lazy(() => import("./pages/Home"));
const UserLogin = lazy(() => import("./pages/UserLogin"));
const UserRegister = lazy(() => import("./pages/UserRegister"));
const AdminLogin = lazy(() => import("./pages/AdminLogin"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard"));
const FeatureBoard = lazy(() => import("./pages/FeatureBoard"));
const Roadmap = lazy(() => import("./pages/Roadmap"));
const SubmitFeature = lazy(() => import("./pages/SubmitFeature"));
const Contact = lazy(() => import("./pages/Contact"));
const NotFound = lazy(() => import("./pages/NotFound"));

const UnifiedLogin = lazy(() => import("./pages/UnifiedLogin"));
const LoginSelector = lazy(() => import("./pages/LoginSelector"));
const CompanyLogin = lazy(() => import("./pages/CompanyLogin"));
const CompanyDashboard = lazy(() => import("./pages/CompanyDashboard"));
const CompanySettings = lazy(() => import("./pages/CompanySettings"));
const SuperAdminLogin = lazy(() => import("./pages/SuperAdminLogin"));
const PlatformDashboard = lazy(() => import("./pages/PlatformDashboard"));
const ForgotPassword = lazy(() => import("./pages/ForgotPassword"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const Workspaces = lazy(() => import("./pages/Workspaces"));
const VerifyEmail = lazy(() => import("./pages/VerifyEmail"));
const AcceptInvitation = lazy(() => import("./pages/AcceptInvitation"));
const Companies = lazy(() => import("./pages/Companies"));
const CompanyDetail = lazy(() => import("./pages/CompanyDetail"));
const Profile = lazy(() => import("./pages/Profile"));
const MySubmissions = lazy(() => import("./pages/MySubmissions"));
const MyActivity = lazy(() => import("./pages/MyActivity"));
const Bookmarks = lazy(() => import("./pages/Bookmarks"));
const Subscriptions = lazy(() => import("./pages/Subscriptions"));
const NotificationsPage = lazy(() => import("./pages/NotificationsPage"));
const Changelog = lazy(() => import("./pages/Changelog"));
const Leaderboard = lazy(() => import("./pages/Leaderboard"));
const PublicUserProfile = lazy(() => import("./pages/PublicUserProfile"));

function App() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const reducedMotion = useReducedMotion();
  const [collapsed, setCollapsed] = useState(false);
  const authScreen = authPaths.has(location.pathname);
  const application = Boolean(user) && !authScreen && location.pathname !== "/";
  return (
    <MotionConfig reducedMotion="user">
      <div className={application ? "ff-shell ff-application" : "ff-shell"} data-collapsed={collapsed} data-auth={authScreen}>
        <ScrollToTop />
        {!loading && user && !authScreen && <Onboarding />}
        <Header application={application} collapsed={collapsed} onCollapse={() => setCollapsed(!collapsed)} />
        <div id="page-content" tabIndex={-1} className="ff-route">
          <motion.div key={location.pathname} initial={reducedMotion ? false : { opacity: .94 }} animate={{ opacity: 1 }} transition={{ duration: .16 }}>
          <PageErrorBoundary>
            <Suspense fallback={<div className="ff-page"><Skeleton /></div>}>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/company/:id/features" element={<FeatureBoard />} />
        <Route path="/company/:id/roadmap" element={<Roadmap />} />
        <Route path="/board/:slug/roadmap" element={<Roadmap />} />
        <Route path="/company/:id/changelog" element={<Changelog />} />
        <Route path="/login" element={<UnifiedLogin />} />
        <Route path="/board/:slug" element={<CompanyDetail />} />
        <Route path="/board/:slug/changelog" element={<Changelog />} />
        <Route path="/user-login" element={<UserLogin />} />
        <Route path="/register" element={<UserRegister />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/contact" element={<Contact />} />

        {/* User Protected Routes */}
        <Route path="/features" element={<ProtectedRoute><FeatureBoard /></ProtectedRoute>} />
        <Route path="/workspaces" element={<ProtectedRoute><Workspaces /></ProtectedRoute>} />
        <Route path="/roadmap" element={<ProtectedRoute><Roadmap /></ProtectedRoute>} />
        <Route path="/companies" element={<Companies />} />
        <Route path="/changelog" element={<ProtectedRoute><Changelog /></ProtectedRoute>} />
        <Route path="/leaderboard" element={<ProtectedRoute><Leaderboard /></ProtectedRoute>} />
        <Route
          path="/submit"
          element={
            <ProtectedRoute>
              <SubmitFeature />
            </ProtectedRoute>
          }
        />

        {/* Admin Only Route */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Newly Added Routes */}
        <Route path="/login-selector" element={<LoginSelector />} />
        <Route path="/company/login" element={<CompanyLogin />} />
        <Route
          path="/company/dashboard"
          element={
            <ProtectedRoute companyOnly>
              <CompanyDashboard />
            </ProtectedRoute>
          }
        />
        <Route path="/super-admin/login" element={<SuperAdminLogin />} />
        <Route
          path="/company/settings"
          element={
            <ProtectedRoute workspaceAdminOnly>
              <CompanySettings />
            </ProtectedRoute>
          }
        />
        <Route
          path="/platform-dashboard"
          element={
            <ProtectedRoute superAdminOnly>
              <PlatformDashboard />
            </ProtectedRoute>
          }
        />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
        <Route path="/accept-invitation" element={<AcceptInvitation />} />
        <Route path="/company/:id" element={<CompanyDetail />} />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-submissions"
          element={
            <ProtectedRoute>
              <MySubmissions />
            </ProtectedRoute>
          }
        />
        <Route
          path="/my-activity"
          element={
            <ProtectedRoute>
              <MyActivity />
            </ProtectedRoute>
          }
        />
        <Route
          path="/bookmarks"
          element={
            <ProtectedRoute>
              <Bookmarks />
            </ProtectedRoute>
          }
        />
        <Route
          path="/subscriptions"
          element={
            <ProtectedRoute>
              <Subscriptions />
            </ProtectedRoute>
          }
        />
        <Route
          path="/notifications"
          element={
            <ProtectedRoute>
              <NotificationsPage />
            </ProtectedRoute>
          }
        />
        <Route path="/user/:userId" element={<PublicUserProfile />} />

        {/* 404 Page */}
        <Route path="*" element={<NotFound />} />
      </Routes>
            </Suspense>
          </PageErrorBoundary>
          </motion.div>
        </div>
        {!application && !authScreen && <Footer />}
        <SupportChat key={user?.id ?? "guest"} />
      </div>
    </MotionConfig>
  );
}

export default App;
