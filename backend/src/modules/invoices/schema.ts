import { z } from "zod";

export const PAYMENT_METHODS = ["cash", "card", "bank_transfer"] as const;
export const INVOICE_STATUSES = ["paid", "partial", "unpaid"] as const;

export const invoiceInputSchema = z.object({
  patientId: z.coerce.number().int().positive(),
  appointmentId: z.coerce.number().int().positive().optional(),
  invoiceDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD")
    .optional(),
  service: z.string().min(1, "Service description is required"),
  amount: z.coerce.number().nonnegative(),
  paidAmount: z.coerce.number().nonnegative().optional(),
  paymentMethod: z.enum(PAYMENT_METHODS),
  status: z.enum(INVOICE_STATUSES).optional(),
});

export const updateInvoiceSchema = invoiceInputSchema.partial();

export const updateInvoiceStatusSchema = z.object({
  status: z.enum(INVOICE_STATUSES),
  paidAmount: z.coerce.number().nonnegative().optional(),
});

export const listInvoicesQuerySchema = z.object({
  patientId: z.coerce.number().int().positive().optional(),
  search: z.string().optional(),
  status: z.enum(INVOICE_STATUSES).optional(),
  dateFrom: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  dateTo: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  page: z.coerce.number().int().positive().optional(),
  pageSize: z.coerce.number().int().positive().optional(),
});

export type InvoiceInput = z.infer<typeof invoiceInputSchema>;
export type UpdateInvoiceInput = z.infer<typeof updateInvoiceSchema>;
export type UpdateInvoiceStatusInput = z.infer<typeof updateInvoiceStatusSchema>;
export type ListInvoicesQuery = z.infer<typeof listInvoicesQuerySchema>;
