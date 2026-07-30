import { z } from "zod";

export const updateSettingsSchema = z.object({
  clinicName: z.string().min(1).optional(),
  doctorName: z.string().min(1).optional(),
  specialty: z.string().optional(),
  licenseNumber: z.string().optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  logoUrl: z.string().url().nullable().optional(),
  workingHoursFrom: z
    .string()
    .regex(/^\d{2}:\d{2}$/, "Expected HH:mm")
    .optional(),
  workingHoursTo: z
    .string()
    .regex(/^\d{2}:\d{2}$/, "Expected HH:mm")
    .optional(),
  defaultDurationMinutes: z.coerce.number().int().positive().optional(),
  defaultPrice: z.coerce.number().nonnegative().optional(),
  daysOff: z.array(z.number().int().min(0).max(6)).optional(),
  prescriptionFooterText: z.string().optional(),
});

export type UpdateSettingsInput = z.infer<typeof updateSettingsSchema>;

export const resetAllDataSchema = z.object({
  confirm: z.literal("RESET"),
});
