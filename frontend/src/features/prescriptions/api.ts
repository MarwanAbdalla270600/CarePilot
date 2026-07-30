import { api } from "../../lib/apiClient";
import { toQueryString } from "../../lib/queryString";
import type { Paginated } from "../../types/api";

export interface PrescriptionItem {
  id: number;
  prescription_id: number;
  drug_name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
  sort_order: number;
}

export interface Prescription {
  id: number;
  prescription_no: string;
  patient_id: number;
  appointment_id: number | null;
  prescribed_date: string;
  general_instructions: string;
  created_at: string;
  updated_at: string;
}

export interface PrescriptionListItem extends Prescription {
  patient_full_name: string;
  patient_file_no: string;
  medications_count: string;
}

export interface PrescriptionWithItems extends Prescription {
  patient_full_name: string;
  patient_file_no: string;
  medications_count: string;
  items: PrescriptionItem[];
}

export interface PrescriptionListFilters {
  patientId?: number;
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface PrescriptionItemInput {
  drugName: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}

export interface PrescriptionInput {
  patientId: number;
  appointmentId?: number;
  prescribedDate?: string;
  generalInstructions?: string;
  items: PrescriptionItemInput[];
}

export const prescriptionsApi = {
  list: (filters: PrescriptionListFilters = {}) =>
    api.get<Paginated<PrescriptionListItem>>(`/prescriptions${toQueryString(filters)}`),
  getById: (id: number) => api.get<PrescriptionWithItems>(`/prescriptions/${id}`),
  create: (input: PrescriptionInput) => api.post<PrescriptionWithItems>("/prescriptions", input),
  update: (id: number, input: Partial<PrescriptionInput>) =>
    api.put<PrescriptionWithItems>(`/prescriptions/${id}`, input),
  remove: (id: number) => api.delete<null>(`/prescriptions/${id}`),
};
