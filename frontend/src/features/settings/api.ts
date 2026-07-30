import { api } from "../../lib/apiClient";

export interface Settings {
  id: number;
  clinic_name: string;
  doctor_name: string;
  specialty: string;
  license_number: string;
  address: string;
  phone: string;
  logo_url: string | null;
  working_hours_from: string;
  working_hours_to: string;
  default_duration_minutes: number;
  default_price: string;
  days_off: number[];
  prescription_footer_text: string;
  updated_at: string;
}

export interface SettingsInput {
  clinicName?: string;
  doctorName?: string;
  specialty?: string;
  licenseNumber?: string;
  address?: string;
  phone?: string;
  logoUrl?: string | null;
  workingHoursFrom?: string;
  workingHoursTo?: string;
  defaultDurationMinutes?: number;
  defaultPrice?: number;
  daysOff?: number[];
  prescriptionFooterText?: string;
}

export const settingsApi = {
  get: () => api.get<Settings>("/settings"),
  update: (input: SettingsInput) => api.put<Settings>("/settings", input),
  resetAllData: () => api.post<null>("/settings/reset-all-data", { confirm: "RESET" }),
};
