# Permanent timing calibration for CMRL Live

Today, train timings live inside the schedule engine code: anchors, headways and service windows are mixed into the generation logic, so every time Google's real departures drift you have to hand-edit engine code. This plan moves all timing truth into one calibration file plus a verification script, and adds weekday/weekend schedules.

## What changes for you

- One file to edit when timings drift: anchors, headway per corridor and direction, first/last train, and dwell time.
- A command that checks the app's generated departures against real transit departures and prints the drift per corridor, so calibration becomes "run check, adjust one number" instead of code surgery.
- The app automatically picks the weekday or weekend schedule from the current date (IST), including different service windows.

## Calibration file

A single source of truth (`src/lib/metro/calibration.ts`) holding, per day type (weekday / saturday / sunday):

- Per corridor and direction: anchor station, observed anchor departure time, cycle length, and which patterns alternate in the cycle (direct vs Airport through service on Green).
- First and last departure from each terminus.
- Dwell seconds at stations.
- Station-to-station ride seconds stay in the existing generated hop-times file, referenced (not duplicated) by the calibration.

Every value is documented with the date it was observed, so stale calibration is visible.

## Engine changes

- The schedule builder reads patterns from the calibration file for the active day type instead of the inline `PATTERNS` array; generation logic itself stays unchanged.
- A small day-type resolver maps an IST date to weekday / saturday / sunday, with the schedule cache keyed by day type.
- Service-span helpers (used to hide the ticket button off-hours and show "service closed") read the active day type's window.

## Verification script

`scripts/verify-timings.ts`, run on demand:

1. Builds the app schedule for a chosen day type and a list of checkpoint stations (Vadapalani, Saidapet, Alandur, Airport, Chennai Central).
2. Fetches real transit departures for the same station pairs and time window through the Google Maps connector gateway.
3. Prints a table: pattern, checkpoint, app time, observed time, drift in seconds, and a suggested corrected `anchorMin`.

It only reports; it never writes files, so calibration stays a deliberate one-line edit. Costs are bounded: a fixed small set of checkpoints per run, no fan-out or polling.

## Technical notes

- New: `src/lib/metro/calibration.ts`, `scripts/verify-timings.ts`.
- Edited: `src/lib/metro/timetable.ts` (read patterns + service windows from calibration, day-type keyed cache), and the settings/service-window consumers only where they call the span helpers.
- Weekend calibration starts from the published CMRL weekend headways and first/last trains; the verify script confirms and refines them.
- Google Maps calls stay server-side through the connector gateway; the script is a dev tool, not an app route.
