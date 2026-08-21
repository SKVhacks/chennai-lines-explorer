import { DATA_SOURCE_NOTE, LINES, STATIONS } from "@/lib/metro/data";
import { formatMinutes } from "@/lib/metro/engine";
import { TIMETABLE_SOURCE } from "@/lib/metro/timetable";
import { localized, t } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";

/** Shared "about us" body, used by the full-screen sheet and the /about route. */
export function AboutContent() {
  const { settings } = useSettings();
  const lang = settings.lang;

  return (
    <div className="space-y-5">
      <p className="text-[15px] leading-relaxed text-muted-foreground">{t("disclaimer", lang)}</p>

      <div className="space-y-3 rounded-3xl border border-border bg-card/70 p-4 text-[15px] backdrop-blur">
        <p>
          <span className="text-muted-foreground">{t("dataSource", lang)}: </span>
          {DATA_SOURCE_NOTE.source}
        </p>
        <p>
          <span className="text-muted-foreground">{t("lastUpdated", lang)}: </span>
          {DATA_SOURCE_NOTE.lastUpdated}
        </p>
        <p className="text-muted-foreground">
          Map tiles by OpenStreetMap contributors (CARTO Voyager style). Everything runs in your
          browser — no backend, no tracking, no API keys. Your location never leaves your device.
        </p>
        <p className="text-muted-foreground">
          {STATIONS.length} stations across {LINES.length} lines ·{" "}
          {TIMETABLE_SOURCE.trains} scheduled trains a day.
        </p>
        <p className="text-muted-foreground">
          Train times come from a community-captured weekday timetable, so the weekday schedule is
          also shown on Sundays and public holidays until Sunday timings are captured. Platform
          numbers follow CMRL station signage.
        </p>
      </div>

      <div className="space-y-3">
        {LINES.map((line) => (
          <div key={line.id} className="rounded-3xl border border-border bg-card/70 p-4 backdrop-blur">
            <div className="mb-1.5 flex items-center gap-2">
              <span
                className="size-3 rounded-full"
                style={{ backgroundColor: line.hex }}
                aria-hidden
              />
              <h2 className="font-semibold">{localized(line.name, lang)}</h2>
            </div>
            <p className="text-sm text-muted-foreground">
              {formatMinutes(line.service.firstDepartureMin, settings.use24h)} –{" "}
              {formatMinutes(line.service.lastDepartureMin, settings.use24h)} ·{" "}
              {line.stations.length} {t("stops", lang)}
            </p>
          </div>
        ))}
      </div>

      <p className="pt-2 text-center text-xs text-muted-foreground">{t("watermark", lang)}</p>
    </div>
  );
}
