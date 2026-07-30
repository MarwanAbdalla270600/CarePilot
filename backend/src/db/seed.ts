import { sql } from "./client";

const DEFAULT_DOCTOR = {
  email: "doctor@carepilot.dev",
  password: "ChangeMe123!",
  fullName: "Dr. Ahmed Hassan",
};

const SAMPLE_PATIENTS = [
  { fullName: "Fatima El-Sayed", gender: "female", dob: "1985-03-12", mobile: "01001234567", chronic: ["Diabetes"] },
  { fullName: "Mohamed Abdelrahman", gender: "male", dob: "1978-07-22", mobile: "01012345678", chronic: [] },
  { fullName: "Nour Hassan", gender: "female", dob: "1996-11-05", mobile: "01098765432", chronic: ["Hypertension"] },
  { fullName: "Youssef Ibrahim", gender: "male", dob: "1990-01-30", mobile: "01111223344", chronic: [] },
  { fullName: "Mariam Adel", gender: "female", dob: "2001-09-18", mobile: "01222334455", chronic: ["Asthma"] },
  { fullName: "Khaled Mostafa", gender: "male", dob: "1965-05-02", mobile: "01555667788", chronic: ["Hypertension", "Diabetes"] },
  { fullName: "Sara Kamel", gender: "female", dob: "1993-12-25", mobile: "01033445566", chronic: [] },
  { fullName: "Omar Sherif", gender: "male", dob: "1988-04-14", mobile: "01277889900", chronic: [] },
] as const;

const APPOINTMENT_TYPES = ["new_visit", "follow_up", "consultation"] as const;
const APPOINTMENT_STATUSES = ["booked", "attended", "no_show", "cancelled"] as const;
const PAYMENT_METHODS = ["cash", "card", "bank_transfer"] as const;

function randomOf<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!;
}

/**
 * Idempotent: only seeds when the users table is empty, so it's safe to run
 * on every container start without duplicating data.
 */
export async function seed(): Promise<void> {
  const countRows = await sql<{ count: string }[]>`SELECT count(*)::text FROM users`;
  if (Number(countRows[0]?.count ?? 0) > 0) {
    console.log("Seed skipped: data already present.");
    return;
  }

  console.log("Seeding default doctor user...");
  const passwordHash = await Bun.password.hash(DEFAULT_DOCTOR.password);
  await sql`
    INSERT INTO users (email, password_hash, full_name, role)
    VALUES (${DEFAULT_DOCTOR.email}, ${passwordHash}, ${DEFAULT_DOCTOR.fullName}, 'doctor')
  `;

  await sql`
    UPDATE settings SET
      clinic_name = 'CarePilot Clinic',
      doctor_name = ${DEFAULT_DOCTOR.fullName},
      specialty = 'General Practice',
      license_number = 'LIC-2024-0001',
      address = '12 El-Tahrir St, Cairo, Egypt',
      phone = '02-27921234',
      prescription_footer_text = 'This prescription is valid for 30 days from the date of issue.'
    WHERE id = 1
  `;

  console.log("Seeding patients...");
  const patientIds: number[] = [];
  for (const p of SAMPLE_PATIENTS) {
    const [row] = await sql<{ id: number }[]>`
      INSERT INTO patients (full_name, gender, date_of_birth, mobile, chronic_conditions)
      VALUES (${p.fullName}, ${p.gender}, ${p.dob}, ${p.mobile}, ${sql.array([...p.chronic], "text")})
      RETURNING id
    `;
    patientIds.push(row!.id);
  }

  console.log("Seeding appointments, prescriptions, and invoices...");
  const today = new Date();
  for (let dayOffset = -20; dayOffset <= 3; dayOffset++) {
    const date = new Date(today);
    date.setDate(date.getDate() + dayOffset);
    const dateStr = date.toISOString().slice(0, 10);
    const appointmentsToday = dayOffset <= 0 ? 1 + Math.floor(Math.random() * 3) : dayOffset === 1 ? 2 : 0;

    for (let i = 0; i < appointmentsToday; i++) {
      const patientId = randomOf(patientIds);
      const type = randomOf(APPOINTMENT_TYPES);
      const status = dayOffset < 0 ? randomOf(APPOINTMENT_STATUSES) : "booked";
      const hour = 9 + Math.floor(Math.random() * 8);
      const time = `${String(hour).padStart(2, "0")}:${randomOf(["00", "15", "30", "45"])}:00`;
      const price = 400;

      const [appointment] = await sql<{ id: number; appointment_no: string }[]>`
        INSERT INTO appointments (patient_id, appointment_date, appointment_time, type, price, status)
        VALUES (${patientId}, ${dateStr}, ${time}, ${type}, ${price}, ${status})
        RETURNING id, appointment_no
      `;

      if (status === "attended") {
        const paymentMethod = randomOf(PAYMENT_METHODS);
        const invoiceStatus = randomOf(["paid", "partial", "unpaid"] as const);
        const paidAmount = invoiceStatus === "paid" ? price : invoiceStatus === "partial" ? price / 2 : 0;

        await sql`
          INSERT INTO invoices (patient_id, appointment_id, invoice_date, service, amount, paid_amount, payment_method, status)
          VALUES (${patientId}, ${appointment!.id}, ${dateStr}, 'Consultation', ${price}, ${paidAmount}, ${paymentMethod}, ${invoiceStatus})
        `;

        if (Math.random() > 0.4) {
          const [prescription] = await sql<{ id: number }[]>`
            INSERT INTO prescriptions (patient_id, appointment_id, prescribed_date, general_instructions)
            VALUES (${patientId}, ${appointment!.id}, ${dateStr}, 'Drink plenty of water and rest.')
            RETURNING id
          `;

          await sql`
            INSERT INTO prescription_items (prescription_id, drug_name, dosage, frequency, duration, instructions, sort_order)
            VALUES
              (${prescription!.id}, 'Paracetamol', '500mg', 'three_times_daily', '5_days', 'after_meals', 0),
              (${prescription!.id}, 'Amoxicillin', '250mg', 'twice_daily', '1_week', 'with_meals', 1)
          `;
        }
      }
    }
  }

  console.log("Seed complete.");
}

if (import.meta.main) {
  seed()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error("Seed failed:", err);
      process.exit(1);
    });
}
