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
import { useEffect, useMemo, useRef } from "react";
import { LINES, LINE_BY_ID, STATION_BY_ID, linePath, lineStations } from "@/lib/metro/data";
import { activeTrains } from "@/lib/metro/engine";
import { localized, t } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";
import type { ActiveTrain } from "@/lib/metro/types";

interface Props {
  nowMin: number;
  sunday: boolean;
  onSelectStation: (id: string) => void;
  selectedStation: string | null;
}

/** Pan limit: greater Chennai only, so the map can't wander off to other cities. */
const CHENNAI_BOUNDS = L.latLngBounds([12.75, 79.95], [13.45, 80.45]);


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
}: Props) {
  const { settings } = useSettings();
  const lang = settings.lang;

  const trains = useMemo(
    () => activeTrains({ nowMin, sunday, lines: settings.visibleLines }),
    [nowMin, sunday, settings.visibleLines],
  );

  const bounds = useMemo(() => {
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
  }, [settings.visibleLines]);

  return (
    <MapContainer
      key={bounds ? bounds.toBBoxString() : "empty"}
      center={[13.06, 80.24]}
      zoom={11}
      {...(bounds ? { bounds, boundsOptions: { padding: [60, 60] as [number, number] } } : {})}
      maxBounds={CHENNAI_BOUNDS}
      maxBoundsViscosity={1}
      minZoom={10}
      maxZoom={17}
      scrollWheelZoom
      className="h-full w-full bg-muted"
      zoomControl={false}
    >

      {bounds ? <FitBounds bounds={bounds} /> : null}

      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
      />

      {LINES.filter((line) => settings.visibleLines.includes(line.id)).map((line) => (
        <Polyline
          key={line.id}
          positions={linePath(line.id)}
          pathOptions={{ color: line.hex, weight: 6, opacity: 0.85, lineCap: "round" }}
        />
      ))}

      {LINES.filter((line) => settings.visibleLines.includes(line.id)).flatMap((line) =>
        lineStations(line.id).map((station) => (
          <CircleMarker
            key={`${line.id}-${station.id}`}
            center={[station.lat, station.lng]}
            radius={station.interchange ? 7 : 5}
            pathOptions={{
              color: station.interchange ? "#f59f0a" : line.hex,
              fillColor: selectedStation === station.id ? line.hex : "#ffffff",
              fillOpacity: 1,
              weight: 3,
            }}
            eventHandlers={{ click: () => onSelectStation(station.id) }}
          >
            <Tooltip
              direction="top"
              offset={[0, -6]}
              permanent={settings.stationLabels}
              className="metro-station-label"
            >
              {localized(station.name, lang)}
            </Tooltip>
          </CircleMarker>
        )),
      )}

      {trains.map((train) => {
        const line = LINE_BY_ID[train.line]!;
        const destination = STATION_BY_ID[train.destinationId]!;
        return (
          <Marker
            key={train.id}
            position={[train.lat, train.lng]}
            icon={trainIcon(train, line.hex)}
            zIndexOffset={500}
          >
            <Tooltip direction="right" offset={[10, 0]}>
              <span className="font-medium">{localized(line.name, lang)}</span>
              <br />
              {t("towards", lang)} {localized(destination.name, lang)}
            </Tooltip>
          </Marker>
        );
      })}
    </MapContainer>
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
