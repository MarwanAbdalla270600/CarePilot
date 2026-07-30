import { useTranslation } from "react-i18next";
import { StatusBadge } from "../../../components/ui/StatusBadge";
import { formatDateShort, formatTime } from "../../../lib/formatters";
import type { Appointment } from "../api";

interface WeeklyCalendarViewProps {
  weekStart: Date;
  appointments: Appointment[];
  onSelect: (appointment: Appointment) => void;
}

function toDateKey(d: Date): string {
  return d.toISOString().slice(0, 10);
}

export function WeeklyCalendarView({ weekStart, appointments, onSelect }: WeeklyCalendarViewProps) {
  const { t, i18n } = useTranslation();
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(weekStart);
    d.setDate(d.getDate() + i);
    return d;
  });

  const byDay = new Map<string, Appointment[]>();
  for (const appt of appointments) {
    const list = byDay.get(appt.appointment_date) ?? [];
    list.push(appt);
    byDay.set(appt.appointment_date, list);
  }

  return (
    <div className="overflow-x-auto">
      <div className="grid min-w-[840px] grid-cols-7 gap-3">
        {days.map((day) => {
          const key = toDateKey(day);
          const dayAppointments = (byDay.get(key) ?? [])
            .slice()
            .sort((a, b) => a.appointment_time.localeCompare(b.appointment_time));

          return (
            <div key={key} className="flex flex-col gap-2">
              <div className="rounded-md bg-slate-50 py-2 text-center text-sm font-medium text-slate-700">
                {formatDateShort(key, i18n.language)}
              </div>
              <div className="flex flex-col gap-2">
                {dayAppointments.length === 0 ? (
                  <p className="pt-2 text-center text-xs text-slate-400">{t("appointments.noAppointmentsThisDay")}</p>
                ) : (
                  dayAppointments.map((appt) => (
                    <button
                      type="button"
                      key={appt.id}
                      onClick={() => onSelect(appt)}
                      className="rounded-md border border-slate-200 p-2 text-start text-xs hover:bg-slate-50"
                    >
                      <p className="font-medium text-slate-900">{formatTime(appt.appointment_time, i18n.language)}</p>
                      <p className="truncate text-slate-600">{appt.patient_full_name}</p>
                      <div className="mt-1">
                        <StatusBadge status={appt.status} kind="appointment" />
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
