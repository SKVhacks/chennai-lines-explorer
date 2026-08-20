import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Radio, X } from "lucide-react";
import { AppHeader } from "@/components/metro/AppHeader";
import { MetroMap } from "@/components/metro/MetroMap";
import type { RouteHighlight } from "@/components/metro/MetroMapClient";
import { StationPanel } from "@/components/metro/StationPanel";
import { Button } from "@/components/ui/button";
import { useMetroClock } from "@/hooks/useMetroClock";
import { pathBetween, stationsBetween, STATION_BY_ID } from "@/lib/metro/data";
import { formatClock, formatMinutes, planJourney, serviceStatus } from "@/lib/metro/engine";
import { localized, t } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { from?: string; to?: string } => {
    const out: { from?: string; to?: string } = {};
    if (typeof search["from"] === "string") out.from = search["from"];
    if (typeof search["to"] === "string") out.to = search["to"];
    return out;
  },
  head: () => ({
    meta: [
      { title: "Chennai Metro Live Map | Blue & Green Line Train Tracker" },
      {
        name: "description",
        content:
          "Watch Chennai Metro trains move in real time on the Blue and Green lines. Timetable-based live tracking, next arrivals and station info. Unofficial open-source project.",
      },
      { property: "og:title", content: "Chennai Metro Live Map" },
      {
        property: "og:description",
        content:
          "Timetable-based live train tracking for CMRL Blue and Green lines, with next arrivals at every station.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LiveMapPage,
});

function LiveMapPage() {
  const { settings } = useSettings();
  const lang = settings.lang;
  const navigate = useNavigate();
  const { from, to } = Route.useSearch();
  const [selected, setSelected] = useState<string | null>(null);
  const { nowMin, sunday, isLive, mounted } = useMetroClock(settings.smoothAnimation, null);
  const status = serviceStatus(nowMin, sunday);

  // A planned trip arriving from the journey planner, drawn in red on the map.
  const highlight = useMemo<RouteHighlight | null>(() => {
    if (!from || !to || from === to) return null;
    const plan = planJourney(from, to, nowMin, sunday);
    const legs = plan?.legs.length
      ? plan.legs
      : // Fall back to geometry only when no train is left today.
        null;
    if (!legs) return null;
    const paths = legs.map((leg) => pathBetween(leg.line, leg.fromId, leg.toId));
    const stationIds = legs.flatMap((leg) => stationsBetween(leg.line, leg.fromId, leg.toId));
    return { paths: paths.filter((p) => p.length > 1), stationIds };
    // Recompute only when the trip changes, not on every clock tick.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, to, sunday]);

  const fromStation = from ? STATION_BY_ID[from] : undefined;
  const toStation = to ? STATION_BY_ID[to] : undefined;

  return (
    <div className="flex h-screen flex-col bg-background text-foreground">
      <AppHeader
        right={
          <div className="flex items-center gap-2">
            <span
              suppressHydrationWarning
              className="rounded-full bg-muted px-3 py-1 text-sm font-semibold tabular-nums"
            >
              {mounted ? formatClock(nowMin, settings.use24h) : "--:--:--"}
            </span>
            <span
              suppressHydrationWarning
              className="hidden items-center gap-1.5 text-sm text-muted-foreground sm:flex"
            >
              <Radio className={isLive ? "size-3.5 text-line-green" : "size-3.5"} />
              {!mounted
                ? ""
                : status.open
                ? `${status.running} ${t("trainsRunning", lang)}`
                : `${t("serviceClosed", lang)} · ${t("firstTrainAt", lang)} ${formatMinutes(
                    status.nextFirstMin ?? 0,
                    settings.use24h,
                  )}`}
            </span>
          </div>
        }
      />

      <main className="relative flex-1">
        <MetroMap
          nowMin={nowMin}
          sunday={sunday}
          selectedStation={selected}
          onSelectStation={setSelected}
          highlight={highlight}
        />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[600] flex flex-col gap-3 p-3 sm:inset-auto sm:right-4 sm:top-4 sm:w-80">
          {highlight && fromStation && toStation && (
            <div className="pointer-events-auto flex items-center gap-2 rounded-2xl border border-border bg-card/95 p-3 shadow-lg backdrop-blur">
              <span className="size-2.5 shrink-0 rounded-full bg-[#e11d48]" />
              <div className="min-w-0 flex-1">
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  {t("routeHighlighted", lang)}
                </p>
                <p className="truncate text-sm font-medium">
                  {localized(fromStation.name, lang)} → {localized(toStation.name, lang)}
                </p>
              </div>
              <Button
                size="icon"
                variant="ghost"
                aria-label={t("clearRoute", lang)}
                onClick={() => navigate({ to: "/", search: () => ({}) })}
              >
                <X className="size-4" />
              </Button>
            </div>
          )}

          {selected && (
            <StationPanel
              stationId={selected}
              nowMin={nowMin}
              sunday={sunday}
              onClose={() => setSelected(null)}
            />
          )}
        </div>
      </main>
    </div>
  );
}

