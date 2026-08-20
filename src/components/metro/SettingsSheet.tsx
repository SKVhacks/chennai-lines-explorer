import { useState } from "react";
import { ChevronLeft, ChevronRight, Info, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { t } from "@/lib/i18n";
import { useSettings, type ThemeMode } from "@/lib/settings";
import { useAboutOverlay } from "@/lib/about";
import type { Lang, LineId } from "@/lib/metro/types";
import { cn } from "@/lib/utils";
import { AboutContent } from "./AboutContent";

function SegmentGroup<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  return (
    <div className="inline-flex w-full rounded-lg border border-border bg-muted/40 p-1">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={cn(
            "flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
            value === option.value
              ? "bg-brand-pink text-brand-pink-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function SettingsSheet() {
  const { settings, update } = useSettings();
  const lang = settings.lang;
  const { open: aboutOpen, setOpen: setAboutOpen } = useAboutOverlay();
  const [open, setOpen] = useState(false);

  const toggleLine = (line: LineId, on: boolean) => {
    const next = on
      ? Array.from(new Set([...settings.visibleLines, line]))
      : settings.visibleLines.filter((l) => l !== line);
    update({ visibleLines: next });
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="icon"
          aria-label={t("settings", lang)}
          className="size-11 rounded-full border-border/60 bg-card/70 shadow-lg backdrop-blur-xl"
        >
          <Settings className="size-5" />
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-sm">
        <SheetHeader>
          <SheetTitle>{t("settings", lang)}</SheetTitle>
          <SheetDescription>{t("tagline", lang)}</SheetDescription>
        </SheetHeader>

        <div className="space-y-6 p-4">
          <div className="space-y-2">
            <Label>{t("theme", lang)}</Label>
            <SegmentGroup<ThemeMode>
              value={settings.theme}
              onChange={(theme) => update({ theme })}
              options={[
                { value: "light", label: t("light", lang) },
                { value: "dark", label: t("dark", lang) },
                { value: "system", label: t("system", lang) },
              ]}
            />
          </div>

          <div className="space-y-2">
            <Label>{t("language", lang)}</Label>
            <SegmentGroup<Lang>
              value={settings.lang}
              onChange={(value) => update({ lang: value })}
              options={[
                { value: "en", label: "English" },
                { value: "ta", label: "தமிழ்" },
              ]}
            />
          </div>

          <div className="space-y-2">
            <Label>{t("clockFormat", lang)}</Label>
            <SegmentGroup<"12" | "24">
              value={settings.use24h ? "24" : "12"}
              onChange={(value) => update({ use24h: value === "24" })}
              options={[
                { value: "12", label: t("h12", lang) },
                { value: "24", label: t("h24", lang) },
              ]}
            />
          </div>

          <div className="space-y-4 border-t border-border pt-4">
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="labels">{t("stationLabels", lang)}</Label>
              <Switch
                id="labels"
                checked={settings.stationLabels}
                onCheckedChange={(stationLabels) => update({ stationLabels })}
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="smooth">{t("smoothAnimation", lang)}</Label>
              <Switch
                id="smooth"
                checked={settings.smoothAnimation}
                onCheckedChange={(smoothAnimation) => update({ smoothAnimation })}
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="blue">{t("showBlue", lang)}</Label>
              <Switch
                id="blue"
                checked={settings.visibleLines.includes("blue")}
                onCheckedChange={(on) => toggleLine("blue", on)}
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <Label htmlFor="green">{t("showGreen", lang)}</Label>
              <Switch
                id="green"
                checked={settings.visibleLines.includes("green")}
                onCheckedChange={(on) => toggleLine("green", on)}
              />
            </div>
          </div>

          <div className="border-t border-border pt-4">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setAboutOpen(true);
              }}
              className="flex w-full items-center gap-3 rounded-2xl bg-muted/50 px-4 py-3 text-left text-[15px] font-medium transition-colors hover:bg-muted"
            >
              <Info className="size-4 text-muted-foreground" />
              {t("aboutUs", lang)}
              <ChevronRight className="ml-auto size-4 text-muted-foreground" />
            </button>
          </div>

          <p className="text-center text-[10px] text-muted-foreground">{t("watermark", lang)}</p>
        </div>
      </SheetContent>

      <AboutFullScreen open={aboutOpen} onClose={() => setAboutOpen(false)} />
    </Sheet>
  );
}

function AboutFullScreen({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { settings } = useSettings();
  const lang = settings.lang;
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[1500] flex flex-col overflow-hidden bg-background">
      <div className="flex items-center gap-3 border-b border-border px-4 py-3">
        <Button variant="ghost" size="icon" aria-label={t("close", lang)} onClick={onClose}>
          <ChevronLeft className="size-5" />
        </Button>
        <h1 className="text-lg font-semibold tracking-tight">{t("aboutUs", lang)}</h1>
      </div>
      <div className="mx-auto w-full max-w-2xl flex-1 overflow-y-auto px-4 py-5 pb-16">
        <AboutContent />
      </div>
    </div>
  );
}
