import { sql } from "../../db/client";
import type { PaginationParams } from "../../lib/pagination";
import { toDateOnlyString } from "../../lib/sql-dates";
import type { PrescriptionItemRow, PrescriptionRow } from "../../types";
import type { PrescriptionItemInput } from "./schema";

export interface PrescriptionListFilters {
  patientId?: number;
  search?: string;
}

export interface PrescriptionWithPatient extends PrescriptionRow {
  patient_full_name: string;
  patient_file_no: string;
  medications_count: string;
}

function normalizeRow<T extends PrescriptionRow>(row: T): T {
  return { ...row, prescribed_date: toDateOnlyString(row.prescribed_date) };
}

function buildWhereClause(filters: PrescriptionListFilters): { whereClause: string; values: unknown[] } {
  const conditions: string[] = [];
  const values: unknown[] = [];

  if (filters.patientId) {
    values.push(filters.patientId);
    conditions.push(`pr.patient_id = $${values.length}`);
  }
  if (filters.search) {
    values.push(`%${filters.search}%`);
    conditions.push(`p.full_name ILIKE $${values.length}`);
  }

  return { whereClause: conditions.length ? `WHERE ${conditions.join(" AND ")}` : "", values };
}

export async function list(
  filters: PrescriptionListFilters,
  { page, pageSize }: PaginationParams,
): Promise<{ items: PrescriptionWithPatient[]; total: number }> {
  const { whereClause, values } = buildWhereClause(filters);
  const offset = (page - 1) * pageSize;

  const limitValues = [...values, pageSize, offset];
  const rawItems = await sql.unsafe<PrescriptionWithPatient[]>(
    `
    SELECT pr.*, p.full_name AS patient_full_name, p.file_no AS patient_file_no,
      (SELECT count(*)::text FROM prescription_items pi WHERE pi.prescription_id = pr.id) AS medications_count
    FROM prescriptions pr
    JOIN patients p ON p.id = pr.patient_id
    ${whereClause}
    ORDER BY pr.created_at DESC
    LIMIT $${limitValues.length - 1} OFFSET $${limitValues.length}
    `,
    limitValues,
  );

  const countRows = await sql.unsafe<{ count: string }[]>(
    `SELECT count(*)::text FROM prescriptions pr JOIN patients p ON p.id = pr.patient_id ${whereClause}`,
    values,
  );

  return { items: rawItems.map(normalizeRow), total: Number(countRows[0]?.count ?? 0) };
}

export async function findById(id: number): Promise<PrescriptionWithPatient | null> {
  const rows = await sql<PrescriptionWithPatient[]>`
    SELECT pr.*, p.full_name AS patient_full_name, p.file_no AS patient_file_no,
      (SELECT count(*)::text FROM prescription_items pi WHERE pi.prescription_id = pr.id) AS medications_count
    FROM prescriptions pr
    JOIN patients p ON p.id = pr.patient_id
    WHERE pr.id = ${id}
  `;
  return rows[0] ? normalizeRow(rows[0]) : null;
}

export async function findItems(prescriptionId: number): Promise<PrescriptionItemRow[]> {
  return sql<PrescriptionItemRow[]>`
    SELECT * FROM prescription_items WHERE prescription_id = ${prescriptionId} ORDER BY sort_order ASC
  `;
}

export interface PrescriptionWriteInput {
  patientId: number;
  appointmentId: number | null;
  prescribedDate: string;
  generalInstructions: string;
}

async function insertItems(
  tx: typeof sql,
  prescriptionId: number,
  items: PrescriptionItemInput[],
): Promise<PrescriptionItemRow[]> {
  const inserted: PrescriptionItemRow[] = [];
  for (let i = 0; i < items.length; i++) {
    const item = items[i]!;
    const rows = await tx<PrescriptionItemRow[]>`
      INSERT INTO prescription_items (prescription_id, drug_name, dosage, frequency, duration, instructions, sort_order)
      VALUES (${prescriptionId}, ${item.drugName}, ${item.dosage}, ${item.frequency}, ${item.duration}, ${item.instructions}, ${i})
      RETURNING *
    `;
    inserted.push(rows[0]!);
  }
  return inserted;
}

export async function create(
  input: PrescriptionWriteInput,
  items: PrescriptionItemInput[],
): Promise<{ prescription: PrescriptionRow; items: PrescriptionItemRow[] }> {
  return sql.begin(async (tx) => {
    const rows = await tx<PrescriptionRow[]>`
      INSERT INTO prescriptions (patient_id, appointment_id, prescribed_date, general_instructions)
      VALUES (${input.patientId}, ${input.appointmentId}, ${input.prescribedDate}, ${input.generalInstructions})
      RETURNING *
    `;
    const prescription = normalizeRow(rows[0]!);
    const insertedItems = await insertItems(tx, prescription.id, items);
    return { prescription, items: insertedItems };
  });
}

export async function update(
  id: number,
  input: PrescriptionWriteInput,
  items: PrescriptionItemInput[],
): Promise<{ prescription: PrescriptionRow; items: PrescriptionItemRow[] } | null> {
  return sql.begin(async (tx) => {
    const rows = await tx<PrescriptionRow[]>`
      UPDATE prescriptions SET
        patient_id = ${input.patientId},
        appointment_id = ${input.appointmentId},
        prescribed_date = ${input.prescribedDate},
        general_instructions = ${input.generalInstructions},
        updated_at = now()
      WHERE id = ${id}
      RETURNING *
    `;
    if (!rows[0]) return null;

    await tx`DELETE FROM prescription_items WHERE prescription_id = ${id}`;
    const insertedItems = await insertItems(tx, id, items);
    return { prescription: normalizeRow(rows[0]), items: insertedItems };
  });
}

export async function remove(id: number): Promise<void> {
  await sql`DELETE FROM prescriptions WHERE id = ${id}`;
}
