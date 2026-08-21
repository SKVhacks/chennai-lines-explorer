# Real timetable via a JSON file you can edit

Today train times are not read from a timetable at all: `src/lib/metro/data.ts` derives running times from OSM track length (12.5 m/s + 8s penalty) and generates departures from hard-coded headway windows. That is why arrivals drift from the real CMRL board. The fix is a plain JSON timetable file you (or anyone) can fill in with official numbers, plus a loader that makes the engine trust that file instead of guessing.

## What gets added

1. `src/lib/metro/timetable.json` — the editable data file, with real numbers for a first slice (Blue, Green, Inter-Corridor) and every field documented in the About page.
2. `src/lib/metro/timetable.ts` — typed loader + validation: checks that every station id exists, that `stopOffsets` length matches the line's station count, and that offsets increase. On a bad entry it logs a clear console warning and falls back to the current derived timing so the map never goes blank.
3. `data.ts` uses the JSON for `segmentSeconds`, `dwellSeconds`, first/last departure and headway windows; the length-based estimator stays only as the fallback.
4. About page gains a short "timetable data" note with source + `lastUpdated` from the JSON.

## The JSON format

One entry per service (line + day type). Times are `HH:MM` in IST, offsets are seconds from the departure at the first station in `stations` order.

```text
{
  "version": 1,
  "source": "CMRL published timetable, chennaimetrorail.org",
  "lastUpdated": "2026-08-21",
  "services": [
    {
      "line": "blue",
      "dayType": "weekday",              // "weekday" | "sunday"
      "direction": "forward",            // "forward" = first->last station in the line order, "reverse" = opposite, "both" = same numbers apply to each
      "firstDeparture": "04:40",
      "lastDeparture": "22:45",
      "dwellSeconds": 30,
      "headways": [                      // terminus departure gap by time band
        { "from": "04:40", "to": "08:00", "everyMinutes": 8 },
        { "from": "08:00", "to": "11:00", "everyMinutes": 5 },
        { "from": "11:00", "to": "17:00", "everyMinutes": 7 },
        { "from": "17:00", "to": "21:00", "everyMinutes": 5 },
        { "from": "21:00", "to": "23:30", "everyMinutes": 10 }
      ],
      "stopOffsets": [                   // one row per station, in line order
        { "station": "wimco-depot",   "arriveSeconds": 0,   "departSeconds": 0 },
        { "station": "wimco-nagar",   "arriveSeconds": 90,  "departSeconds": 120 },
        { "station": "thiruvottiyur", "arriveSeconds": 210, "departSeconds": 240 }
        // ... continue to the last station of the line
      ]
    }
  ]
}
```

Rules the loader enforces:

- `station` values must be the existing ids from `network.generated.ts` (`wimco-depot`, `alandur`, `chennai-central`, `airport`, ...), in the same order as that line.
- First row is always `0 / 0`; each later row needs `arriveSeconds` greater than the previous `departSeconds`.
- Omit `departSeconds` on the last row (or set it equal to `arriveSeconds`).
- If a `sunday` entry is missing for a line, the weekday entry is reused.
- `line` accepts `blue`, `green`, `inter`.

## Simplest option if you only have end-to-end times

Instead of per-station offsets you may give `"runMinutes": 66` plus optional `"perStopSeconds"`, and the loader spreads the time across stops using the real OSM segment lengths. Useful for a quick first pass, then refine station by station.

## Technical notes

- No backend: the JSON is imported at build time, so edits show up on reload.
- Engine changes are limited to reading `segmentSeconds`, `dwellSeconds`, and departure generation; the position/interpolation and journey planner logic stay as they are.
- Validation runs once at module load in dev and reports every problem row at once, so a typo is obvious.
