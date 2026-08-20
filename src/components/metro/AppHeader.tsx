import { Link } from "@tanstack/react-router";
import { TrainFront } from "lucide-react";
import { SettingsSheet } from "./SettingsSheet";
import { t } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";
import { cn } from "@/lib/utils";

export function AppHeader({ right }: { right?: React.ReactNode }) {
  const { settings } = useSettings();
  const lang = settings.lang;

  const navClass = (active: boolean) =>
    cn(
      "rounded-full px-3 py-1.5 text-sm font-medium transition-colors",
      active ? "bg-foreground text-background" : "text-muted-foreground hover:text-foreground",
    );

  return (
    <header className="relative z-[700] flex flex-wrap items-center gap-3 border-b border-border bg-card/90 px-4 py-3 backdrop-blur">
      <Link to="/" className="flex items-center gap-2">
        <span className="grid size-8 place-items-center rounded-lg bg-line-blue text-white">
          <TrainFront className="size-4" />
        </span>
        <span className="text-base font-semibold tracking-tight">{t("appName", lang)}</span>
      </Link>

      <nav className="flex items-center gap-1">
        <Link to="/" className={navClass(false)} activeProps={{ className: navClass(true) }}>
          {t("map", lang)}
        </Link>
        <Link to="/journey" className={navClass(false)} activeProps={{ className: navClass(true) }}>
          {t("journey", lang)}
        </Link>
        <Link to="/about" className={navClass(false)} activeProps={{ className: navClass(true) }}>
          {t("about", lang)}
        </Link>
      </nav>

      <div className="ml-auto flex items-center gap-3">
        {right}
        <SettingsSheet />
      </div>
    </header>
  );
}
