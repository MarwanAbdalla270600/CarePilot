import { sql } from "../../db/client";

export interface DashboardSummaryRow {
  patients_seen_today: string;
  upcoming_appointments_count: string;
  todays_revenue: string;
  cancelled_appointments_count: string;
}

export async function getSummary(): Promise<DashboardSummaryRow> {
  const rows = await sql<DashboardSummaryRow[]>`
    SELECT
      (SELECT count(DISTINCT patient_id)::text FROM appointments
        WHERE appointment_date = current_date AND status = 'attended') AS patients_seen_today,
      (SELECT count(*)::text FROM appointments
        WHERE status = 'booked' AND appointment_date >= current_date) AS upcoming_appointments_count,
      (SELECT coalesce(sum(amount), 0)::text FROM invoices WHERE invoice_date = current_date) AS todays_revenue,
      (SELECT count(*)::text FROM appointments
        WHERE status = 'cancelled' AND appointment_date = current_date) AS cancelled_appointments_count
  `;
  return rows[0]!;
}

export async function getRevenueLast7Days(): Promise<{ date: Date; revenue: string }[]> {
  return sql<{ date: Date; revenue: string }[]>`
    SELECT d::date AS date, coalesce(sum(i.amount), 0)::text AS revenue
    FROM generate_series(current_date - interval '6 days', current_date, interval '1 day') d
    LEFT JOIN invoices i ON i.invoice_date = d::date
    GROUP BY d
    ORDER BY d
  `;
}

export async function getTodaysAppointmentStatusDistribution(): Promise<{ status: string; count: string }[]> {
  return sql<{ status: string; count: string }[]>`
    SELECT status, count(*)::text AS count
    FROM appointments
    WHERE appointment_date = current_date
    GROUP BY status
  `;
}
