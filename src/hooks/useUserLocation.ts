import { useCallback, useEffect, useMemo, useState } from "react";
import { STATIONS } from "@/lib/metro/data";

export interface UserPosition {
  lat: number;
  lng: number;
}

type Status = "idle" | "locating" | "ready" | "denied" | "unsupported";

/** Great-circle distance in metres. */
function distanceM(a: UserPosition, b: UserPosition) {
  const R = 6_371_000;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLng = ((b.lng - a.lng) * Math.PI) / 180;
  const lat1 = (a.lat * Math.PI) / 180;
  const lat2 = (b.lat * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/**
 * Watches the visitor's device location (browser only, never sent anywhere) and
 * derives the closest metro station so the UI can open on "where you are".
 */
export function useUserLocation() {
  const [position, setPosition] = useState<UserPosition | null>(null);
  const [status, setStatus] = useState<Status>("idle");

  const locate = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setStatus("unsupported");
      return;
    }
    setStatus("locating");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setStatus("ready");
      },
      () => setStatus("denied"),
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 30_000 },
    );
  }, []);

  useEffect(() => {
    locate();
  }, [locate]);

  const nearest = useMemo(() => {
    if (!position) return null;
    let best = STATIONS[0]!;
    let bestDist = Number.POSITIVE_INFINITY;
    for (const station of STATIONS) {
      const d = distanceM(position, { lat: station.lat, lng: station.lng });
      if (d < bestDist) {
        bestDist = d;
        best = station;
      }
    }
    return { station: best, distanceM: bestDist };
  }, [position]);

  return { position, status, nearest, locate };
}
