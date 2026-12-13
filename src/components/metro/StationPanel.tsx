import { X } from "lucide-react";
import { LINE_BY_ID, STATION_BY_ID } from "@/lib/metro/data";
import { formatMinutes, nextArrivals, serviceStatus } from "@/lib/metro/engine";
import { isBrightYellowStation } from "@/lib/metro/yellow-display";
import { isUnopenedYellowStation } from "@/lib/metro/yellow-service";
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
  const yellowOnly = station.lines.every((line) => line === "yellow");
  const unopened = isUnopenedYellowStation(stationId);
  // Yellow-only stations with no trains: unopened, or beyond the operated section.
  const noService = yellowOnly && (unopened || !isBrightYellowStation(stationId));

  return (
    <aside className="pointer-events-auto w-full animate-station-card-enter overflow-hidden rounded-[18px] border border-border bg-card shadow-xl sm:w-80">
      <div className="flex items-start justify-between gap-2 px-4 pt-4 pb-1">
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
                    className="flex size-7 items-center justify-center rounded-full border border-primary/40 bg-background text-primary"
                  >
                    <Icon className="size-4" aria-hidden />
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
        {station.lines.includes("yellow") && (
          <div className="space-y-1 rounded-lg border border-border bg-background p-3">
            <p className="flex items-center gap-2 text-sm font-medium">
              <span className="size-2.5 shrink-0 rounded-full bg-line-yellow" aria-hidden />
              {t("yellowLine", lang)}
            </p>
            {noService && (
              <p className="text-xs text-muted-foreground">
                {t(unopened ? "yellowNotOpen" : "yellowNoService", lang)}
              </p>
            )}
          </div>
        )}
        {!noService && <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {t("nextArrivals", lang)}
        </p>}

        {!noService && !status.open && (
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
                className="h-8 w-1 shrink-0 rounded-full"
                style={{ backgroundColor: line.hex }}
              />

              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">
                  {localized(destination.name, lang)}
                </p>
                <p className="text-xs text-muted-foreground font-normal">
                  {formatMinutes(arrival.timeMin, settings.use24h)}
                  {arrival.platform ? ` - ${t("platform", lang)} ${arrival.platform}` : ""}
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
