import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { STATIONS } from "@/lib/metro/data";

export interface UserPosition {
  lat: number;
  lng: number;
}

type Status = "idle" | "locating" | "ready" | "denied" | "unsupported";
/** Browser permission state, "unknown" until the Permissions API answers. */
type Permission = "unknown" | "granted" | "prompt" | "denied";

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
 * derives the closest metro station. The browser prompt is only triggered by
 * `locate()`; if permission was already granted we locate silently.
 */
export function useUserLocation() {
  const [position, setPosition] = useState<UserPosition | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [permission, setPermission] = useState<Permission>("unknown");
  /** Set once we have consent, so a continuous watch can start. */
  const [tracking, setTracking] = useState(false);
  const lastRef = useRef<UserPosition | null>(null);

  /** Ignore GPS jitter: only commit a move of >= 20 m. */
  const commit = useCallback((next: UserPosition) => {
    const last = lastRef.current;
    if (last && distanceM(last, next) < 20) return;
    lastRef.current = next;
    setPosition(next);
  }, []);

  const locate = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setStatus("unsupported");
      return;
    }
    setStatus("locating");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        commit({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setStatus("ready");
        setPermission("granted");
        setTracking(true);
      },
      () => {
        setStatus("denied");
        setPermission("denied");
        setTracking(false);
      },
      { enableHighAccuracy: true, timeout: 10_000, maximumAge: 30_000 },
    );
  }, [commit]);

  // Continuous GPS: keeps the nearest station and its arrivals in sync as the
  // visitor moves. Only runs after permission is granted.
  useEffect(() => {
    if (!tracking) return;
    if (typeof navigator === "undefined" || !navigator.geolocation) return;
    const id = navigator.geolocation.watchPosition(
      (pos) => {
        commit({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setStatus("ready");
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setStatus("denied");
          setPermission("denied");
          setTracking(false);
        }
      },
      { enableHighAccuracy: true, timeout: 15_000, maximumAge: 5_000 },
    );
    return () => navigator.geolocation.clearWatch(id);
  }, [tracking, commit]);


  useEffect(() => {
    if (typeof navigator === "undefined") return;
    if (!navigator.geolocation) {
      setStatus("unsupported");
      setPermission("denied");
      return;
    }
    if (!navigator.permissions?.query) {
      setPermission("prompt");
      return;
    }
    let cancelled = false;
    navigator.permissions
      .query({ name: "geolocation" as PermissionName })
      .then((result) => {
        if (cancelled) return;
        setPermission(result.state as Permission);
        if (result.state === "granted") locate();
      })
      .catch(() => !cancelled && setPermission("prompt"));
    return () => {
      cancelled = true;
    };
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

  return { position, status, nearest, locate, permission };
}
