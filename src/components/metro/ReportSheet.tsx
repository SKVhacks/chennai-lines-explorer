import { ChevronLeft, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";
import { REPORT_FORM_URL } from "@/lib/report";

/** Full-screen report page linking to a public Google Form (no backend required). */
export function ReportFullScreen({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { settings } = useSettings();
  const lang = settings.lang;
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[1600] flex flex-col overflow-hidden bg-background">
      <div className="flex items-center gap-3 border-b border-border px-4 py-3">
        <Button variant="ghost" size="icon" aria-label={t("close", lang)} onClick={onClose}>
          <ChevronLeft className="size-5" />
        </Button>
        <h1 className="text-lg font-semibold tracking-tight">{t("report", lang)}</h1>
      </div>
      <div className="mx-auto w-full max-w-2xl flex-1 overflow-hidden px-4 py-4">
        <p className="mb-3 text-[14px] leading-relaxed text-muted-foreground">
          {t("reportIntro", lang)}
        </p>
<<<<<<< HEAD
        {!REPORT_FORM_URL ? (
=======
        {REPORT_FORM_URL ? (
>>>>>>> 1167687df11b9061da98b1710297c3b4c13b4eaa
          <a
            href={REPORT_FORM_URL}
            target="_blank"
            rel="noreferrer noopener"
            className="flex items-center justify-between gap-3 rounded-3xl border border-border bg-card px-4 py-3 text-[15px] font-medium transition-colors hover:bg-accent"
          >
            <span>{t("report", lang)}</span>
            <ExternalLink className="size-4 text-brand-pink" />
          </a>
        ) : (
          <div className="rounded-3xl border border-border bg-card p-4 text-[14px] text-muted-foreground">
            {t("reportUnavailable", lang)}
          </div>
        )}
      </div>
    </div>
  );
}
