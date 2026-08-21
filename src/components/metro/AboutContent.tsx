import { LINES } from "@/lib/metro/data";
import { formatMinutes } from "@/lib/metro/engine";
import { localized, t } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";

const GITHUB_URL = "https://github.com/skvhacks";

function DevLink({ label }: { label: string }) {
  return (
    <a
      href={GITHUB_URL}
      target="_blank"
      rel="noreferrer noopener"
      className="text-brand-pink hover:underline"
    >
      {label}
    </a>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-2 rounded-3xl border border-border bg-card p-4">
      <h2 className="text-[15px] font-semibold tracking-tight">{title}</h2>
      <div className="space-y-2 text-[14px] leading-relaxed text-muted-foreground">{children}</div>
    </section>
  );
}

/** Shared "about us" body, used by the full-screen sheet and the /about route. */
export function AboutContent() {
  const { settings } = useSettings();
  const lang = settings.lang;

  return (
    <div className="space-y-4">
      <p className="text-[15px] font-medium">
        An independent, community-built Chennai Metro tracker.
      </p>
      <p className="text-[14px] leading-relaxed text-muted-foreground">
        This project is independently designed and developed by Vishwa (
        <DevLink label="gadget_vishwa" />
        ). It is not affiliated with, endorsed by, sponsored by, or operated by Chennai Metro Rail
        Limited (CMRL).
      </p>

      <Section title="Important Notice">
        <p>This is an unofficial community project created for informational purposes.</p>
        <p>
          Train timings and other information displayed by this application are collected and
          compiled from publicly available information and community contributions. Timings may
          change, may contain inaccuracies, and should not be considered an official CMRL source.
        </p>
      </Section>

      <Section title="Data & Map Sources">
        <p>
          Metro map data: OpenStreetMap contributors, available under the Open Database License
          (ODbL).
        </p>
        <p>Train timetable: Community-collected and manually compiled timetable information.</p>
        <p>
          Platform information: Based on publicly available station information and observed CMRL
          station signage.
        </p>
        <p>
          Map rendering: Open-source mapping technologies and third-party map services may be used
          to display the map.
        </p>
      </Section>

      <Section title="Accuracy & Responsibility">
        <p>
          This application is provided "as is" without any guarantee regarding the accuracy,
          completeness, reliability, or availability of the information displayed.
        </p>
        <p>
          The developer is not responsible for missed trains, delays, incorrect timings, incorrect
          platform information, route changes, service disruptions, travel decisions, or any loss or
          inconvenience resulting from the use of this application.
        </p>
        <p>If you find incorrect information, please report it so it can be reviewed and corrected.</p>
      </Section>

      <Section title="Privacy">
        <p>This application is designed to operate primarily in your browser.</p>
        <p>
          No user account is required. No backend is used for the core tracking functionality, and
          location information is not intentionally transmitted to a server by this application.
        </p>
        <p>
          However, third-party services used by the application may have their own privacy policies
          and terms.
        </p>
      </Section>

      <Section title="Open-Source & Third-Party Software">
        <p>
          This project uses open-source software, libraries, map data, and third-party services
          where applicable.
        </p>
        <p>
          Their respective names, licenses, and attribution requirements belong to their original
          authors and organizations.
        </p>
        <p>
          OpenStreetMap data is © OpenStreetMap contributors and is available under the Open
          Database License (ODbL).
        </p>
      </Section>

      <Section title="Independent Project">
        <p>
          Not affiliated with CMRL · Not an official CMRL application · Built independently by{" "}
          <DevLink label="Vishwa S.K" />
        </p>
      </Section>

      <div className="space-y-3">
        {LINES.map((line) => (
          <div key={line.id} className="rounded-3xl border border-border bg-card p-4">
            <div className="mb-1.5 flex items-center gap-2">
              <span
                className="size-3 rounded-full"
                style={{ backgroundColor: line.hex }}
                aria-hidden
              />
              <h2 className="font-semibold">{localized(line.name, lang)}</h2>
            </div>
            <p className="text-sm text-muted-foreground">
              {formatMinutes(line.service.firstDepartureMin, settings.use24h)} –{" "}
              {formatMinutes(line.service.lastDepartureMin, settings.use24h)} ·{" "}
              {line.stations.length} {t("stops", lang)}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
