import { z } from "zod";

export const FREQUENCIES = ["once_daily", "twice_daily", "three_times_daily"] as const;
export const DURATIONS = ["5_days", "1_week", "2_weeks", "1_month"] as const;
export const MEAL_INSTRUCTIONS = ["before_meals", "after_meals", "with_meals"] as const;

export const prescriptionItemSchema = z.object({
  drugName: z.string().min(1, "Drug name is required"),
  dosage: z.string().min(1, "Dosage is required"),
  frequency: z.enum(FREQUENCIES),
  duration: z.enum(DURATIONS),
  instructions: z.enum(MEAL_INSTRUCTIONS),
});

export const prescriptionInputSchema = z.object({
  patientId: z.coerce.number().int().positive(),
  appointmentId: z.coerce.number().int().positive().optional(),
  prescribedDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD")
    .optional(),
  generalInstructions: z.string().optional().default(""),
  items: z.array(prescriptionItemSchema).min(1, "At least one medication is required"),
});

export const updatePrescriptionSchema = z.object({
  patientId: z.coerce.number().int().positive().optional(),
  appointmentId: z.coerce.number().int().positive().optional(),
  prescribedDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/)
    .optional(),
  generalInstructions: z.string().optional(),
  items: z.array(prescriptionItemSchema).min(1).optional(),
});

export const listPrescriptionsQuerySchema = z.object({
  patientId: z.coerce.number().int().positive().optional(),
  search: z.string().optional(),
  page: z.coerce.number().int().positive().optional(),
  pageSize: z.coerce.number().int().positive().optional(),
});

export type PrescriptionItemInput = z.infer<typeof prescriptionItemSchema>;
export type PrescriptionInput = z.infer<typeof prescriptionInputSchema>;
export type UpdatePrescriptionInput = z.infer<typeof updatePrescriptionSchema>;
export type ListPrescriptionsQuery = z.infer<typeof listPrescriptionsQuerySchema>;
