import { Link } from "@tanstack/react-router";
import { Map, Route as RouteIcon, Ticket, TrainFront } from "lucide-react";
import { SettingsSheet } from "./SettingsSheet";
import { t } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";
import { cn } from "@/lib/utils";

const CMRL_TICKETS = "https://chennaimetrorail.org/tickets/";

/** Floating iOS-style top bar: logo on the left, settings on the right. */
export function FloatingTopBar({ children }: { children?: React.ReactNode }) {
  const { settings } = useSettings();
  const lang = settings.lang;

  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-[700] p-3">
      <div className="mx-auto flex w-fit max-w-[calc(100%-6rem)] flex-col items-center gap-1.5">
        <Link
          to="/"
          className="pointer-events-auto flex items-center gap-2 rounded-full border border-border/60 bg-card/70 py-1.5 pl-1.5 pr-3.5 shadow-lg backdrop-blur-xl"
        >
          <span className="grid size-8 place-items-center rounded-full bg-line-blue text-white">
            <TrainFront className="size-4" />
          </span>
          <span className="text-[15px] font-semibold tracking-tight">{t("appName", lang)}</span>
        </Link>
        {children}
      </div>

      <div className="pointer-events-auto absolute right-3 top-3">
        <SettingsSheet />
      </div>
    </div>
  );
}

/** Bottom tab dock: live map ⇄ journey planner. */
export function BottomDock() {
  const { settings } = useSettings();
  const lang = settings.lang;

  const item = (active: boolean) =>
    cn(
      "flex min-w-20 flex-col items-center gap-1 rounded-2xl px-4 py-1.5 text-[11px] font-medium transition-colors",
      active ? "bg-foreground/10 text-foreground" : "text-muted-foreground",
    );

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[750] flex flex-col items-center gap-1.5 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <nav className="pointer-events-auto flex items-center gap-1 rounded-[26px] border border-border/60 bg-card/80 p-1.5 shadow-xl backdrop-blur-xl">
        <Link to="/" className={item(false)} activeProps={{ className: item(true) }}>
          <Map className="size-5" />
          {t("map", lang)}
        </Link>
        <Link to="/journey" className={item(false)} activeProps={{ className: item(true) }}>
          <RouteIcon className="size-5" />
          {t("planner", lang)}
        </Link>
      </nav>
      <p className="text-center text-[10px] leading-tight text-muted-foreground">
        {t("watermark", lang)}
      </p>
    </div>
  );
}

/** Circular indigo ticket button, right edge at 10% from the bottom. */
export function BookTicketButton() {
  const { settings } = useSettings();
  const lang = settings.lang;

  return (
    <a
      href={CMRL_TICKETS}
      target="_blank"
      rel="noreferrer noopener"
      aria-label={t("bookTicket", lang)}
      title={t("bookTicket", lang)}
      className="fixed right-4 bottom-[10%] z-[760] grid size-14 place-items-center rounded-full bg-brand-indigo text-brand-indigo-foreground shadow-xl transition-transform active:scale-95"
    >
      <Ticket className="size-6" />
    </a>
  );
}

/** Kept for compatibility: the credit line now lives inside the bottom dock. */
export function Watermark() {
  return null;
}
