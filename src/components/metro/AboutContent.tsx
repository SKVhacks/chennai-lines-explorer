import { LINES } from "@/lib/metro/data";
import { formatMinutes } from "@/lib/metro/engine";
import { localized, t } from "@/lib/i18n";
import { useSettings } from "@/lib/settings";
import type { Lang, Localized } from "@/lib/metro/types";

const GITHUB_URL = "https://github.com/skvhacks";

const ABOUT: {
  intro: Localized;
  lead: { before: Localized; after: Localized };
  sections: { title: Localized; body: Localized[] }[];
  independent: { title: Localized; before: Localized };
} = {
  intro: {
    en: "An independent, community-built Chennai Metro tracker.",
    ta: "சுதந்திரமாக, சமூகத்தால் உருவாக்கப்பட்ட சென்னை மெட்ரோ கண்காணிப்பு செயலி.",
  },
  lead: {
    before: {
      en: "This project is independently designed and developed by Vishwa (",
      ta: "இந்தத் திட்டம் விஷ்வா (",
    },
    after: {
      en: "). It is not affiliated with, endorsed by, sponsored by, or operated by Chennai Metro Rail Limited (CMRL).",
      ta: ") அவர்களால் சுதந்திரமாக வடிவமைக்கப்பட்டு உருவாக்கப்பட்டது. இது சென்னை மெட்ரோ ரயில் நிறுவனத்துடன் (CMRL) தொடர்பில்லாதது; அவர்களால் அனுமதிக்கப்பட்டதோ, ஆதரிக்கப்பட்டதோ, இயக்கப்படுவதோ அல்ல.",
    },
  },
  sections: [
    {
      title: { en: "Important Notice", ta: "முக்கிய அறிவிப்பு" },
      body: [
        {
          en: "This is an unofficial community project created for informational purposes.",
          ta: "இது தகவல் நோக்கத்திற்காக உருவாக்கப்பட்ட அதிகாரப்பூர்வமற்ற சமூகத் திட்டம்.",
        },
        {
          en: "Train timings and other information displayed by this application are collected and compiled from publicly available information and community contributions. Timings may change, may contain inaccuracies, and should not be considered an official CMRL source.",
          ta: "இந்த செயலியில் காட்டப்படும் ரயில் நேரங்கள் மற்றும் பிற தகவல்கள் பொதுவில் கிடைக்கும் தகவல்கள் மற்றும் சமூகப் பங்களிப்புகளிலிருந்து தொகுக்கப்பட்டவை. நேரங்கள் மாறலாம், தவறுகள் இருக்கலாம்; இதை CMRL-இன் அதிகாரப்பூர்வ ஆதாரமாகக் கருதக்கூடாது.",
        },
      ],
    },
    {
      title: { en: "Data & Map Sources", ta: "தரவு மற்றும் வரைபட ஆதாரங்கள்" },
      body: [
        {
          en: "Metro map data: OpenStreetMap contributors, available under the Open Database License (ODbL).",
          ta: "மெட்ரோ வரைபடத் தரவு: OpenStreetMap பங்களிப்பாளர்கள், Open Database License (ODbL) கீழ் கிடைக்கிறது.",
        },
        {
          en: "Train timetable: Community-collected and manually compiled timetable information.",
          ta: "ரயில் நேர அட்டவணை: சமூகத்தால் சேகரிக்கப்பட்டு கைமுறையாகத் தொகுக்கப்பட்ட தகவல்.",
        },
        {
          en: "Platform information: Based on publicly available station information and observed CMRL station signage.",
          ta: "நடைமேடை தகவல்: பொதுவில் கிடைக்கும் நிலைய தகவல்கள் மற்றும் CMRL நிலையப் பலகைகளில் காணப்பட்டவற்றின் அடிப்படையில்.",
        },
        {
          en: "Map rendering: Open-source mapping technologies and third-party map services may be used to display the map.",
          ta: "வரைபடக் காட்சி: வரைபடத்தைக் காட்ட திறந்த மூல வரைபடத் தொழில்நுட்பங்கள் மற்றும் மூன்றாம் தரப்பு வரைபட சேவைகள் பயன்படுத்தப்படலாம்.",
        },
      ],
    },
    {
      title: { en: "Accuracy & Responsibility", ta: "துல்லியம் மற்றும் பொறுப்பு" },
      body: [
        {
          en: 'This application is provided "as is" without any guarantee regarding the accuracy, completeness, reliability, or availability of the information displayed.',
          ta: "இந்த செயலி \"உள்ளது உள்ளபடி\" வழங்கப்படுகிறது; காட்டப்படும் தகவலின் துல்லியம், முழுமை, நம்பகத்தன்மை அல்லது கிடைக்கும் தன்மை குறித்து எந்த உறுதியும் இல்லை.",
        },
        {
          en: "The developer is not responsible for missed trains, delays, incorrect timings, incorrect platform information, route changes, service disruptions, travel decisions, or any loss or inconvenience resulting from the use of this application.",
          ta: "தவறவிட்ட ரயில்கள், தாமதங்கள், தவறான நேரங்கள், தவறான நடைமேடை தகவல், பாதை மாற்றங்கள், சேவை இடையூறுகள், பயண முடிவுகள் அல்லது இந்த செயலியைப் பயன்படுத்துவதால் ஏற்படும் எந்த இழப்பு அல்லது அசௌகரியத்திற்கும் உருவாக்கியவர் பொறுப்பல்ல.",
        },
        {
          en: "If you find incorrect information, please report it so it can be reviewed and corrected.",
          ta: "தவறான தகவல் ஏதேனும் கண்டால், அதைத் தெரிவிக்கவும்; பரிசீலித்து சரிசெய்யப்படும்.",
        },
      ],
    },
    {
      title: { en: "Privacy", ta: "தனியுரிமை" },
      body: [
        {
          en: "This application is designed to operate primarily in your browser.",
          ta: "இந்த செயலி முக்கியமாக உங்கள் உலாவியில் இயங்கும்படி வடிவமைக்கப்பட்டுள்ளது.",
        },
        {
          en: "No user account is required. No backend is used for the core tracking functionality, and location information is not intentionally transmitted to a server by this application.",
          ta: "பயனர் கணக்கு தேவையில்லை. முக்கிய கண்காணிப்புச் செயல்பாட்டுக்கு எந்த சர்வரும் பயன்படுத்தப்படவில்லை; இருப்பிடத் தகவல் இந்த செயலியால் வேண்டுமென்றே சர்வருக்கு அனுப்பப்படுவதில்லை.",
        },
        {
          en: "However, third-party services used by the application may have their own privacy policies and terms.",
          ta: "இருப்பினும், செயலியில் பயன்படுத்தப்படும் மூன்றாம் தரப்பு சேவைகளுக்கு அவற்றின் சொந்த தனியுரிமைக் கொள்கைகள் மற்றும் விதிமுறைகள் இருக்கலாம்.",
        },
      ],
    },
    {
      title: {
        en: "Open-Source & Third-Party Software",
        ta: "திறந்த மூல மற்றும் மூன்றாம் தரப்பு மென்பொருள்",
      },
      body: [
        {
          en: "This project uses open-source software, libraries, map data, and third-party services where applicable.",
          ta: "இந்தத் திட்டம் தேவையான இடங்களில் திறந்த மூல மென்பொருள், நூலகங்கள், வரைபடத் தரவு மற்றும் மூன்றாம் தரப்பு சேவைகளைப் பயன்படுத்துகிறது.",
        },
        {
          en: "Their respective names, licenses, and attribution requirements belong to their original authors and organizations.",
          ta: "அவற்றின் பெயர்கள், உரிமங்கள் மற்றும் பங்களிப்பு அறிவிப்புத் தேவைகள் அவற்றின் அசல் ஆசிரியர்கள் மற்றும் நிறுவனங்களுக்கே சொந்தம்.",
        },
        {
          en: "OpenStreetMap data is © OpenStreetMap contributors and is available under the Open Database License (ODbL).",
          ta: "OpenStreetMap தரவு © OpenStreetMap பங்களிப்பாளர்கள்; Open Database License (ODbL) கீழ் கிடைக்கிறது.",
        },
      ],
    },
  ],
  independent: {
    title: { en: "Independent Project", ta: "சுதந்திரமான திட்டம்" },
    before: {
      en: "Not affiliated with CMRL · Not an official CMRL application · Built independently by ",
      ta: "CMRL உடன் தொடர்பில்லை · அதிகாரப்பூர்வ CMRL செயலி அல்ல · சுதந்திரமாக உருவாக்கியவர் ",
    },
  },
};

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
  const lang: Lang = settings.lang;

  return (
    <div className="space-y-4">
      <p className="text-[15px] font-medium">{localized(ABOUT.intro, lang)}</p>
      <p className="text-[14px] leading-relaxed text-muted-foreground">
        {localized(ABOUT.lead.before, lang)}
        <DevLink label="gadget_vishwa" />
        {localized(ABOUT.lead.after, lang)}
      </p>

      {ABOUT.sections.map((section) => (
        <Section key={section.title.en} title={localized(section.title, lang)}>
          {section.body.map((paragraph) => (
            <p key={paragraph.en}>{localized(paragraph, lang)}</p>
          ))}
        </Section>
      ))}

      <Section title={localized(ABOUT.independent.title, lang)}>
        <p>
          {localized(ABOUT.independent.before, lang)}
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
