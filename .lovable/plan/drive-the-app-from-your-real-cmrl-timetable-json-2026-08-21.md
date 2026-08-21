# Drive the app from your real CMRL timetable JSON

Your file has everything needed to stop guessing: 689 individual trains with per-station times, plus headway bands. Today `src/lib/metro/data.ts` invents running times from OSM track length and generates departures from hard-coded headways — that is the source of the wrong train info. This replaces that with the real schedule, and adds platform numbers from your screenshots.

## What the uploaded file contains

- 4 services: `airport_to_wimco` (221 trains), `wimco_to_airport` (151), `stmount_to_central` (217), `central_to_stmount` (100).
- Every train: `train_id`, start/end time, and a `stations` list with a clock time per stop.
- Weekday only; `platform` is `null` everywhere.
- No Airport→Central through trains, so the current made-up "Inter-Corridor" service gets dropped.

## What gets built

1. **Timetable dataset** — the JSON is converted at build time into a compact generated module (`src/lib/metro/timetable.generated.ts`): each train becomes `{ id, service, departMin, stopMinutes[] }` with times as minutes-from-midnight, so the 83k-line file doesn't ship as-is to the browser. Station names in your file are mapped to the app's existing ids (`chennai-central`, `alandur`, `st-thomas-mount`, `airport`, ...) via an explicit alias table; the build fails loudly if any name is unmapped.
2. **Engine reads real trains** — `activeTrains`, `nextArrivals`, and the journey planner iterate actual timetable trains instead of synthesised departures. Position between two stops is interpolated from the two real clock times along the existing OSM geometry, keeping the current stop-and-dwell feel and smooth animation.
3. **Direction and terminus labels** come from the train's own source/destination, so "towards Wimco Nagar Depot" / "towards Chennai Airport" match the real service (including short-turn trains that don't run the full corridor).
4. **Platform numbers** — a small hand-written table (`src/lib/metro/platforms.ts`) built from your three screenshots, keyed by station id + direction, e.g. Government Estate: platform 1 towards Airport, platform 2 towards Wimco Nagar Depot; Alandur: 1 towards Airport, 2 towards Wimco Nagar Depot, 3 towards St. Thomas Mount & Airport, 4 towards Central; MGR Central: 1 towards St. Thomas Mount & Airport, 2/5 towards Airport (2 = peak only), 6 towards Wimco Nagar Depot. Shown as "Platform 2" in the station arrivals card and in the train detail card.
5. **Service hours and the ticket button** derive from the first/last real train per direction instead of the current constants, so the book-ticket FAB hides at the correct time.
6. **About page** notes the timetable source and that it is community-captured, plus first/last train per line from the data.

## Two gaps I need your call on

- **Sundays/holidays**: the file is weekday-only. Until you upload a Sunday file, Sunday will reuse the weekday schedule with a visible "weekday timetable shown" note in About.
- **Inter-corridor through trains**: not present in your data, so those disappear from the map and arrivals. If CMRL does run them, share a capture and they can be added back as a real service.

## Technical notes

- Conversion is a one-off script run in the sandbox; only the compact generated TS lands in the repo (roughly 690 rows of small integer arrays). No backend, no runtime fetch.
- `data.ts` keeps OSM geometry, station list, and `pointAlongSegment`; only the timing/service half is replaced.
- Trains that start before midnight and finish after are handled by allowing stop minutes past 1440.
- Validation at conversion time: monotonically increasing times per train, station sequence must be a contiguous slice of the line order, and unknown station names abort the build.
