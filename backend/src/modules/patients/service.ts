import { notFound } from "../../lib/http-error";
import type { PaginationParams } from "../../lib/pagination";
import type { PatientRow } from "../../types";
import * as repo from "./repository";
import type { ListPatientsQuery, PatientInput, UpdatePatientInput } from "./schema";

export function calculateAge(dateOfBirth: string): number {
  const dob = new Date(dateOfBirth);
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age--;
  }
  return age;
}

export type PatientWithAge<T extends PatientRow = PatientRow> = T & { age: number };

function withAge<T extends PatientRow>(patient: T): PatientWithAge<T> {
  return { ...patient, age: calculateAge(patient.date_of_birth) };
}

export async function list(query: ListPatientsQuery, pagination: PaginationParams) {
  const { items, total } = await repo.list(
    { search: query.search, gender: query.gender, minAge: query.minAge, maxAge: query.maxAge },
    pagination,
  );
  return { items: items.map(withAge), total };
}

export async function getById(id: number): Promise<PatientWithAge> {
  const patient = await repo.findById(id);
  if (!patient) throw notFound("Patient not found");
  return withAge(patient);
}

export async function create(input: PatientInput): Promise<PatientWithAge> {
  const patient = await repo.create(input);
  return withAge(patient);
}

export async function update(id: number, patch: UpdatePatientInput): Promise<PatientWithAge> {
  const current = await repo.findById(id);
  if (!current) throw notFound("Patient not found");

  const updated = await repo.update(id, {
    ...current,
    full_name: patch.fullName ?? current.full_name,
    gender: patch.gender ?? current.gender,
    date_of_birth: patch.dateOfBirth ?? current.date_of_birth,
    mobile: patch.mobile ?? current.mobile,
    chronic_conditions: patch.chronicConditions ?? current.chronic_conditions,
    notes: patch.notes ?? current.notes,
  });
  if (!updated) throw notFound("Patient not found");
  return withAge(updated);
}

export async function remove(id: number): Promise<void> {
  const current = await repo.findById(id);
  if (!current) throw notFound("Patient not found");
  await repo.remove(id);
}
