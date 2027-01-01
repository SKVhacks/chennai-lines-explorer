import type { Lang, Localized } from "../metro/types";

export const STRINGS = {
  appName: { en: "CMRL Live", ta: "CMRL Live" },
  tagline: {
    en: "Timetable-based live train tracker for CMRL",
    ta: "நேர அட்டவணை அடிப்படையிலான CMRL ரயில் கண்காணிப்பு",
  },
  map: { en: "Live map", ta: "நேரடி வரைபடம்" },
  journey: { en: "Journey planner", ta: "பயண திட்டம்" },
  about: { en: "About", ta: "பற்றி" },
  settings: { en: "Settings", ta: "அமைப்புகள்" },
  theme: { en: "Theme", ta: "தோற்றம்" },
  light: { en: "Light", ta: "வெளிர் தோற்றம்" },
  dark: { en: "Dark", ta: "இருள்" },
  system: { en: "System", ta: "சாதன அமைப்பு" },
  language: { en: "Language", ta: "மொழி" },
  clockFormat: { en: "Clock format", ta: "நேர வடிவம்" },
  h12: { en: "12-hour", ta: "12 மணி" },
  h24: { en: "24-hour", ta: "24 மணி" },
  stationLabels: { en: "Station labels on map", ta: "வரைபடத்தில் நிலைய பெயர்கள்" },
  smoothAnimation: { en: "Smooth train animation", ta: "மென்மையான ரயில் அசைவு" },
  showBlue: { en: "Show Blue Line", ta: "நீல வழித்தடம்" },
  showGreen: { en: "Show Green Line", ta: "பச்சை வழித்தடம்" },
  showYellow: { en: "Show Yellow Line", ta: "மஞ்சள் வழித்தடம்" },
  upcomingRoutes: { en: "Upcoming routes", ta: "வரவிருக்கும் வழித்தடங்கள்" },
  showUpcomingRoutes: { en: "Show upcoming routes", ta: "வரவிருக்கும் வழித்தடங்களைக் காட்டு" },
  yellowUpcoming: { en: "Yellow Line · unopened sections", ta: "மஞ்சள் வழித்தடம் · திறக்கப்படாத பகுதிகள்" },
  upcomingRoutesNote: { en: "Future routes appear faded on the map, for reference only. No trains or journey planning. Current lines are always visible.", ta: "வரவிருக்கும் வழித்தடங்கள் வரைபடத்தில் மங்கலாகக் காட்டப்படும். ரயில் அல்லது பயணத் திட்ட சேவை இல்லை. தற்போதைய வழித்தடங்கள் எப்போதும் தெரியும்." },
  yellowLine: { en: "Yellow Line · Corridor 4", ta: "மஞ்சள் வழித்தடம் · வழித்தடம் 4" },
  yellowNotOpen: { en: "Not open yet · trains pass without stopping.", ta: "இன்னும் திறக்கப்படவில்லை · ரயில்கள் நிற்காமல் செல்லும்." },
  yellowNoService: { en: "No train service on this part of the Yellow Line yet.", ta: "மஞ்சள் வழித்தடத்தின் இப்பகுதியில் இன்னும் ரயில் சேவை இல்லை." },
  yellowEstimate: { en: "Yellow Line: first and last trains and frequency are from CMRL. Times at stations in between are estimates.", ta: "மஞ்சள் வழித்தடம்: முதல், கடைசி ரயில் மற்றும் இடைவெளி CMRL தகவல். இடைநிலைய நேரங்கள் மதிப்பீடுகள்." },
  approximateAlignment: { en: "Approximate alignment · station locations may vary", ta: "தோராயமான வழித்தடம் · நிலைய இடங்கள் மாறலாம்" },
  trainsRunning: { en: "trains running", ta: "ரயில்கள் இயக்கத்தில்" },
  serviceClosed: { en: "Service closed", ta: "சேவை நிறுத்தம்" },
  firstTrainAt: { en: "First train at", ta: "முதல் ரயில்" },
  nextArrivals: { en: "Next arrivals", ta: "அடுத்த வருகைகள்" },
  upcomingTrains: { en: "Upcoming trains", ta: "வரவிருக்கும் ரயில்கள்" },
  towards: { en: "Towards", ta: "நோக்கி" },
  min: { en: "min", ta: "நிமிடம்" },
  platform: { en: "Platform", ta: "நடைமேடை" },
  due: { en: "Now", ta: "இப்போது" },
  from: { en: "From", ta: "எங்கிருந்து" },
  to: { en: "To", ta: "எங்கு" },
  plan: { en: "Plan journey", ta: "திட்டமிடு" },
  depart: { en: "Depart", ta: "புறப்பாடு" },
  arrive: { en: "Arrive", ta: "வருகை" },
  duration: { en: "Duration", ta: "பயண நேரம்" },
  stops: { en: "stops", ta: "நிலையங்கள்" },
  changeAt: { en: "Change at", ta: "மாறவும்" },
  vadapalaniSkywalk: { en: "Vadapalani skywalk", ta: "வடபழனி நடைமேம்பாலம்" },
  skywalkTransfer: { en: "Walk via the skywalk between the Yellow and Green Line stations.", ta: "மஞ்சள் மற்றும் பச்சை வழித்தட நிலையங்களுக்கு இடையே நடைமேம்பாலம் வழியாகச் செல்லவும்." },
  noRoute: {
    en: "No trains left today for this trip.",
    ta: "இன்று இந்த பயணத்திற்கு ரயில் இல்லை.",
  },
  selectStations: { en: "Pick two stations to plan a trip.", ta: "பயணத் திட்டமிட இரண்டு நிலையங்களைத் தேர்வுசெய்." },
  timeTravel: { en: "Preview another time", ta: "வேறு நேரத்தைப் பார்" },
  liveNow: { en: "Live now", ta: "நேரடி" },
  disclaimer: {
    en: "Unofficial, community-built project. Not affiliated with CMRL. Train positions are simulated from the published timetable, not live GPS feeds.",
    ta: "இது அதிகாரப்பூர்வமற்ற, சமூகத்தால் உருவாக்கப்பட்ட திட்டம். CMRL உடன் தொடர்பில்லை. ரயில் இருப்பிடங்கள் நேர அட்டவணையிலிருந்து கணிக்கப்படுகின்றன.",
  },
  dataSource: { en: "Data source", ta: "தரவு ஆதாரம்" },
  lastUpdated: { en: "Last updated", ta: "புதுப்பிக்கப்பட்டது" },
  interchange: { en: "Interchange", ta: "இணைப்பு நிலையம்" },
  close: { en: "Close", ta: "மூடு" },
  station: { en: "Station", ta: "நிலையம்" },
  openMap: { en: "Open live map", ta: "நேரடி வரைபடத்தைத் திற" },
  nextStation: { en: "Next station", ta: "அடுத்த நிலையம்" },
  atStation: { en: "At station", ta: "நிலையத்தில்" },
  routeHighlighted: { en: "Route highlighted", ta: "வழி காட்டப்பட்டது" },
  clearRoute: { en: "Clear", ta: "நீக்கு" },
  watermark: {
    en: "Developed by ",
    ta: "",
  },
  watermarkHandle: {
    en: "gadget_vishwa",
    ta: "gadget_vishwa",
  },
  watermarkSuffix: {
    en: "",
    ta: " மூலம் உருவாக்கப்பட்டது",
  },
  aboutUs: { en: "About us", ta: "எங்களைப் பற்றி" },
  fare: { en: "Fare", ta: "கட்டணம்" },
  fareNote: { en: "Single-journey fare · CMRL fare chart", ta: "ஒரு பயண கட்டணம் · CMRL கட்டண அட்டவணை" },
  bookTicket: { en: "Book ticket", ta: "டிக்கெட் வாங்க" },
  showDetails: { en: "Show details", ta: "விவரங்களைக் காட்டு" },
  hideDetails: { en: "Hide details", ta: "விவரங்களை மறை" },
  planner: { en: "Planner", ta: "திட்டம்" },
  nearbyStation: { en: "Nearest station", ta: "அருகிலுள்ள நிலையம்" },
  nearest: { en: "Nearest", ta: "அருகில்" },
  locating: { en: "Fetching…", ta: "இருப்பிடம் தேடுகிறது…" },
  locationDenied: { en: "Location unavailable", ta: "இருப்பிடம் கிடைக்கவில்லை" },
  useMyLocation: { en: "Use my location", ta: "என் இருப்பிடத்தைப் பயன்படுத்து" },
  youAreHere: { en: "You are here", ta: "நீங்கள் இங்கே" },
  locTitle: {
  en: "Location Permission",
  ta: "இருப்பிட அனுமதி",
},

locBody: {
  en: "Find the nearest CMRL station & get directions faster. Your location stays on your device.",
  ta: "உங்களுக்கு அருகிலுள்ள CMRL மெட்ரோ நிலையத்தைக் கண்டறிந்து, வழிகாட்டுதல்களை விரைவாகப் பெறுங்கள். உங்கள் இருப்பிடத் தகவல் உங்கள் சாதனத்திலேயே இருக்கும்; எங்கும் அனுப்பப்படாது.",
},

locAllow: {
  en: "Allow",
  ta: "அனுமதிக்கவும்",
},

locSkip: {
  en: "Deny",
  ta: "வேண்டாம்",
},
  trainDetails: { en: "Train details", ta: "ரயில் விவரம்" },
  origin: { en: "Origin", ta: "தொடக்கம்" },
  destination: { en: "Destination", ta: "இலக்கு" },
  away: { en: "away", ta: "தூரம்" },
  report: { en: "Report an issue", ta: "பிரச்சனையைப் புகாரளி" },
  reportIntro: {
    en: "Found a wrong timing, platform or station detail? Send it here and it will be reviewed.",
    ta: "தவறான நேரம், நடைமேடை அல்லது நிலைய விவரம் கண்டீர்களா? இங்கே தெரிவிக்கவும்.",
  },
  reportUnavailable: {
    en: "The report form is not configured yet. Please try again later.",
    ta: "புகார் படிவம் இன்னும் அமைக்கப்படவில்லை. பிறகு முயற்சிக்கவும்.",
  },
  contribute: { en: "Contribute", ta: "பங்களிப்பு" },
  contributeLine: {
    en: "Contribute for cmrl.live domain purchase through this QR or the button below.",
    ta: "இந்த QR மூலம் அல்லது கீழே உள்ள பட்டன் மூலம் cmrl.live டொமைன் வாங்க பங்களிக்கவும்.",
  },
  payWithUPI: { en: "Pay with UPI", ta: "UPI மூலம் பணம் செலுத்து" },
  or: { en: "( or )", ta: "( அல்லது )" },
  warning:{
    en:"CMRL is not responsible for this site",
    ta:"இந்த இணையதளத்திற்கு CMRL பொறுப்பல்ல"
  },
} satisfies Record<string, Localized>;


export type StringKey = keyof typeof STRINGS;

export function t(key: StringKey, lang: Lang): string {
  return STRINGS[key][lang];
}

export function localized(value: Localized, lang: Lang): string {
  return value[lang] || value.en;
}
