import { api } from "../../lib/apiClient";
import { toQueryString } from "../../lib/queryString";
import type { Paginated } from "../../types/api";

export interface Appointment {
  id: number;
  appointment_no: string;
  patient_id: number;
  patient_full_name: string;
  patient_file_no: string;
  appointment_date: string;
  appointment_time: string;
  type: string;
  price: string;
  status: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface AppointmentListFilters {
  search?: string;
  date?: string;
  dateFrom?: string;
  dateTo?: string;
  status?: string;
  patientId?: number;
  page?: number;
  pageSize?: number;
}

export interface AppointmentInput {
  patientId: number;
  appointmentDate: string;
  appointmentTime: string;
  type: string;
  price?: number;
  status?: string;
  notes?: string;
}

export const appointmentsApi = {
  list: (filters: AppointmentListFilters = {}) =>
    api.get<Paginated<Appointment>>(`/appointments${toQueryString(filters)}`),
  getById: (id: number) => api.get<Appointment>(`/appointments/${id}`),
  create: (input: AppointmentInput) => api.post<Appointment>("/appointments", input),
  update: (id: number, input: Partial<AppointmentInput>) => api.put<Appointment>(`/appointments/${id}`, input),
  remove: (id: number) => api.delete<null>(`/appointments/${id}`),
};
