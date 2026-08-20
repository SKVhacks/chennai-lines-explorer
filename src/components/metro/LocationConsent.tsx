import { MapPin } from "lucide-react";
import { t } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";

/**
 * First-run explainer shown before the browser's own location prompt, styled
 * like an iOS UIAlertController. Hidden for good once permission is granted.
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
    <div className="fixed inset-0 z-[1100] grid place-items-center bg-black/40 p-6 backdrop-blur-sm">
      <div className="ios-alert" role="alertdialog" aria-modal="true">
        <div className="px-4 pb-4 pt-5">
          <span className="mx-auto mb-2 grid size-9 place-items-center rounded-full bg-line-blue/15 text-line-blue">
            <MapPin className="size-4" />
          </span>
          <h2 className="text-[17px] font-semibold tracking-tight">{t("locTitle", lang)}</h2>
          <p className="mt-1 text-[13px] leading-snug text-muted-foreground">{t("locBody", lang)}</p>
        </div>
        <div className="ios-alert-actions">
          <button type="button" className="ios-alert-action" onClick={onDismiss}>
            {t("locSkip", lang)}
          </button>
          <button
            type="button"
            className="ios-alert-action ios-alert-action-primary"
            onClick={onAllow}
          >
            {t("locAllow", lang)}
          </button>
        </div>
      </div>
    </div>
  );
}

