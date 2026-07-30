import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "../../../components/ui/Button";
import { Card } from "../../../components/ui/Card";
import { Input } from "../../../components/ui/Input";
import { Modal } from "../../../components/ui/Modal";
import { settingsApi } from "../api";

const CONFIRM_WORD = "RESET";

export function DangerZoneCard() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  async function handleReset() {
    setSubmitting(true);
    try {
      await settingsApi.resetAllData();
      setDone(true);
      setOpen(false);
      setConfirmText("");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Card className="border border-red-200">
      <h2 className="mb-2 text-base font-semibold text-red-700">{t("settings.dangerZone")}</h2>
      <p className="mb-4 text-sm text-slate-600">{t("settings.resetWarning")}</p>
      {done && <p className="mb-4 text-sm font-medium text-green-700">{t("settings.resetSuccess")}</p>}
      <Button variant="danger" onClick={() => setOpen(true)}>
        {t("settings.resetAllData")}
      </Button>

      <Modal open={open} onClose={() => setOpen(false)} title={t("settings.resetAllData")}>
        <p className="mb-4 text-sm text-slate-600">{t("settings.resetWarning")}</p>
        <Input
          label={t("settings.typeToConfirm", { word: CONFIRM_WORD })}
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
        />
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="secondary" onClick={() => setOpen(false)}>
            {t("common.cancel")}
          </Button>
          <Button variant="danger" disabled={confirmText !== CONFIRM_WORD || submitting} onClick={handleReset}>
            {t("settings.resetAllData")}
          </Button>
        </div>
      </Modal>
    </Card>
  );
}
