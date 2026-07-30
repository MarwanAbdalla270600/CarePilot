import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { Modal } from "../../components/ui/Modal";
import { Pagination } from "../../components/ui/Pagination";
import { Select } from "../../components/ui/Select";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { TableContainer } from "../../components/ui/TableContainer";
import { ChevronIcon } from "../../components/ui/icons";
import { cn } from "../../components/ui/cn";
import { formatCurrency, formatDateShort, formatTime } from "../../lib/formatters";
import { useAsync } from "../../lib/useAsync";
import { appointmentsApi, type Appointment, type AppointmentInput } from "./api";
import { AppointmentFormModal } from "./components/AppointmentFormModal";
import { WeeklyCalendarView } from "./components/WeeklyCalendarView";

const PAGE_SIZE = 10;
const STATUSES = ["booked", "attended", "no_show", "cancelled"] as const;

function startOfWeek(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - d.getDay());
  return d;
}

function toDateKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

interface LocationState {
  openCreate?: boolean;
  patientId?: number;
}

export function AppointmentsListPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const locationState = location.state as LocationState | null;

  const [view, setView] = useState<"list" | "calendar">("list");
  const [search, setSearch] = useState("");
  const [date, setDate] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [weekAnchor, setWeekAnchor] = useState(() => startOfWeek(new Date()));

  const [formOpen, setFormOpen] = useState(Boolean(locationState?.openCreate));
  const [editing, setEditing] = useState<Appointment | null>(null);
  const [pendingDelete, setPendingDelete] = useState<Appointment | null>(null);

  const listResult = useAsync(
    () =>
      appointmentsApi.list({
        search: search || undefined,
        date: date || undefined,
        status: status || undefined,
        page,
        pageSize: PAGE_SIZE,
      }),
    [search, date, status, page, view],
  );

  const weekEnd = useMemo(() => {
    const d = new Date(weekAnchor);
    d.setDate(d.getDate() + 6);
    return d;
  }, [weekAnchor]);

  const calendarResult = useAsync(
    () => appointmentsApi.list({ dateFrom: toDateKey(weekAnchor), dateTo: toDateKey(weekEnd), pageSize: 200 }),
    [weekAnchor, view],
  );

  async function handleCreateOrUpdate(input: AppointmentInput) {
    if (editing) {
      await appointmentsApi.update(editing.id, input);
    } else {
      await appointmentsApi.create(input);
    }
    setEditing(null);
    listResult.reload();
    calendarResult.reload();
  }

  async function handleDelete() {
    if (!pendingDelete) return;
    await appointmentsApi.remove(pendingDelete.id);
    setPendingDelete(null);
    listResult.reload();
    calendarResult.reload();
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-slate-900">{t("appointments.title")}</h1>
        <div className="flex gap-2">
          <div className="flex rounded-md ring-1 ring-inset ring-slate-300">
            <button
              type="button"
              onClick={() => setView("list")}
              className={cn(
                "min-h-10 rounded-s-md px-3 text-sm font-medium",
                view === "list" ? "bg-blue-600 text-white" : "bg-white text-slate-600",
              )}
            >
              {t("appointments.viewList")}
            </button>
            <button
              type="button"
              onClick={() => setView("calendar")}
              className={cn(
                "min-h-10 rounded-e-md px-3 text-sm font-medium",
                view === "calendar" ? "bg-blue-600 text-white" : "bg-white text-slate-600",
              )}
            >
              {t("appointments.viewCalendar")}
            </button>
          </div>
          <Button
            onClick={() => {
              setEditing(null);
              setFormOpen(true);
            }}
          >
            {t("common.add")}
          </Button>
        </div>
      </div>

      {view === "list" ? (
        <>
          <Card>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <Input
                placeholder={t("appointments.searchPlaceholder")}
                value={search}
                onChange={(e) => {
                  setPage(1);
                  setSearch(e.target.value);
                }}
              />
              <Input
                type="date"
                value={date}
                onChange={(e) => {
                  setPage(1);
                  setDate(e.target.value);
                }}
              />
              <Select
                value={status}
                onChange={(e) => {
                  setPage(1);
                  setStatus(e.target.value);
                }}
              >
                <option value="">{t("common.all")}</option>
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {t(`appointments.status.${s}`)}
                  </option>
                ))}
              </Select>
            </div>
          </Card>

          <Card>
            {listResult.data?.items.length === 0 ? (
              <p className="text-sm text-slate-500">{t("common.noResults")}</p>
            ) : (
              <>
                <TableContainer>
                  <thead>
                    <tr>
                      <th className="px-3 py-2 text-start font-medium text-slate-500">
                        {t("appointments.appointmentNo")}
                      </th>
                      <th className="px-3 py-2 text-start font-medium text-slate-500">
                        {t("dashboard.patientName")}
                      </th>
                      <th className="px-3 py-2 text-start font-medium text-slate-500">{t("appointments.dateTime")}</th>
                      <th className="px-3 py-2 text-start font-medium text-slate-500">{t("dashboard.type")}</th>
                      <th className="px-3 py-2 text-start font-medium text-slate-500">{t("appointments.price")}</th>
                      <th className="px-3 py-2 text-start font-medium text-slate-500">{t("dashboard.status")}</th>
                      <th className="px-3 py-2 text-start font-medium text-slate-500">{t("common.actions")}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {listResult.data?.items.map((appt) => (
                      <tr key={appt.id}>
                        <td className="whitespace-nowrap px-3 py-2 font-medium text-slate-900">
                          {appt.appointment_no}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2">
                          <Link to={`/patients/${appt.patient_id}`} className="text-blue-600 hover:underline">
                            {appt.patient_full_name}
                          </Link>
                        </td>
                        <td className="whitespace-nowrap px-3 py-2 text-slate-600">
                          {formatDateShort(appt.appointment_date, i18n.language)} ·{" "}
                          {formatTime(appt.appointment_time, i18n.language)}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2 text-slate-600">
                          {t(`appointments.type.${appt.type}`)}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2 text-slate-600">
                          {formatCurrency(Number(appt.price), i18n.language)}
                        </td>
                        <td className="whitespace-nowrap px-3 py-2">
                          <StatusBadge status={appt.status} kind="appointment" />
                        </td>
                        <td className="whitespace-nowrap px-3 py-2">
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              className="text-sm font-medium text-slate-600 hover:underline"
                              onClick={() => {
                                setEditing(appt);
                                setFormOpen(true);
                              }}
                            >
                              {t("common.edit")}
                            </button>
                            <button
                              type="button"
                              className="text-sm font-medium text-slate-600 hover:underline"
                              onClick={() =>
                                navigate("/prescriptions", {
                                  state: { openCreate: true, patientId: appt.patient_id, appointmentId: appt.id },
                                })
                              }
                            >
                              {t("appointments.convertToPrescription")}
                            </button>
                            <button
                              type="button"
                              className="text-sm font-medium text-red-600 hover:underline"
                              onClick={() => setPendingDelete(appt)}
                            >
                              {t("common.delete")}
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </TableContainer>
                {listResult.data && (
                  <Pagination page={page} pageSize={PAGE_SIZE} total={listResult.data.total} onPageChange={setPage} />
                )}
              </>
            )}
          </Card>
        </>
      ) : (
        <Card>
          <div className="mb-4 flex items-center justify-between">
            <button
              type="button"
              aria-label={t("appointments.previousWeek")}
              onClick={() => setWeekAnchor((d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - 7))}
              className="rounded-md p-2 hover:bg-slate-100"
            >
              <ChevronIcon className="h-5 w-5 rotate-180" />
            </button>
            <h2 className="text-sm font-semibold text-slate-700">
              {t("appointments.weekOf", { date: formatDateShort(toDateKey(weekAnchor), i18n.language) })}
            </h2>
            <button
              type="button"
              aria-label={t("appointments.nextWeek")}
              onClick={() => setWeekAnchor((d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + 7))}
              className="rounded-md p-2 hover:bg-slate-100"
            >
              <ChevronIcon className="h-5 w-5" />
            </button>
          </div>
          <WeeklyCalendarView
            weekStart={weekAnchor}
            appointments={calendarResult.data?.items ?? []}
            onSelect={(appt) => {
              setEditing(appt);
              setFormOpen(true);
            }}
          />
        </Card>
      )}

      <AppointmentFormModal
        open={formOpen}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
        onSubmit={handleCreateOrUpdate}
        initial={editing}
        defaultPatientId={locationState?.patientId}
      />

      <Modal
        open={Boolean(pendingDelete)}
        onClose={() => setPendingDelete(null)}
        title={t("appointments.confirmDeleteTitle")}
      >
        <p className="text-sm text-slate-600">{t("appointments.confirmDeleteBody")}</p>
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
