import { Routes, Route, Navigate } from 'react-router-dom';
import { LandingPage } from '../../features/landing/pages/LandingPage';
import { DriverLandingPage } from '../../features/landing/pages/DriverLandingPage';
import { MerchantLandingPage } from '../../features/landing/pages/MerchantLandingPage';
import { AboutPage } from '../../features/landing/pages/info/AboutPage';
import { TermsPage } from '../../features/landing/pages/info/TermsPage';
import { PrivacyPage } from '../../features/landing/pages/info/PrivacyPage';
import { CookiePage } from '../../features/landing/pages/info/CookiePage';
import { PopiPage } from '../../features/landing/pages/info/PopiPage';
import { LoginPage } from '../../features/auth/pages/LoginPage';
import { RegisterPage } from '../../features/auth/pages/RegisterPage';
import { ForgotPasswordPage } from '../../features/auth/pages/ForgotPasswordPage';
import { ResetPasswordPage } from '../../features/auth/pages/ResetPasswordPage';
import { DashboardLayout } from '../layouts/DashboardLayout';
import { ProfilePage } from '../../features/dashboard/pages/ProfilePage/ProfilePage';
import { CustomerHome } from '../../features/dashboard/pages/CustomerHome/CustomerHome';
import { ProductDetailsPage } from '../../features/dashboard/pages/CustomerHome/ProductDetailsPage';
import { CartPage } from '../../features/dashboard/pages/CustomerHome/CartPage';
import { OrdersPage } from '../../features/dashboard/pages/CustomerHome/OrdersPage';
import { MerchantDetailsPage } from '../../features/dashboard/pages/CustomerHome/MerchantDetailsPage';
import { NotificationsPage } from '../../features/dashboard/pages/shared/NotificationsPage/NotificationsPage';
import { DriverHome } from '../../features/dashboard/pages/DriverHome/DriverHome';
import { MerchantHome } from '../../features/dashboard/pages/MerchantHome/MerchantHome';
import { MenuManagement } from '../../features/dashboard/pages/MerchantHome/MenuManagement';
import { MerchantOrdersPage } from '../../features/dashboard/pages/MerchantHome/MerchantOrdersPage';
import { DeliveriesPage } from '../../features/dashboard/pages/DriverHome/DeliveriesPage';
import { DiscoveryPage } from '../../features/dashboard/pages/CustomerHome/DiscoveryPage';
import { EarningsPage } from '../../features/dashboard/pages/DriverHome/EarningsPage';

import { AdminHome } from '../../features/dashboard/pages/AdminHome/AdminHome';
import { AdminUsersPage } from '../../features/dashboard/pages/AdminHome/AdminUsersPage';
import { AdminMerchantsPage } from '../../features/dashboard/pages/AdminHome/AdminMerchantsPage';
import { AdminOrdersPage } from '../../features/dashboard/pages/AdminHome/AdminOrdersPage';
import { AdminOrderDetailsPage } from '../../features/dashboard/pages/AdminHome/AdminOrderDetailsPage';
import { AdminSettingsPage } from '../../features/dashboard/pages/AdminHome/AdminSettingsPage';

/** Placeholder for pages not yet built */
function ComingSoon({ title }: { title: string }) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '60vh',
      gap: '1rem',
      textAlign: 'center',
    }}>
      <h2 style={{ fontFamily: 'var(--font-family-display)', color: 'var(--color-neutral-900)' }}>
        {title}
      </h2>
      <p style={{ color: 'var(--color-neutral-500)', fontSize: 'var(--font-size-sm)' }}>
        This section is under development. Check back soon!
      </p>
    </div>
  );
}

export function AppRoutes() {
  return (
    <Routes>
      {/* Landing Pages */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/driver-partner" element={<DriverLandingPage />} />
      <Route path="/merchant-partner" element={<MerchantLandingPage />} />

      {/* Info & Legal */}
      <Route path="/about" element={<AboutPage />} />
      <Route path="/legal/terms" element={<TermsPage />} />
      <Route path="/legal/privacy" element={<PrivacyPage />} />
      <Route path="/legal/cookie" element={<CookiePage />} />
      <Route path="/legal/popi" element={<PopiPage />} />

      {/* Auth */}
      <Route path="/login/:role" element={<LoginPage />} />
      <Route path="/register/:role" element={<RegisterPage />} />
      <Route path="/forgot-password/:role" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />

      {/* ── Customer Dashboard ── */}
      <Route path="/dashboard/customer" element={<DashboardLayout />}>
        <Route index element={<CustomerHome />} />
        <Route path="product/:id" element={<ProductDetailsPage />} />
        <Route path="merchant/:id" element={<MerchantDetailsPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="orders" element={<OrdersPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="discovery" element={<DiscoveryPage />} />
        <Route path="settings" element={<ComingSoon title="Settings" />} />
      </Route>

      {/* ── Driver Dashboard ── */}
      <Route path="/dashboard/driver" element={<DashboardLayout />}>
        <Route index element={<DriverHome />} />
        <Route path="deliveries" element={<DeliveriesPage />} />
        <Route path="earnings" element={<EarningsPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="settings" element={<ComingSoon title="Settings" />} />
      </Route>

      {/* ── Merchant Dashboard ── */}
      <Route path="/dashboard/merchant" element={<DashboardLayout />}>
        <Route index element={<MerchantHome />} />
        <Route path="menu" element={<MenuManagement />} />
        <Route path="orders" element={<MerchantOrdersPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
        <Route path="profile" element={<ProfilePage />} />
        <Route path="settings" element={<ComingSoon title="Settings" />} />
      </Route>

      {/* ── Admin Dashboard ── */}
      <Route path="/dashboard/admin" element={<DashboardLayout />}>
        <Route index element={<AdminHome />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="merchants" element={<AdminMerchantsPage />} />
        <Route path="orders" element={<AdminOrdersPage />} />
        <Route path="orders/:id" element={<AdminOrderDetailsPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
        <Route path="profile" element={<ProfilePage />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;
