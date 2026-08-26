import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { X } from "lucide-react";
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
import { LINE_BY_ID, pathBetween, stationsBetween, STATION_BY_ID } from "@/lib/metro/data";
import {
  formatMinutes,
  lastDepartureMin,
  planJourney,
  serviceStatus,
  upcomingJourneyTrains,
} from "@/lib/metro/engine";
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
  const router = useRouter();
  const { from, to } = Route.useSearch();
  const [selected, setSelected] = useState<string | null>(null);
  const { nowMin, sunday, mounted } = useMetroClock(settings.smoothAnimation, null);
  const { position, status: locStatus, nearest, locate, permission } = useUserLocation();
  const [askedLocation, setAskedLocation] = useState(false);
  // Once the visitor closes the card the map stays where they left it.
  const [followNearest, setFollowNearest] = useState(true);
  const [focusNonce, setFocusNonce] = useState(0);
  const [resetNorthNonce, setResetNorthNonce] = useState(0);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.localStorage.getItem("cmrl.locationAsked") === "1") setAskedLocation(true);
  }, []);

  // Warm the planner chunk while the map is idle so the dock switch is instant.
  useEffect(() => {
    const id = window.setTimeout(() => {
      void router.preloadRoute({ to: "/journey" });
    }, 1200);
    return () => window.clearTimeout(id);
  }, [router]);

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

  const goToNearest = () => {
    if (!nearest) {
      locate();
      return;
    }
    setFollowNearest(true);
    setFocusNonce((n) => n + 1);
    setResetNorthNonce((n) => n + 1);
    setSelected(nearest.station.id);
  };


  // A planned trip arriving from the journey planner, drawn in red on the map.
  const highlight = useMemo<RouteHighlight | null>(() => {
    if (!from || !to || from === to) return null;
    const plan = planJourney(from, to, nowMin, sunday);
    const legs = plan?.legs.length ? plan.legs : null;
    if (!legs) return null;
    const paths = legs.map((leg) => pathBetween(leg.line, leg.fromId, leg.toId));
    const stationIds = legs.flatMap((leg) => stationsBetween(leg.line, leg.fromId, leg.toId));
    // Stations where the trip changes line, with the arriving and continuing lines.
    const interchanges = legs.slice(0, -1).map((leg, index) => ({
      stationId: leg.toId,
      fromLine: leg.line,
      toLine: legs[index + 1]!.line,
    }));
    return {
      paths: paths.filter((p) => p.length > 1),
      stationIds,
      interchanges,
      fromId: from,
      toId: to,
      legs,
    };
    // Recompute only when the trip changes, not on every clock tick.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [from, to, sunday]);

  const upcomingTrains = useMemo(() => {
    if (!mounted || !from || !to || from === to) return [];
    return upcomingJourneyTrains(from, to, nowMin, sunday, 1);
  }, [mounted, from, to, nowMin, sunday]);

  const serviceOpen = useMemo(() => serviceStatus(nowMin, sunday).open, [nowMin, sunday]);

  // Booking is pointless once service is closed or about to end, so the FAB
  // disappears 10 minutes before the last departure of the day.
  const showTicketButton = useMemo(() => {
    if (!serviceOpen) return false;
    return nowMin <= lastDepartureMin() - 10;
  }, [serviceOpen, nowMin]);


  const fromStation = from ? STATION_BY_ID[from] : undefined;
  const toStation = to ? STATION_BY_ID[to] : undefined;

  const distanceLabel = nearest
    ? nearest.distanceM < 1000
      ? `${Math.round(nearest.distanceM)} m`
      : `${(nearest.distanceM / 1000).toFixed(1)} km`
    : null;

  // Only pulse the station whose detail card is currently open.
  const pulseStation = null;
  // Only offer the shortcut when the visitor has drifted away from it.
  const showNearestButton =
    !highlight && (!nearest || selected !== nearest.station.id);

  return (
    <div className="relative h-screen overflow-hidden bg-background text-foreground">
      <MetroMap
        nowMin={nowMin}
        sunday={sunday}
        selectedStation={selected}
        pulseStation={pulseStation}
        onSelectStation={setSelected}
        highlight={highlight}
        userLocation={position}
        resetNorthNonce={resetNorthNonce}
        focus={
          selected && STATION_BY_ID[selected]
            ? {
                lat: STATION_BY_ID[selected]!.lat,
                lng: STATION_BY_ID[selected]!.lng,
                // Use the closest supported view for an opened station card.
                zoom: 17,
                nonce: focusNonce,
              }
            : highlight && fromStation
            ? {
                lat: fromStation.lat,
                lng: fromStation.lng,
                zoom: 15,
                // Show the whole trip first, then ease into the origin.
                delayMs: 3000,
              }
            : nearest && followNearest
            ? { lat: nearest.station.lat, lng: nearest.station.lng, zoom: 15 }
            : null
        }

      />

      <FloatingTopBar />

      {showNearestButton ? (
        <div
          className="pointer-events-none absolute inset-x-0 top-[calc(3.75rem+env(safe-area-inset-top))] z-[690] flex justify-center px-4"
        >
          <button
            type="button"
            onClick={goToNearest}
            aria-label={t("nearbyStation", lang)}
            className="pointer-events-auto mt-[3px] flex max-w-[92%] items-center gap-1.5 rounded-full border border-border/60 bg-card/85 py-1.5 pl-2.5 pr-2 text-left text-sm shadow-xl backdrop-blur-xl transition-transform active:scale-[0.97]"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.8}
              strokeLinecap="round"
              className="size-4 shrink-0 text-brand-pink"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="7.2" />
              <circle cx="12" cy="12" r="3.6" fill="currentColor" stroke="none" />
              <path d="M12 1.2v3.6M12 19.2v3.6M1.2 12h3.6M19.2 12h3.6" />
            </svg>

            <span className="truncate">
              {nearest ? (
                <span className="font-semibold">{localized(nearest.station.name, lang)}</span>
              ) : locStatus === "locating" ? (
                t("locating", lang)
              ) : (
                t("useMyLocation", lang)
              )}
            </span>
          </button>
        </div>
      ) : null}



<<<<<<< HEAD
      <div className="pointer-events-none absolute inset-x-0 bottom-[calc(5.3rem+env(safe-area-inset-bottom))]  z-[600] flex flex-col gap-2 px-3 sm:inset-auto sm:bottom-auto sm:right-4 sm:top-20 sm:w-80">
        {/* bottom-[calc(7.5rem+env(safe-area-inset-bottom))] */}
=======
      <div className="pointer-events-none absolute inset-x-0 bottom-[calc(7.5rem+env(safe-area-inset-bottom))] z-[600] flex flex-col gap-2 px-3 sm:inset-auto sm:bottom-auto sm:right-4 sm:top-20 sm:w-80">
>>>>>>> 1167687df11b9061da98b1710297c3b4c13b4eaa
        {highlight && fromStation && toStation && (
          <div className="pointer-events-auto space-y-2 rounded-3xl border border-border bg-card p-3 shadow-xl">
            <div className="flex items-center gap-2">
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

            {highlight.legs && highlight.legs.length > 0 && (
              <div className="space-y-2 border-t border-border pt-2">
                {highlight.legs.map((leg, index) => {
                  const line = LINE_BY_ID[leg.line]!;
                  const isLast = index === highlight.legs!.length - 1;
                  return (
                    <div key={index} className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className="size-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: line.hex }}
                        />
                        <span className="text-xs font-medium" style={{ color: line.hex }}>
                          {localized(line.name, lang)}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-xs text-muted-foreground">
                          {localized(STATION_BY_ID[leg.fromId]!.name, lang)} →{" "}
                          {localized(STATION_BY_ID[leg.toId]!.name, lang)}
                        </span>
                        {leg.platform ? (
                          <span className="shrink-0 text-[10px] tabular-nums text-muted-foreground">
                            {t("platform", lang)} {leg.platform}
                          </span>
                        ) : null}
                      </div>
                      {!isLast && (
                        <div className="flex items-center gap-2 pl-4">
                          <span
                            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-2 py-1 text-xs font-medium shadow-sm"
                          >
                            <span
                              className="size-2 rounded-full"
                              style={{ backgroundColor: line.hex }}
                            />
                            <span>→</span>
                            <span
                              className="size-2 rounded-full"
                              style={{
                                backgroundColor: LINE_BY_ID[highlight.legs![index + 1]!.line]!.hex,
                              }}
                            />
                            <span className="text-foreground">
                              {t("changeAt", lang)}{" "}
                              {localized(STATION_BY_ID[leg.toId]!.name, lang)}
                            </span>
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {upcomingTrains.length > 0 && (
          <div className="pointer-events-auto space-y-2 rounded-3xl border border-border/60 bg-card/90 p-3 shadow-xl backdrop-blur-xl">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {t("upcomingTrains", lang)}
            </p>
            {!serviceOpen && (
              <p className="rounded-lg bg-destructive/10 py-1.5 text-center text-xs font-semibold text-destructive">
                {t("serviceClosed", lang)}
              </p>
            )}
            <div className="space-y-2">

              {upcomingTrains.map((train, index) => {
                const line = LINE_BY_ID[train.line]!;
                const destination = STATION_BY_ID[train.destinationId]!;
                const minutes = Math.round(train.etaSeconds / 60);
                return (
                  <div
                    key={`${train.line}-${train.direction}-${train.boardMin}-${index}`}
                    className="flex items-center gap-3 rounded-lg border border-border/60 bg-background/60 p-3"
                  >
                    <span
                      className="h-8 w-1.5 shrink-0 rounded-full"
                      style={{ backgroundColor: train.interCorridor ? "var(--line-blue)" : line.hex }}
                    />
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1.5 truncate text-sm font-medium">
                        <span
                          className="size-2 shrink-0 rounded-full"
                          style={{ backgroundColor: train.interCorridor ? "var(--line-blue)" : line.hex }}
                        />
                        {localized(destination.name, lang)}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatMinutes(train.boardMin, settings.use24h)}
                        {train.platform ? ` · ${t("platform", lang)} ${train.platform}` : ""}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      {train.interCorridor && (
                        <span className="rounded-full bg-[var(--line-blue)] px-1.5 py-0.5 text-[10px] font-semibold text-white">
                          Inter
                        </span>
                      )}
                      <span className="text-sm font-semibold tabular-nums">
                        {minutes <= 0 ? t("due", lang) : `${minutes} ${t("min", lang)}`}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {selected && (
          <StationPanel
            stationId={selected}
            nowMin={nowMin}
            sunday={sunday}
            onClose={() => {
              // Stay where the visitor is looking; the pill offers the way back.
              setFollowNearest(false);
              setSelected(null);
            }}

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

      <BookTicketButton visible={showTicketButton} />
      <BottomDock />
    </div>
  );
}
