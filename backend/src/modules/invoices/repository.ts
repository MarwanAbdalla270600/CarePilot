import { sql } from "../../db/client";
import type { PaginationParams } from "../../lib/pagination";
import { toDateOnlyString } from "../../lib/sql-dates";
import type { InvoiceRow } from "../../types";

export interface InvoiceListFilters {
  patientId?: number;
  search?: string;
  status?: string;
  dateFrom?: string;
  dateTo?: string;
}

export interface InvoiceWithPatient extends InvoiceRow {
  patient_full_name: string;
  patient_file_no: string;
}

function normalizeRow<T extends InvoiceRow>(row: T): T {
  return { ...row, invoice_date: toDateOnlyString(row.invoice_date) };
}

function buildWhereClause(filters: InvoiceListFilters): { whereClause: string; values: unknown[] } {
  const conditions: string[] = [];
  const values: unknown[] = [];

  if (filters.patientId) {
    values.push(filters.patientId);
    conditions.push(`i.patient_id = $${values.length}`);
  }
  if (filters.search) {
    values.push(`%${filters.search}%`);
    conditions.push(`p.full_name ILIKE $${values.length}`);
  }
  if (filters.status) {
    values.push(filters.status);
    conditions.push(`i.status = $${values.length}`);
  }
  if (filters.dateFrom) {
    values.push(filters.dateFrom);
    conditions.push(`i.invoice_date >= $${values.length}`);
  }
  if (filters.dateTo) {
    values.push(filters.dateTo);
    conditions.push(`i.invoice_date <= $${values.length}`);
  }

  return { whereClause: conditions.length ? `WHERE ${conditions.join(" AND ")}` : "", values };
}

export async function list(
  filters: InvoiceListFilters,
  { page, pageSize }: PaginationParams,
): Promise<{ items: InvoiceWithPatient[]; total: number }> {
  const { whereClause, values } = buildWhereClause(filters);
  const offset = (page - 1) * pageSize;

  const limitValues = [...values, pageSize, offset];
  const rawItems = await sql.unsafe<InvoiceWithPatient[]>(
    `
    SELECT i.*, p.full_name AS patient_full_name, p.file_no AS patient_file_no
    FROM invoices i
    JOIN patients p ON p.id = i.patient_id
    ${whereClause}
    ORDER BY i.invoice_date DESC, i.created_at DESC
    LIMIT $${limitValues.length - 1} OFFSET $${limitValues.length}
    `,
    limitValues,
  );

  const countRows = await sql.unsafe<{ count: string }[]>(
    `SELECT count(*)::text FROM invoices i JOIN patients p ON p.id = i.patient_id ${whereClause}`,
    values,
  );

  return { items: rawItems.map(normalizeRow), total: Number(countRows[0]?.count ?? 0) };
}

export async function findById(id: number): Promise<InvoiceWithPatient | null> {
  const rows = await sql<InvoiceWithPatient[]>`
    SELECT i.*, p.full_name AS patient_full_name, p.file_no AS patient_file_no
    FROM invoices i
    JOIN patients p ON p.id = i.patient_id
    WHERE i.id = ${id}
  `;
  return rows[0] ? normalizeRow(rows[0]) : null;
}

export interface InvoiceWriteInput {
  patientId: number;
  appointmentId: number | null;
  invoiceDate: string;
  service: string;
  amount: number;
  paidAmount: number;
  paymentMethod: string;
  status: string;
}

export async function create(input: InvoiceWriteInput): Promise<InvoiceRow> {
  const rows = await sql<InvoiceRow[]>`
    INSERT INTO invoices (patient_id, appointment_id, invoice_date, service, amount, paid_amount, payment_method, status)
    VALUES (
      ${input.patientId}, ${input.appointmentId}, ${input.invoiceDate}, ${input.service},
      ${input.amount}, ${input.paidAmount}, ${input.paymentMethod}, ${input.status}
    )
    RETURNING *
  `;
  return normalizeRow(rows[0]!);
}

export async function update(id: number, input: InvoiceWriteInput): Promise<InvoiceRow | null> {
  const rows = await sql<InvoiceRow[]>`
    UPDATE invoices SET
      patient_id = ${input.patientId},
      appointment_id = ${input.appointmentId},
      invoice_date = ${input.invoiceDate},
      service = ${input.service},
      amount = ${input.amount},
      paid_amount = ${input.paidAmount},
      payment_method = ${input.paymentMethod},
      status = ${input.status},
      updated_at = now()
    WHERE id = ${id}
    RETURNING *
  `;
  return rows[0] ? normalizeRow(rows[0]) : null;
}

export async function remove(id: number): Promise<void> {
  await sql`DELETE FROM invoices WHERE id = ${id}`;
}

export interface InvoiceSummaryRow {
  total_revenue: string;
  total_collected: string;
  total_uncollected: string;
  average_visit_price: string;
}

export async function getSummary(dateFrom: string, dateTo: string): Promise<InvoiceSummaryRow> {
  const rows = await sql<InvoiceSummaryRow[]>`
    SELECT
      coalesce(sum(amount), 0)::text AS total_revenue,
      coalesce(sum(paid_amount), 0)::text AS total_collected,
      coalesce(sum(amount - paid_amount), 0)::text AS total_uncollected,
      coalesce(avg(amount), 0)::text AS average_visit_price
    FROM invoices
    WHERE invoice_date BETWEEN ${dateFrom} AND ${dateTo}
  `;
  return rows[0]!;
}

export async function getPaymentMethodBreakdown(
  dateFrom: string,
  dateTo: string,
): Promise<{ payment_method: string; count: string }[]> {
  return sql<{ payment_method: string; count: string }[]>`
    SELECT payment_method, count(*)::text AS count
    FROM invoices
    WHERE invoice_date BETWEEN ${dateFrom} AND ${dateTo}
    GROUP BY payment_method
  `;
}
