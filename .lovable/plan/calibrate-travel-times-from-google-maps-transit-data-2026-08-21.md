# Calibrate travel times from Google Maps transit data

Goal: make station-to-station travel times match what Google Maps shows, without adding a backend or any live API calls in the app.

## Approach

One-time extraction, baked into the app:

1. During development only, query Google Maps transit routing (via the Google Maps connector, server-side) for each consecutive station pair on both corridors, in both directions.
2. Extract the ride duration for each hop (excluding wait/walk legs).
3. Save the results into a new static file `src/lib/metro/hoptimes.generated.ts` — a simple map of `stationA->stationB` to seconds.
4. The shipped app reads only this static file. No runtime Google calls, no server function, no cost, works offline.

## How the timings get used

The existing timetable (`timetable.generated.ts`) keeps deciding *when* each train departs its origin. The Google-derived hop times replace the whole-minute offsets used to place a train between two stations:

- Each train's stop times are recomputed by accumulating Google hop seconds plus the existing dwell.
- Departure times from the first station stay untouched, so the schedule still matches the published timetable.
- Where Google has no usable value for a hop, the current timetable offset is kept as a fallback.

Effect: train markers move at realistic per-segment speeds (short city hops fast, long elevated stretches slower) instead of averaged minute buckets, and arrival ETAs in the station card line up with Google.

## Steps

1. Confirm the Google Maps connector is linked; if not, surface the connect card.
2. Build a throwaway dev script that walks every consecutive station pair per line/direction and collects transit ride durations, with caching and a small concurrency cap to stay well inside usage limits.
3. Generate `src/lib/metro/hoptimes.generated.ts` from the results (with a source note and the capture date).
4. Update the run builder in `src/lib/metro/timetable.ts` to derive stop times from those hop seconds + dwell, with timetable fallback.
5. Verify on the live preview: pick a few segments (e.g. Alandur to Airport, Central to Egmore) and compare positions and next-arrival ETAs against Google.

## Notes

- Roughly 80 hops x 2 directions; the extraction is a bounded one-off, not a per-user cost.
- Nothing about the UI changes; only the motion and ETA accuracy.
- If Google returns no transit data for a hop (rare on metro corridors), that segment silently keeps today's behaviour.
