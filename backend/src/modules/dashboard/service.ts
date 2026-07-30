import { toDateOnlyString } from "../../lib/sql-dates";
import * as appointmentsRepo from "../appointments/repository";
import * as repo from "./repository";

export async function getSummary() {
  const summary = await repo.getSummary();
  return {
    patientsSeenToday: Number(summary.patients_seen_today),
    upcomingAppointmentsCount: Number(summary.upcoming_appointments_count),
    todaysRevenue: Number(summary.todays_revenue),
    cancelledAppointmentsCount: Number(summary.cancelled_appointments_count),
  };
}

export async function getRevenueLast7Days() {
  const rows = await repo.getRevenueLast7Days();
  return rows.map((row) => ({ date: toDateOnlyString(row.date), revenue: Number(row.revenue) }));
}

export async function getAppointmentStatusDistribution() {
  const rows = await repo.getTodaysAppointmentStatusDistribution();
  return rows.map((row) => ({ status: row.status, count: Number(row.count) }));
}

export function getLatestAppointments(limit: number) {
  return appointmentsRepo.findTodaysLatest(limit);
}
