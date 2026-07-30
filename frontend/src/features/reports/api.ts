import { api } from "../../lib/apiClient";
import { toQueryString } from "../../lib/queryString";

export interface DateRange {
  dateFrom: string;
  dateTo: string;
}

export interface ReportSummary {
  totalPatients: number;
  totalRevenue: number;
  dailyAverageRevenue: number;
  attendanceRate: number;
  noShowRate: number;
}

export interface RevenuePoint {
  date: string;
  revenue: number;
}

export interface NewVsReturningPoint {
  date: string;
  newPatients: number;
  returningPatients: number;
}

export interface PaymentMethodCount {
  paymentMethod: string;
  count: number;
}

export interface HourCount {
  hour: number;
  count: number;
}

export const reportsApi = {
  getSummary: (range: DateRange) => api.get<ReportSummary>(`/reports/summary${toQueryString(range)}`),
  getDailyRevenue: (range: DateRange) => api.get<RevenuePoint[]>(`/reports/daily-revenue${toQueryString(range)}`),
  getNewVsReturning: (range: DateRange) =>
    api.get<NewVsReturningPoint[]>(`/reports/new-vs-returning${toQueryString(range)}`),
  getPaymentMethods: (range: DateRange) =>
    api.get<PaymentMethodCount[]>(`/reports/payment-methods${toQueryString(range)}`),
  getBusiestHours: (range: DateRange) => api.get<HourCount[]>(`/reports/busiest-hours${toQueryString(range)}`),
};
