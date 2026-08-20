import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { LocateFixed, Radio, X } from "lucide-react";
import {
  BookTicketButton,
  BottomDock,
  FloatingTopBar,
} from "@/components/metro/AppChrome";
import { MetroMap } from "@/components/metro/MetroMap";
import type { RouteHighlight } from "@/components/metro/MetroMapClient";
import { LocationConsent } from "@/components/metro/LocationConsent";
import { StationPanel } from "@/components/metro/StationPanel";
import { Button } from "@/components/ui/button";
import { useMetroClock } from "@/hooks/useMetroClock";
import { useUserLocation } from "@/hooks/useUserLocation";
import { pathBetween, stationsBetween, STATION_BY_ID } from "@/lib/metro/data";
import { formatMinutes, planJourney, serviceStatus } from "@/lib/metro/engine";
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
          "Watch Chennai Metro trains move in real time on the Blue and Green lines. Timetable-based live tracking, nearest station from your location and next arrivals. Unofficial open-source project.",
      },
      { property: "og:title", content: "Chennai Metro Live Map" },
      {
        property: "og:description",
        content:
          "Timetable-based live train tracking for CMRL Blue and Green lines, with your nearest station and next arrivals.",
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
  const { position, status: locStatus, nearest, locate, permission } = useUserLocation();
  const [askedLocation, setAskedLocation] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.localStorage.getItem("cmrl.locationAsked") === "1") setAskedLocation(true);
  }, []);

  const dismissLocation = () => {
    window.localStorage.setItem("cmrl.locationAsked", "1");
    setAskedLocation(true);
  };
  const showLocationConsent = !askedLocation && permission === "prompt";

  // Open on the station the visitor is standing next to.
  useEffect(() => {
    if (nearest && !selected && !from) setSelected(nearest.station.id);
    // Only when the nearest station first resolves.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nearest?.station.id]);

  // A planned trip arriving from the journey planner, drawn in red on the map.
  const highlight = useMemo<RouteHighlight | null>(() => {
    if (!from || !to || from === to) return null;
    const plan = planJourney(from, to, nowMin, sunday);
    const legs = plan?.legs.length ? plan.legs : null;
    if (!legs) return null;
    const paths = legs.map((leg) => pathBetween(leg.line, leg.fromId, leg.toId));
    const stationIds = legs.flatMap((leg) => stationsBetween(leg.line, leg.fromId, leg.toId));
    return { paths: paths.filter((p) => p.length > 1), stationIds, fromId: from, toId: to };
    // Recompute only when the trip changes, not on every clock tick.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, to, sunday]);

  const fromStation = from ? STATION_BY_ID[from] : undefined;
  const toStation = to ? STATION_BY_ID[to] : undefined;

  const distanceLabel = nearest
    ? nearest.distanceM < 1000
      ? `${Math.round(nearest.distanceM)} m`
      : `${(nearest.distanceM / 1000).toFixed(1)} km`
    : null;

  return (
    <div className="relative h-screen overflow-hidden bg-background text-foreground">
      <MetroMap
        nowMin={nowMin}
        sunday={sunday}
        selectedStation={selected}
        onSelectStation={setSelected}
        highlight={highlight}
        userLocation={position}
      />

      <FloatingTopBar />

      <div className="pointer-events-none absolute inset-x-0 top-16 z-[650] flex flex-col items-start gap-2 px-3">
        <button
          type="button"
          onClick={() => (nearest ? setSelected(nearest.station.id) : locate())}
          className="pointer-events-auto flex max-w-[85%] items-center gap-2 rounded-full border border-border/60 bg-card/80 px-3 py-2 text-left text-[13px] shadow-lg backdrop-blur-xl"
        >
          <LocateFixed className="size-4 shrink-0 text-line-blue" />
          <span className="truncate">
            {nearest ? (
              <>
                <span className="text-muted-foreground">{t("nearbyStation", lang)}: </span>
                <span className="font-semibold">{localized(nearest.station.name, lang)}</span>
                {distanceLabel ? (
                  <span className="text-muted-foreground"> · {distanceLabel}</span>
                ) : null}
              </>
            ) : locStatus === "locating" ? (
              t("locating", lang)
            ) : (
              t("useMyLocation", lang)
            )}
          </span>
        </button>

        <span
          suppressHydrationWarning
          className="pointer-events-auto flex items-center gap-1.5 rounded-full border border-border/60 bg-card/80 px-3 py-1.5 text-[12px] text-muted-foreground shadow-lg backdrop-blur-xl"
        >
          <Radio className={isLive ? "size-3.5 text-line-green" : "size-3.5"} />
          {!mounted
            ? "—"
            : status.open
            ? `${status.running} ${t("trainsRunning", lang)}`
            : `${t("serviceClosed", lang)} · ${t("firstTrainAt", lang)} ${formatMinutes(
                status.nextFirstMin ?? 0,
                settings.use24h,
              )}`}
        </span>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-[calc(7.5rem+env(safe-area-inset-bottom))] z-[600] flex flex-col gap-2 px-3 sm:inset-auto sm:bottom-auto sm:right-4 sm:top-20 sm:w-80">
        {highlight && fromStation && toStation && (
          <div className="pointer-events-auto flex items-center gap-2 rounded-3xl border border-border/60 bg-card/90 p-3 shadow-xl backdrop-blur-xl">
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

      {showLocationConsent && (
        <LocationConsent
          onAllow={() => {
            dismissLocation();
            locate();
          }}
          onDismiss={dismissLocation}
        />
      )}

      <BookTicketButton />
      <BottomDock />
    </div>
  );
}
