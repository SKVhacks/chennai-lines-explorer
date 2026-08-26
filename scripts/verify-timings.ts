/**
 * Timing calibration checker.
 *
 *   bun run scripts/verify-timings.ts                # weekday, evening window
 *   bun run scripts/verify-timings.ts --day saturday --at 18:10
 *
 * Compares the app's generated departures at a few checkpoint stations against
 * real transit departures from Google Maps Platform (Routes API, TRANSIT) via
 * the Lovable connector gateway, and prints the drift plus a ready-to-paste
 * `anchorMin` for src/lib/metro/calibration.ts.
 *
 * Read-only: it never writes files. Cost is bounded to one Google call per
 * checkpoint pair (6 by default), no fan-out, no polling.
 */

import { CALIBRATION, type DayType } from "../src/lib/metro/calibration";
import { patternTimesAt } from "../src/lib/metro/timetable";
import { STATIONS } from "../src/lib/metro/data";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/google_maps";
const LOVABLE_API_KEY = process.env["LOVABLE_API_KEY"];
const GOOGLE_MAPS_API_KEY = process.env["GOOGLE_MAPS_API_KEY"];

/** One Google probe per pattern: ride this pair to observe the pattern. */
const CHECKPOINTS: Record<string, { from: string; to: string }> = {
  g0: { from: "vadapalani", to: "st-thomas-mount" },
  g0i: { from: "vadapalani", to: "airport" },
  g1: { from: "vadapalani", to: "chennai-central" },
  g1i: { from: "vadapalani", to: "chennai-central" },
  b0: { from: "saidapet", to: "airport" },
  b1: { from: "saidapet", to: "wimco-depot" },
};

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}

const dayType = (arg("day") ?? "weekday") as DayType;
const atArg = arg("at") ?? "18:10";
const [atH, atM] = atArg.split(":").map(Number);
const targetMin = (atH ?? 18) * 60 + (atM ?? 10);

const station = (id: string) => STATIONS.find((s) => s.id === id);

function fmt(min: number): string {
  const t = ((min % 1440) + 1440) % 1440;
  const h = Math.floor(t / 60);
  const m = Math.floor(t % 60);
  const s = Math.round((t * 60) % 60);
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/** Next IST occurrence of the target time on a matching day, as an RFC3339 UTC stamp. */
function departureTimeIso(): string {
  const wanted = dayType === "sunday" ? 0 : dayType === "saturday" ? 6 : 1;
  const now = new Date();
  for (let i = 0; i < 8; i++) {
    const ist = new Date(now.getTime() + 5.5 * 3600 * 1000 + i * 86400000);
    const dow = ist.getUTCDay();
    const ok = dayType === "weekday" ? dow >= 1 && dow <= 5 : dow === wanted;
    if (!ok) continue;
    const utcMs = Date.UTC(
      ist.getUTCFullYear(),
      ist.getUTCMonth(),
      ist.getUTCDate(),
      Math.floor(targetMin / 60),
      targetMin % 60,
    ) - 5.5 * 3600 * 1000;
    if (utcMs <= now.getTime()) continue;
    void wanted;
    return new Date(utcMs).toISOString();
  }
  return new Date(now.getTime() + 3600000).toISOString();
}

async function observedDepartures(fromId: string, toId: string, departureTime: string) {
  const a = station(fromId);
  const b = station(toId);
  if (!a || !b) throw new Error(`unknown station ${fromId} / ${toId}`);
  const res = await fetch(`${GATEWAY_URL}/routes/directions/v2:computeRoutes`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${LOVABLE_API_KEY}`,
      "X-Connection-Api-Key": GOOGLE_MAPS_API_KEY!,
      "Content-Type": "application/json",
      "X-Goog-FieldMask": "routes.legs.steps.transitDetails",
    },
    body: JSON.stringify({
      origin: { location: { latLng: { latitude: a.lat, longitude: a.lng } } },
      destination: { location: { latLng: { latitude: b.lat, longitude: b.lng } } },
      travelMode: "TRANSIT",
      departureTime,
      computeAlternativeRoutes: true,
    }),
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Google request failed [${res.status}]: ${body}`);
  }
  const json: any = await res.json();
  const times: { timeMin: number; headsign: string }[] = [];
  for (const route of json.routes ?? []) {
    for (const leg of route.legs ?? []) {
      for (const step of leg.steps ?? []) {
        const td = step.transitDetails;
        const dep = td?.stopDetails?.departureTime;
        if (!dep) continue;
        const d = new Date(dep);
        const ist = new Date(d.getTime() + 5.5 * 3600 * 1000);
        times.push({
          timeMin: ist.getUTCHours() * 60 + ist.getUTCMinutes() + ist.getUTCSeconds() / 60,
          headsign: td.headsign ?? td.localizedValues?.arrivalTime?.time?.text ?? "",
        });
      }
    }
  }
  return times.sort((x, y) => x.timeMin - y.timeMin);
}

async function main() {
  if (!LOVABLE_API_KEY || !GOOGLE_MAPS_API_KEY) {
    console.error("Missing LOVABLE_API_KEY / GOOGLE_MAPS_API_KEY - link the Google Maps connector first.");
    process.exit(1);
  }
  const departureTime = departureTimeIso();
  console.log(`Day type: ${dayType}   probe departure: ${departureTime} (target ${atArg} IST)\n`);

  const day = CALIBRATION[dayType];
  const rows: string[] = [];
  for (const spec of day.patterns) {
    const cp = CHECKPOINTS[spec.key];
    if (!cp) continue;
    const appTimes = patternTimesAt(spec, cp.from, dayType).filter(
      (t) => Math.abs(t - targetMin) <= spec.cycleMin,
    );
    let observed: { timeMin: number; headsign: string }[] = [];
    try {
      observed = await observedDepartures(cp.from, cp.to, departureTime);
    } catch (err) {
      console.error(`${spec.key}: ${(err as Error).message}`);
      continue;
    }
    const app = appTimes.find((t) => t >= targetMin) ?? appTimes[0];
    const real = observed.find((o) => o.timeMin >= targetMin) ?? observed[0];
    if (app == null || !real) {
      rows.push(`${spec.key.padEnd(5)} ${cp.from.padEnd(16)} no comparable departure found`);
      continue;
    }
    const driftSec = Math.round((real.timeMin - app) * 60);
    const suggested = spec.anchorMin + (real.timeMin - app);
    rows.push(
      `${spec.key.padEnd(5)} ${cp.from.padEnd(16)} app ${fmt(app)}  google ${fmt(real.timeMin)}  drift ${String(driftSec).padStart(5)}s  ` +
        (Math.abs(driftSec) <= 30
          ? "OK"
          : `anchorMin: ${Math.floor(suggested / 60)} * 60 + ${Math.floor(suggested % 60)} + ${Math.round(((suggested % 1) * 60 + 60) % 60)} / 60`),
    );
  }
  console.log("pattern station          app time     google time   drift   suggestion");
  console.log(rows.join("\n"));
  console.log("\nPaste any suggested anchorMin into src/lib/metro/calibration.ts and update observedOn.");
}

void main();
