import { createFileRoute } from "@tanstack/react-router";
import { AppHeader } from "@/components/metro/AppHeader";
import { DATA_SOURCE_NOTE, LINES, STATIONS } from "@/lib/metro/data";
import { formatMinutes } from "@/lib/metro/engine";
import { localized, t } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Chennai Metro Live | Open-Source CMRL Tracker" },
      {
        name: "description",
        content:
          "How this unofficial Chennai Metro tracker works: CMRL timetable data, OpenStreetMap tiles, no backend, and how to contribute corrections.",
      },
      { property: "og:title", content: "About Chennai Metro Live" },
      {
        property: "og:description",
        content:
          "An open-source, timetable-based Chennai Metro tracker built with free resources and no affiliation with CMRL.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const { settings } = useSettings();
  const lang = settings.lang;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <AppHeader />
      <main className="mx-auto w-full max-w-2xl flex-1 space-y-6 px-4 py-8">
        <h1 className="text-2xl font-semibold tracking-tight">{t("about", lang)}</h1>
        <p className="text-sm leading-relaxed text-muted-foreground">{t("disclaimer", lang)}</p>

        <div className="space-y-3 rounded-2xl border border-border bg-card p-4 text-sm">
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
            browser — no backend, no tracking, no API keys.
          </p>
          <p className="text-muted-foreground">
            {STATIONS.length} stations across {LINES.length} lines.
          </p>
        </div>

        <div className="space-y-4">
          {LINES.map((line) => (
            <div key={line.id} className="rounded-2xl border border-border bg-card p-4">
              <div className="mb-2 flex items-center gap-2">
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
      </main>
    </div>
  );
}
