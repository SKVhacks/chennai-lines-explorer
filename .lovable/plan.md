# Chennai Metro Live Tracker (open-source, frontend only)

An unofficial, community-built live map of Chennai Metro (CMRL) Blue Line and Green Line, with trains simulated from the published timetable and moved by the visitor's own clock. No backend, no API keys, free map tiles.

## What gets built

**Map view (default screen)**
- Leaflet map centred on Chennai using free OpenStreetMap tiles (no token, no account needed).
- Blue Line (Wimco Nagar Depot to Airport) and Green Line (Chennai Central to St. Thomas Mount) drawn as thick coloured polylines in their official colours, following real track geometry.
- Station markers on both lines; interchange stations (Alandur, Chennai Central) shown with a distinct marker.
- Train icons moving smoothly along the track in both directions on both lines, positioned by interpolating between the two timetable stations they are currently between. Direction shown by icon orientation/colour and a label like "Blue Line to Airport".
- Live clock (IST) in the header plus a "trains currently running" count. Outside service hours the map shows a "service closed, first train at ..." state.
- Optional time scrubber so you can preview movement at any time of day.

**Station detail panel**
- Click a station to open a side panel (bottom sheet on mobile) with next arrivals for both directions, counting down live, based on the timetable.

**Journey planner**
- Pick origin and destination stations; get departure time of the next suitable train, arrival time, total duration, stop count, and the interchange step at Alandur or Chennai Central when the trip crosses lines.

**Settings**
- A settings button in the header opens a panel with: theme (light / dark / system), language (English / Tamil), 12-hour or 24-hour clock, units for station distance, show/hide station labels on the map, and train animation speed smoothing on/off.
- Choices persist in localStorage and apply instantly across the app.
- Tamil support: every station name, line name, and UI string comes from a translation dictionary in the dataset, so switching language relabels the map, arrivals panel, and journey planner.

**Design**
- Dark mode by default with a light toggle, transit-dashboard aesthetic (CMRL blue/green as accents against a neutral dark surface), fully responsive: map-first on mobile with collapsible panels.
- Footer disclaimer: unaffiliated with CMRL, timetable-based simulation, not official real-time data, open-source contribution.

## Data

A hand-built JSON dataset in the repo:
- `stations`: name in English and Tamil, code, line(s), latitude/longitude, interchange flag.
- `lines`: colour, terminus names, ordered station list, track coordinate path.
- `timetable`: per line, per direction, first/last train and station-by-station departure offsets, with weekday and Sunday variants.

Timings come from CMRL's published timetable; the dataset is a plain JSON file anyone can correct via a pull request, and the UI states its source and last-updated date.

## Technical notes

- TanStack Start + React 19 (project's fixed stack), Tailwind v4 tokens in `src/styles.css` for all colours, shadcn components for panel/select/toggle UI.
- Leaflet + react-leaflet, loaded client-side only (dynamic import behind `ClientOnly`) since Leaflet touches `window`; OSM raster tiles with required attribution. Mapbox is not used, so no token is required.
- Position engine is framework-free logic in plain TS modules (`src/lib/metro/`): given a timestamp it returns every active train's line, direction, progress between stations, and lat/lng. Driven by a `requestAnimationFrame` ticker, so it stays smooth and cheap.
- Routes: `/` is the map (index placeholder replaced), `/journey` for the planner, `/about` for data sources and contribution notes; each with its own head metadata.
- Settings live in a small React context backed by localStorage; language strings in a lightweight `src/lib/i18n/` dictionary (en + ta), no i18n library needed.
- No backend, no Lovable Cloud; all preferences stored locally in the browser.

## Build order

1. Dataset: stations (English + Tamil), line geometry, timetable JSON.
2. Position engine + unit-level sanity checks against known first/last trains.
3. Map screen with lines, stations, animated trains, clock.
4. Station arrivals panel.
5. Journey planner.
6. Settings panel (theme, language, clock format, map/animation options) wired to context + localStorage.
7. Mobile layout, about/disclaimer page, SEO metadata.
