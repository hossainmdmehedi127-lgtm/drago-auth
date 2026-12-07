/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'motion/react';
import { AuthProvider } from '@/src/context/AuthContext';
import { ToastProvider } from '@/src/context/ToastContext';
import { DragoLoader } from '@/src/components/ui/Skeleton';
import { DashboardShell } from '@/src/components/layout/DashboardShell';
import { HomePage } from '@/src/pages/public/HomePage';
import { LoginPage } from '@/src/pages/auth/LoginPage';
import { RegisterPage } from '@/src/pages/auth/RegisterPage';
import { ForgotPasswordPage } from '@/src/pages/auth/ForgotPasswordPage';
import { ResetPasswordPage } from '@/src/pages/auth/ResetPasswordPage';
import { RecoveryCodeResetPage } from '@/src/pages/auth/RecoveryCodeResetPage';
import { OverviewPage } from '@/src/pages/dashboard/OverviewPage';
import { ApplicationsPage } from '@/src/pages/dashboard/ApplicationsPage';
import { UsersPage } from '@/src/pages/dashboard/UsersPage';
import { LicensesPage } from '@/src/pages/dashboard/LicensesPage';
import { SubscriptionsPage } from '@/src/pages/dashboard/SubscriptionsPage';
import { DevicesPage } from '@/src/pages/dashboard/DevicesPage';
import { HwidManagementPage } from '@/src/pages/dashboard/HwidManagementPage';
import { ApiLogsPage } from '@/src/pages/dashboard/ApiLogsPage';
import { SecurityCenterPage } from '@/src/pages/dashboard/SecurityCenterPage';
import { AnnouncementsPage } from '@/src/pages/dashboard/AnnouncementsPage';
import { AppVariablesPage } from '@/src/pages/dashboard/AppVariablesPage';
import { AdminManagementPage } from '@/src/pages/dashboard/AdminManagementPage';
import { SystemSettingsPage } from '@/src/pages/dashboard/SystemSettingsPage';
import { AuditLogsPage } from '@/src/pages/dashboard/AuditLogsPage';
import { SdkDocsPage } from '@/src/pages/dashboard/SdkDocsPage';
import { ProfilePage } from '@/src/pages/dashboard/ProfilePage';
import { SessionsPage } from '@/src/pages/dashboard/SessionsPage';

export function AppRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname.split('/').slice(0, 3).join('/')}>
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/recovery-reset" element={<RecoveryCodeResetPage />} />

        <Route path="/dashboard" element={<DashboardShell />}>
          <Route index element={<OverviewPage />} />
          <Route path="applications" element={<ApplicationsPage />} />
          <Route path="users" element={<UsersPage />} />
          <Route path="licenses" element={<LicensesPage />} />
          <Route path="subscriptions" element={<SubscriptionsPage />} />
          <Route path="devices" element={<DevicesPage />} />
          <Route path="hwid" element={<HwidManagementPage />} />
          <Route path="api-logs" element={<ApiLogsPage />} />
          <Route path="security" element={<SecurityCenterPage />} />
          <Route path="announcements" element={<AnnouncementsPage />} />
          <Route path="variables" element={<AppVariablesPage />} />
          <Route path="admins" element={<AdminManagementPage />} />
          <Route path="settings" element={<SystemSettingsPage />} />
          <Route path="audit-logs" element={<AuditLogsPage />} />
          <Route path="sdk-docs" element={<SdkDocsPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="sessions" element={<SessionsPage />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<DragoLoader />}>
            <AppRoutes />
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </ToastProvider>
  );
}
