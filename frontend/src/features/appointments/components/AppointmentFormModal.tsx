import { useEffect, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { Select } from "../../../components/ui/Select";
import { patientsApi, type PatientListItem } from "../../patients/api";
import type { Appointment, AppointmentInput } from "../api";

interface AppointmentFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: AppointmentInput) => Promise<void>;
  initial?: Appointment | null;
  defaultPatientId?: number;
}

const APPOINTMENT_TYPES = ["new_visit", "follow_up", "consultation"] as const;
const APPOINTMENT_STATUSES = ["booked", "attended", "no_show", "cancelled"] as const;

export function AppointmentFormModal({
  open,
  onClose,
  onSubmit,
  initial,
  defaultPatientId,
}: AppointmentFormModalProps) {
  const { t } = useTranslation();
  const [patients, setPatients] = useState<PatientListItem[]>([]);
  const [patientId, setPatientId] = useState<string>("");
  const [appointmentDate, setAppointmentDate] = useState("");
  const [appointmentTime, setAppointmentTime] = useState("");
  const [type, setType] = useState<(typeof APPOINTMENT_TYPES)[number]>("new_visit");
  const [status, setStatus] = useState<(typeof APPOINTMENT_STATUSES)[number]>("booked");
  const [price, setPrice] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    patientsApi.list({ pageSize: 200 }).then((res) => setPatients(res.items));
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setPatientId(initial ? String(initial.patient_id) : defaultPatientId ? String(defaultPatientId) : "");
    setAppointmentDate(initial?.appointment_date ?? "");
    setAppointmentTime(initial?.appointment_time.slice(0, 5) ?? "");
    setType((initial?.type as (typeof APPOINTMENT_TYPES)[number]) ?? "new_visit");
    setStatus((initial?.status as (typeof APPOINTMENT_STATUSES)[number]) ?? "booked");
    setPrice(initial?.price ?? "");
    setNotes(initial?.notes ?? "");
    setError(null);
  }, [open, initial, defaultPatientId]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        patientId: Number(patientId),
        appointmentDate,
        appointmentTime,
        type,
        status: initial ? status : undefined,
        price: price ? Number(price) : undefined,
        notes,
      });
      onClose();
    } catch {
      setError(t("common.somethingWentWrong"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={initial ? t("appointments.editAppointment") : t("appointments.newAppointment")}>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <Select
          id="appointment-patient"
          label={t("appointments.patient")}
          value={patientId}
          onChange={(e) => setPatientId(e.target.value)}
          required
        >
          <option value="" disabled>
            {t("appointments.selectPatient")}
          </option>
          {patients.map((p) => (
            <option key={p.id} value={p.id}>
              {p.full_name} ({p.file_no})
            </option>
          ))}
        </Select>
        <div className="grid grid-cols-2 gap-4">
          <Input
            id="appointment-date"
            type="date"
            label={t("appointments.date")}
            value={appointmentDate}
            onChange={(e) => setAppointmentDate(e.target.value)}
            required
          />
          <Input
            id="appointment-time"
            type="time"
            label={t("appointments.time")}
            value={appointmentTime}
            onChange={(e) => setAppointmentTime(e.target.value)}
            required
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Select
            id="appointment-type"
            label={t("dashboard.type")}
            value={type}
            onChange={(e) => setType(e.target.value as (typeof APPOINTMENT_TYPES)[number])}
          >
            {APPOINTMENT_TYPES.map((value) => (
              <option key={value} value={value}>
                {t(`appointments.type.${value}`)}
              </option>
            ))}
          </Select>
          <Input
            id="appointment-price"
            type="number"
            label={t("appointments.price")}
            placeholder="400"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </div>
        {initial && (
          <Select
            id="appointment-status"
            label={t("dashboard.status")}
            value={status}
            onChange={(e) => setStatus(e.target.value as (typeof APPOINTMENT_STATUSES)[number])}
          >
            {APPOINTMENT_STATUSES.map((value) => (
              <option key={value} value={value}>
                {t(`appointments.status.${value}`)}
              </option>
            ))}
          </Select>
        )}
        <Input
          id="appointment-notes"
          label={t("patients.notes")}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" disabled={submitting || !patientId}>
            {t("common.save")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
