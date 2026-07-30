import { useTranslation } from "react-i18next";

export function LanguageSwitcher() {
  const { i18n } = useTranslation();
  const isArabic = i18n.language === "ar";

  function toggle() {
    void i18n.changeLanguage(isArabic ? "en" : "ar");
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="min-h-10 rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
    >
      {isArabic ? "English" : "العربية"}
    </button>
  );
}
