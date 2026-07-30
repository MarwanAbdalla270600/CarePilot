import { notFound } from "../../lib/http-error";
import type { PaginationParams } from "../../lib/pagination";
import * as patientsRepo from "../patients/repository";
import * as repo from "./repository";
import type {
  ListPrescriptionsQuery,
  PrescriptionInput,
  PrescriptionItemInput,
  UpdatePrescriptionInput,
} from "./schema";

async function assertPatientExists(patientId: number): Promise<void> {
  const patient = await patientsRepo.findById(patientId);
  if (!patient) throw notFound("Patient not found");
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function list(query: ListPrescriptionsQuery, pagination: PaginationParams) {
  return repo.list({ patientId: query.patientId, search: query.search }, pagination);
}

export async function getById(id: number) {
  const prescription = await repo.findById(id);
  if (!prescription) throw notFound("Prescription not found");
  const items = await repo.findItems(id);
  return { ...prescription, items };
}

export async function create(input: PrescriptionInput) {
  await assertPatientExists(input.patientId);

  const { prescription, items } = await repo.create(
    {
      patientId: input.patientId,
      appointmentId: input.appointmentId ?? null,
      prescribedDate: input.prescribedDate ?? today(),
      generalInstructions: input.generalInstructions ?? "",
    },
    input.items,
  );
  return { ...prescription, items };
}

export async function update(id: number, patch: UpdatePrescriptionInput) {
  const current = await repo.findById(id);
  if (!current) throw notFound("Prescription not found");

  if (patch.patientId) await assertPatientExists(patch.patientId);

  const itemInputs: PrescriptionItemInput[] =
    patch.items ??
    (await repo.findItems(id)).map((row) => ({
      drugName: row.drug_name,
      dosage: row.dosage,
      frequency: row.frequency as PrescriptionItemInput["frequency"],
      duration: row.duration as PrescriptionItemInput["duration"],
      instructions: row.instructions as PrescriptionItemInput["instructions"],
    }));

  const result = await repo.update(
    id,
    {
      patientId: patch.patientId ?? current.patient_id,
      appointmentId: patch.appointmentId ?? current.appointment_id,
      prescribedDate: patch.prescribedDate ?? current.prescribed_date,
      generalInstructions: patch.generalInstructions ?? current.general_instructions,
    },
    itemInputs,
  );
  if (!result) throw notFound("Prescription not found");
  return { ...result.prescription, items: result.items };
}

export async function remove(id: number) {
  const current = await repo.findById(id);
  if (!current) throw notFound("Prescription not found");
  await repo.remove(id);
}
