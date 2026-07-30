export interface UserRow {
  id: number;
  email: string;
  password_hash: string;
  full_name: string;
  role: string;
  created_at: string;
  updated_at: string;
}

export interface RefreshTokenRow {
  id: number;
  user_id: number;
  token_hash: string;
  expires_at: string;
  revoked_at: string | null;
  created_at: string;
}

export interface PatientRow {
  id: number;
  file_no: string;
  full_name: string;
  gender: string;
  date_of_birth: string;
  mobile: string;
  chronic_conditions: string[];
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface AppointmentRow {
  id: number;
  appointment_no: string;
  patient_id: number;
  appointment_date: string;
  appointment_time: string;
  type: string;
  price: string;
  status: string;
  notes: string;
  created_at: string;
  updated_at: string;
}

export interface PrescriptionRow {
  id: number;
  prescription_no: string;
  patient_id: number;
  appointment_id: number | null;
  prescribed_date: string;
  general_instructions: string;
  created_at: string;
  updated_at: string;
}

export interface PrescriptionItemRow {
  id: number;
  prescription_id: number;
  drug_name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
  sort_order: number;
}

export interface InvoiceRow {
  id: number;
  invoice_no: string;
  patient_id: number;
  appointment_id: number | null;
  invoice_date: string;
  service: string;
  amount: string;
  paid_amount: string;
  payment_method: string;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface SettingsRow {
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
