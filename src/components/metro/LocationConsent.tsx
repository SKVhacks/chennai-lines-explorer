import { MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { t } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";

/**
 * First-run explainer shown before the browser's own location prompt, so the
 * visitor knows why we ask. Hidden for good once permission is granted.
 */
export function LocationConsent({
  onAllow,
  onDismiss,
}: {
  onAllow: () => void;
  onDismiss: () => void;
}) {
  const { settings } = useSettings();
  const lang = settings.lang;

  return (
    <div className="fixed inset-0 z-[1100] grid place-items-end bg-black/40 p-3 backdrop-blur-sm sm:place-items-center">
      <div className="w-full max-w-sm space-y-4 rounded-3xl border border-border bg-card p-5 shadow-2xl">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-full bg-line-blue/15 text-line-blue">
            <MapPin className="size-5" />
          </span>
          <h2 className="text-[17px] font-semibold tracking-tight">{t("locTitle", lang)}</h2>
        </div>
        <p className="text-[15px] leading-relaxed text-muted-foreground">{t("locBody", lang)}</p>
        <div className="flex flex-col gap-2">
          <Button className="w-full rounded-2xl" onClick={onAllow}>
            {t("locAllow", lang)}
          </Button>
          <Button variant="ghost" className="w-full rounded-2xl" onClick={onDismiss}>
            {t("locSkip", lang)}
          </Button>
        </div>
      </div>
    </div>
  );
}
