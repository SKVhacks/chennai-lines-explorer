import { useState } from "react";
import { ChevronLeft, ChevronRight, Flag, Heart, Info, Settings } from "lucide-react";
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
import { ReportFullScreen } from "./ReportSheet";
<<<<<<< HEAD
import { QRCodeSVG } from "qrcode.react";
import logoUrl from "@/assets/support.png";
=======


>>>>>>> 1167687df11b9061da98b1710297c3b4c13b4eaa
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
    <div className="ios-segment">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          data-active={value === option.value}
          onClick={() => onChange(option.value)}
          className={cn("ios-segment-item", value !== option.value && "text-muted-foreground")}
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
  const [reportOpen, setReportOpen] = useState(false);
  const [contributeOpen, setContributeOpen] = useState(false);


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
          variant="secondary"
          size="icon"
          aria-label={t("settings", lang)}
<<<<<<< HEAD
          className="size-10 rounded-full border border-border bg-card shadow-lg"
        >
          <Settings className="size-10" />
=======
          className="size-12 rounded-full border border-border bg-card shadow-lg"
        >
          <Settings className="size-7" />
>>>>>>> 1167687df11b9061da98b1710297c3b4c13b4eaa
        </Button>
      </SheetTrigger>
      <SheetContent className="w-full gap-0 overflow-y-auto sm:max-w-sm">
        <SheetHeader>
          <SheetTitle>{t("settings", lang)}</SheetTitle>
          <SheetDescription>{t("tagline", lang)}</SheetDescription>
        </SheetHeader>

<<<<<<< HEAD
        <div className="space-y-6 pt-3">
=======
        <div className="space-y-6 p-4">
>>>>>>> 1167687df11b9061da98b1710297c3b4c13b4eaa
          <div className="space-y-2">
            <p className="ios-group-title">{t("theme", lang)}</p>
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
            <p className="ios-group-title">{t("language", lang)}</p>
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
            <p className="ios-group-title">{t("clockFormat", lang)}</p>
            <SegmentGroup<"12" | "24">
              value={settings.use24h ? "24" : "12"}
              onChange={(value) => update({ use24h: value === "24" })}
              options={[
                { value: "12", label: t("h12", lang) },
                { value: "24", label: t("h24", lang) },
              ]}
            />
          </div>

          <div className="ios-list">
            <div className="ios-row">
              <Label htmlFor="labels" className="flex-1 text-[15px] font-normal">
                {t("stationLabels", lang)}
              </Label>
              <Switch
                id="labels"
                checked={settings.stationLabels}
                onCheckedChange={(stationLabels) => update({ stationLabels })}
              />
            </div>
            <div className="ios-row">
              <Label htmlFor="smooth" className="flex-1 text-[15px] font-normal">
                {t("smoothAnimation", lang)}
              </Label>
              <Switch
                id="smooth"
                checked={settings.smoothAnimation}
                onCheckedChange={(smoothAnimation) => update({ smoothAnimation })}
              />
            </div>
            <div className="ios-row">
              <Label htmlFor="blue" className="flex-1 text-[15px] font-normal">
                {t("showBlue", lang)}
              </Label>
              <Switch
                id="blue"
                checked={settings.visibleLines.includes("blue")}
                onCheckedChange={(on) => toggleLine("blue", on)}
              />
            </div>
            <div className="ios-row">
              <Label htmlFor="green" className="flex-1 text-[15px] font-normal">
                {t("showGreen", lang)}
              </Label>
              <Switch
                id="green"
                checked={settings.visibleLines.includes("green")}
                onCheckedChange={(on) => toggleLine("green", on)}
              />
            </div>
          </div>

          <div className="ios-list">
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setContributeOpen(true);
              }}
              className="ios-row w-full text-left"
            >
<<<<<<< HEAD
              <Heart className="size-4 text-muted-foreground" />
=======
              <Heart className="size-4 text-brand-pink" />
>>>>>>> 1167687df11b9061da98b1710297c3b4c13b4eaa
              <span className="flex-1 text-[15px]">{t("contribute", lang)}</span>
              <ChevronRight className="size-4 text-muted-foreground" />
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setAboutOpen(true);
              }}
              className="ios-row w-full text-left"
            >
              <Info className="size-4 text-muted-foreground" />
              <span className="flex-1 text-[15px]">{t("aboutUs", lang)}</span>
              <ChevronRight className="size-4 text-muted-foreground" />
            </button>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                setReportOpen(true);
              }}
              className="ios-row w-full text-left"
            >
              <Flag className="size-4 text-muted-foreground" />
              <span className="flex-1 text-[15px]">{t("report", lang)}</span>
              <ChevronRight className="size-4 text-muted-foreground" />
            </button>
          </div>
<<<<<<< HEAD
          <p className="text-center text-sm text-gray-400">⚠️ {t("warning", lang)}</p>
=======


          <p className="text-center text-[10px] text-muted-foreground">{t("watermark", lang)}</p>
>>>>>>> 1167687df11b9061da98b1710297c3b4c13b4eaa
        </div>

      </SheetContent>

      <AboutFullScreen open={aboutOpen} onClose={() => setAboutOpen(false)} />
      <ReportFullScreen open={reportOpen} onClose={() => setReportOpen(false)} />
      <ContributeFullScreen open={contributeOpen} onClose={() => setContributeOpen(false)} />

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

const UPI_URL = "upi://pay?pa=vishwaukt03@okhdfcbank&tn=Contribution%20towards%20cmrl.live%20domain%20purchase&cu=INR";

function highlightDomain(text: string) {
  const parts = text.split(/(cmrl\.live)/i);
  return parts.map((part, i) =>
    part.toLowerCase() === "cmrl.live" ? (
      <span key={i} className="text-primary font-semibold">
        {part}
      </span>
    ) : (
      <span key={i}>{part}</span>
    )
  );
}

function ContributeFullScreen({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { settings } = useSettings();
  const lang = settings.lang;
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[1500] flex flex-col overflow-hidden bg-background">
      <div className="flex items-center gap-3 border-b border-border px-4 py-3">
        <Button variant="ghost" size="icon" aria-label={t("close", lang)} onClick={onClose}>
          <ChevronLeft className="size-5" />
        </Button>
        <h1 className="text-lg font-semibold tracking-tight">{t("contribute", lang)}</h1>
      </div>
<<<<<<< HEAD
      <div className="mx-auto w-full max-w-md flex-1 space-y-6 overflow-y-auto px-6 py-8 pb-8">
=======
      <div className="mx-auto w-full max-w-md flex-1 space-y-6 overflow-y-auto px-6 py-8 pb-16">
>>>>>>> 1167687df11b9061da98b1710297c3b4c13b4eaa
        <p className="text-center text-[15px] leading-relaxed text-foreground">
          {highlightDomain(t("contributeLine", lang))}
        </p>

<<<<<<< HEAD
        <div className="flex flex-col items-center gap-3">
         
          <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
            <QRCodeSVG
              value={UPI_URL}
              size={256}
              level="H"
              bgColor="#ffffff"
              fgColor="#111827"
              imageSettings={{
                src: logoUrl,
                height: 40,
                width: 40,
                excavate: true,
              }}
=======
        <div className="flex flex-col items-center gap-4">
          <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
            <img
              src="/qr-contribution.png"
              alt="UPI QR code"
              className="h-64 w-64 object-contain"
              loading="lazy"
>>>>>>> 1167687df11b9061da98b1710297c3b4c13b4eaa
            />
          </div>
          <p className="text-xs text-muted-foreground">{t("or", lang)}</p>
          <a
            href={UPI_URL}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-brand-pink px-6 py-3 text-sm font-semibold text-white shadow-sm active:scale-95"
          >
            <Heart className="size-4" />
            {t("payWithUPI", lang)}
          </a>
        </div>
      </div>
    </div>
  );
}
