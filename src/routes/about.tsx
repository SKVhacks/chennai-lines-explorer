import { createFileRoute } from "@tanstack/react-router";
import { BottomDock, FloatingTopBar, Watermark } from "@/components/metro/AppChrome";
import { AboutContent } from "@/components/metro/AboutContent";
import { t } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Chennai Metro Live | Open-Source CMRL Tracker" },
      {
        name: "description",
        content:
          "How this unofficial Chennai Metro tracker works: CMRL timetable data, OpenStreetMap tiles, no backend, and how to contribute corrections.",
      },
      { property: "og:title", content: "About Chennai Metro Live" },
      {
        property: "og:description",
        content:
          "An open-source, timetable-based Chennai Metro tracker built with free resources and no affiliation with CMRL.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  const { settings } = useSettings();

  return (
    <div className="relative flex min-h-screen flex-col bg-background text-foreground">
      <FloatingTopBar />
      <main className="mx-auto w-full max-w-2xl flex-1 space-y-5 px-4 pb-40 pt-20">
        <h1 className="text-2xl font-semibold tracking-tight">{t("aboutUs", settings.lang)}</h1>
        <AboutContent />
      </main>
      <Watermark />
      <BottomDock />
    </div>
  );
}
