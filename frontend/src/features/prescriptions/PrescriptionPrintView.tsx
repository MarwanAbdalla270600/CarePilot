import { useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { Button } from "../../components/ui/Button";
import { formatDateShort } from "../../lib/formatters";
import { useAsync } from "../../lib/useAsync";
import { patientsApi } from "../patients/api";
import { settingsApi } from "../settings/api";
import { prescriptionsApi } from "./api";

export function PrescriptionPrintView() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const prescriptionId = Number(id);

  const prescription = useAsync(() => prescriptionsApi.getById(prescriptionId), [prescriptionId]);
  const patient = useAsync(
    () => (prescription.data ? patientsApi.getById(prescription.data.patient_id) : Promise.resolve(null)),
    [prescription.data?.patient_id],
  );
  const settings = useAsync(() => settingsApi.get(), []);

  const ready = Boolean(prescription.data && patient.data && settings.data);

  useEffect(() => {
    if (ready && searchParams.get("autoprint") === "1") {
      const timer = setTimeout(() => window.print(), 300);
      return () => clearTimeout(timer);
    }
  }, [ready, searchParams]);

  if (!ready) {
    return <div className="p-8 text-center text-slate-500">{t("common.loading")}</div>;
  }

  const rx = prescription.data!;
  const p = patient.data!;
  const s = settings.data!;

  return (
    <div className="mx-auto max-w-3xl p-6 sm:p-10">
      <div className="no-print mb-6 flex justify-end gap-3">
        <Button variant="secondary" onClick={() => navigate(-1)}>
          {t("common.back")}
        </Button>
        <Button onClick={() => window.print()}>{t("common.print")}</Button>
      </div>

      <header className="mb-8 flex items-start justify-between border-b border-slate-300 pb-6">
        <div className="flex items-center gap-4">
          {s.logo_url && <img src={s.logo_url} alt="" className="h-16 w-16 rounded object-contain" />}
          <div>
            <h1 className="text-xl font-bold text-slate-900">{s.clinic_name}</h1>
            <p className="text-sm text-slate-600">{s.doctor_name}</p>
            {s.specialty && <p className="text-sm text-slate-500">{s.specialty}</p>}
            {s.license_number && <p className="text-xs text-slate-400">{s.license_number}</p>}
          </div>
        </div>
        <div className="text-end text-sm text-slate-500">
          {s.address && <p>{s.address}</p>}
          {s.phone && <p>{s.phone}</p>}
        </div>
      </header>

      <div className="mb-8 grid grid-cols-3 gap-4 text-sm">
        <div>
          <p className="text-slate-500">{t("prescriptions.print.patientName")}</p>
          <p className="font-medium text-slate-900">{p.full_name}</p>
        </div>
        <div>
          <p className="text-slate-500">{t("prescriptions.print.age")}</p>
          <p className="font-medium text-slate-900">{t("patients.yearsOld", { age: p.age })}</p>
        </div>
        <div>
          <p className="text-slate-500">{t("prescriptions.print.date")}</p>
          <p className="font-medium text-slate-900">{formatDateShort(rx.prescribed_date, i18n.language)}</p>
        </div>
      </div>

      <section className="mb-8">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
          {t("prescriptions.print.medications")}
        </h2>
        <ol className="flex flex-col gap-3">
          {rx.items.map((item, index) => (
            <li key={item.id} className="flex gap-3 border-b border-dashed border-slate-200 pb-3">
              <span className="font-semibold text-slate-400">{index + 1}.</span>
              <div>
                <p className="font-medium text-slate-900">
                  {item.drug_name} — {item.dosage}
                </p>
                <p className="text-sm text-slate-600">
                  {t(`prescriptions.frequencyOptions.${item.frequency}`)} ·{" "}
                  {t(`prescriptions.durationOptions.${item.duration}`)} ·{" "}
                  {t(`prescriptions.instructionOptions.${item.instructions}`)}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      {rx.general_instructions && (
        <section className="mb-8">
          <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">
            {t("prescriptions.print.generalInstructions")}
          </h2>
          <p className="text-sm text-slate-700">{rx.general_instructions}</p>
        </section>
      )}

      <footer className="mt-16 flex items-end justify-between">
        <div>
          {s.prescription_footer_text && <p className="max-w-sm text-xs text-slate-400">{s.prescription_footer_text}</p>}
        </div>
        <div className="text-center">
          <p className="mb-8 text-sm font-medium text-slate-900">{s.doctor_name}</p>
          <div className="w-48 border-t border-slate-400 pt-1 text-xs text-slate-500">
            {t("prescriptions.print.doctorSignature")}
          </div>
        </div>
      </footer>
    </div>
  );
}
