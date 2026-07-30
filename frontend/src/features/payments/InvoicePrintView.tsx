import { useTranslation } from "react-i18next";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "../../components/ui/Button";
import { cn } from "../../components/ui/cn";
import { formatCurrency, formatDateShort } from "../../lib/formatters";
import { useAsync } from "../../lib/useAsync";
import { patientsApi } from "../patients/api";
import { settingsApi } from "../settings/api";
import { invoicesApi } from "./api";

const STAMP_STYLES: Record<string, string> = {
  paid: "border-green-600 text-green-600",
  partial: "border-amber-600 text-amber-600",
  unpaid: "border-red-600 text-red-600",
};

const STAMP_KEYS: Record<string, string> = {
  paid: "payments.print.paidStamp",
  partial: "payments.print.partialStamp",
  unpaid: "payments.print.unpaidStamp",
};

export function InvoicePrintView() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const invoiceId = Number(id);

  const invoice = useAsync(() => invoicesApi.getById(invoiceId), [invoiceId]);
  const patient = useAsync(
    () => (invoice.data ? patientsApi.getById(invoice.data.patient_id) : Promise.resolve(null)),
    [invoice.data?.patient_id],
  );
  const settings = useAsync(() => settingsApi.get(), []);

  if (!invoice.data || !patient.data || !settings.data) {
    return <div className="p-8 text-center text-slate-500">{t("common.loading")}</div>;
  }

  const inv = invoice.data;
  const p = patient.data;
  const s = settings.data;

  return (
    <div className="mx-auto max-w-3xl p-6 sm:p-10">
      <div className="no-print mb-6 flex justify-end gap-3">
        <Button variant="secondary" onClick={() => navigate(-1)}>
          {t("common.back")}
        </Button>
        <Button onClick={() => window.print()}>{t("common.print")}</Button>
      </div>

      <div className="relative overflow-hidden rounded-lg border border-slate-200 p-8">
        <div
          className={cn(
            "pointer-events-none absolute end-8 top-36 -rotate-12 rounded-md border-4 px-6 py-2 text-3xl font-extrabold uppercase opacity-80",
            STAMP_STYLES[inv.status],
          )}
        >
          {t(STAMP_KEYS[inv.status] ?? "payments.print.unpaidStamp")}
        </div>

        <header className="mb-8 flex items-start justify-between border-b border-slate-300 pb-6">
          <div>
            <h1 className="text-xl font-bold text-slate-900">{s.clinic_name}</h1>
            <p className="text-sm text-slate-600">{s.doctor_name}</p>
            {s.address && <p className="text-sm text-slate-500">{s.address}</p>}
            {s.phone && <p className="text-sm text-slate-500">{s.phone}</p>}
          </div>
          <div className="text-end">
            <h2 className="text-lg font-semibold text-slate-900">{t("payments.print.invoiceTitle")}</h2>
            <p className="text-sm text-slate-500">{inv.invoice_no}</p>
            <p className="text-sm text-slate-500">{formatDateShort(inv.invoice_date, i18n.language)}</p>
          </div>
        </header>

        <section className="mb-8">
          <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
            {t("payments.print.billTo")}
          </h3>
          <p className="font-medium text-slate-900">{p.full_name}</p>
          <p className="text-sm text-slate-500">
            {p.file_no} · {p.mobile}
          </p>
        </section>

        <table className="mb-8 w-full text-sm">
          <thead>
            <tr className="border-b border-slate-300 text-start text-slate-500">
              <th className="py-2 text-start font-medium">{t("payments.print.service")}</th>
              <th className="py-2 text-start font-medium">{t("payments.print.paymentMethod")}</th>
              <th className="py-2 text-end font-medium">{t("payments.print.amount")}</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-slate-100">
              <td className="py-3 text-slate-900">{inv.service}</td>
              <td className="py-3 text-slate-600">{t(`payments.methodOptions.${inv.payment_method}`)}</td>
              <td className="py-3 text-end font-medium text-slate-900">
                {formatCurrency(Number(inv.amount), i18n.language)}
              </td>
            </tr>
          </tbody>
        </table>

        <div className="flex justify-end">
          <p className="text-lg font-semibold text-slate-900">
            {t("payments.amount")}: {formatCurrency(Number(inv.amount), i18n.language)}
          </p>
        </div>
      </div>
    </div>
  );
}
