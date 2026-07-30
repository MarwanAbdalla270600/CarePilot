import { useEffect, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { Select } from "../../../components/ui/Select";
import { Textarea } from "../../../components/ui/Textarea";
import { patientsApi, type PatientListItem } from "../../patients/api";
import type { PrescriptionInput, PrescriptionItemInput, PrescriptionWithItems } from "../api";

const FREQUENCIES = ["once_daily", "twice_daily", "three_times_daily"] as const;
const DURATIONS = ["5_days", "1_week", "2_weeks", "1_month"] as const;
const MEAL_INSTRUCTIONS = ["before_meals", "after_meals", "with_meals"] as const;

const COMMON_DRUGS = [
  "Paracetamol",
  "Ibuprofen",
  "Amoxicillin",
  "Azithromycin",
  "Omeprazole",
  "Metformin",
  "Amlodipine",
  "Atorvastatin",
  "Cetirizine",
  "Vitamin C",
  "Vitamin D3",
  "Losartan",
  "Salbutamol",
  "Diclofenac",
];

function emptyItem(): PrescriptionItemInput {
  return { drugName: "", dosage: "", frequency: "once_daily", duration: "5_days", instructions: "after_meals" };
}

interface PrescriptionFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: PrescriptionInput) => Promise<void>;
  initial?: PrescriptionWithItems | null;
  /** Pre-fills patient/items/instructions from an existing prescription without entering edit
   * mode — used by the "Duplicate" action, which always creates a new record. */
  duplicateFrom?: PrescriptionWithItems | null;
  defaultPatientId?: number;
  defaultAppointmentId?: number;
}

export function PrescriptionFormModal({
  open,
  onClose,
  onSubmit,
  initial,
  duplicateFrom,
  defaultPatientId,
  defaultAppointmentId,
}: PrescriptionFormModalProps) {
  const { t } = useTranslation();
  const [patients, setPatients] = useState<PatientListItem[]>([]);
  const [patientId, setPatientId] = useState("");
  const [prescribedDate, setPrescribedDate] = useState("");
  const [generalInstructions, setGeneralInstructions] = useState("");
  const [items, setItems] = useState<PrescriptionItemInput[]>([emptyItem()]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    patientsApi.list({ pageSize: 200 }).then((res) => setPatients(res.items));
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const source = initial ?? duplicateFrom;
    setPatientId(source ? String(source.patient_id) : defaultPatientId ? String(defaultPatientId) : "");
    setPrescribedDate(initial?.prescribed_date ?? new Date().toISOString().slice(0, 10));
    setGeneralInstructions(source?.general_instructions ?? "");
    setItems(
      source
        ? source.items.map((item) => ({
            drugName: item.drug_name,
            dosage: item.dosage,
            frequency: item.frequency,
            duration: item.duration,
            instructions: item.instructions,
          }))
        : [emptyItem()],
    );
    setError(null);
  }, [open, initial, duplicateFrom, defaultPatientId]);

  function updateItem(index: number, patch: Partial<PrescriptionItemInput>) {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        patientId: Number(patientId),
        appointmentId: initial?.appointment_id ?? defaultAppointmentId,
        prescribedDate,
        generalInstructions,
        items,
      });
      onClose();
    } catch {
      setError(t("common.somethingWentWrong"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      widthClassName="max-w-2xl"
      title={initial ? t("prescriptions.editPrescription") : t("prescriptions.newPrescription")}
    >
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Select
            id="rx-patient"
            label={t("prescriptions.patient")}
            value={patientId}
            onChange={(e) => setPatientId(e.target.value)}
            required
          >
            <option value="" disabled>
              {t("prescriptions.selectPatient")}
            </option>
            {patients.map((p) => (
              <option key={p.id} value={p.id}>
                {p.full_name} ({p.file_no})
              </option>
            ))}
          </Select>
          <Input
            id="rx-date"
            type="date"
            label={t("prescriptions.date")}
            value={prescribedDate}
            onChange={(e) => setPrescribedDate(e.target.value)}
            required
          />
        </div>

        <div>
          <p className="mb-2 text-sm font-medium text-slate-700">{t("prescriptions.medications")}</p>
          <datalist id="drug-name-options">
            {COMMON_DRUGS.map((drug) => (
              <option key={drug} value={drug} />
            ))}
          </datalist>
          <div className="flex flex-col gap-3">
            {items.map((item, index) => (
              <div key={index} className="grid grid-cols-1 gap-2 rounded-md border border-slate-200 p-3 sm:grid-cols-5">
                <input
                  list="drug-name-options"
                  placeholder={t("prescriptions.drugName")}
                  value={item.drugName}
                  onChange={(e) => updateItem(index, { drugName: e.target.value })}
                  className="min-h-10 rounded-md border-0 px-3 py-2 text-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-blue-600 sm:col-span-2"
                  required
                />
                <input
                  placeholder={t("prescriptions.dosage")}
                  value={item.dosage}
                  onChange={(e) => updateItem(index, { dosage: e.target.value })}
                  className="min-h-10 rounded-md border-0 px-3 py-2 text-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-blue-600"
                  required
                />
                <select
                  value={item.frequency}
                  onChange={(e) => updateItem(index, { frequency: e.target.value })}
                  className="min-h-10 rounded-md border-0 px-2 py-2 text-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-blue-600"
                >
                  {FREQUENCIES.map((f) => (
                    <option key={f} value={f}>
                      {t(`prescriptions.frequencyOptions.${f}`)}
                    </option>
                  ))}
                </select>
                <select
                  value={item.duration}
                  onChange={(e) => updateItem(index, { duration: e.target.value })}
                  className="min-h-10 rounded-md border-0 px-2 py-2 text-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-blue-600"
                >
                  {DURATIONS.map((d) => (
                    <option key={d} value={d}>
                      {t(`prescriptions.durationOptions.${d}`)}
                    </option>
                  ))}
                </select>
                <select
                  value={item.instructions}
                  onChange={(e) => updateItem(index, { instructions: e.target.value })}
                  className="min-h-10 rounded-md border-0 px-2 py-2 text-sm ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-blue-600 sm:col-span-2"
                >
                  {MEAL_INSTRUCTIONS.map((option) => (
                    <option key={option} value={option}>
                      {t(`prescriptions.instructionOptions.${option}`)}
                    </option>
                  ))}
                </select>
                {items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setItems((prev) => prev.filter((_, i) => i !== index))}
                    className="text-start text-sm font-medium text-red-600 hover:underline sm:col-span-2"
                  >
                    {t("prescriptions.removeMedication")}
                  </button>
                )}
              </div>
            ))}
          </div>
          <Button
            type="button"
            variant="secondary"
            className="mt-3"
            onClick={() => setItems((prev) => [...prev, emptyItem()])}
          >
            {t("prescriptions.addMedication")}
          </Button>
        </div>

        <Textarea
          id="rx-general-instructions"
          label={t("prescriptions.generalInstructions")}
          value={generalInstructions}
          onChange={(e) => setGeneralInstructions(e.target.value)}
          rows={2}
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
