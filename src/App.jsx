import React from 'react';
import { Routes, Route, Outlet, Navigate } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import LandingNavbar from './components/LandingNavbar';
import LandingFooter from './components/LandingFooter';
import OfflineBanner from './components/OfflineBanner';
import AdminSidebar from './components/AdminSidebar';
import './App.css';

// Admin Page Components
import LandingPage from './pages/public/LandingPage';
import VendorList from './pages/VendorList';
import OnboardVendorForm from './pages/OnboardVendorForm';
import AdminDashboard from './pages/AdminDashboard';
import AdminLogin from './pages/AdminLogin';
import ChatPrototype from './pages/ChatPrototype';
import VendorDetails from './pages/VendorDetails';
import MasterCatalogManager from './pages/admin/MasterCatalogManager';
import OrderAuditTransactions from './pages/admin/OrderAuditTransactions';
import AdvancedAnalytics from './pages/admin/AdvancedAnalytics';
import MerchantFloatPayouts from './pages/admin/MerchantFloatPayouts';
import VendorOnboardingGuide from './pages/public/VendorOnboardingGuide';
import PrivacyPolicy from './pages/public/PrivacyPolicy';
import TermsOfService from './pages/public/TermsOfService';
import VendorDirectory from './pages/public/VendorDirectory';
import NotFoundPage from './pages/public/NotFoundPage';
import MaintenancePage from './pages/public/MaintenancePage';

// Vendor PWA Components
import { VendorAuthProvider } from './context/VendorAuthContext';
import VendorLayout from './layouts/VendorLayout';
import VendorLogin from './pages/vendor/VendorLogin';
import VendorForgotPassword from './pages/vendor/VendorForgotPassword';
import VendorResetPassword from './pages/vendor/VendorResetPassword';
import VendorDashboard from './pages/vendor/VendorDashboard';
import VendorOrdersFulfillment from './pages/vendor/VendorOrdersFulfillment';
import VendorMenuManager from './pages/vendor/VendorMenuManager';
import VendorEarnings from './pages/vendor/VendorEarnings';
import VendorSettings from './pages/vendor/VendorSettings';

// Student Page Components
import VendorMenu from './pages/public/VendorMenu';
import Checkout from './pages/public/Checkout';
import OrderSuccess from './pages/public/OrderSuccess';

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
      <Routes>
        <Route path="/" element={<LandingLayout />}>
          <Route index element={<LandingPage />} />
          <Route path="vendors" element={<VendorDirectory />} />
          <Route path="guide" element={<VendorOnboardingGuide />} />
          <Route path="privacy" element={<PrivacyPolicy />} />
          <Route path="terms" element={<TermsOfService />} />
        </Route>
        
        {/* Student Flow (No navbar layout to maximize mobile screen real-estate) */}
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
    </CartProvider>
  );
}

export default App;
