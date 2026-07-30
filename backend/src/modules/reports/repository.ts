import { sql } from "../../db/client";

export interface ReportSummaryRow {
  total_patients: string;
  total_revenue: string;
  total_appointments: string;
  attended_count: string;
  no_show_count: string;
}

export async function getSummary(dateFrom: string, dateTo: string): Promise<ReportSummaryRow> {
  const rows = await sql<ReportSummaryRow[]>`
    SELECT
      (SELECT count(DISTINCT patient_id)::text FROM appointments
        WHERE appointment_date BETWEEN ${dateFrom} AND ${dateTo}) AS total_patients,
      (SELECT coalesce(sum(amount), 0)::text FROM invoices
        WHERE invoice_date BETWEEN ${dateFrom} AND ${dateTo}) AS total_revenue,
      (SELECT count(*)::text FROM appointments
        WHERE appointment_date BETWEEN ${dateFrom} AND ${dateTo}) AS total_appointments,
      (SELECT count(*)::text FROM appointments
        WHERE appointment_date BETWEEN ${dateFrom} AND ${dateTo} AND status = 'attended') AS attended_count,
      (SELECT count(*)::text FROM appointments
        WHERE appointment_date BETWEEN ${dateFrom} AND ${dateTo} AND status = 'no_show') AS no_show_count
  `;
  return rows[0]!;
}

export async function getDailyRevenue(dateFrom: string, dateTo: string): Promise<{ date: Date; revenue: string }[]> {
  return sql<{ date: Date; revenue: string }[]>`
    SELECT d::date AS date, coalesce(sum(i.amount), 0)::text AS revenue
    FROM generate_series(${dateFrom}::date, ${dateTo}::date, interval '1 day') d
    LEFT JOIN invoices i ON i.invoice_date = d::date
    GROUP BY d
    ORDER BY d
  `;
}

export interface NewVsReturningRow {
  date: Date;
  new_patients: string;
  returning_patients: string;
}

/** Per-day counts within [dateFrom, dateTo]: an appointment counts as "new" if its date is the
 * patient's first-ever appointment date (across all history), otherwise "returning". */
export async function getNewVsReturning(dateFrom: string, dateTo: string): Promise<NewVsReturningRow[]> {
  return sql<NewVsReturningRow[]>`
    WITH first_visit AS (
      SELECT patient_id, min(appointment_date) AS first_date FROM appointments GROUP BY patient_id
    )
    SELECT a.appointment_date AS date,
      count(*) FILTER (WHERE fv.first_date = a.appointment_date)::text AS new_patients,
      count(*) FILTER (WHERE fv.first_date <> a.appointment_date)::text AS returning_patients
    FROM appointments a
    JOIN first_visit fv ON fv.patient_id = a.patient_id
    WHERE a.appointment_date BETWEEN ${dateFrom} AND ${dateTo}
    GROUP BY a.appointment_date
    ORDER BY a.appointment_date
  `;
}

export async function getBusiestHours(dateFrom: string, dateTo: string): Promise<{ hour: number; count: string }[]> {
  return sql<{ hour: number; count: string }[]>`
    SELECT extract(hour FROM appointment_time)::int AS hour, count(*)::text AS count
    FROM appointments
    WHERE appointment_date BETWEEN ${dateFrom} AND ${dateTo}
    GROUP BY hour
    ORDER BY hour
  `;
}
