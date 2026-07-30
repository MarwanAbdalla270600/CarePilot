import { useEffect, useState, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { Select } from "../../../components/ui/Select";
import { patientsApi, type PatientListItem } from "../../patients/api";
import type { Invoice, InvoiceInput } from "../api";

const PAYMENT_METHODS = ["cash", "card", "bank_transfer"] as const;

interface InvoiceFormModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (input: InvoiceInput) => Promise<void>;
  initial?: Invoice | null;
  defaultPatientId?: number;
}

export function InvoiceFormModal({ open, onClose, onSubmit, initial, defaultPatientId }: InvoiceFormModalProps) {
  const { t } = useTranslation();
  const [patients, setPatients] = useState<PatientListItem[]>([]);
  const [patientId, setPatientId] = useState("");
  const [invoiceDate, setInvoiceDate] = useState("");
  const [service, setService] = useState("");
  const [amount, setAmount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<(typeof PAYMENT_METHODS)[number]>("cash");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    patientsApi.list({ pageSize: 200 }).then((res) => setPatients(res.items));
  }, [open]);

  useEffect(() => {
    if (!open) return;
    setPatientId(initial ? String(initial.patient_id) : defaultPatientId ? String(defaultPatientId) : "");
    setInvoiceDate(initial?.invoice_date ?? new Date().toISOString().slice(0, 10));
    setService(initial?.service ?? "Consultation");
    setAmount(initial?.amount ?? "400");
    setPaymentMethod((initial?.payment_method as (typeof PAYMENT_METHODS)[number]) ?? "cash");
    setError(null);
  }, [open, initial, defaultPatientId]);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        patientId: Number(patientId),
        invoiceDate,
        service,
        amount: Number(amount),
        paymentMethod,
      });
      onClose();
    } catch {
      setError(t("common.somethingWentWrong"));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title={initial ? t("payments.editInvoice") : t("payments.newInvoice")}>
      <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
        <Select
          id="invoice-patient"
          label={t("payments.patient")}
          value={patientId}
          onChange={(e) => setPatientId(e.target.value)}
          required
        >
          <option value="" disabled>
            {t("payments.selectPatient")}
          </option>
          {patients.map((p) => (
            <option key={p.id} value={p.id}>
              {p.full_name} ({p.file_no})
            </option>
          ))}
        </Select>
        <div className="grid grid-cols-2 gap-4">
          <Input
            id="invoice-date"
            type="date"
            label={t("payments.date")}
            value={invoiceDate}
            onChange={(e) => setInvoiceDate(e.target.value)}
            required
          />
          <Input
            id="invoice-amount"
            type="number"
            label={t("payments.amount")}
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
          />
        </div>
        <Input
          id="invoice-service"
          label={t("payments.service")}
          value={service}
          onChange={(e) => setService(e.target.value)}
          required
        />
        <Select
          id="invoice-method"
          label={t("payments.paymentMethod")}
          value={paymentMethod}
          onChange={(e) => setPaymentMethod(e.target.value as (typeof PAYMENT_METHODS)[number])}
        >
          {PAYMENT_METHODS.map((method) => (
            <option key={method} value={method}>
              {t(`payments.methodOptions.${method}`)}
            </option>
          ))}
        </Select>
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
