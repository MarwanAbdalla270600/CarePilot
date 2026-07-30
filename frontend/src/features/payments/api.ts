import { api } from "../../lib/apiClient";
import { toQueryString } from "../../lib/queryString";
import type { Paginated } from "../../types/api";

export interface Invoice {
  id: number;
  invoice_no: string;
  patient_id: number;
  patient_full_name: string;
  patient_file_no: string;
  appointment_id: number | null;
  invoice_date: string;
  service: string;
  amount: string;
  paid_amount: string;
  payment_method: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface InvoiceListFilters {
  patientId?: number;
  search?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
  page?: number;
  pageSize?: number;
}

export interface InvoiceInput {
  patientId: number;
  appointmentId?: number;
  invoiceDate?: string;
  service: string;
  amount: number;
  paidAmount?: number;
  paymentMethod: string;
  status?: string;
}

export interface InvoiceSummary {
  totalRevenue: number;
  totalCollected: number;
  totalUncollected: number;
  averageVisitPrice: number;
}

export const invoicesApi = {
  list: (filters: InvoiceListFilters = {}) => api.get<Paginated<Invoice>>(`/invoices${toQueryString(filters)}`),
  getById: (id: number) => api.get<Invoice>(`/invoices/${id}`),
  create: (input: InvoiceInput) => api.post<Invoice>("/invoices", input),
  update: (id: number, input: Partial<InvoiceInput>) => api.put<Invoice>(`/invoices/${id}`, input),
  updateStatus: (id: number, status: string, paidAmount?: number) =>
    api.patch<Invoice>(`/invoices/${id}/status`, { status, paidAmount }),
  remove: (id: number) => api.delete<null>(`/invoices/${id}`),
  getSummary: () => api.get<InvoiceSummary>("/invoices/summary"),
};
