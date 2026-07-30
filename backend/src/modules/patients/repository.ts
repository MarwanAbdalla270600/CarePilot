import { sql } from "../../db/client";
import type { PaginationParams } from "../../lib/pagination";
import { toDateOnlyString } from "../../lib/sql-dates";
import type { PatientRow } from "../../types";
import type { PatientInput } from "./schema";

/** Normalizes the `date` column Bun.sql returns as a native `Date` back to "YYYY-MM-DD". */
function normalizeRow<T extends PatientRow>(row: T): T {
  return { ...row, date_of_birth: toDateOnlyString(row.date_of_birth) };
}

function normalizeListRow(row: PatientListRow): PatientListRow {
  return {
    ...normalizeRow(row),
    last_visit: row.last_visit ? toDateOnlyString(row.last_visit) : null,
  };
}

export interface PatientListFilters {
  search?: string;
  gender?: string;
  minAge?: number;
  maxAge?: number;
}

export interface PatientListRow extends PatientRow {
  last_visit: string | null;
  total_visits: string;
}

function buildWhereClause(filters: PatientListFilters): { whereClause: string; values: unknown[] } {
  const conditions: string[] = [];
  const values: unknown[] = [];

  if (filters.search) {
    values.push(`%${filters.search}%`);
    const idx = values.length;
    conditions.push(`(full_name ILIKE $${idx} OR mobile ILIKE $${idx} OR file_no ILIKE $${idx})`);
  }
  if (filters.gender) {
    values.push(filters.gender);
    conditions.push(`gender = $${values.length}`);
  }
  if (filters.minAge !== undefined) {
    values.push(filters.minAge);
    conditions.push(`date_of_birth <= (current_date - ($${values.length}::text || ' years')::interval)`);
  }
  if (filters.maxAge !== undefined) {
    values.push(filters.maxAge + 1);
    conditions.push(`date_of_birth > (current_date - ($${values.length}::text || ' years')::interval)`);
  }

  return { whereClause: conditions.length ? `WHERE ${conditions.join(" AND ")}` : "", values };
}

export async function list(
  filters: PatientListFilters,
  { page, pageSize }: PaginationParams,
): Promise<{ items: PatientListRow[]; total: number }> {
  const { whereClause, values } = buildWhereClause(filters);
  const offset = (page - 1) * pageSize;

  const limitValues = [...values, pageSize, offset];
  const rawItems = await sql.unsafe<PatientListRow[]>(
    `
    SELECT p.*,
      (SELECT max(a.appointment_date) FROM appointments a WHERE a.patient_id = p.id) AS last_visit,
      (SELECT count(*)::text FROM appointments a WHERE a.patient_id = p.id) AS total_visits
    FROM patients p
    ${whereClause}
    ORDER BY p.created_at DESC
    LIMIT $${limitValues.length - 1} OFFSET $${limitValues.length}
    `,
    limitValues,
  );

  const countRows = await sql.unsafe<{ count: string }[]>(
    `SELECT count(*)::text FROM patients p ${whereClause}`,
    values,
  );

  return { items: rawItems.map(normalizeListRow), total: Number(countRows[0]?.count ?? 0) };
}

export async function findById(id: number): Promise<PatientRow | null> {
  const rows = await sql<PatientRow[]>`SELECT * FROM patients WHERE id = ${id}`;
  return rows[0] ? normalizeRow(rows[0]) : null;
}

export async function create(input: PatientInput): Promise<PatientRow> {
  const rows = await sql<PatientRow[]>`
    INSERT INTO patients (full_name, gender, date_of_birth, mobile, chronic_conditions, notes)
    VALUES (
      ${input.fullName}, ${input.gender}, ${input.dateOfBirth}, ${input.mobile},
      ${sql.array(input.chronicConditions, "TEXT")}, ${input.notes}
    )
    RETURNING *
  `;
  return normalizeRow(rows[0]!);
}

export interface PatientWriteFields {
  full_name: string;
  gender: string;
  date_of_birth: string;
  mobile: string;
  chronic_conditions: string[];
  notes: string;
}

export async function update(id: number, patch: PatientWriteFields): Promise<PatientRow | null> {
  const rows = await sql<PatientRow[]>`
    UPDATE patients SET
      full_name = ${patch.full_name},
      gender = ${patch.gender},
      date_of_birth = ${patch.date_of_birth},
      mobile = ${patch.mobile},
      chronic_conditions = ${sql.array(patch.chronic_conditions, "TEXT")},
      notes = ${patch.notes},
      updated_at = now()
    WHERE id = ${id}
    RETURNING *
  `;
  return rows[0] ? normalizeRow(rows[0]) : null;
}

export async function remove(id: number): Promise<void> {
  await sql`DELETE FROM patients WHERE id = ${id}`;
}
