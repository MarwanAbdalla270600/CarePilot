import { useEffect, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { Select } from "../../../components/ui/Select";
import { Textarea } from "../../../components/ui/Textarea";
import type { Patient, PatientInput } from "../api";

interface PatientFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: PatientInput) => Promise<void>;
  initial?: Patient | null;
}

export function PatientFormModal({ open, onClose, onSubmit, initial }: PatientFormModalProps) {
  const { t } = useTranslation();
  const [fullName, setFullName] = useState("");
  const [gender, setGender] = useState("male");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [mobile, setMobile] = useState("");
  const [chronicConditions, setChronicConditions] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setFullName(initial?.full_name ?? "");
    setGender(initial?.gender ?? "male");
    setDateOfBirth(initial?.date_of_birth ?? "");
    setMobile(initial?.mobile ?? "");
    setChronicConditions(initial?.chronic_conditions.join(", ") ?? "");
    setNotes(initial?.notes ?? "");
    setError(null);
  }, [open, initial]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        fullName,
        gender,
        dateOfBirth,
        mobile,
        chronicConditions: chronicConditions
          .split(",")
          .map((c) => c.trim())
          .filter(Boolean),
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
    <Modal open={open} onClose={onClose} title={initial ? t("patients.editPatient") : t("patients.newPatient")}>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <Input
          id="patient-full-name"
          label={t("patients.fullName")}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          required
        />
        <div className="grid grid-cols-2 gap-4">
          <Select
            id="patient-gender"
            label={t("patients.filterGender")}
            value={gender}
            onChange={(e) => setGender(e.target.value)}
          >
            <option value="male">{t("common.male")}</option>
            <option value="female">{t("common.female")}</option>
          </Select>
          <Input
            id="patient-dob"
            label={t("patients.dateOfBirth")}
            type="date"
            value={dateOfBirth}
            onChange={(e) => setDateOfBirth(e.target.value)}
            required
          />
        </div>
        <Input
          id="patient-mobile"
          label={t("patients.mobile")}
          value={mobile}
          onChange={(e) => setMobile(e.target.value)}
          required
        />
        <Input
          id="patient-chronic"
          label={t("patients.chronicConditions")}
          value={chronicConditions}
          onChange={(e) => setChronicConditions(e.target.value)}
        />
        <Textarea
          id="patient-notes"
          label={t("patients.notes")}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={3}
        />
        {error && <p className="text-sm text-red-600">{error}</p>}
        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="secondary" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" disabled={submitting}>
            {t("common.save")}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
