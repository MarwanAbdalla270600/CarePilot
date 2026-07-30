import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { Modal } from "../../components/ui/Modal";
import { Pagination } from "../../components/ui/Pagination";
import { TableContainer } from "../../components/ui/TableContainer";
import { formatDateShort } from "../../lib/formatters";
import { useAsync } from "../../lib/useAsync";
import { prescriptionsApi, type PrescriptionInput, type PrescriptionListItem, type PrescriptionWithItems } from "./api";
import { PrescriptionFormModal } from "./components/PrescriptionFormModal";

const PAGE_SIZE = 10;

interface LocationState {
  openCreate?: boolean;
  patientId?: number;
  appointmentId?: number;
}

export function PrescriptionsListPage() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const locationState = location.state as LocationState | null;

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(Boolean(locationState?.openCreate));
  const [editing, setEditing] = useState<PrescriptionWithItems | null>(null);
  const [duplicateSource, setDuplicateSource] = useState<PrescriptionWithItems | null>(null);
  const [pendingDelete, setPendingDelete] = useState<PrescriptionListItem | null>(null);

  const prescriptions = useAsync(
    () => prescriptionsApi.list({ search: search || undefined, page, pageSize: PAGE_SIZE }),
    [search, page],
  );

  async function handleCreateOrUpdate(input: PrescriptionInput) {
    if (editing) {
      await prescriptionsApi.update(editing.id, input);
    } else {
      await prescriptionsApi.create(input);
    }
    setEditing(null);
    setDuplicateSource(null);
    prescriptions.reload();
  }

  async function handleDuplicate(id: number) {
    const source = await prescriptionsApi.getById(id);
    setEditing(null);
    setDuplicateSource(source);
    setFormOpen(true);
  }

  async function handleDelete() {
    if (!pendingDelete) return;
    await prescriptionsApi.remove(pendingDelete.id);
    setPendingDelete(null);
    prescriptions.reload();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-slate-900">{t("prescriptions.title")}</h1>
        <Button
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          {t("common.add")}
        </Button>
      </div>

      <Card>
        <Input
          placeholder={t("appointments.searchPlaceholder")}
          value={search}
          onChange={(e) => {
            setPage(1);
            setSearch(e.target.value);
          }}
        />
      </Card>

      <Card>
        {prescriptions.data?.items.length === 0 ? (
          <p className="text-sm text-slate-500">{t("common.noResults")}</p>
        ) : (
          <>
            <TableContainer>
              <thead>
                <tr>
                  <th className="px-3 py-2 text-start font-medium text-slate-500">{t("prescriptions.no")}</th>
                  <th className="px-3 py-2 text-start font-medium text-slate-500">{t("dashboard.patientName")}</th>
                  <th className="px-3 py-2 text-start font-medium text-slate-500">{t("prescriptions.date")}</th>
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
                    <td className="whitespace-nowrap px-3 py-2">
                      <Link to={`/patients/${rx.patient_id}`} className="text-blue-600 hover:underline">
                        {rx.patient_full_name}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-slate-600">
                      {formatDateShort(rx.prescribed_date, i18n.language)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-slate-600">{rx.medications_count}</td>
                    <td className="whitespace-nowrap px-3 py-2">
                      <div className="flex flex-wrap gap-2">
                        <Link
                          to={`/prescriptions/${rx.id}/print`}
                          className="text-sm font-medium text-blue-600 hover:underline"
                        >
                          {t("common.view")}
                        </Link>
                        <Link
                          to={`/prescriptions/${rx.id}/print?autoprint=1`}
                          className="text-sm font-medium text-slate-600 hover:underline"
                        >
                          {t("common.print")}
                        </Link>
                        <button
                          type="button"
                          className="text-sm font-medium text-slate-600 hover:underline"
                          onClick={() => handleDuplicate(rx.id)}
                        >
                          {t("common.duplicate")}
                        </button>
                        <button
                          type="button"
                          className="text-sm font-medium text-red-600 hover:underline"
                          onClick={() => setPendingDelete(rx)}
                        >
                          {t("common.delete")}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </TableContainer>
            {prescriptions.data && (
              <Pagination page={page} pageSize={PAGE_SIZE} total={prescriptions.data.total} onPageChange={setPage} />
            )}
          </>
        )}
      </Card>

      <PrescriptionFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
          setDuplicateSource(null);
        }}
        onSubmit={handleCreateOrUpdate}
        initial={editing}
        duplicateFrom={duplicateSource}
        defaultPatientId={locationState?.patientId}
        defaultAppointmentId={locationState?.appointmentId}
      />

      <Modal
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        title={t("prescriptions.confirmDeleteTitle")}
      >
        <p className="text-sm text-slate-600">{t("prescriptions.confirmDeleteBody")}</p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setPendingDelete(null)}>
            {t("common.cancel")}
          </Button>
          <Button variant="danger" onClick={handleDelete}>
            {t("common.delete")}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
