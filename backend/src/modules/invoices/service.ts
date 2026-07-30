import { notFound } from "../../lib/http-error";
import type { PaginationParams } from "../../lib/pagination";
import * as patientsRepo from "../patients/repository";
import * as repo from "./repository";
import type {
  InvoiceInput,
  ListInvoicesQuery,
  UpdateInvoiceInput,
  UpdateInvoiceStatusInput,
} from "./schema";

async function assertPatientExists(patientId: number): Promise<void> {
  const patient = await patientsRepo.findById(patientId);
  if (!patient) throw notFound("Patient not found");
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function list(query: ListInvoicesQuery, pagination: PaginationParams) {
  return repo.list(
    {
      patientId: query.patientId,
      search: query.search,
      status: query.status,
      dateFrom: query.dateFrom,
      dateTo: query.dateTo,
    },
    pagination,
  );
}

export async function getById(id: number) {
  const invoice = await repo.findById(id);
  if (!invoice) throw notFound("Invoice not found");
  return invoice;
}

export async function create(input: InvoiceInput) {
  await assertPatientExists(input.patientId);

  return repo.create({
    patientId: input.patientId,
    appointmentId: input.appointmentId ?? null,
    invoiceDate: input.invoiceDate ?? today(),
    service: input.service,
    amount: input.amount,
    paidAmount: input.paidAmount ?? 0,
    paymentMethod: input.paymentMethod,
    status: input.status ?? "unpaid",
  });
}

export async function update(id: number, patch: UpdateInvoiceInput) {
  const current = await repo.findById(id);
  if (!current) throw notFound("Invoice not found");

  if (patch.patientId) await assertPatientExists(patch.patientId);

  const updated = await repo.update(id, {
    patientId: patch.patientId ?? current.patient_id,
    appointmentId: patch.appointmentId ?? current.appointment_id,
    invoiceDate: patch.invoiceDate ?? current.invoice_date,
    service: patch.service ?? current.service,
    amount: patch.amount ?? Number(current.amount),
    paidAmount: patch.paidAmount ?? Number(current.paid_amount),
    paymentMethod: patch.paymentMethod ?? current.payment_method,
    status: patch.status ?? current.status,
  });
  if (!updated) throw notFound("Invoice not found");
  return updated;
}

export async function updateStatus(id: number, patch: UpdateInvoiceStatusInput) {
  const current = await repo.findById(id);
  if (!current) throw notFound("Invoice not found");

  const paidAmount =
    patch.paidAmount ?? (patch.status === "paid" ? Number(current.amount) : Number(current.paid_amount));

  const updated = await repo.update(id, {
    patientId: current.patient_id,
    appointmentId: current.appointment_id,
    invoiceDate: current.invoice_date,
    service: current.service,
    amount: Number(current.amount),
    paidAmount,
    paymentMethod: current.payment_method,
    status: patch.status,
  });
  if (!updated) throw notFound("Invoice not found");
  return updated;
}

export async function remove(id: number) {
  const current = await repo.findById(id);
  if (!current) throw notFound("Invoice not found");
  await repo.remove(id);
}

export async function getSummary(dateFrom: string, dateTo: string) {
  const summary = await repo.getSummary(dateFrom, dateTo);

  return {
    totalRevenue: Number(summary.total_revenue),
    totalCollected: Number(summary.total_collected),
    totalUncollected: Number(summary.total_uncollected),
    averageVisitPrice: Number(summary.average_visit_price),
  };
}

export function getPaymentMethodBreakdown(dateFrom: string, dateTo: string) {
  return repo.getPaymentMethodBreakdown(dateFrom, dateTo);
}
