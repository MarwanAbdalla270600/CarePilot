import { z } from "zod";

export const APPOINTMENT_TYPES = ["new_visit", "follow_up", "consultation"] as const;
export const APPOINTMENT_STATUSES = ["booked", "attended", "no_show", "cancelled"] as const;

export const appointmentInputSchema = z.object({
  patientId: z.coerce.number().int().positive(),
  appointmentDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD"),
  appointmentTime: z.string().regex(/^\d{2}:\d{2}(:\d{2})?$/, "Expected HH:mm"),
  type: z.enum(APPOINTMENT_TYPES),
  price: z.coerce.number().nonnegative().optional(),
  status: z.enum(APPOINTMENT_STATUSES).optional(),
  notes: z.string().optional().default(""),
});

export const updateAppointmentSchema = appointmentInputSchema.partial();

export const listAppointmentsQuerySchema = z.object({
  search: z.string().optional(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  dateFrom: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  dateTo: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  status: z.enum(APPOINTMENT_STATUSES).optional(),
  patientId: z.coerce.number().int().positive().optional(),
  page: z.coerce.number().int().positive().optional(),
  pageSize: z.coerce.number().int().positive().optional(),
});

export type AppointmentInput = z.infer<typeof appointmentInputSchema>;
export type UpdateAppointmentInput = z.infer<typeof updateAppointmentSchema>;
export type ListAppointmentsQuery = z.infer<typeof listAppointmentsQuerySchema>;
