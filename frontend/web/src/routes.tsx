import { Routes, Route, Navigate } from 'react-router-dom';
import { RequireRole } from './auth/RequireRole';
import { Layout } from './components/Layout';
import { LoginPage } from './features/auth/LoginPage';
import { DashboardPage } from './features/dashboard/DashboardPage';
import { InventoryPage } from './features/inventory/InventoryPage';
import { SalesPage } from './features/sales/SalesPage';
import { PurchasesPage } from './features/purchases/PurchasesPage';
import { ExpensesPage } from './features/expenses/ExpensesPage';
import { KhataPage } from './features/khata/KhataPage';
import { EmployeesPage } from './features/employees/EmployeesPage';
import { FinancePage } from './features/finance/FinancePage';
import { InsightsPage } from './features/insights/InsightsPage';
import { NotificationsPage } from './features/notifications/NotificationsPage';
import { SettingsPage } from './features/settings/SettingsPage';
import { EmployeeHomePage } from './features/employee-home/EmployeeHomePage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/"
        element={
          <RequireRole allowed={['owner']}>
            <Layout>
              <DashboardPage />
            </Layout>
          </RequireRole>
        }
      />
      <Route
        path="/inventory"
        element={
          <RequireRole allowed={['owner']}>
            <Layout>
              <InventoryPage />
            </Layout>
          </RequireRole>
        }
      />
      <Route
        path="/khata"
        element={
          <RequireRole allowed={['owner']}>
            <Layout>
              <KhataPage />
            </Layout>
          </RequireRole>
        }
      />
      <Route
        path="/sales"
        element={
          <RequireRole allowed={['owner']}>
            <Layout>
              <SalesPage />
            </Layout>
          </RequireRole>
        }
      />
      <Route
        path="/purchases"
        element={
          <RequireRole allowed={['owner']}>
            <Layout>
              <PurchasesPage />
            </Layout>
          </RequireRole>
        }
      />
      <Route
        path="/expenses"
        element={
          <RequireRole allowed={['owner']}>
            <Layout>
              <ExpensesPage />
            </Layout>
          </RequireRole>
        }
      />
      <Route
        path="/notifications"
        element={
          <RequireRole allowed={['owner', 'employee']}>
            <Layout>
              <NotificationsPage />
            </Layout>
          </RequireRole>
        }
      />
      <Route
        path="/employees"
        element={
          <RequireRole allowed={['owner']}>
            <Layout>
              <EmployeesPage />
            </Layout>
          </RequireRole>
        }
      />
      <Route
        path="/insights"
        element={
          <RequireRole allowed={['owner']}>
            <Layout>
              <InsightsPage />
            </Layout>
          </RequireRole>
        }
      />
      <Route
        path="/finance"
        element={
          <RequireRole allowed={['owner']}>
            <Layout>
              <FinancePage />
            </Layout>
          </RequireRole>
        }
      />
      <Route
        path="/employee"
        element={
          <RequireRole allowed={['owner', 'employee']}>
            <Layout>
              <EmployeeHomePage />
            </Layout>
          </RequireRole>
        }
      />
      <Route
        path="/settings"
        element={
          <RequireRole allowed={['owner', 'employee']}>
            <Layout>
              <SettingsPage />
            </Layout>
          </RequireRole>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
