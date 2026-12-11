import React, { Suspense, lazy } from 'react';
import { Routes, Route, Outlet, Navigate } from 'react-router-dom';
import { Analytics } from '@vercel/analytics/react';
import { CartProvider } from './context/CartContext';
import { VendorAuthProvider } from './context/VendorAuthContext';
import LandingNavbar from './components/LandingNavbar';
import LandingFooter from './components/LandingFooter';
import OfflineBanner from './components/OfflineBanner';
import LandingPage from './pages/public/LandingPage';
import './App.css';

// Lazy-loaded Public & System Pages
const VendorDirectory = lazy(() => import('./pages/public/VendorDirectory'));
const VendorOnboardingGuide = lazy(() => import('./pages/public/VendorOnboardingGuide'));
const PrivacyPolicy = lazy(() => import('./pages/public/PrivacyPolicy'));
const TermsOfService = lazy(() => import('./pages/public/TermsOfService'));
const NotFoundPage = lazy(() => import('./pages/public/NotFoundPage'));
const MaintenancePage = lazy(() => import('./pages/public/MaintenancePage'));
const OnboardVendorForm = lazy(() => import('./pages/OnboardVendorForm'));

// Lazy-loaded Customer Ordering Flow
const VendorMenu = lazy(() => import('./pages/public/VendorMenu'));
const Checkout = lazy(() => import('./pages/public/Checkout'));
const OrderSuccess = lazy(() => import('./pages/public/OrderSuccess'));

// Lazy-loaded Vendor PWA Flow
const VendorLayout = lazy(() => import('./layouts/VendorLayout'));
const VendorLogin = lazy(() => import('./pages/vendor/VendorLogin'));
const VendorForgotPassword = lazy(() => import('./pages/vendor/VendorForgotPassword'));
const VendorResetPassword = lazy(() => import('./pages/vendor/VendorResetPassword'));
const VendorDashboard = lazy(() => import('./pages/vendor/VendorDashboard'));
const VendorOrdersFulfillment = lazy(() => import('./pages/vendor/VendorOrdersFulfillment'));
const VendorMenuManager = lazy(() => import('./pages/vendor/VendorMenuManager'));
const VendorEarnings = lazy(() => import('./pages/vendor/VendorEarnings'));
const VendorSettings = lazy(() => import('./pages/vendor/VendorSettings'));

// Lazy-loaded Admin Flow
const AdminSidebar = lazy(() => import('./components/AdminSidebar'));
const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const VendorList = lazy(() => import('./pages/VendorList'));
const VendorDetails = lazy(() => import('./pages/VendorDetails'));
const MasterCatalogManager = lazy(() => import('./pages/admin/MasterCatalogManager'));
const OrderAuditTransactions = lazy(() => import('./pages/admin/OrderAuditTransactions'));
const AdvancedAnalytics = lazy(() => import('./pages/admin/AdvancedAnalytics'));
const MerchantFloatPayouts = lazy(() => import('./pages/admin/MerchantFloatPayouts'));
const ChatPrototype = lazy(() => import('./pages/ChatPrototype'));

const RouteFallback = () => (
  <div className="min-h-screen flex items-center justify-center bg-[#FAF7EE] dark:bg-[#0D0D0D] text-gray-950 dark:text-[#FAFAFA]">
    <div className="flex items-center gap-3 px-4 py-2.5 rounded-xl border-2 border-black dark:border-[#2E2E2E] bg-white dark:bg-[#171717] shadow-[3px_3px_0px_0px_#000] dark:shadow-[3px_3px_0px_0px_#2A2A2A]">
      <span className="w-4 h-4 rounded-full border-2 border-[#FA6131] border-t-transparent animate-spin" />
      <span className="font-display font-bold text-sm">Loading...</span>
    </div>
  </div>
);

// Layout for the public-facing pages
const LandingLayout = () => (
  <>
    <LandingNavbar />
    <Outlet />
    <LandingFooter />
  </>
);

// Protected Layout for the admin section
const AdminLayout = () => {
  const token = sessionStorage.getItem('admin_access_token');
  if (!token) {
    return <Navigate to="/admin/login" replace />;
  }

  return (
    <AdminSidebar>
      <Outlet />
    </AdminSidebar>
  );
};

// Vendor App Wrapper
const VendorApp = () => (
  <VendorAuthProvider>
    <Outlet />
  </VendorAuthProvider>
);

function App() {
  return (
    <CartProvider>
      <OfflineBanner />
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/" element={<LandingLayout />}>
            <Route index element={<LandingPage />} />
            <Route path="vendors" element={<VendorDirectory />} />
            <Route path="guide" element={<VendorOnboardingGuide />} />
            <Route path="privacy" element={<PrivacyPolicy />} />
            <Route path="terms" element={<TermsOfService />} />
          </Route>

          {/* Customer Flow (No navbar layout to maximize mobile screen real-estate) */}
          <Route path="/order/:vendorSlug" element={<VendorMenu />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/success" element={<OrderSuccess />} />

          {/* Public Vendor Onboarding & Registration */}
          <Route path="/onboard" element={<OnboardVendorForm />} />
          <Route path="/vendor/register" element={<Navigate to="/onboard" replace />} />

          {/* Vendor Flow (Mobile PWA) */}
          <Route path="/vendor" element={<VendorApp />}>
            <Route path="login" element={<VendorLogin />} />
            <Route path="forgot-password" element={<VendorForgotPassword />} />
            <Route path="reset-password" element={<VendorResetPassword />} />
            <Route element={<VendorLayout />}>
              <Route path="dashboard" element={<VendorDashboard />} />
              <Route path="orders" element={<VendorOrdersFulfillment />} />
              <Route path="menu" element={<VendorMenuManager />} />
              <Route path="earnings" element={<VendorEarnings />} />
              <Route path="settings" element={<VendorSettings />} />
              <Route index element={<Navigate to="dashboard" replace />} />
            </Route>
          </Route>

          {/* Admin Login Route */}
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* Admin Flow */}
          <Route path="/admin" element={<AdminLayout />}>
            <Route path="dashboard" element={<AdminDashboard />} />
            <Route path="vendors" element={<VendorList />} />
            <Route path="vendors/:id" element={<VendorDetails />} />
            <Route path="onboard" element={<OnboardVendorForm />} />
            <Route path="catalog" element={<MasterCatalogManager />} />
            <Route path="transactions" element={<OrderAuditTransactions />} />
            <Route path="analytics" element={<AdvancedAnalytics />} />
            <Route path="payouts" element={<MerchantFloatPayouts />} />
            <Route path="chat" element={<ChatPrototype />} />
            {/* Redirect to dashboard by default */}
            <Route index element={<Navigate to="dashboard" replace />} />
          </Route>

          {/* System / Status Routes */}
          <Route path="/maintenance" element={<MaintenancePage mode="maintenance" />} />
          <Route path="/offline" element={<MaintenancePage mode="offline" />} />

          {/* 404 Catch-All Route inside LandingLayout */}
          <Route
            path="*"
            element={
              <>
                <LandingNavbar />
                <NotFoundPage />
                <LandingFooter />
              </>
            }
          />
        </Routes>
      </Suspense>
      <Analytics />
    </CartProvider>
  );
}

export default App;
