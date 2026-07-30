import { toDateOnlyString } from "../../lib/sql-dates";
import * as invoicesService from "../invoices/service";
import * as repo from "./repository";

function daysBetweenInclusive(dateFrom: string, dateTo: string): number {
  const from = new Date(dateFrom);
  const to = new Date(dateTo);
  const diffMs = to.getTime() - from.getTime();
  return Math.max(1, Math.round(diffMs / (1000 * 60 * 60 * 24)) + 1);
}

export async function getSummary(dateFrom: string, dateTo: string) {
  const summary = await repo.getSummary(dateFrom, dateTo);

  const totalRevenue = Number(summary.total_revenue);
  const totalAppointments = Number(summary.total_appointments);
  const attendedCount = Number(summary.attended_count);
  const noShowCount = Number(summary.no_show_count);
  const days = daysBetweenInclusive(dateFrom, dateTo);

  return {
    totalPatients: Number(summary.total_patients),
    totalRevenue,
    dailyAverageRevenue: totalRevenue / days,
    attendanceRate: totalAppointments > 0 ? (attendedCount / totalAppointments) * 100 : 0,
    noShowRate: totalAppointments > 0 ? (noShowCount / totalAppointments) * 100 : 0,
  };
}

export async function getDailyRevenue(dateFrom: string, dateTo: string) {
  const rows = await repo.getDailyRevenue(dateFrom, dateTo);
  return rows.map((row) => ({ date: toDateOnlyString(row.date), revenue: Number(row.revenue) }));
}

export async function getNewVsReturning(dateFrom: string, dateTo: string) {
  const rows = await repo.getNewVsReturning(dateFrom, dateTo);
  return rows.map((row) => ({
    date: toDateOnlyString(row.date),
    newPatients: Number(row.new_patients),
    returningPatients: Number(row.returning_patients),
  }));
}

export async function getPaymentMethodBreakdown(dateFrom: string, dateTo: string) {
  const rows = await invoicesService.getPaymentMethodBreakdown(dateFrom, dateTo);
  return rows.map((row) => ({ paymentMethod: row.payment_method, count: Number(row.count) }));
}

export async function getBusiestHours(dateFrom: string, dateTo: string) {
  const rows = await repo.getBusiestHours(dateFrom, dateTo);
  return rows.map((row) => ({ hour: row.hour, count: Number(row.count) }));
}
