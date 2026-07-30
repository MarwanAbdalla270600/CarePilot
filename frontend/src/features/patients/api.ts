import { api } from "../../lib/apiClient";
import { toQueryString } from "../../lib/queryString";
import type { Paginated } from "../../types/api";

export interface Patient {
  id: number;
  file_no: string;
  full_name: string;
  gender: string;
  date_of_birth: string;
  mobile: string;
  chronic_conditions: string[];
  notes: string;
  created_at: string;
  updated_at: string;
  age: number;
}

export interface PatientListItem extends Patient {
  last_visit: string | null;
  total_visits: string;
}

export interface PatientListFilters {
  search?: string;
  gender?: string;
  minAge?: number;
  maxAge?: number;
  page?: number;
  pageSize?: number;
}

export interface PatientInput {
  fullName: string;
  gender: string;
  dateOfBirth: string;
  mobile: string;
  chronicConditions?: string[];
  notes?: string;
}

export const patientsApi = {
  list: (filters: PatientListFilters = {}) =>
    api.get<Paginated<PatientListItem>>(`/patients${toQueryString(filters)}`),
  getById: (id: number) => api.get<Patient>(`/patients/${id}`),
  create: (input: PatientInput) => api.post<Patient>("/patients", input),
  update: (id: number, input: Partial<PatientInput>) => api.put<Patient>(`/patients/${id}`, input),
  remove: (id: number) => api.delete<null>(`/patients/${id}`),
};
