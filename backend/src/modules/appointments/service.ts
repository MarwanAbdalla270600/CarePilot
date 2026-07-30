import { notFound } from "../../lib/http-error";
import type { PaginationParams } from "../../lib/pagination";
import * as patientsRepo from "../patients/repository";
import * as settingsService from "../settings/service";
import * as repo from "./repository";
import type { AppointmentInput, ListAppointmentsQuery, UpdateAppointmentInput } from "./schema";

async function assertPatientExists(patientId: number): Promise<void> {
  const patient = await patientsRepo.findById(patientId);
  if (!patient) throw notFound("Patient not found");
}

export function list(query: ListAppointmentsQuery, pagination: PaginationParams) {
  return repo.list(
    {
      search: query.search,
      date: query.date,
      dateFrom: query.dateFrom,
      dateTo: query.dateTo,
      status: query.status,
      patientId: query.patientId,
    },
    pagination,
  );
}

export async function getById(id: number) {
  const appointment = await repo.findById(id);
  if (!appointment) throw notFound("Appointment not found");
  return appointment;
}

export async function create(input: AppointmentInput) {
  await assertPatientExists(input.patientId);

  const price = input.price ?? Number((await settingsService.getSettings()).default_price);

  return repo.create({
    patientId: input.patientId,
    appointmentDate: input.appointmentDate,
    appointmentTime: input.appointmentTime,
    type: input.type,
    price,
    status: input.status ?? "booked",
    notes: input.notes ?? "",
  });
}

export async function update(id: number, patch: UpdateAppointmentInput) {
  const current = await repo.findById(id);
  if (!current) throw notFound("Appointment not found");

  if (patch.patientId) await assertPatientExists(patch.patientId);

  const updated = await repo.update(id, {
    patientId: patch.patientId ?? current.patient_id,
    appointmentDate: patch.appointmentDate ?? current.appointment_date,
    appointmentTime: patch.appointmentTime ?? current.appointment_time,
    type: patch.type ?? current.type,
    price: patch.price ?? Number(current.price),
    status: patch.status ?? current.status,
    notes: patch.notes ?? current.notes,
  });
  if (!updated) throw notFound("Appointment not found");
  return updated;
}

export async function remove(id: number) {
  const current = await repo.findById(id);
  if (!current) throw notFound("Appointment not found");
  await repo.remove(id);
}

export function findTodaysLatest(limit: number) {
  return repo.findTodaysLatest(limit);
}
