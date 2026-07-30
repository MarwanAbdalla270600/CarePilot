import { useEffect } from "react";
import { useTranslation } from "react-i18next";

const RTL_LANGUAGES = new Set(["ar"]);

/** The single place direction is decided (AI_CONTEXT.md §7): sets <html dir/lang> whenever the
 * active language changes, so Tailwind's logical properties re-flow the whole app for free. */
export function useLanguageDirection(): void {
  const { i18n } = useTranslation();

  useEffect(() => {
    const applyDirection = (lng: string) => {
      document.documentElement.dir = RTL_LANGUAGES.has(lng) ? "rtl" : "ltr";
      document.documentElement.lang = lng;
    };

    applyDirection(i18n.language);
    i18n.on("languageChanged", applyDirection);
    return () => {
      i18n.off("languageChanged", applyDirection);
    };
  }, [i18n]);
}
