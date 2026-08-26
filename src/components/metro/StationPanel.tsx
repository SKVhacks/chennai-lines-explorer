import { X } from "lucide-react";
import { LINE_BY_ID, STATION_BY_ID } from "@/lib/metro/data";
import { formatMinutes, nextArrivals, serviceStatus } from "@/lib/metro/engine";
import { stationFacilities } from "@/lib/metro/facilities";
import { localized, t } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";
import { Button } from "@/components/ui/button";

interface Props {
  stationId: string;
  nowMin: number;
  sunday: boolean;
  onClose: () => void;
}

export function StationPanel({ stationId, nowMin, sunday, onClose }: Props) {
  const { settings } = useSettings();
  const lang = settings.lang;
  const station = STATION_BY_ID[stationId];
  if (!station) return null;

  const arrivals = nextArrivals(stationId, nowMin, sunday, 3);
  const status = serviceStatus(nowMin, sunday);
  const facilities = stationFacilities(stationId);

  return (
    <aside className="pointer-events-auto w-full animate-station-card-enter overflow-hidden rounded-[18px] border border-border bg-card shadow-xl sm:w-80">
<<<<<<< HEAD
      <div className="flex items-start justify-between gap-2 px-4 pt-4 pb-1">
=======
      <div className="flex items-start justify-between gap-2 px-4 pt-4 pb-2">
>>>>>>> 1167687df11b9061da98b1710297c3b4c13b4eaa
        <div className="min-w-0">
          <h2 className="text-lg font-semibold leading-tight">
            {localized(station.name, lang)}
          </h2>
          {facilities.length > 0 && (
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {facilities.map(({ key, note, meta }) => {
                const Icon = meta.icon;
                const label = localized(meta.label, lang);
                return (
                  <li
                    key={key}
                    title={note ? `${label} · ${note}` : label}
                    aria-label={label}
<<<<<<< HEAD
                    className="flex size-7 items-center justify-center rounded-full border border-primary/40 bg-background text-primary"
                  >
                    <Icon className="size-4" aria-hidden />
=======
                    className="flex size-7 items-center justify-center rounded-full border border-border bg-background text-primary"
                  >
                    <Icon className="size-3.5" aria-hidden />
>>>>>>> 1167687df11b9061da98b1710297c3b4c13b4eaa
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} aria-label={t("close", lang)}>
          <X className="size-4" />
        </Button>
      </div>

      <div className="max-h-[34vh] space-y-2 overflow-y-auto px-4 pb-4 pt-2">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {t("nextArrivals", lang)}
        </p>

        {!status.open && (
          <p className="rounded-md bg-destructive/10 px-2 py-1.5 text-center text-sm font-medium text-destructive">
            {t("serviceClosed", lang)}
          </p>
        )}

        {arrivals.map((arrival, index) => {
          const destination = STATION_BY_ID[arrival.destinationId]!;
          // On through (inter-corridor) runs the train ends up on the
          // destination's own corridor, so colour the bar by that.
          const barLineId = arrival.destinationLine ?? arrival.line;
          const line = LINE_BY_ID[barLineId] ?? LINE_BY_ID[arrival.line]!;
          const minutes = Math.round(arrival.etaSeconds / 60);
          return (
            <div
              key={`${arrival.line}-${arrival.direction}-${arrival.timeMin}-${index}`}
              className="flex items-center gap-3 rounded-lg border border-border bg-background p-3"
            >
              <span
<<<<<<< HEAD
                className="h-8 w-1 shrink-0 rounded-full"
=======
                className="h-8 w-1.5 shrink-0 rounded-full"
>>>>>>> 1167687df11b9061da98b1710297c3b4c13b4eaa
                style={{ backgroundColor: line.hex }}
              />

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {localized(destination.name, lang)}
                </p>
<<<<<<< HEAD
                <p className="text-xs text-muted-foreground font-normal">
                  {formatMinutes(arrival.timeMin, settings.use24h)}
                  {arrival.platform ? ` - ${t("platform", lang)} ${arrival.platform}` : ""}
=======
                <p className="text-xs text-muted-foreground">
                  {formatMinutes(arrival.timeMin, settings.use24h)}
                  {arrival.platform ? ` · ${t("platform", lang)} ${arrival.platform}` : ""}
>>>>>>> 1167687df11b9061da98b1710297c3b4c13b4eaa
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <span className="text-sm font-semibold tabular-nums">
                  {minutes <= 0 ? t("due", lang) : `${minutes} ${t("min", lang)}`}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </aside>
  );
}
