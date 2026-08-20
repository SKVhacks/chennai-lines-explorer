import { lazy, Suspense } from "react";
import { ClientOnly } from "@tanstack/react-router";
import type { RouteHighlight } from "./MetroMapClient";

const MetroMapClient = lazy(() => import("./MetroMapClient"));

interface Props {
  nowMin: number;
  sunday: boolean;
  onSelectStation: (id: string | null) => void;
  selectedStation: string | null;
  pulseStation?: string | null;
  highlight?: RouteHighlight | null;
  showRouteLabels?: boolean;
  userLocation?: { lat: number; lng: number } | null;
  focus?: { lat: number; lng: number; zoom?: number; delayMs?: number; nonce?: number } | null;
}


function MapSkeleton() {
  return (
    <div className="flex h-full w-full items-center justify-center bg-muted">
      <span className="text-sm text-muted-foreground">Loading map…</span>
    </div>
  );
}

export function MetroMap(props: Props) {
  return (
    <ClientOnly fallback={<MapSkeleton />}>
      <Suspense fallback={<MapSkeleton />}>
        <MetroMapClient {...props} />
      </Suspense>
    </ClientOnly>
  );
}
