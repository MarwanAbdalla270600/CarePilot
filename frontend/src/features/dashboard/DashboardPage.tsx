import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { StatCard } from "../../components/ui/StatCard";
import { StatusBadge } from "../../components/ui/StatusBadge";
import { TableContainer } from "../../components/ui/TableContainer";
import { CalendarIcon, CloseIcon, CreditCardIcon, PillIcon, UsersIcon } from "../../components/ui/icons";
import { formatCurrency, formatDateShort, formatTime } from "../../lib/formatters";
import { useAsync } from "../../lib/useAsync";
import { appointmentStatusColors, categoricalPalette, semanticColors } from "../../theme/colors";
import { dashboardApi } from "./api";

export function DashboardPage() {
  const { t, i18n } = useTranslation();

  const summary = useAsync(() => dashboardApi.getSummary(), []);
  const revenue = useAsync(() => dashboardApi.getRevenueLast7Days(), []);
  const statusDistribution = useAsync(() => dashboardApi.getAppointmentStatusDistribution(), []);
  const latestAppointments = useAsync(() => dashboardApi.getLatestAppointments(5), []);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold text-slate-900">{t("dashboard.title")}</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label={t("dashboard.patientsSeenToday")}
          value={summary.data?.patientsSeenToday ?? "—"}
          icon={<UsersIcon className="h-6 w-6" />}
          accentClassName="bg-blue-50 text-blue-600"
        />
        <StatCard
          label={t("dashboard.upcomingAppointments")}
          value={summary.data?.upcomingAppointmentsCount ?? "—"}
          icon={<CalendarIcon className="h-6 w-6" />}
          accentClassName="bg-amber-50 text-amber-600"
        />
        <StatCard
          label={t("dashboard.todaysRevenue")}
          value={summary.data ? formatCurrency(summary.data.todaysRevenue, i18n.language) : "—"}
          icon={<CreditCardIcon className="h-6 w-6" />}
          accentClassName="bg-green-50 text-green-600"
        />
        <StatCard
          label={t("dashboard.cancelledAppointments")}
          value={summary.data?.cancelledAppointmentsCount ?? "—"}
          icon={<CloseIcon className="h-6 w-6" />}
          accentClassName="bg-red-50 text-red-600"
        />
      </div>

      <Card>
        <h2 className="mb-4 text-base font-semibold text-slate-900">{t("dashboard.quickActions")}</h2>
        <div className="flex flex-wrap gap-3">
          <Link to="/appointments" state={{ openCreate: true }}>
            <Button>
              <CalendarIcon className="h-4 w-4" />
              {t("dashboard.addAppointment")}
            </Button>
          </Link>
          <Link to="/patients" state={{ openCreate: true }}>
            <Button variant="secondary">
              <UsersIcon className="h-4 w-4" />
              {t("dashboard.addPatient")}
            </Button>
          </Link>
          <Link to="/prescriptions" state={{ openCreate: true }}>
            <Button variant="secondary">
              <PillIcon className="h-4 w-4" />
              {t("dashboard.createPrescription")}
            </Button>
          </Link>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <Card>
          <h2 className="mb-4 text-base font-semibold text-slate-900">{t("dashboard.revenueLast7Days")}</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenue.data ?? []}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                <XAxis
                  dataKey="date"
                  tickFormatter={(value: string) => formatDateShort(value, i18n.language)}
                  tick={{ fontSize: 12 }}
                />
                <YAxis tick={{ fontSize: 12 }} width={40} />
                <Tooltip
                  formatter={(value) => formatCurrency(Number(value), i18n.language)}
                  labelFormatter={(value) => formatDateShort(String(value), i18n.language)}
                />
                <Bar dataKey="revenue" fill={categoricalPalette[0]} radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 text-base font-semibold text-slate-900">{t("dashboard.appointmentStatusToday")}</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusDistribution.data ?? []}
                  dataKey="count"
                  nameKey="status"
                  innerRadius={50}
                  outerRadius={90}
                  paddingAngle={2}
                >
                  {(statusDistribution.data ?? []).map((entry) => (
                    <Cell
                      key={entry.status}
                      fill={appointmentStatusColors[entry.status] ?? semanticColors.muted}
                    />
                  ))}
                </Pie>
                <Legend formatter={(value) => t(`appointments.status.${String(value)}`)} />
                <Tooltip formatter={(value, name) => [String(value), t(`appointments.status.${String(name)}`)]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card>
        <h2 className="mb-4 text-base font-semibold text-slate-900">{t("dashboard.latestAppointments")}</h2>
        {latestAppointments.data?.length === 0 ? (
          <p className="text-sm text-slate-500">{t("dashboard.noAppointmentsToday")}</p>
        ) : (
          <TableContainer>
            <thead>
              <tr>
                <th className="px-3 py-2 text-start font-medium text-slate-500">{t("dashboard.patientName")}</th>
                <th className="px-3 py-2 text-start font-medium text-slate-500">{t("dashboard.time")}</th>
                <th className="px-3 py-2 text-start font-medium text-slate-500">{t("dashboard.type")}</th>
                <th className="px-3 py-2 text-start font-medium text-slate-500">{t("dashboard.status")}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {latestAppointments.data?.map((appt) => (
                <tr key={appt.id}>
                  <td className="whitespace-nowrap px-3 py-2 text-slate-900">{appt.patient_full_name}</td>
                  <td className="whitespace-nowrap px-3 py-2 text-slate-600">
                    {formatTime(appt.appointment_time, i18n.language)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 text-slate-600">
                    {t(`appointments.type.${appt.type}`)}
                  </td>
                  <td className="whitespace-nowrap px-3 py-2">
                    <StatusBadge status={appt.status} kind="appointment" />
                  </td>
                </tr>
              ))}
            </tbody>
          </TableContainer>
        )}
      </Card>
    </div>
  );
}
