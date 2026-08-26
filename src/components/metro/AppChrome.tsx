import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { Map, Route as RouteIcon } from "lucide-react";
import { SettingsSheet } from "./SettingsSheet";
import { useMetroClock } from "@/hooks/useMetroClock";
import { lastDepartureMin, serviceStatus } from "@/lib/metro/engine";
import { t } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";
import { useAboutOverlay } from "@/lib/about";
import { cn } from "@/lib/utils";
import logoUrl from "@/assets/cmrl-logo.png";

const CMRL_TICKETS = "https://tickets.chennaimetrorail.org/onlineticket";

/** Floating iOS-style top bar: logo on the left, settings on the right. */
export function FloatingTopBar({ children }: { children?: React.ReactNode }) {
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-[700] flex items-center justify-between p-3">
      <Link to="/" className="pointer-events-auto flex h-11 items-center gap-1">
<<<<<<< HEAD
        <span className="grid size-10 place-items-center overflow-hidden rounded-full  shadow-sm">
          <img src={logoUrl} alt="CMRL logo" className="size-10 object-contain" />
=======
        <span className="grid size-8 place-items-center overflow-hidden rounded-full bg-card shadow-sm">
          <img src={logoUrl} alt="CMRL logo" className="size-8 object-contain" />
>>>>>>> 1167687df11b9061da98b1710297c3b4c13b4eaa
        </span>
        <span className="text-lg font-semibold tracking-tight">CMRL Live</span>
      </Link>

      <div className="pointer-events-auto">
        <SettingsSheet />
      </div>
    </div>
  );
}

/** Bottom tab dock: live map ⇄ journey planner. */
export function BottomDock() {
  const { settings } = useSettings();
  const lang = settings.lang;
  const { open: aboutOpen } = useAboutOverlay();

  const item = (active: boolean) =>
    cn(
      "flex min-w-20 flex-col items-center gap-1 rounded-2xl px-4 py-1.5 text-[11px] font-medium transition-colors",
      active ? "bg-brand-pink text-white" : "text-muted-foreground",
    );

  if (aboutOpen) return null;

  return (
<<<<<<< HEAD
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[750] flex flex-col items-center gap-1.5 px-3 pb-0.5">
      {/* pb-[max(0.75rem,env(safe-area-inset-bottom))] */}
      <nav className="ios-material pointer-events-auto flex items-center gap-1 rounded-[26px] border border-border/50 px-1.5  shadow-xl">
=======
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[750] flex flex-col items-center gap-1.5 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <nav className="ios-material pointer-events-auto flex items-center gap-1 rounded-[26px] border border-border/50 p-1.5 shadow-xl">
>>>>>>> 1167687df11b9061da98b1710297c3b4c13b4eaa
        <Link to="/" className={item(false)} activeProps={{ className: item(true) }}>
          <Map className="size-5" />
          {t("map", lang)}
        </Link>
        <Link to="/journey" className={item(false)} activeProps={{ className: item(true) }}>
          <RouteIcon className="size-5" />
          {t("planner", lang)}
        </Link>
      </nav>
<<<<<<< HEAD
      <p className="text-center text-[10px] leading-tight pb-0.5">
        <span className="text-muted-foreground">{t("watermark", lang)}</span>
        <a
          href="https://github.com/SKVhacks"
=======
      <p className="text-center text-[10px] leading-tight">
        <span className="text-muted-foreground">{t("watermark", lang)}</span>
        <a
          href="https://www.instagram.com/gadget_vishwa/"
>>>>>>> 1167687df11b9061da98b1710297c3b4c13b4eaa
          target="_blank"
          rel="noreferrer noopener"
          className="text-brand-pink hover:underline"
        >
          {t("watermarkHandle", lang)}
        </a>
        <span className="text-muted-foreground">{t("watermarkSuffix", lang)}</span>
      </p>
    </div>
  );
}

/**
 * Circular deep-pink ticket button, right edge at 10% from the bottom.
 * Hidden while service is closed and during the last 10 minutes of service.
 */
export function BookTicketButton({ visible }: { visible?: boolean }) {
  const { settings } = useSettings();
  const lang = settings.lang;
  const { nowMin, sunday } = useMetroClock(false, null);

  const open = useMemo(() => {
    if (!serviceStatus(nowMin, sunday).open) return false;
    return nowMin <= lastDepartureMin() - 10;
  }, [nowMin, sunday]);

  if (visible === false || !open) return null;

  return (
    <a
      href={CMRL_TICKETS}
      target="_blank"
      rel="noreferrer noopener"
      aria-label={t("bookTicket", lang)}
      title={t("bookTicket", lang)}
<<<<<<< HEAD
      className="fixed right-4 bottom-[7%] z-[760] grid size-14 animate-scale-in place-items-center rounded-full bg-brand-pink text-brand-pink-foreground shadow-xl transition-transform active:scale-95"
    > <svg
=======
      className="fixed right-4 bottom-[10%] z-[760] grid size-14 animate-scale-in place-items-center rounded-full bg-brand-pink text-brand-pink-foreground shadow-xl transition-transform active:scale-95"
    >
      <span className="ticket-fab-halo pointer-events-none absolute inset-0 rounded-full bg-brand-pink" />
      <svg
>>>>>>> 1167687df11b9061da98b1710297c3b4c13b4eaa
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="ticket-fab-icon relative size-6"
        aria-hidden="true"
      >
        <path d="M3 9.5V7.5A1.5 1.5 0 0 1 4.5 6h15A1.5 1.5 0 0 1 21 7.5v2a2.5 2.5 0 0 0 0 5v2A1.5 1.5 0 0 1 19.5 18h-15A1.5 1.5 0 0 1 3 16.5v-2a2.5 2.5 0 0 0 0-5Z" />
        <path className="ticket-fab-stub" d="M14.5 6.8v10.4" strokeDasharray="2 2.4" />
      </svg>
    </a>
  );
}

/** Kept for compatibility: the credit line now lives inside the bottom dock. */
export function Watermark() {
  return null;
}
