import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { Modal } from "../../components/ui/Modal";
import { Pagination } from "../../components/ui/Pagination";
import { Select } from "../../components/ui/Select";
import { TableContainer } from "../../components/ui/TableContainer";
import { formatDateShort } from "../../lib/formatters";
import { useAsync } from "../../lib/useAsync";
import { patientsApi, type Patient, type PatientInput } from "./api";
import { PatientFormModal } from "./components/PatientFormModal";

const PAGE_SIZE = 10;

export function PatientsListPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const [search, setSearch] = useState("");
  const [gender, setGender] = useState("");
  const [minAge, setMinAge] = useState("");
  const [maxAge, setMaxAge] = useState("");
  const [page, setPage] = useState(1);

  const [formOpen, setFormOpen] = useState(Boolean((location.state as { openCreate?: boolean } | null)?.openCreate));
  const [editing, setEditing] = useState<Patient | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Patient | null>(null);

  const patients = useAsync(
    () =>
      patientsApi.list({
        search: search || undefined,
        gender: gender || undefined,
        minAge: minAge ? Number(minAge) : undefined,
        maxAge: maxAge ? Number(maxAge) : undefined,
        page,
        pageSize: PAGE_SIZE,
      }),
    [search, gender, minAge, maxAge, page],
  );

  async function handleCreateOrUpdate(input: PatientInput) {
    if (editing) {
      await patientsApi.update(editing.id, input);
    } else {
      await patientsApi.create(input);
    }
    setEditing(null);
    patients.reload();
  }

  async function handleDelete() {
    if (!pendingDelete) return;
    await patientsApi.remove(pendingDelete.id);
    setPendingDelete(null);
    patients.reload();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-slate-900">{t("patients.title")}</h1>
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
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Input
            placeholder={t("patients.searchPlaceholder")}
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            className="lg:col-span-2"
          />
          <Select
            value={gender}
            onChange={(e) => {
              setPage(1);
              setGender(e.target.value);
            }}
          >
            <option value="">{t("patients.filterGender")}</option>
            <option value="male">{t("common.male")}</option>
            <option value="female">{t("common.female")}</option>
          </Select>
          <div className="flex gap-2">
            <Input
              type="number"
              placeholder={t("patients.minAge")}
              value={minAge}
              onChange={(e) => {
                setPage(1);
                setMinAge(e.target.value);
              }}
            />
            <Input
              type="number"
              placeholder={t("patients.maxAge")}
              value={maxAge}
              onChange={(e) => {
                setPage(1);
                setMaxAge(e.target.value);
              }}
            />
          </div>
        </div>
      </Card>

      <Card>
        {patients.data?.items.length === 0 ? (
          <p className="text-sm text-slate-500">{t("common.noResults")}</p>
        ) : (
          <>
            <TableContainer>
              <thead>
                <tr>
                  <th className="px-3 py-2 text-start font-medium text-slate-500">{t("patients.fileNo")}</th>
                  <th className="px-3 py-2 text-start font-medium text-slate-500">{t("patients.fullName")}</th>
                  <th className="px-3 py-2 text-start font-medium text-slate-500">{t("patients.ageGender")}</th>
                  <th className="px-3 py-2 text-start font-medium text-slate-500">{t("patients.mobile")}</th>
                  <th className="px-3 py-2 text-start font-medium text-slate-500">{t("patients.lastVisit")}</th>
                  <th className="px-3 py-2 text-start font-medium text-slate-500">{t("patients.totalVisits")}</th>
                  <th className="px-3 py-2 text-start font-medium text-slate-500">{t("common.actions")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {patients.data?.items.map((patient) => (
                  <tr key={patient.id}>
                    <td className="whitespace-nowrap px-3 py-2 font-medium text-slate-900">{patient.file_no}</td>
                    <td className="whitespace-nowrap px-3 py-2">
                      <Link to={`/patients/${patient.id}`} className="text-blue-600 hover:underline">
                        {patient.full_name}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-slate-600">
                      {t("patients.yearsOld", { age: patient.age })} · {t(`common.${patient.gender}`)}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-slate-600">{patient.mobile}</td>
                    <td className="whitespace-nowrap px-3 py-2 text-slate-600">
                      {patient.last_visit ? formatDateShort(patient.last_visit, i18n.language) : t("patients.neverVisited")}
                    </td>
                    <td className="whitespace-nowrap px-3 py-2 text-slate-600">{patient.total_visits}</td>
                    <td className="whitespace-nowrap px-3 py-2">
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          className="text-sm font-medium text-blue-600 hover:underline"
                          onClick={() => navigate(`/patients/${patient.id}`)}
                        >
                          {t("common.view")}
                        </button>
                        <button
                          type="button"
                          className="text-sm font-medium text-slate-600 hover:underline"
                          onClick={() => {
                            setEditing(patient);
                            setFormOpen(true);
                          }}
                        >
                          {t("common.edit")}
                        </button>
                        <button
                          type="button"
                          className="text-sm font-medium text-slate-600 hover:underline"
                          onClick={() =>
                            navigate("/appointments", { state: { openCreate: true, patientId: patient.id } })
                          }
                        >
                          {t("patients.newAppointment")}
                        </button>
                        <button
                          type="button"
                          className="text-sm font-medium text-red-600 hover:underline"
                          onClick={() => setPendingDelete(patient)}
                        >
                          {t("common.delete")}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </TableContainer>
            {patients.data && (
              <Pagination page={page} pageSize={PAGE_SIZE} total={patients.data.total} onPageChange={setPage} />
            )}
          </>
        )}
      </Card>

      <PatientFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSubmit={handleCreateOrUpdate}
        initial={editing}
      />

      <Modal
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        title={t("patients.confirmDeleteTitle")}
      >
        <p className="text-sm text-slate-600">{t("patients.confirmDeleteBody")}</p>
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
