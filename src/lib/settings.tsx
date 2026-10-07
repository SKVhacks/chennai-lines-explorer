import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Lang, DisplayLineId } from "./metro/types";

export type ThemeMode = "light" | "dark" | "system";

export interface Settings {
  theme: ThemeMode;
  lang: Lang;
  use24h: boolean;
  stationLabels: boolean;
  smoothAnimation: boolean;
  visibleLines: DisplayLineId[];
}

const DEFAULTS: Settings = {
  theme: "system",
  lang: "en",
  use24h: false,
  stationLabels: true,
  smoothAnimation: true,
  visibleLines: ["blue", "green", "yellow"],
};

const STORAGE_KEY = "cmrl-live-settings";

interface Ctx {
  settings: Settings;
  update: (patch: Partial<Settings>) => void;
  hydrated: boolean;
}

const SettingsContext = createContext<Ctx | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULTS);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const stored = JSON.parse(raw) as Partial<Settings>;
        // Show the new corridor once for existing visitors, preserving later choices.
        const yellowSeen = window.localStorage.getItem("cmrl-yellow-line-added") === "1";
        setSettings({ ...DEFAULTS, ...stored, visibleLines: yellowSeen
          ? stored.visibleLines ?? DEFAULTS.visibleLines
          : Array.from(new Set([...(stored.visibleLines ?? DEFAULTS.visibleLines), "yellow" as const])) });
      }
      window.localStorage.setItem("cmrl-yellow-line-added", "1");
    } catch {
      /* ignore malformed storage */
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  }, [settings, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    const root = document.documentElement;
    const prefersDark =
      settings.theme === "dark" ||
      (settings.theme === "system" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches);
    root.classList.toggle("dark", prefersDark);
  }, [settings.theme, hydrated]);

  const update = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const value = useMemo(() => ({ settings, update, hydrated }), [settings, update, hydrated]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings must be used inside SettingsProvider");
  return ctx;
}
