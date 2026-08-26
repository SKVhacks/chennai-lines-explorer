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
<<<<<<< HEAD
  light: { en: "Light", ta: "வெளிர் தோற்றம்" },
  dark: { en: "Dark", ta: "இருள்" },
  system: { en: "System", ta: "சாதன அமைப்பு" },
=======
  light: { en: "Light", ta: "வெளிச்சம்" },
  dark: { en: "Dark", ta: "இருள்" },
  system: { en: "System", ta: "கணினி" },
>>>>>>> 1167687df11b9061da98b1710297c3b4c13b4eaa
  language: { en: "Language", ta: "மொழி" },
  clockFormat: { en: "Clock format", ta: "நேர வடிவம்" },
  h12: { en: "12-hour", ta: "12 மணி" },
  h24: { en: "24-hour", ta: "24 மணி" },
  stationLabels: { en: "Station labels on map", ta: "வரைபடத்தில் நிலைய பெயர்கள்" },
  smoothAnimation: { en: "Smooth train animation", ta: "மென்மையான ரயில் அசைவு" },
  showBlue: { en: "Show Blue Line", ta: "நீல வழித்தடம்" },
  showGreen: { en: "Show Green Line", ta: "பச்சை வழித்தடம்" },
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
  noRoute: {
    en: "No trains left today for this trip.",
    ta: "இன்று இந்த பயணத்திற்கு ரயில் இல்லை.",
  },
<<<<<<< HEAD
  selectStations: { en: "Pick two stations to plan a trip.", ta: "பயணத் திட்டமிட இரண்டு நிலையங்களைத் தேர்வுசெய்." },
=======
  selectStations: { en: "Pick two stations to plan a trip.", ta: "இரண்டு நிலையங்களைத் தேர்வுசெய்." },
>>>>>>> 1167687df11b9061da98b1710297c3b4c13b4eaa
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
<<<<<<< HEAD
  openMap: { en: "Open live map", ta: "நேரடி வரைபடத்தைத் திற" },
=======
  openMap: { en: "Open live map", ta: "நேரடி வரைபடம்" },
>>>>>>> 1167687df11b9061da98b1710297c3b4c13b4eaa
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
  fareNote: { en: "Indicative single-journey token fare", ta: "ஒரு பயண டோக்கன் கட்டணம் (தோராயம்)" },
  bookTicket: { en: "Book ticket", ta: "டிக்கெட் வாங்க" },
  showDetails: { en: "Show details", ta: "விவரங்களைக் காட்டு" },
  hideDetails: { en: "Hide details", ta: "விவரங்களை மறை" },
  planner: { en: "Planner", ta: "திட்டம்" },
  nearbyStation: { en: "Nearest station", ta: "அருகிலுள்ள நிலையம்" },
  nearest: { en: "Nearest", ta: "அருகில்" },
  locating: { en: "Fetching…", ta: "இருப்பிடம் தேடுகிறது…" },
  locationDenied: { en: "Location unavailable", ta: "இருப்பிடம் கிடைக்கவில்லை" },
<<<<<<< HEAD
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
=======
  useMyLocation: { en: "Use my location", ta: "என் இருப்பிடம்" },
  youAreHere: { en: "You are here", ta: "நீங்கள் இங்கே" },
  locTitle: { en: "Use your location?", ta: "உங்கள் இருப்பிடத்தைப் பயன்படுத்தலாமா?" },
  locBody: {
    en: "We use your device location only to show the metro station nearest to you and pre-fill the journey planner. It stays in your browser and is never uploaded.",
    ta: "உங்களுக்கு அருகிலுள்ள மெட்ரோ நிலையத்தைக் காட்டவும், பயணத் திட்டத்தை நிரப்பவும் மட்டுமே இருப்பிடம் பயன்படுகிறது. அது உங்கள் உலாவியிலேயே இருக்கும், எங்கும் அனுப்பப்படாது.",
  },
  locAllow: { en: "Allow location", ta: "இருப்பிடத்தை அனுமதி" },
  locSkip: { en: "Not now", ta: "இப்போது இல்லை" },
>>>>>>> 1167687df11b9061da98b1710297c3b4c13b4eaa
  trainDetails: { en: "Train details", ta: "ரயில் விவரம்" },
  origin: { en: "Origin", ta: "தொடக்கம்" },
  destination: { en: "Destination", ta: "இலக்கு" },
  away: { en: "away", ta: "தூரம்" },
<<<<<<< HEAD
  report: { en: "Report an issue", ta: "பிரச்சனையைப் புகாரளி" },
=======
  report: { en: "Report an issue", ta: "பிரச்சனையை தெரிவிக்க" },
>>>>>>> 1167687df11b9061da98b1710297c3b4c13b4eaa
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
<<<<<<< HEAD
  or: { en: "( or )", ta: "( அல்லது )" },
  warning:{
    en:"CMRL is not responsible for this site",
    ta:"இந்த இணையதளத்திற்கு CMRL பொறுப்பல்ல"
  },
=======
  or: { en: "or", ta: "அல்லது" },
>>>>>>> 1167687df11b9061da98b1710297c3b4c13b4eaa
} satisfies Record<string, Localized>;


export type StringKey = keyof typeof STRINGS;

export function t(key: StringKey, lang: Lang): string {
  return STRINGS[key][lang];
}

export function localized(value: Localized, lang: Lang): string {
  return value[lang] || value.en;
<<<<<<< HEAD
}
=======
}
>>>>>>> 1167687df11b9061da98b1710297c3b4c13b4eaa
