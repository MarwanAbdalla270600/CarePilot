import { sql } from "../../db/client";
import type { PaginationParams } from "../../lib/pagination";
import { toDateOnlyString } from "../../lib/sql-dates";
import type { AppointmentRow } from "../../types";

export interface AppointmentListFilters {
  search?: string;
  date?: string;
  dateFrom?: string;
  dateTo?: string;
  status?: string;
  patientId?: number;
}

export interface AppointmentWithPatient extends AppointmentRow {
  patient_full_name: string;
  patient_file_no: string;
}

function normalizeRow<T extends AppointmentRow>(row: T): T {
  return { ...row, appointment_date: toDateOnlyString(row.appointment_date) };
}

function buildWhereClause(filters: AppointmentListFilters): { whereClause: string; values: unknown[] } {
  const conditions: string[] = [];
  const values: unknown[] = [];

  if (filters.search) {
    values.push(`%${filters.search}%`);
    conditions.push(`p.full_name ILIKE $${values.length}`);
  }
  if (filters.date) {
    values.push(filters.date);
    conditions.push(`a.appointment_date = $${values.length}`);
  }
  if (filters.dateFrom) {
    values.push(filters.dateFrom);
    conditions.push(`a.appointment_date >= $${values.length}`);
  }
  if (filters.dateTo) {
    values.push(filters.dateTo);
    conditions.push(`a.appointment_date <= $${values.length}`);
  }
  if (filters.status) {
    values.push(filters.status);
    conditions.push(`a.status = $${values.length}`);
  }
  if (filters.patientId) {
    values.push(filters.patientId);
    conditions.push(`a.patient_id = $${values.length}`);
  }

  return { whereClause: conditions.length ? `WHERE ${conditions.join(" AND ")}` : "", values };
}

export async function list(
  filters: AppointmentListFilters,
  { page, pageSize }: PaginationParams,
): Promise<{ items: AppointmentWithPatient[]; total: number }> {
  const { whereClause, values } = buildWhereClause(filters);
  const offset = (page - 1) * pageSize;

  const limitValues = [...values, pageSize, offset];
  const rawItems = await sql.unsafe<AppointmentWithPatient[]>(
    `
    SELECT a.*, p.full_name AS patient_full_name, p.file_no AS patient_file_no
    FROM appointments a
    JOIN patients p ON p.id = a.patient_id
    ${whereClause}
    ORDER BY a.appointment_date DESC, a.appointment_time DESC
    LIMIT $${limitValues.length - 1} OFFSET $${limitValues.length}
    `,
    limitValues,
  );

  const countRows = await sql.unsafe<{ count: string }[]>(
    `SELECT count(*)::text FROM appointments a JOIN patients p ON p.id = a.patient_id ${whereClause}`,
    values,
  );

  return { items: rawItems.map(normalizeRow), total: Number(countRows[0]?.count ?? 0) };
}

export async function findById(id: number): Promise<AppointmentWithPatient | null> {
  const rows = await sql<AppointmentWithPatient[]>`
    SELECT a.*, p.full_name AS patient_full_name, p.file_no AS patient_file_no
    FROM appointments a
    JOIN patients p ON p.id = a.patient_id
    WHERE a.id = ${id}
  `;
  return rows[0] ? normalizeRow(rows[0]) : null;
}

export interface AppointmentWriteInput {
  patientId: number;
  appointmentDate: string;
  appointmentTime: string;
  type: string;
  price: number;
  status: string;
  notes: string;
}

export async function create(input: AppointmentWriteInput): Promise<AppointmentRow> {
  const rows = await sql<AppointmentRow[]>`
    INSERT INTO appointments (patient_id, appointment_date, appointment_time, type, price, status, notes)
    VALUES (
      ${input.patientId}, ${input.appointmentDate}, ${input.appointmentTime}, ${input.type},
      ${input.price}, ${input.status}, ${input.notes}
    )
    RETURNING *
  `;
  return normalizeRow(rows[0]!);
}

export async function update(id: number, input: AppointmentWriteInput): Promise<AppointmentRow | null> {
  const rows = await sql<AppointmentRow[]>`
    UPDATE appointments SET
      patient_id = ${input.patientId},
      appointment_date = ${input.appointmentDate},
      appointment_time = ${input.appointmentTime},
      type = ${input.type},
      price = ${input.price},
      status = ${input.status},
      notes = ${input.notes},
      updated_at = now()
    WHERE id = ${id}
    RETURNING *
  `;
  return rows[0] ? normalizeRow(rows[0]) : null;
}

export async function remove(id: number): Promise<void> {
  await sql`DELETE FROM appointments WHERE id = ${id}`;
}

/** Last 5 appointments of today, for the Dashboard "Latest Appointments" widget. */
export async function findTodaysLatest(limit: number): Promise<AppointmentWithPatient[]> {
  const rows = await sql<AppointmentWithPatient[]>`
    SELECT a.*, p.full_name AS patient_full_name, p.file_no AS patient_file_no
    FROM appointments a
    JOIN patients p ON p.id = a.patient_id
    WHERE a.appointment_date = current_date
    ORDER BY a.appointment_time DESC
    LIMIT ${limit}
  `;
  return rows.map(normalizeRow);
}
