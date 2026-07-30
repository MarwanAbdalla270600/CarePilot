import { Route, Routes } from "react-router-dom";
import { AuthProvider } from "../features/auth/AuthContext";
import { LoginPage } from "../features/auth/LoginPage";
import { ProtectedRoute } from "../features/auth/ProtectedRoute";
import { DashboardPage } from "../features/dashboard/DashboardPage";
import { InvoicePrintView } from "../features/payments/InvoicePrintView";
import { PaymentsListPage } from "../features/payments/PaymentsListPage";
import { PatientProfilePage } from "../features/patients/PatientProfilePage";
import { PatientsListPage } from "../features/patients/PatientsListPage";
import { AppointmentsListPage } from "../features/appointments/AppointmentsListPage";
import { PrescriptionPrintView } from "../features/prescriptions/PrescriptionPrintView";
import { PrescriptionsListPage } from "../features/prescriptions/PrescriptionsListPage";
import { ReportPrintView } from "../features/reports/ReportPrintView";
import { ReportsPage } from "../features/reports/ReportsPage";
import { SettingsPage } from "../features/settings/SettingsPage";
import { useLanguageDirection } from "../i18n/useLanguageDirection";
import { AppShellLayout } from "./AppShellLayout";

export function AppRoutes() {
  useLanguageDirection();

  return (
    <AuthProvider>
      <Routes>
        <Route path="/login" element={<LoginPage />} />

        {/* Print views: standalone, no AppShell chrome, but still auth-gated. */}
        <Route element={<ProtectedRoute />}>
          <Route path="/prescriptions/:id/print" element={<PrescriptionPrintView />} />
          <Route path="/invoices/:id/print" element={<InvoicePrintView />} />
          <Route path="/reports/print" element={<ReportPrintView />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route element={<AppShellLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="/patients" element={<PatientsListPage />} />
            <Route path="/patients/:id" element={<PatientProfilePage />} />
            <Route path="/appointments" element={<AppointmentsListPage />} />
            <Route path="/prescriptions" element={<PrescriptionsListPage />} />
            <Route path="/payments" element={<PaymentsListPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>
      </Routes>
    </AuthProvider>
  );
}
