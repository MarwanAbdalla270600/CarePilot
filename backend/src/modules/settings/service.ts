import type { SettingsRow } from "../../types";
import * as repo from "./repository";
import type { UpdateSettingsInput } from "./schema";

export function getSettings(): Promise<SettingsRow> {
  return repo.getSettings();
}

/** Merges a partial patch onto the current row, then writes the full row back. */
export async function updateSettings(patch: UpdateSettingsInput): Promise<SettingsRow> {
  const current = await repo.getSettings();

  return repo.replaceSettings({
    clinicName: patch.clinicName ?? current.clinic_name,
    doctorName: patch.doctorName ?? current.doctor_name,
    specialty: patch.specialty ?? current.specialty,
    licenseNumber: patch.licenseNumber ?? current.license_number,
    address: patch.address ?? current.address,
    phone: patch.phone ?? current.phone,
    logoUrl: patch.logoUrl !== undefined ? patch.logoUrl : current.logo_url,
    workingHoursFrom: patch.workingHoursFrom ?? current.working_hours_from,
    workingHoursTo: patch.workingHoursTo ?? current.working_hours_to,
    defaultDurationMinutes: patch.defaultDurationMinutes ?? current.default_duration_minutes,
    defaultPrice: patch.defaultPrice ?? Number(current.default_price),
    daysOff: patch.daysOff ?? current.days_off,
    prescriptionFooterText: patch.prescriptionFooterText ?? current.prescription_footer_text,
  });
}

export function resetAllClinicData(): Promise<void> {
  return repo.resetAllClinicData();
}
