import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { TableContainer } from "../../components/ui/TableContainer";
import { UsersIcon } from "../../components/ui/icons";
import { cn } from "../../components/ui/cn";
import { formatCurrency, formatDateShort } from "../../lib/formatters";
import { useAsync } from "../../lib/useAsync";
import { appointmentsApi } from "../appointments/api";
import { invoicesApi } from "../payments/api";
import { prescriptionsApi } from "../prescriptions/api";
import { patientsApi, type PatientInput } from "./api";
import { PatientFormModal } from "./components/PatientFormModal";

type TabKey = "personal" | "medical" | "prescriptions" | "payments" | "notes";

export function PatientProfilePage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { id } = useParams();
  const patientId = Number(id);
  const [tab, setTab] = useState<TabKey>("personal");
  const [editOpen, setEditOpen] = useState(false);

  const patient = useAsync(() => patientsApi.getById(patientId), [patientId]);
  const appointments = useAsync(
    () => appointmentsApi.list({ patientId, pageSize: 50 }),
    [patientId, tab === "medical"],
  );
  const prescriptions = useAsync(
    () => prescriptionsApi.list({ patientId, pageSize: 50 }),
    [patientId, tab === "prescriptions"],
  );
  const invoices = useAsync(() => invoicesApi.list({ patientId, pageSize: 50 }), [patientId, tab === "payments"]);

  async function handleUpdate(input: PatientInput) {
    await patientsApi.update(patientId, input);
    patient.reload();
  }

  if (patient.loading || !patient.data) {
    return <p className="text-sm text-slate-500">{t("common.loading")}</p>;
  }

  const p = patient.data;

  const tabs: { key: TabKey; label: string }[] = [
    { key: "personal", label: t("patients.tabPersonalInfo") },
    { key: "medical", label: t("patients.tabMedicalHistory") },
    { key: "prescriptions", label: t("patients.tabPrescriptions") },
    { key: "payments", label: t("patients.tabPayments") },
    { key: "notes", label: t("patients.tabNotes") },
  ];

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blue-50 text-blue-600">
              <UsersIcon className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-slate-900">{p.full_name}</h1>
              <p className="text-sm text-slate-500">
                {t("patients.yearsOld", { age: p.age })} · {t(`common.${p.gender}`)} · {p.mobile} ·{" "}
                {p.file_no}
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {p.chronic_conditions.length === 0 ? (
                  <span className="text-xs text-slate-400">{t("patients.noChronicConditions")}</span>
                ) : (
                  p.chronic_conditions.map((condition) => (
                    <Badge key={condition} className="bg-amber-50 text-amber-700 ring-1 ring-inset ring-amber-600/20">
                      {condition}
                    </Badge>
                  ))
                )}
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={() => setEditOpen(true)}>
              {t("common.edit")}
            </Button>
            <Button onClick={() => navigate("/appointments", { state: { openCreate: true, patientId: p.id } })}>
              {t("patients.newAppointment")}
            </Button>
          </div>
        </div>
      </Card>

      <div className="flex gap-1 overflow-x-auto border-b border-slate-200">
        {tabs.map(({ key, label }) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={cn(
              "whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-medium",
              tab === key ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-700",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "personal" && (
        <Card>
          <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-slate-500">{t("patients.fileNo")}</dt>
              <dd className="text-sm font-medium text-slate-900">{p.file_no}</dd>
            </div>
            <div>
              <dt className="text-sm text-slate-500">{t("patients.fullName")}</dt>
              <dd className="text-sm font-medium text-slate-900">{p.full_name}</dd>
            </div>
            <div>
              <dt className="text-sm text-slate-500">{t("patients.dateOfBirth")}</dt>
              <dd className="text-sm font-medium text-slate-900">{formatDateShort(p.date_of_birth, i18n.language)}</dd>
            </div>
            <div>
              <dt className="text-sm text-slate-500">{t("patients.mobile")}</dt>
              <dd className="text-sm font-medium text-slate-900">{p.mobile}</dd>
            </div>
          </dl>
        </Card>
      )}

      {tab === "medical" && (
        <Card>
          {appointments.data?.items.length === 0 ? (
            <p className="text-sm text-slate-500">{t("common.noResults")}</p>
          ) : (
            <TableContainer>
              <thead>
                <tr>
                  <th className="px-3 py-2 text-start font-medium text-slate-500">{t("dashboard.time")}</th>
                  <th className="px-3 py-2 text-start font-medium text-slate-500">{t("dashboard.type")}</th>
                  <th className="px-3 py-2 text-start font-medium text-slate-500">{t("dashboard.status")}</th>
                  <th className="px-3 py-2 text-start font-medium text-slate-500">{t("patients.notes")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {appointments.data?.items.map((appt) => (
                  <tr key={appt.id}>
                    <td className="whitespace-nowrap px-3 py-2 text-slate-900">
                      {formatDateShort(appt.appointment_date, i18n.language)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-slate-600">
                      {t(`appointments.type.${appt.type}`)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2">
                      <StatusBadge status={appt.status} kind="appointment" />
                    </td>
                    <td className="px-3 py-2 text-slate-600">{appt.notes || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </TableContainer>
          )}
        </Card>
      )}

      {tab === "prescriptions" && (
        <Card>
          {prescriptions.data?.items.length === 0 ? (
            <p className="text-sm text-slate-500">{t("common.noResults")}</p>
          ) : (
            <TableContainer>
              <thead>
                <tr>
                  <th className="px-3 py-2 text-start font-medium text-slate-500">{t("prescriptions.no")}</th>
                  <th className="px-3 py-2 text-start font-medium text-slate-500">{t("dashboard.time")}</th>
                  <th className="px-3 py-2 text-start font-medium text-slate-500">
                    {t("prescriptions.medicationsCount")}
                  </th>
                  <th className="px-3 py-2 text-start font-medium text-slate-500">{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {prescriptions.data?.items.map((rx) => (
                  <tr key={rx.id}>
                    <td className="whitespace-nowrap px-3 py-2 font-medium text-slate-900">{rx.prescription_no}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-slate-600">
                      {formatDateShort(rx.prescribed_date, i18n.language)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-slate-600">{rx.medications_count}</td>
                    <td className="whitespace-nowrap px-3 py-2">
                      <Link to={`/prescriptions/${rx.id}/print`} className="text-sm font-medium text-blue-600 hover:underline">
                        {t("common.view")}
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </TableContainer>
          )}
        </Card>
      )}

      {tab === "payments" && (
        <Card>
          {invoices.data?.items.length === 0 ? (
            <p className="text-sm text-slate-500">{t("common.noResults")}</p>
          ) : (
            <TableContainer>
              <thead>
                <tr>
                  <th className="px-3 py-2 text-start font-medium text-slate-500">{t("payments.invoiceNo")}</th>
                  <th className="px-3 py-2 text-start font-medium text-slate-500">{t("dashboard.time")}</th>
                  <th className="px-3 py-2 text-start font-medium text-slate-500">{t("payments.amount")}</th>
                  <th className="px-3 py-2 text-start font-medium text-slate-500">{t("dashboard.status")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {invoices.data?.items.map((inv) => (
                  <tr key={inv.id}>
                    <td className="whitespace-nowrap px-3 py-2 font-medium text-slate-900">{inv.invoice_no}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-slate-600">
                      {formatDateShort(inv.invoice_date, i18n.language)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-slate-600">
                      {formatCurrency(Number(inv.amount), i18n.language)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2">
                      <StatusBadge status={inv.status} kind="invoice" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </TableContainer>
          )}
        </Card>
      )}

      {tab === "notes" && (
        <Card>
          <p className="whitespace-pre-wrap text-sm text-slate-700">{p.notes || t("patients.noNotes")}</p>
        </Card>
      )}

      <PatientFormModal open={editOpen} onClose={() => setEditOpen(false)} onSubmit={handleUpdate} initial={p} />
    </div>
  );
}
