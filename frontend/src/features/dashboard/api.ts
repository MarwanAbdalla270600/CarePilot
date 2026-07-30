import { api } from "../../lib/apiClient";

export interface DashboardSummary {
  patientsSeenToday: number;
  upcomingAppointmentsCount: number;
  todaysRevenue: number;
  cancelledAppointmentsCount: number;
}

export interface RevenuePoint {
  date: string;
  revenue: number;
}

export interface StatusCount {
  status: string;
  count: number;
}

export interface LatestAppointment {
  id: number;
  appointment_no: string;
  patient_full_name: string;
  patient_file_no: string;
  appointment_time: string;
  type: string;
  status: string;
}

export const dashboardApi = {
  getSummary: () => api.get<DashboardSummary>("/dashboard/summary"),
  getRevenueLast7Days: () => api.get<RevenuePoint[]>("/dashboard/revenue-last-7-days"),
  getAppointmentStatusDistribution: () => api.get<StatusCount[]>("/dashboard/appointment-status-distribution"),
  getLatestAppointments: (limit = 5) => api.get<LatestAppointment[]>(`/dashboard/latest-appointments?limit=${limit}`),
};
