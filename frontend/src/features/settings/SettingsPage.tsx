import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { Input } from "../../components/ui/Input";
import { Textarea } from "../../components/ui/Textarea";
import { useAsync } from "../../lib/useAsync";
import { settingsApi, type SettingsInput } from "./api";
import { DangerZoneCard } from "./components/DangerZoneCard";

const DAY_ORDER = [6, 0, 1, 2, 3, 4, 5];
const MAX_LOGO_BYTES = 500 * 1024;

export function SettingsPage() {
  const { t } = useTranslation();
  const settings = useAsync(() => settingsApi.get(), []);

  const [form, setForm] = useState<SettingsInput>({});
  const [logoError, setLogoError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!settings.data) return;
    setForm({
      clinicName: settings.data.clinic_name,
      doctorName: settings.data.doctor_name,
      specialty: settings.data.specialty,
      licenseNumber: settings.data.license_number,
      address: settings.data.address,
      phone: settings.data.phone,
      logoUrl: settings.data.logo_url,
      workingHoursFrom: settings.data.working_hours_from.slice(0, 5),
      workingHoursTo: settings.data.working_hours_to.slice(0, 5),
      defaultDurationMinutes: settings.data.default_duration_minutes,
      defaultPrice: Number(settings.data.default_price),
      daysOff: settings.data.days_off,
      prescriptionFooterText: settings.data.prescription_footer_text,
    });
  }, [settings.data]);

  function toggleDayOff(day: number) {
    setForm((f) => {
      const current = f.daysOff ?? [];
      const next = current.includes(day) ? current.filter((d) => d !== day) : [...current, day];
      return { ...f, daysOff: next };
    });
  }

  function handleLogoChange(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > MAX_LOGO_BYTES) {
      setLogoError(t("settings.logoTooLarge"));
      return;
    }
    setLogoError(null);
    const reader = new FileReader();
    reader.onload = () => setForm((f) => ({ ...f, logoUrl: reader.result as string }));
    reader.readAsDataURL(file);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    try {
      await settingsApi.update(form);
      setSaved(true);
      settings.reload();
    } finally {
      setSaving(false);
    }
  }

  if (settings.loading || !settings.data) {
    return <p className="text-sm text-slate-500">{t("common.loading")}</p>;
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold text-slate-900">{t("settings.title")}</h1>

      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <Card>
          <h2 className="mb-4 text-base font-semibold text-slate-900">{t("settings.clinicInfo")}</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label={t("settings.clinicName")}
              value={form.clinicName ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, clinicName: e.target.value }))}
            />
            <Input
              label={t("settings.doctorName")}
              value={form.doctorName ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, doctorName: e.target.value }))}
            />
            <Input
              label={t("settings.specialty")}
              value={form.specialty ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, specialty: e.target.value }))}
            />
            <Input
              label={t("settings.licenseNumber")}
              value={form.licenseNumber ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, licenseNumber: e.target.value }))}
            />
            <Input
              label={t("settings.address")}
              value={form.address ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
              className="sm:col-span-2"
            />
            <Input
              label={t("settings.phone")}
              value={form.phone ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
            />
            <div className="flex flex-col gap-1">
              <span className="text-sm font-medium text-slate-700">{t("settings.logo")}</span>
              <div className="flex items-center gap-3">
                {form.logoUrl && (
                  <img src={form.logoUrl} alt="" className="h-12 w-12 rounded object-contain ring-1 ring-slate-200" />
                )}
                <input type="file" accept="image/*" onChange={handleLogoChange} className="text-sm" />
              </div>
              {logoError && <p className="text-xs text-red-600">{logoError}</p>}
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 text-base font-semibold text-slate-900">{t("settings.appointmentSettings")}</h2>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              type="time"
              label={t("settings.workingHoursFrom")}
              value={form.workingHoursFrom ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, workingHoursFrom: e.target.value }))}
            />
            <Input
              type="time"
              label={t("settings.workingHoursTo")}
              value={form.workingHoursTo ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, workingHoursTo: e.target.value }))}
            />
            <Input
              type="number"
              label={t("settings.defaultDuration")}
              value={form.defaultDurationMinutes ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, defaultDurationMinutes: Number(e.target.value) }))}
            />
            <Input
              type="number"
              label={t("settings.defaultPrice")}
              value={form.defaultPrice ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, defaultPrice: Number(e.target.value) }))}
            />
          </div>
          <div className="mt-4">
            <span className="text-sm font-medium text-slate-700">{t("settings.daysOff")}</span>
            <div className="mt-2 flex flex-wrap gap-4">
              {DAY_ORDER.map((day) => (
                <label key={day} className="flex items-center gap-2 text-sm text-slate-700">
                  <input
                    type="checkbox"
                    checked={(form.daysOff ?? []).includes(day)}
                    onChange={() => toggleDayOff(day)}
                    className="h-4 w-4 rounded border-slate-300"
                  />
                  {t(`settings.days.${day}`)}
                </label>
              ))}
            </div>
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 text-base font-semibold text-slate-900">{t("settings.prescriptionSettings")}</h2>
          <Textarea
            label={t("settings.footerText")}
            value={form.prescriptionFooterText ?? ""}
            onChange={(e) => setForm((f) => ({ ...f, prescriptionFooterText: e.target.value }))}
            rows={2}
          />
        </Card>

        <div className="flex items-center gap-3">
          <Button type="submit" disabled={saving}>
            {t("common.save")}
          </Button>
          {saved && <span className="text-sm text-green-700">{t("settings.saveSuccess")}</span>}
        </div>
      </form>

      <DangerZoneCard />
    </div>
  );
}
