import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ChevronDown, MapPin } from "lucide-react";
import { BookTicketButton, BottomDock, FloatingTopBar } from "@/components/metro/AppChrome";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useMetroClock } from "@/hooks/useMetroClock";
import { useUserLocation } from "@/hooks/useUserLocation";
import { LINE_BY_ID, STATIONS, STATION_BY_ID } from "@/lib/metro/data";
import { formatMinutes, journeyFare, planJourney } from "@/lib/metro/engine";
import { localized, t } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";
import { YELLOW_STATIONS } from "@/lib/metro/yellow";
import { YELLOW_BRIGHT_FROM, isBrightYellowStation } from "@/lib/metro/yellow-display";

export const Route = createFileRoute("/journey")({
  head: () => ({
    meta: [
      { title: "Chennai Metro Journey Planner | Times & Interchanges" },
      {
        name: "description",
        content:
          "Plan a Chennai Metro trip: next departure, arrival time, stop count and interchange at Alandur or Chennai Central. Built from the CMRL timetable.",
      },
      { property: "og:title", content: "Chennai Metro Journey Planner" },
      {
        property: "og:description",
        content:
          "Next departure, arrival time and interchange details for any Chennai Metro trip.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: JourneyPage,
});

function JourneyPage() {
  const { settings } = useSettings();
  const lang = settings.lang;
  const { nowMin, sunday, mounted } = useMetroClock(false, null);
  const [from, setFrom] = useState<string>("chennai-central");
  const { nearest } = useUserLocation();
  const [pinnedOrigin, setPinnedOrigin] = useState(false);

  // Start from the station the visitor is closest to, until they pick another.
  useEffect(() => {
    if (!pinnedOrigin && nearest && nearest.station.lines.some((line) => line !== "yellow")) setFrom(nearest.station.id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nearest?.station.id]);
  const [to, setTo] = useState<string>("airport");
  const [openLeg, setOpenLeg] = useState<number | null>(null);

  const sorted = useMemo(
    () =>
      STATIONS.filter(
        (station) =>
          station.lines.some((line) => line !== "yellow") || isBrightYellowStation(station.id),
      ).sort((a, b) => localized(a.name, lang).localeCompare(localized(b.name, lang))),
    [lang],
  );

  const isYellowOnly = (id: string) =>
    !STATION_BY_ID[id]?.lines.some((line) => line !== "yellow");
  const yellowTrip = from !== to && (isYellowOnly(from) || isYellowOnly(to));
  const yellowStops = useMemo(() => {
    if (!yellowTrip) return null;
    const ids = YELLOW_STATIONS.map((s) => s.id);
    const a = isYellowOnly(from) ? from : YELLOW_BRIGHT_FROM;
    const b = isYellowOnly(to) ? to : YELLOW_BRIGHT_FROM;
    const i = ids.indexOf(a);
    const j = ids.indexOf(b);
    if (i < 0 || j < 0) return null;
    const slice = i <= j ? ids.slice(i, j + 1) : ids.slice(j, i + 1).reverse();
    return slice;
  }, [from, to, yellowTrip]);

  // Recompute only when the minute flips, not on every clock tick.
  const nowMinute = Math.floor(nowMin);
  const plan = useMemo(
    () =>
      mounted && from && to && !yellowTrip ? planJourney(from, to, nowMinute, sunday) : null,
    [from, to, nowMinute, sunday, mounted, yellowTrip],
  );
  const yellowHex = LINE_BY_ID["yellow"]?.hex ?? "#f7cd37";
  const otherEnd = isYellowOnly(from) ? to : from;
  const needsChange = yellowTrip && !isYellowOnly(otherEnd) && otherEnd !== YELLOW_BRIGHT_FROM;

  return (
    <div className="relative flex min-h-screen flex-col bg-background text-foreground">
      <FloatingTopBar />
      <main className="mx-auto w-full max-w-2xl flex-1 space-y-5 px-4 pb-40 pt-20">
        <h1 className="text-2xl font-semibold tracking-tight">{t("journey", lang)}</h1>

        <div className="grid gap-4 rounded-3xl border border-border bg-card p-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label>{t("from", lang)}</Label>
            <Select
              value={from}
              onValueChange={(value) => {
                setPinnedOrigin(true);
                setFrom(value);
              }}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                {sorted.map((station) => (
                  <SelectItem key={station.id} value={station.id}>
                    {localized(station.name, lang)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-2">
            <Label>{t("to", lang)}</Label>
            <Select value={to} onValueChange={setTo}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="max-h-72">
                {sorted.map((station) => (
                  <SelectItem key={station.id} value={station.id}>
                    {localized(station.name, lang)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {from === to ? (
          <p className="text-sm text-muted-foreground">{t("selectStations", lang)}</p>
        ) : yellowTrip && yellowStops ? (
          <div className="space-y-3 rounded-3xl border border-border bg-card p-4">
            <p className="flex items-center gap-2 text-sm font-medium">
              <span className="size-2.5 rounded-full" style={{ backgroundColor: yellowHex }} />
              {lang === "ta" ? "மஞ்சள் வழித்தடம்" : "Yellow Line"} · {yellowStops.length - 1}{" "}
              {t("stops", lang)}
            </p>
            {needsChange && (
              <p className="rounded-lg border border-border bg-background/50 px-2.5 py-2 text-xs font-medium">
                {t("changeAt", lang)} {localized(STATION_BY_ID[YELLOW_BRIGHT_FROM]!.name, lang)}
              </p>
            )}
            <ul className="space-y-1 border-l-2 pl-3" style={{ borderColor: yellowHex }}>
              {yellowStops.map((id) => (
                <li key={id} className="text-xs">
                  {localized(STATION_BY_ID[id]!.name, lang)}
                </li>
              ))}
            </ul>
            <p className="rounded-lg bg-secondary px-2.5 py-2 text-xs text-muted-foreground">
              {lang === "ta"
                ? "மஞ்சள் வழித்தட நேர அட்டவணை இன்னும் கிடைக்கவில்லை."
                : "Yellow Line timings aren't available yet."}
            </p>
          </div>
        ) : !plan ? (
          <p className="text-sm text-muted-foreground">
            {mounted ? t("noRoute", lang) : t("selectStations", lang)}
          </p>
        ) : (
          <div className="space-y-4 rounded-3xl border border-border bg-card p-4">
            <div className="grid grid-cols-2 gap-3 text-center sm:grid-cols-4">
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  {t("depart", lang)}
                </p>
                <p className="text-lg font-semibold tabular-nums">
                  {formatMinutes(plan.departMin, settings.use24h)}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  {t("arrive", lang)}
                </p>
                <p className="text-lg font-semibold tabular-nums">
                  {formatMinutes(plan.arriveMin, settings.use24h)}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  {t("duration", lang)}
                </p>
                <p className="text-lg font-semibold tabular-nums">
                  {Math.max(1, Math.round(plan.arriveMin - plan.departMin))} {t("min", lang)}
                </p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-muted-foreground">
                  {t("fare", lang)}
                </p>
                <p className="text-lg font-semibold tabular-nums">
                  ₹{journeyFare(plan.legs)}
                </p>
                <p className="text-[10px] leading-tight text-muted-foreground">
                  {t("fareNote", lang)}
                </p>
              </div>
            </div>




            <ol className="space-y-4">
              {plan.legs.map((leg, index) => {
                const line = LINE_BY_ID[leg.line]!;
                const stops = leg.path ?? [];
                return (
                  <li key={index} className="flex gap-3">
                    <span
                      className="w-1.5 shrink-0 self-stretch rounded-full"
                      style={{ backgroundColor: line.hex }}
                      aria-hidden
                    />
                    <div className="min-w-0 flex-1 space-y-1">
                      <p className="text-sm font-medium" style={{ color: line.hex }}>
                        {localized(line.name, lang)} · {leg.stops} {t("stops", lang)}
                      </p>
                      <p className="flex items-center gap-2 text-sm text-muted-foreground">
                        {localized(STATION_BY_ID[leg.fromId]!.name, lang)}
                        <ArrowRight className="size-3.5 shrink-0" />
                        {localized(STATION_BY_ID[leg.toId]!.name, lang)}
                      </p>
                      <p className="text-xs tabular-nums text-muted-foreground">
                        {formatMinutes(leg.boardMin, settings.use24h)} –{" "}
                        {formatMinutes(leg.alightMin, settings.use24h)}
                        {leg.platform ? ` · ${t("platform", lang)} ${leg.platform}` : ""}
                      </p>
                      {stops.length > 0 && (
                        <>
                          <button
                            type="button"
                            onClick={() => setOpenLeg(openLeg === index ? null : index)}
                            className="flex items-center gap-1 text-xs font-medium text-primary"
                          >
                            {openLeg === index ? t("hideDetails", lang) : t("showDetails", lang)}
                            <ChevronDown
                              className={`size-3.5 transition-transform ${openLeg === index ? "rotate-180" : ""}`}
                            />
                          </button>
                          {openLeg === index && (
                            <ul className="mt-2 space-y-1 border-l border-border pl-3">
                              {stops.map((stop) => (
                                <li
                                  key={stop.stationId}
                                  className="flex items-center justify-between gap-3 text-xs"
                                >
                                  <span className="truncate">
                                    {localized(STATION_BY_ID[stop.stationId]!.name, lang)}
                                  </span>
                                  <span className="shrink-0 tabular-nums text-muted-foreground">
                                    {formatMinutes(stop.timeMin, settings.use24h)}
                                  </span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </>
                      )}
                      {index < plan.legs.length - 1 && (
                        <div className="flex items-center gap-2 rounded-lg border border-border bg-background/50 px-2.5 py-2">
                          <div className="flex items-center gap-1">
                            <span
                              className="h-4 w-1 rounded-full"
                              style={{ backgroundColor: line.hex }}
                              aria-hidden
                            />
                            <span className="text-[10px] text-muted-foreground">→</span>
                            <span
                              className="h-4 w-1 rounded-full"
                              style={{
                                backgroundColor: LINE_BY_ID[plan.legs[index + 1]!.line]!.hex,
                              }}
                              aria-hidden
                            />
                          </div>
                          <p className="text-xs font-medium text-foreground">
                            {t("changeAt", lang)}{" "}
                            {localized(STATION_BY_ID[leg.toId]!.name, lang)}
                          </p>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>

            <Button asChild variant="secondary" className="w-full">
              <Link to="/" search={{ from, to }}>
                <MapPin className="size-4" /> {t("openMap", lang)}
              </Link>
            </Button>
          </div>
        )}

        <p className="text-xs leading-relaxed text-muted-foreground">{t("disclaimer", lang)}</p>
      </main>
      <BookTicketButton />
      <BottomDock />
    </div>
  );
}
