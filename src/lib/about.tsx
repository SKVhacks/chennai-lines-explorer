import { createContext, useContext, useState, type ReactNode } from "react";

interface AboutOverlayContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const AboutOverlayContext = createContext<AboutOverlayContextValue | null>(null);

export function AboutOverlayProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <AboutOverlayContext.Provider value={{ open, setOpen }}>
      {children}
    </AboutOverlayContext.Provider>
  );
}

export function useAboutOverlay() {
  const ctx = useContext(AboutOverlayContext);
  if (!ctx) throw new Error("useAboutOverlay must be used within AboutOverlayProvider");
  return ctx;
}
