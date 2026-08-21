import "leaflet/dist/leaflet.css";
import {
  CircleMarker,
  MapContainer,
  Marker,
  Polyline,
  TileLayer,
  Tooltip,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { LINES, LINE_BY_ID, STATION_BY_ID, linePath, lineStations } from "@/lib/metro/data";
import { activeTrains } from "@/lib/metro/engine";
import { localized, t } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";
import type { ActiveTrain } from "@/lib/metro/types";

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
}



/** Colour used for a planned journey drawn on top of the network. */
const HIGHLIGHT_COLOR = "#e11d48";

/** Endpoint pin colours (origin / destination) — deliberately not the route red. */
const ORIGIN_COLOR = "#0a84ff";
const DESTINATION_COLOR = "#4f46e5";

/** Pan limit: the metro corridors themselves, so the map stays on the network. */
const NETWORK_BOUNDS = (() => {
  const pts = LINES.flatMap((line) => linePath(line.id));
  const lats = pts.map((p) => p[0]);
  const lngs = pts.map((p) => p[1]);
  // Generous padding so the corridor ends can be panned into the middle of the
  // viewport instead of being pinned against the screen edge.
  const pad = 0.2;
  return L.latLngBounds(
    [Math.min(...lats) - pad, Math.min(...lngs) - pad],
    [Math.max(...lats) + pad, Math.max(...lngs) + pad],
  );
})();

/** Metres, converted to degrees, used to split the two directions apart. */
const TRACK_OFFSET_M = 7;

/** Nudge a train sideways off the centreline so both directions stay visible. */
function offsetForDirection(train: ActiveTrain): [number, number] {
  const sign = train.direction === 0 ? 1 : -1;
  // Perpendicular to the direction of travel.
  const rad = ((train.bearing + 90 * sign) * Math.PI) / 180;
  const dLat = (TRACK_OFFSET_M * Math.cos(rad)) / 111_320;
  const dLng =
    (TRACK_OFFSET_M * Math.sin(rad)) / (111_320 * Math.cos((train.lat * Math.PI) / 180));
  return [train.lat + dLat, train.lng + dLng];
}

function endpointIcon(kind: "from" | "to") {
  const color = kind === "from" ? ORIGIN_COLOR : DESTINATION_COLOR;
  return L.divIcon({
    className: "metro-endpoint-icon",
    iconSize: [44, 54],
    iconAnchor: [22, 52],
    html: `<span style="--pin-color:${color}" class="metro-pin"><svg viewBox="0 0 24 24" width="44" height="44" fill="currentColor"><path d="M12 2a7 7 0 0 0-7 7c0 5 7 13 7 13s7-8 7-13a7 7 0 0 0-7-7z"/><circle cx="12" cy="9" r="2.6" fill="#fff"/></svg></span>`,
  });
}

/** Big pulsing marker for the station whose detail card is open. */
function focusIcon(hex: string) {
  return L.divIcon({
    className: "metro-focus-icon",
    iconSize: [72, 72],
    iconAnchor: [36, 36],
    html: `<span style="--focus-color:${hex}" class="metro-focus"><span class="metro-focus-wave"></span><span class="metro-focus-wave"></span><span class="metro-focus-wave"></span><span class="metro-focus-core"><svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><circle cx="12" cy="12" r="6"/></svg></span></span>`,
  });
}


function trainIcon(train: ActiveTrain, hex: string) {
  return L.divIcon({
    className: "metro-train-icon",
    iconSize: [22, 22],
    iconAnchor: [11, 11],
    html: `<span style="--train-color:${hex};transform:rotate(${train.bearing}deg)" class="metro-train-dot"><svg viewBox="0 0 24 24" width="12" height="12" fill="currentColor"><path d="M12 2 4 20l8-4 8 4z"/></svg></span>`,
  });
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
}: Props) {
  const { settings } = useSettings();
  const lang = settings.lang;
  const [selectedTrainId, setSelectedTrainId] = useState<string | null>(null);
  // Line geometry is heavy to re-project; hide it while a zoom is in flight.
  const [zooming, setZooming] = useState(false);
  // A train tap can land on the station circle underneath when the train dwells
  // at a platform; remember the tap so the station handler can ignore it.
  const trainTapAt = useRef(0);

  // While a zoom animation runs, reuse the last computed positions so the map
  // animation gets the whole frame budget instead of re-simulating every train.
  const frozenTrains = useRef<ActiveTrain[]>([]);
  const trains = useMemo(() => {
    if (zooming) return frozenTrains.current;
    const list = activeTrains({ nowMin, sunday, lines: settings.visibleLines });
    frozenTrains.current = list;
    return list;
  }, [nowMin, sunday, settings.visibleLines, zooming]);

  const focusStation = selectedStation ?? pulseStation ?? null;

  // Keep one stable icon instance per selected station: rebuilding it on every
  // animation frame replaced the DOM and restarted the pulse animation.
  const focusMarkerIcon = useMemo(() => {
    const station = focusStation ? STATION_BY_ID[focusStation] : undefined;
    if (!station) return null;
    return focusIcon(LINE_BY_ID[station.lines[0]!]?.hex ?? HIGHLIGHT_COLOR);
  }, [focusStation]);


  const selectedTrain = selectedTrainId
    ? trains.find((tr) => tr.id === selectedTrainId) ?? null
    : null;

  const selectTrain = (train: ActiveTrain, event: L.LeafletMouseEvent) => {
    // The train marker moves every animation frame. Selecting on pointer-down
    // prevents the moving DOM icon from disappearing before a click completes.
    L.DomEvent.stopPropagation(event.originalEvent);
    trainTapAt.current = Date.now();
    // A train dwelling at a platform represents that station on the map.
    // Open the station card instead of the moving-train card in this state.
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


  const bounds = useMemo(() => {
    if (highlight?.paths.length) {
      const pts = highlight.paths.flat();
      const lats = pts.map((p) => p[0]);
      const lngs = pts.map((p) => p[1]);
      return L.latLngBounds(
        [Math.min(...lats), Math.min(...lngs)],
        [Math.max(...lats), Math.max(...lngs)],
      );
    }
    const pts = LINES.filter((line) => settings.visibleLines.includes(line.id)).flatMap((line) =>
      linePath(line.id),
    );
    if (!pts.length) return undefined;
    const lats = pts.map((p) => p[0]);
    const lngs = pts.map((p) => p[1]);
    return L.latLngBounds(
      [Math.min(...lats), Math.min(...lngs)],
      [Math.max(...lats), Math.max(...lngs)],
    );
  }, [settings.visibleLines, highlight]);

  return (
    <div className="relative h-full w-full">
    <MapContainer
      key={bounds ? bounds.toBBoxString() : "empty"}
      center={[13.06, 80.24]}
      zoom={11}
      {...(bounds ? { bounds, boundsOptions: { padding: [60, 60] as [number, number] } } : {})}
      maxBounds={NETWORK_BOUNDS}
      maxBoundsViscosity={0.4}
      minZoom={10}
      maxZoom={17}
      // Leaflet's default whole-step zoom: fractional/smooth zoom made manual
      // pinch and wheel gestures re-project geometry continuously and stutter.
      // Canvas keeps line + station geometry on one bitmap, so a zoom step
      // no longer re-lays-out hundreds of SVG nodes.
      preferCanvas
      scrollWheelZoom
      className="h-full w-full bg-muted"
      zoomControl={false}
    >
      {bounds ? <FitBounds bounds={bounds} /> : null}
      <ZoomGate onChange={setZooming} />
      {focus ? (
        <FlyTo
          lat={focus.lat}
          lng={focus.lng}
          zoom={focus.zoom ?? 15}
          delayMs={focus.delayMs ?? 0}
          nonce={focus.nonce ?? 0}
        />
      ) : null}


      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
      />

      {!zooming &&
        LINES.filter((line) => settings.visibleLines.includes(line.id)).map((line) => (
          <Polyline
            key={line.id}
            positions={linePath(line.id)}
            pathOptions={{
              color: line.hex,
              weight: 6,
              // Lines sit on top after a zoom re-render; keep taps on stations.
              interactive: false,
              opacity: highlight ? 0.35 : 0.85,
              lineCap: "round",
            }}
          />
        ))}

      {!zooming &&
        highlight?.paths.map((path, index) => (
          <Polyline
            key={`highlight-${index}`}
            positions={path}
            pathOptions={{
              color: HIGHLIGHT_COLOR,
              weight: 7,
              opacity: 0.95,
              lineCap: "round",
              interactive: false,
            }}
          />
        ))}


      {highlight?.fromId && STATION_BY_ID[highlight.fromId] ? (
        <Marker
          position={[
            STATION_BY_ID[highlight.fromId]!.lat,
            STATION_BY_ID[highlight.fromId]!.lng,
          ]}
          icon={endpointIcon("from")}
          zIndexOffset={700}
        >
          <Tooltip direction="top" offset={[0, -48]} permanent>
            {t("origin", lang)}: {localized(STATION_BY_ID[highlight.fromId]!.name, lang)}
          </Tooltip>
        </Marker>
      ) : null}

      {highlight?.toId && STATION_BY_ID[highlight.toId] ? (
        <Marker
          position={[STATION_BY_ID[highlight.toId]!.lat, STATION_BY_ID[highlight.toId]!.lng]}
          icon={endpointIcon("to")}
          zIndexOffset={700}
        >
          <Tooltip direction="top" offset={[0, -48]} permanent>
            {t("destination", lang)}: {localized(STATION_BY_ID[highlight.toId]!.name, lang)}
          </Tooltip>
        </Marker>
      ) : null}

      {focusStation && STATION_BY_ID[focusStation] && focusMarkerIcon ? (
        <Marker
          key={`focus-${focusStation}`}
          position={[
            STATION_BY_ID[focusStation]!.lat,
            STATION_BY_ID[focusStation]!.lng,
          ]}
          icon={focusMarkerIcon}
          // Sit below the train markers so a train dwelling at the selected
          // station stays visible on top of the pulse animation.
          zIndexOffset={100}
          interactive={false}
        />
      ) : null}



      {LINES.filter((line) => settings.visibleLines.includes(line.id)).flatMap((line) =>
        lineStations(line.id).map((station) => {
          const onRoute = highlightedStations.has(station.id);
          const change = routeInterchanges.get(station.id);
          const isChange = Boolean(change);
          const isEndpoint =
            station.id === highlight?.fromId || station.id === highlight?.toId;
          const labelPermanent =
            settings.stationLabels && station.id !== selectedStation && !isEndpoint;

          return (
            <CircleMarker
              key={`${line.id}-${station.id}`}
              center={[station.lat, station.lng]}
              radius={isChange ? 10 : onRoute ? 8 : station.interchange ? 7 : 5}
              pathOptions={{
                color: isChange
                  ? "#f59f0a"
                  : onRoute
                  ? HIGHLIGHT_COLOR
                  : station.interchange
                  ? "#f59f0a"
                  : line.hex,
                fillColor: isChange
                  ? "#f59f0a"
                  : onRoute
                  ? HIGHLIGHT_COLOR
                  : selectedStation === station.id
                  ? line.hex
                  : "#ffffff",
                fillOpacity: 1,
                weight: isChange ? 4 : 3,
                opacity: highlight && !onRoute && !isChange ? 0.45 : 1,
              }}
              eventHandlers={{
                click: () => {
                  // Ignore the click that bubbles from a train dwelling here.
                  if (Date.now() - trainTapAt.current < 500) return;
                  setSelectedTrainId(null);
                  onSelectStation(station.id);
                },
              }}
            >
              <Tooltip
                key={labelPermanent ? "permanent" : "hover"}
                direction="top"
                offset={[0, -6]}
                permanent={labelPermanent}
                interactive
                className="metro-station-label"
              >
                {change ? (
                  <span className="flex flex-col gap-0.5">
                    <span className="font-semibold">
                      {t("changeAt", lang)} {localized(station.name, lang)}
                    </span>
                    <span className="flex items-center gap-1">
                      <span
                        className="inline-block size-2 rounded-full"
                        style={{ backgroundColor: LINE_BY_ID[change.fromLine]?.hex }}
                      />
                      {localized(LINE_BY_ID[change.fromLine]!.name, lang)}
                      <span aria-hidden>→</span>
                      <span
                        className="inline-block size-2 rounded-full"
                        style={{ backgroundColor: LINE_BY_ID[change.toLine]?.hex }}
                      />
                      {localized(LINE_BY_ID[change.toLine]!.name, lang)}
                    </span>
                  </span>
                ) : (
                  localized(station.name, lang)
                )}
              </Tooltip>
            </CircleMarker>
          );
        }),
      )}

      {userLocation && (
        <CircleMarker
          center={[userLocation.lat, userLocation.lng]}
          radius={7}
          pathOptions={{
            color: "#ffffff",
            fillColor: "#0a84ff",
            fillOpacity: 1,
            weight: 3,
          }}
        >
          <Tooltip direction="top" offset={[0, -6]}>
            {t("youAreHere", lang)}
          </Tooltip>
        </CircleMarker>
      )}

      {trains.map((train) => {
        // Inter-corridor trains must take the colour of the corridor they are
        // physically running on, not of the corridor the service starts from.
        const line = LINE_BY_ID[train.currentLine] ?? LINE_BY_ID[train.line]!;
        return (
          <Marker
            key={train.id}
            position={offsetForDirection(train)}
            icon={trainIcon(train, line.hex)}
            zIndexOffset={500}
            eventHandlers={{
              mousedown: (event) => selectTrain(train, event),
              click: (event) => selectTrain(train, event),
            }}
          />
        );
      })}

      {selectedTrain ? (
        <TrainCardAnchor lat={selectedTrain.lat} lng={selectedTrain.lng}>
          <div className="relative rounded-3xl border border-border/60 bg-card/95 p-4 shadow-2xl backdrop-blur-xl">
            <button
              type="button"
              aria-label={t("close", lang)}
              onClick={() => setSelectedTrainId(null)}
              className="absolute right-3 top-3 rounded-full p-1 text-muted-foreground hover:bg-muted"
            >
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
            <p className="text-[11px] uppercase tracking-wide text-muted-foreground">
              {t("trainDetails", lang)}
            </p>
            <p className="mt-1 flex items-center gap-2 text-sm font-semibold">
              <span
                className="inline-block size-2.5 rounded-full"
                style={{
                  backgroundColor: (LINE_BY_ID[selectedTrain.currentLine] ??
                    LINE_BY_ID[selectedTrain.line]!).hex,
                }}
              />
              {localized(
                (LINE_BY_ID[selectedTrain.currentLine] ?? LINE_BY_ID[selectedTrain.line]!).name,
                lang,
              )}
              {selectedTrain.interCorridor ? (
                <span className="rounded-full bg-[var(--line-blue)] px-2 py-0.5 text-[10px] font-semibold text-white">
                  Inter-corridor
                </span>
              ) : null}
            </p>
            <p className="mt-1 text-sm">
              {t("towards", lang)}:{" "}
              <strong>
                {localized(STATION_BY_ID[selectedTrain.destinationId]!.name, lang)}
              </strong>
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {selectedTrain.atStation
                ? `${t("atStation", lang)}: ${localized(STATION_BY_ID[selectedTrain.currentStationId]!.name, lang)}`
                : `${t("nextStation", lang)}: ${localized(STATION_BY_ID[selectedTrain.nextStationId]!.name, lang)}`}
            </p>
            {selectedTrain.platform ? (
              <p className="mt-1 text-sm text-muted-foreground">
                {t("platform", lang)}: <strong>{selectedTrain.platform}</strong>
              </p>
            ) : null}
          </div>
        </TrainCardAnchor>
      ) : null}
    </MapContainer>
    </div>

  );
}

/** Hides heavy line geometry while a zoom animation is running. */
function ZoomGate({ onChange }: { onChange: (zooming: boolean) => void }) {
  const map = useMap();

  useEffect(() => {
    const start = () => onChange(true);
    const end = () => onChange(false);
    map.on("zoomstart", start);
    map.on("zoomend", end);
    return () => {
      map.off("zoomstart", start);
      map.off("zoomend", end);
      onChange(false);
    };
  }, [map, onChange]);

  return null;
}

/** Zooms the map so the point sits ~35% from the top, above the detail card. */
function FlyTo({
  lat,
  lng,
  zoom,
  delayMs = 0,
  nonce = 0,
}: {
  lat: number;
  lng: number;
  zoom: number;
  delayMs?: number;
  nonce?: number;
}) {
  const map = useMap();
  const applied = useRef<string | null>(null);
  const signature = `${lat.toFixed(5)},${lng.toFixed(5)},${zoom},${delayMs},${nonce}`;


  useEffect(() => {
    if (applied.current === signature) return;
    const run = () => {
      if (applied.current === signature) return;
      applied.current = signature;
      map.whenReady(() => {
        const point = map.project([lat, lng], zoom);
        // Shift the centre down so the target lands at 35% of the viewport height.
        point.y += (0.5 - 0.35) * map.getSize().y;
        map.flyTo(map.unproject(point, zoom), zoom, { duration: 1.1 });
      });
    };
    if (!delayMs) {
      run();
      return;
    }
    // Show the whole trip first, then zoom in and hand control back to the user.
    const id = window.setTimeout(run, delayMs);
    return () => window.clearTimeout(id);
  }, [lat, lng, zoom, map, signature, delayMs]);

  return null;
}


/** Keeps the train detail card pinned above the moving train marker. */
function TrainCardAnchor({
  lat,
  lng,
  children,
}: {
  lat: number;
  lng: number;
  children: ReactNode;
}) {
  const map = useMap();
  const [, setTick] = useState(0);

  useEffect(() => {
    const rerender = () => setTick((n) => n + 1);
    map.on("move zoom resize", rerender);
    return () => {
      map.off("move zoom resize", rerender);
    };
  }, [map]);

  const point = map.latLngToContainerPoint([lat, lng]);

  return (
    <div
      className="pointer-events-none absolute z-[800] w-[min(19rem,calc(100vw-1.5rem))] -translate-x-1/2 -translate-y-full"
      style={{ left: point.x, top: point.y - 18 }}
    >
      <div className="pointer-events-auto">{children}</div>
    </div>
  );
}

function FitBounds({ bounds }: { bounds: L.LatLngBounds }) {
  const map = useMap();
  const signature = bounds.toBBoxString();
  const applied = useRef<string | null>(null);

  useEffect(() => {
    if (applied.current === signature) return;
    applied.current = signature;
    const fit = () => {
      map.invalidateSize();
      map.fitBounds(bounds, { padding: [60, 60], animate: false });
    };
    map.whenReady(fit);
    const id = window.setTimeout(fit, 300);
    return () => window.clearTimeout(id);
  }, [bounds, map, signature]);

  return null;
}
