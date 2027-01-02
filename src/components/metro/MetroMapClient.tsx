import "maplibre-gl/dist/maplibre-gl.css";
import { setWorkerUrl } from "maplibre-gl";
// maplibre resolves its worker relative to its own module URL, which breaks in a
// bundled build. `?worker&url` makes Vite bundle the worker *with its shared
// chunk* into one emitted asset, so tiles/layers load on any domain.
import maplibreWorkerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";

setWorkerUrl(maplibreWorkerUrl);
import MapGL, {


  Layer as MapLayer,
  Marker,
  Source as MapSource,
  type MapLayerMouseEvent,
  type MapRef,
} from "react-map-gl/maplibre";
import { createElement, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MAP_LINES, LINE_BY_ID, STATION_BY_ID, linePath, lineStations } from "@/lib/metro/data";
import { isBrightYellowStation, yellowDisplaySections } from "@/lib/metro/yellow-display";
import { isUnopenedYellowStation } from "@/lib/metro/yellow-service";
import { UPCOMING_CORRIDORS, upcomingCorridors } from "@/lib/metro/upcoming-network";
import { isSkywalkCardScale, usesVadapalaniSkywalk, VADAPALANI_SKYWALK } from "@/lib/metro/skywalk";
import { activeTrains, formatMinutes } from "@/lib/metro/engine";
import { localized, t } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";
import type { ActiveTrain, JourneyLeg } from "@/lib/metro/types";

export interface RouteInterchange {
  stationId: string;
  /** Line the traveller arrives on. */
  fromLine: string;
  /** Line the traveller continues on. */
  toLine: string;
}

export interface RouteHighlight {
  /** Track geometry of each highlighted leg, in travel order. */
  paths: [number, number][][];
  /** Station ids on the highlighted route. */
  stationIds: string[];
  /** Stations where the traveller must change line, with both lines. */
  interchanges?: RouteInterchange[];
  /** Journey endpoints, drawn as pins. */
  fromId?: string;
  toId?: string;
  /** Planned legs, used by the route card. */
  legs?: JourneyLeg[];
}

interface Props {
  nowMin: number;
  sunday: boolean;
  onSelectStation: (id: string | null) => void;
  selectedStation: string | null;
  /** Station that keeps the pulsing highlight even with no card open. */
  pulseStation?: string | null;
  highlight?: RouteHighlight | null;
  /** Visitor's device location, drawn as a blue "you are here" dot. */
  userLocation?: { lat: number; lng: number } | null;
  /** When set, the map zooms in on this point (e.g. the nearest station). */
  focus?: { lat: number; lng: number; zoom?: number; delayMs?: number; nonce?: number } | null;
  /** Increment to reset the map bearing/pitch so north is at the top. */
  resetNorthNonce?: number;
}

/** Colour used for a planned journey drawn on top of the network. */
const HIGHLIGHT_COLOR = "#e11d48";
const INTERCHANGE_COLOR = "#f59f0a";

/** Endpoint pin colours (origin / destination) — deliberately not the route red. */
const ORIGIN_COLOR = "#0a84ff";
const DESTINATION_COLOR = "#4f46e5";

/** Free CARTO vector basemaps — no API key, OSM data. */
const STYLE_LIGHT = "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json";
const STYLE_DARK = "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";

/** Pan limit: the metro corridors themselves, so the map stays on the network. */
const NETWORK_BOUNDS: [number, number, number, number] = (() => {
  const pts = MAP_LINES.flatMap((line) => linePath(line.id));
  const lats = pts.map((p) => p[0]);
  const lngs = pts.map((p) => p[1]);
  const pad = 0.2;
  return [
    Math.min(...lngs) - pad,
    Math.min(...lats) - pad,
    Math.max(...lngs) + pad,
    Math.max(...lats) + pad,
  ];
})();

/**
 * The dev JSX transform injects a `data-tsd-source` attribute on every JSX
 * element, and MapLibre rejects unknown source/layer properties. Creating the
 * elements imperatively keeps the props clean.
 */
function stripDevProps<T extends object>(props: T): T {
  const clean: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(props)) {
    if (key.startsWith("data-")) continue;
    clean[key] = value;
  }
  return clean as T;
}

function Source(props: React.ComponentProps<typeof MapSource>) {
  return createElement(MapSource, stripDevProps(props));
}

function Layer(props: React.ComponentProps<typeof MapLayer>) {
  return createElement(MapLayer, stripDevProps(props));
}

type StationFeature = {
  type: "Feature";
  properties: Record<string, string | number>;
  geometry: { type: "Point"; coordinates: [number, number] };
};

const STATION_LAYER = "metro-stations";
const STATION_LABEL_LAYER = "metro-station-labels";

function useDarkMode() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    const read = () => setDark(root.classList.contains("dark"));
    read();
    const observer = new MutationObserver(read);
    observer.observe(root, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);
  return dark;
}

export default function MetroMapClient({
  nowMin,
  sunday,
  onSelectStation,
  selectedStation,
  pulseStation,
  highlight,
  userLocation,
  focus,
  resetNorthNonce,
}: Props) {
  const { settings } = useSettings();
  const lang = settings.lang;
  const dark = useDarkMode();
  const yellowColor = typeof document === "undefined" ? "gold"
    : getComputedStyle(document.documentElement).getPropertyValue("--line-yellow-map").trim() || "gold";
  const mapRef = useRef<MapRef | null>(null);
  const [skywalkCardZoomedIn, setSkywalkCardZoomedIn] = useState(false);
  const updateSkywalkCardScale = useCallback(() => {
    const map = mapRef.current;
    if (!map) return;
    // Match MapLibre's standard 100 CSS-pixel metric scale, independent of DPR.
    const { clientWidth, clientHeight } = map.getContainer();
    const left = map.unproject([clientWidth / 2 - 50, clientHeight / 2]);
    const right = map.unproject([clientWidth / 2 + 50, clientHeight / 2]);
    setSkywalkCardZoomedIn(isSkywalkCardScale(left.distanceTo(right)));
  }, []);
  const [selectedTrainId, setSelectedTrainId] = useState<string | null>(null);
  // A train tap can land on the station circle underneath when the train dwells
  // at a platform; remember the tap so the station handler can ignore it.
  const trainTapAt = useRef(0);

  const trains = useMemo(
    () => activeTrains({ nowMin, sunday }),
    [nowMin, sunday],
  );

  const visibleLines = MAP_LINES;
  const upcomingGeo = useMemo(() => ({
    type: "FeatureCollection" as const,
    features: upcomingCorridors(settings.showUpcomingRoutes).map((corridor) => ({
      type: "Feature" as const,
      properties: { color: corridor.color, name: localized(corridor.name, lang), id: corridor.id },
      geometry: { type: "MultiLineString" as const, coordinates: corridor.paths.map((path) => path.map(([lat, lng]) => [lng, lat])) },
    })),
  }), [settings.showUpcomingRoutes, lang]);

  const focusStation = selectedStation ?? pulseStation ?? null;
  const focusStationData = focusStation ? STATION_BY_ID[focusStation] : undefined;

  const selectedTrain = selectedTrainId
    ? trains.find((tr) => tr.id === selectedTrainId) ?? null
    : null;

  const selectTrain = (train: ActiveTrain) => {
    trainTapAt.current = Date.now();
    // A train dwelling at a platform represents that station on the map.
    if (train.atStation && STATION_BY_ID[train.currentStationId]) {
      setSelectedTrainId(null);
      onSelectStation(train.currentStationId);
      return;
    }
    onSelectStation(null);
    setSelectedTrainId(train.id);
  };

  const highlightedStations = useMemo(
    () => new Set(highlight?.stationIds ?? []),
    [highlight],
  );

  const routeInterchanges = useMemo(() => {
    const map = new Map<string, RouteInterchange>();
    for (const ic of highlight?.interchanges ?? []) map.set(ic.stationId, ic);
    return map;
  }, [highlight]);

  const skywalkOnRoute = highlight?.interchanges?.some(usesVadapalaniSkywalk) ?? false;
  const showSkywalk = skywalkOnRoute || !highlight;
  const skywalkGeo = useMemo(() => ({
    type: "Feature" as const,
    properties: {},
    geometry: { type: "LineString" as const, coordinates: VADAPALANI_SKYWALK.map(([lat, lng]) => [lng, lat]) },
  }), []);

  /** Track geometry of every visible corridor as one GeoJSON collection. */
  const trackGeo = useMemo(
    () => ({
      type: "FeatureCollection" as const,
      features: visibleLines.flatMap((line) => (line.id === "yellow"
        ? yellowDisplaySections(settings.showUpcomingRoutes)
        : [{ emphasis: "bright", path: linePath(line.id) }]).map((section) => ({
        type: "Feature" as const,
        properties: { color: line.id === "yellow" ? yellowColor : line.hex, lineId: line.id, emphasis: section.emphasis },
        geometry: {
          type: "LineString" as const,
          coordinates: section.path.map(([lat, lng]) => [lng, lat]),
        },
      }))),
    }),
    [visibleLines, yellowColor, settings.showUpcomingRoutes],
  );

  const highlightGeo = useMemo(
    () => ({
      type: "FeatureCollection" as const,
      features: (highlight?.paths ?? []).map((path) => ({
        type: "Feature" as const,
        properties: {},
        geometry: {
          type: "LineString" as const,
          coordinates: path.map(([lat, lng]) => [lng, lat]),
        },
      })),
    }),
    [highlight],
  );

  const stationGeo = useMemo(() => {
    const seen = new Set<string>();
    const features: StationFeature[] = [];
    for (const line of visibleLines) {
      for (const station of lineStations(line.id)) {
        if (!settings.showUpcomingRoutes && line.id === "yellow" &&
          (!isBrightYellowStation(station.id) || isUnopenedYellowStation(station.id))) continue;
        if (seen.has(station.id)) continue;
        seen.add(station.id);
        const change = routeInterchanges.get(station.id);
        const onRoute = highlightedStations.has(station.id);
        const isEndpoint = station.id === highlight?.fromId || station.id === highlight?.toId;
        const color = change
          ? INTERCHANGE_COLOR
          : onRoute
          ? HIGHLIGHT_COLOR
          : station.interchange
          ? INTERCHANGE_COLOR
          : line.id === "yellow" ? yellowColor : line.hex;
        features.push({
          type: "Feature",
          properties: {
            id: station.id,
            name: localized(station.name, lang),
            label: localized(station.name, lang),
            color,
            fill: onRoute || change ? color : "#ffffff",
            radius: change ? 8 : onRoute ? 7 : station.interchange ? 6 : 4.5,
            opacity: highlight && !onRoute && !change ? 0.45
              : line.id === "yellow" && (!isBrightYellowStation(station.id) || isUnopenedYellowStation(station.id)) ? 0.3 : 1,
            hideLabel: isEndpoint || station.id === selectedStation ? 1 : 0,
          },
          geometry: { type: "Point", coordinates: [station.lng, station.lat] },
        });
      }
    }
    return { type: "FeatureCollection" as const, features };
  }, [visibleLines, routeInterchanges, highlightedStations, highlight, lang, selectedStation, yellowColor, settings.showUpcomingRoutes]);

  /** Initial framing: the visible network, or the planned journey when set. */
  const bounds = useMemo<[[number, number], [number, number]] | null>(() => {
    const pts = highlight?.paths.length
      ? highlight.paths.flat()
      : [...visibleLines.flatMap((line) => line.id === "yellow"
          ? yellowDisplaySections(settings.showUpcomingRoutes).flatMap((section) => section.path)
          : linePath(line.id)),
          ...(settings.showUpcomingRoutes ? UPCOMING_CORRIDORS.flatMap((corridor) => corridor.paths.flat()) : [])];
    if (!pts.length) return null;
    const lats = pts.map((p) => p[0]);
    const lngs = pts.map((p) => p[1]);
    return [
      [Math.min(...lngs), Math.min(...lats)],
      [Math.max(...lngs), Math.max(...lats)],
    ];
  }, [visibleLines, highlight, settings.showUpcomingRoutes]);

  const boundsKey = bounds ? bounds.flat().map((n) => n.toFixed(4)).join(",") : "";
  const appliedBounds = useRef<string | null>(null);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !bounds || appliedBounds.current === boundsKey) return;
    appliedBounds.current = boundsKey;
    map.fitBounds(bounds, { padding: 60, animate: false });
  }, [bounds, boundsKey]);

  // Fly to the requested point, keeping it ~35% from the top of the viewport.
  const focusSignature = focus
    ? `${focus.lat.toFixed(5)},${focus.lng.toFixed(5)},${focus.zoom ?? 15},${focus.delayMs ?? 0},${focus.nonce ?? 0}`
    : "";
  const appliedFocus = useRef<string | null>(null);

  useEffect(() => {
    if (!focus || appliedFocus.current === focusSignature) return;
    const run = () => {
      const map = mapRef.current;
      if (!map || appliedFocus.current === focusSignature) return;
      appliedFocus.current = focusSignature;
      const height = map.getContainer().clientHeight;
      map.flyTo({
        center: [focus.lng, focus.lat],
        zoom: focus.zoom ?? 15,
        bearing: 0,
        pitch: 0,
        offset: [0, -(0.5 - 0.35) * height],
        duration: 1100,
        essential: true,
      });
    };
    if (!focus.delayMs) {
      run();
      return;
    }
    const id = window.setTimeout(run, focus.delayMs);
    return () => window.clearTimeout(id);
  }, [focus, focusSignature]);

  // Reset bearing/pitch so north stays at the top of the display.
  const appliedNorth = useRef<number | null>(null);
  useEffect(() => {
    if (resetNorthNonce == null || appliedNorth.current === resetNorthNonce) return;
    const map = mapRef.current;
    if (!map) return;
    appliedNorth.current = resetNorthNonce;
    // A pending fly-to already includes bearing/pitch 0; jumping here would
    // cancel that animation, so leave a moving map alone.
    if (map.isMoving()) return;
    map.setBearing(0);
    map.setPitch(0);
  }, [resetNorthNonce]);


  const handleClick = useCallback(
    (event: MapLayerMouseEvent) => {
      // Ignore the click that bubbles from a train dwelling here.
      if (Date.now() - trainTapAt.current < 500) return;
      const feature = event.features?.[0];
      const id = feature?.properties?.["id"] as string | undefined;
      if (!id) return;
      setSelectedTrainId(null);
      onSelectStation(id);
    },
    [onSelectStation],
  );

  return (
    <div className="relative h-full w-full">
      <MapGL
        ref={mapRef}
        mapStyle={dark ? STYLE_DARK : STYLE_LIGHT}
        initialViewState={{ longitude: 80.24, latitude: 13.06, zoom: 11 }}
        maxBounds={NETWORK_BOUNDS}
        minZoom={10}
        maxZoom={20}
        onLoad={updateSkywalkCardScale}
        onMove={updateSkywalkCardScale}
        onResize={updateSkywalkCardScale}
        attributionControl={{ compact: true }}
        dragRotate={false}
        pitchWithRotate={false}
        touchZoomRotate
        interactiveLayerIds={[STATION_LAYER, STATION_LABEL_LAYER]}
        onClick={handleClick}
        onMouseMove={(event) => {
          const map = mapRef.current;
          if (!map) return;
          map.getCanvas().style.cursor = event.features?.length ? "pointer" : "";
        }}
        style={{ width: "100%", height: "100%" }}
        cursor="grab"
      >
        <Source id="upcoming-routes" type="geojson" data={upcomingGeo}>
          <Layer id="upcoming-routes-line" type="line"
            layout={{ "line-cap": "round", "line-join": "round" }}
            paint={{ "line-color": ["get", "color"], "line-width": 4,
              "line-opacity": highlight ? 0.12 : 0.25, "line-dasharray": [2, 1.5] }} />
          <Layer id="upcoming-routes-labels" type="symbol" minzoom={10}
            layout={{ "symbol-placement": "line", "text-field": ["get", "name"], "text-size": 11,
              "text-offset": [0, -1], "text-allow-overlap": false }}
            paint={{ "text-color": dark ? "#a1a1aa" : "#71717a", "text-opacity": 0.7,
              "text-halo-color": dark ? "#18181b" : "#ffffff", "text-halo-width": 1.5 }} />
        </Source>
        <Source id="metro-tracks" type="geojson" data={trackGeo}>
          <Layer
            id="metro-tracks-line"
            type="line"
            filter={["!=", ["get", "lineId"], "yellow"]}
            layout={{ "line-cap": "round", "line-join": "round" }}
            paint={{
              "line-color": ["get", "color"],
              "line-width": ["interpolate", ["linear"], ["zoom"], 10, 3, 14, 5.5, 17, 8],
              "line-opacity": highlight ? 0.35 : 0.9,
            }}
          />
          <Layer
            id="metro-yellow-line"
            type="line"
            filter={["all", ["==", ["get", "lineId"], "yellow"], ["==", ["get", "emphasis"], "faded"]]}
            layout={{ "line-cap": "round", "line-join": "round" }}
            paint={{ "line-color": ["get", "color"], "line-width": 4,
              "line-opacity": highlight ? 0.15 : 0.22 }}
          />
          <Layer
            id="metro-yellow-bright-line"
            type="line"
            filter={["all", ["==", ["get", "lineId"], "yellow"], ["==", ["get", "emphasis"], "bright"]]}
            layout={{ "line-cap": "round", "line-join": "round" }}
            paint={{ "line-color": ["get", "color"],
              "line-width": ["interpolate", ["linear"], ["zoom"], 10, 3, 14, 5.5, 17, 8],
              "line-opacity": highlight ? 0.35 : 1 }}
          />
        </Source>

        <Source id="metro-highlight" type="geojson" data={highlightGeo}>
          <Layer
            id="metro-highlight-line"
            type="line"
            layout={{ "line-cap": "round", "line-join": "round" }}
            paint={{
              "line-color": HIGHLIGHT_COLOR,
              "line-width": ["interpolate", ["linear"], ["zoom"], 10, 4, 14, 6.5, 17, 9],
              "line-opacity": 0.95,
            }}
          />
        </Source>

        {showSkywalk && (
          <Source id="vadapalani-skywalk" type="geojson" data={skywalkGeo}>
            <Layer id="vadapalani-skywalk-outline" type="line"
              layout={{ "line-cap": "round", "line-join": "round" }}
              paint={{ "line-color": dark ? "#18181b" : "#ffffff", "line-width": skywalkOnRoute ? 10 : 8 }} />
            <Layer id="vadapalani-skywalk-path" type="line"
              layout={{ "line-cap": "round", "line-join": "round" }}
              paint={{ "line-color": INTERCHANGE_COLOR, "line-width": skywalkOnRoute ? 6 : 4, "line-dasharray": [1.5, 1] }} />
          </Source>
        )}

        <Source id="metro-stations-src" type="geojson" data={stationGeo}>
          <Layer
            id={STATION_LAYER}
            type="circle"
            paint={{
              "circle-radius": [
                "interpolate",
                ["linear"],
                ["zoom"],
                10,
                ["*", ["get", "radius"], 0.7],
                17,
                ["*", ["get", "radius"], 1.5],
              ],
              "circle-color": ["get", "fill"],
              "circle-stroke-color": ["get", "color"],
              "circle-stroke-width": 2.5,
              "circle-opacity": ["get", "opacity"],
              "circle-stroke-opacity": ["get", "opacity"],
            }}
          />
          <Layer
            id={STATION_LABEL_LAYER}
            type="symbol"
            filter={["==", ["get", "hideLabel"], 0]}
            layout={{
              "text-field": ["get", "label"],//13
               "text-size": settings.stationLabels ? 15 : 13,
              "text-offset": [0, -1.25],
              "text-anchor": "bottom",
              "text-allow-overlap": false,
              "text-padding": 3,
              visibility: settings.stationLabels ? "visible" : "none",
            }}
            paint={{
              "text-color": dark ? "#f4f4f5" : "#18181b",
              "text-halo-color": dark ? "rgba(0,0,0,0.85)" : "rgba(255,255,255,0.9)",
              "text-halo-width": 1.8,
              "text-opacity": ["get", "opacity"],
            }}
          />
        </Source>

        {showSkywalk && skywalkCardZoomedIn && (
          <Marker longitude={80.2113836} latitude={13.0507891} anchor="bottom" offset={[0, -12]} style={{ zIndex: 4 }}>
            <div className="pointer-events-none max-w-56 rounded-lg border border-border bg-card px-2.5 py-1.5 text-center shadow-lg" data-testid="vadapalani-skywalk-label">
              <p className="text-xs font-semibold text-foreground">{t("vadapalaniSkywalk", lang)}</p>
              <p className="flex items-center justify-center gap-1.5 text-[10px] text-muted-foreground">
                <span className="size-2 rounded-full bg-line-yellow" />
                <span>↔</span><span className="size-2 rounded-full bg-line-green" />
              </p>
              {skywalkOnRoute && <p className="mt-1 text-[10px] text-foreground">{t("skywalkTransfer", lang)}</p>}
            </div>
          </Marker>
        )}

        {highlight?.fromId && STATION_BY_ID[highlight.fromId] ? (
          <EndpointPin
            kind="from"
            lat={STATION_BY_ID[highlight.fromId]!.lat}
            lng={STATION_BY_ID[highlight.fromId]!.lng}
            label={`${t("origin", lang)}: ${localized(STATION_BY_ID[highlight.fromId]!.name, lang)}`}
          />
        ) : null}

        {highlight?.toId && STATION_BY_ID[highlight.toId] ? (
          <EndpointPin
            kind="to"
            lat={STATION_BY_ID[highlight.toId]!.lat}
            lng={STATION_BY_ID[highlight.toId]!.lng}
            label={`${t("destination", lang)}: ${localized(STATION_BY_ID[highlight.toId]!.name, lang)}`}
          />
        ) : null}

        {highlight?.interchanges?.map((change, index) => {
          const station = STATION_BY_ID[change.stationId];
          const fromLine = LINE_BY_ID[change.fromLine];
          const toLine = LINE_BY_ID[change.toLine];
          if (!station || !fromLine || !toLine) return null;
          return (
            <Marker
              key={`change-${change.stationId}-${index}`}
              longitude={station.lng}
              latitude={station.lat}
              anchor="bottom"
              offset={[0, -16]}
              style={{ zIndex: 4 }}
            >
              <div className="pointer-events-none flex flex-col items-center rounded-lg border border-border bg-card px-2.5 py-1 shadow-lg">
                <span className="whitespace-nowrap text-[10px] font-medium tracking-wide text-muted-foreground">
                  {t("changeAt", lang)}
                </span>
                <span className="whitespace-nowrap text-xs font-semibold text-foreground">
                  {localized(station.name, lang)}
                </span>
                <div className="mt-1 flex items-center gap-1.5">
                  <span
                    className="size-2.5 rounded-full ring-1 ring-white/80"
                    style={{ backgroundColor: fromLine.hex }}
                  />
                  <span className="text-[10px] text-muted-foreground">→</span>
                  <span
                    className="size-2.5 rounded-full ring-1 ring-white/80"
                    style={{ backgroundColor: toLine.hex }}
                  />
                </div>
              </div>
            </Marker>
          );
        })}

        {focusStationData ? (
          <Marker
            key={`focus-${focusStation}`}
            longitude={focusStationData.lng}
            latitude={focusStationData.lat}
            style={{ zIndex: 1 }}
          >
            <span
              className="metro-focus"
              style={
                {
                  "--focus-color": LINE_BY_ID[focusStationData.lines[0]!]?.hex ?? HIGHLIGHT_COLOR,
                } as React.CSSProperties
              }
            >
              <span className="metro-focus-wave" />
              <span className="metro-focus-wave" />
              <span className="metro-focus-wave" />
              <span className="metro-focus-core">
                <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
                  <circle cx="12" cy="12" r="6" />
                </svg>
              </span>
            </span>
          </Marker>
        ) : null}

        {userLocation ? (
          <Marker longitude={userLocation.lng} latitude={userLocation.lat} style={{ zIndex: 2 }}>
            <span className="metro-user-dot" aria-label={t("youAreHere", lang)} />
          </Marker>
        ) : null}

        {trains.map((train) => {
          // Inter-corridor trains take the colour of the corridor they run on.
          // Inter-corridor runs stay blue even while on the green corridor, so
          // riders can spot the through service.
          const line =
            train.interCorridor && train.currentLine === "green"
              ? LINE_BY_ID["blue"]!
              : LINE_BY_ID[train.currentLine] ?? LINE_BY_ID[train.line]!;
          const sign = train.direction === 0 ? 1 : -1;
          const theta = ((train.bearing + 90 * sign) * Math.PI) / 180;
          return (
            <Marker
              key={train.id}
              longitude={train.lng}
              latitude={train.lat}
              offset={[4 * Math.sin(theta), -4 * Math.cos(theta)]}
              style={{ zIndex: 5 }}
              onClick={() => selectTrain(train)}
            >
              <span
                className="metro-train-dot"
                data-testid={`train-${train.id}`}
                data-run-id={train.runId}
                data-waiting={train.waitingForDeparture}
                data-station={train.currentStationId}
                style={
                  {
                    "--train-color": line.id === "yellow" ? yellowColor : line.hex,
                    transform: `rotate(${train.bearing}deg)`,
                  } as React.CSSProperties
                }
                onPointerDown={() => selectTrain(train)}
              >
                <svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor">
                  <path d="M12 2 4 20l8-4 8 4z" />
                </svg>
              </span>
            </Marker>
          );
        })}

        {selectedTrain ? (
          <Marker
            longitude={selectedTrain.lng}
            latitude={selectedTrain.lat}
            anchor="bottom"
            offset={[0, -18]}
            style={{ zIndex: 10 }}
          >
            <div className="w-[min(19rem,calc(100vw-1.5rem))] text-left">
              <div className="relative rounded-2xl border border-border/60 bg-card p-3 shadow-2xl">
                <button
                  type="button"
                  aria-label={t("close", lang)}
                  onClick={() => setSelectedTrainId(null)}
                  className="absolute right-2 top-2 rounded-full p-1 text-muted-foreground hover:bg-muted"
                >
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 6 6 18M6 6l12 12" />
                  </svg>
                </button>
                <p className="pr-5 text-xs font-semibold">
                  {t("towards", lang)}:{" "}
                  {localized(STATION_BY_ID[selectedTrain.destinationId]!.name, lang)}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  {selectedTrain.atStation
                    ? `${t("atStation", lang)}: ${localized(STATION_BY_ID[selectedTrain.currentStationId]!.name, lang)}`
                    : `${t("nextStation", lang)}: ${localized(STATION_BY_ID[selectedTrain.nextStationId]!.name, lang)}`}
                </p>
                {selectedTrain.platform ? (
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {t("platform", lang)}:{" "}
                    <span className="font-medium">{selectedTrain.platform}</span>
                  </p>
                ) : null}
                {selectedTrain.waitingForDeparture ? (
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {t("depart", lang)}: {formatMinutes(selectedTrain.departureMin, settings.use24h)}
                  </p>
                ) : null}
              </div>
            </div>
          </Marker>
        ) : null}
      </MapGL>
    </div>
  );
}



function EndpointPin({
  kind,
  lat,
  lng,
  label,
}: {
  kind: "from" | "to";
  lat: number;
  lng: number;
  label: string;
}) {
  const color = kind === "from" ? ORIGIN_COLOR : DESTINATION_COLOR;
  return (
    <Marker longitude={lng} latitude={lat} anchor="bottom" style={{ zIndex: 7 }}>
      <span className="flex flex-col items-center">
        <span className="metro-endpoint-label">{label}</span>
        <span className="metro-pin" style={{ "--pin-color": color } as React.CSSProperties}>
          <svg viewBox="0 0 24 24" width="44" height="44" fill="currentColor">
            <path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7z" />
            <circle cx="12" cy="9" r="2.6" fill="#fff" />
          </svg>
        </span>
      </span>
    </Marker>
  );
}
