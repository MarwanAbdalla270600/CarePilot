import { sql } from "../../db/client";
import type { SettingsRow } from "../../types";

export async function getSettings(): Promise<SettingsRow> {
  const rows = await sql<SettingsRow[]>`SELECT * FROM settings WHERE id = 1`;
  return rows[0]!;
}

export interface SettingsWriteInput {
  clinicName: string;
  doctorName: string;
  specialty: string;
  licenseNumber: string;
  address: string;
  phone: string;
  logoUrl: string | null;
  workingHoursFrom: string;
  workingHoursTo: string;
  defaultDurationMinutes: number;
  defaultPrice: number;
  daysOff: number[];
  prescriptionFooterText: string;
}

/** Always writes the full row (singleton, cheap) — the service merges partial patches first. */
export async function replaceSettings(input: SettingsWriteInput): Promise<SettingsRow> {
  const rows = await sql<SettingsRow[]>`
    UPDATE settings SET
      clinic_name = ${input.clinicName},
      doctor_name = ${input.doctorName},
      specialty = ${input.specialty},
      license_number = ${input.licenseNumber},
      address = ${input.address},
      phone = ${input.phone},
      logo_url = ${input.logoUrl},
      working_hours_from = ${input.workingHoursFrom},
      working_hours_to = ${input.workingHoursTo},
      default_duration_minutes = ${input.defaultDurationMinutes},
      default_price = ${input.defaultPrice},
      days_off = ${sql.array(input.daysOff, "SMALLINT")},
      prescription_footer_text = ${input.prescriptionFooterText},
      updated_at = now()
    WHERE id = 1
    RETURNING *
  `;
  return rows[0]!;
}

/** Destructive, irreversible: truncates all clinic data (patients/appointments/prescriptions/
 * invoices) in one transaction and restarts the display-ID sequences. Users/settings survive. */
export async function resetAllClinicData(): Promise<void> {
  await sql.begin(async (tx) => {
    await tx`TRUNCATE TABLE invoices, prescription_items, prescriptions, appointments, patients RESTART IDENTITY CASCADE`;
  });
}
