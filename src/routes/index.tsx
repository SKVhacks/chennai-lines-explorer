import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Radio } from "lucide-react";
import { AppHeader } from "@/components/metro/AppHeader";
import { MetroMap } from "@/components/metro/MetroMap";
import { StationPanel } from "@/components/metro/StationPanel";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { useMetroClock } from "@/hooks/useMetroClock";
import { formatClock, formatMinutes, serviceStatus } from "@/lib/metro/engine";
import { t } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";

export const Route = createFileRoute("/")({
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
  const [override, setOverride] = useState<number | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const { nowMin, sunday, isLive, mounted } = useMetroClock(settings.smoothAnimation, override);
  const status = serviceStatus(nowMin, sunday);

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
        />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[600] flex flex-col gap-3 p-3 sm:inset-auto sm:right-4 sm:top-4 sm:w-80">
          {selected && (
            <StationPanel
              stationId={selected}
              nowMin={nowMin}
              sunday={sunday}
              onClose={() => setSelected(null)}
            />
          )}

          <div className="pointer-events-auto rounded-2xl border border-border bg-card/95 p-3 shadow-lg backdrop-blur">
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                {isLive ? t("liveNow", lang) : t("timeTravel", lang)}
              </span>
              {!isLive && (
                <Button size="sm" variant="secondary" onClick={() => setOverride(null)}>
                  {t("liveNow", lang)}
                </Button>
              )}
            </div>
            {mounted && (
            <Slider
              min={0}
              max={1439}
              step={1}
              value={[Math.floor(nowMin)]}
              onValueChange={([value]) => setOverride(value ?? 0)}
            />
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
