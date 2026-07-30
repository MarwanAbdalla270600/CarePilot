import { z } from "zod";

export const patientInputSchema = z.object({
  fullName: z.string().min(1, "Full name is required"),
  gender: z.enum(["male", "female"]),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD"),
  mobile: z.string().min(6, "Enter a valid mobile number"),
  chronicConditions: z.array(z.string()).optional().default([]),
  notes: z.string().optional().default(""),
});

export const updatePatientSchema = patientInputSchema.partial();

export const listPatientsQuerySchema = z.object({
  search: z.string().optional(),
  gender: z.enum(["male", "female"]).optional(),
  minAge: z.coerce.number().int().min(0).optional(),
  maxAge: z.coerce.number().int().min(0).optional(),
  page: z.coerce.number().int().positive().optional(),
  pageSize: z.coerce.number().int().positive().optional(),
});

export type PatientInput = z.infer<typeof patientInputSchema>;
export type UpdatePatientInput = z.infer<typeof updatePatientSchema>;
export type ListPatientsQuery = z.infer<typeof listPatientsQuerySchema>;
