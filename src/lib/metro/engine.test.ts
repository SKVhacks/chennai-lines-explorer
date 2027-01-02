import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { activeTrains } from "./engine";
import { displayTrainRuns } from "./timetable";
import { pointAlongSegment } from "./data";

describe("scheduled train turnarounds", () => {
  test("each line retains one marker at arrival, waits, and restarts on schedule", () => {
    const display = displayTrainRuns();
    for (const line of ["blue", "green", "yellow"] as const) {
      const inbound = display.find((d) => d.run.line === line && d.nextRunId &&
        display.some((n) => n.run.id === d.nextRunId && n.run.departMin > d.run.arriveMin + 1));
      assert.ok(inbound, line);
      const outbound = display.find((d) => d.run.id === inbound.nextRunId)!;
      const markerAt = (min: number) => {
        const matches = activeTrains({ nowMin: min % 1440, sunday: false }).filter((t) => t.id === inbound.id);
        assert.equal(matches.length, 1);
        return matches[0]!;
      };
      assert.equal(markerAt(inbound.run.arriveMin - 0.01).runId, inbound.run.id);
      for (const min of [inbound.run.arriveMin, (inbound.run.arriveMin + outbound.run.departMin) / 2]) {
        const train = markerAt(min);
        assert.equal(train.runId, outbound.run.id);
        assert.equal(train.atStation, true);
        assert.equal(train.waitingForDeparture, true);
        assert.equal(train.currentStationId, inbound.run.destinationId);
        assert.equal(train.destinationId, inbound.run.originId);
        const first = outbound.run.stops[0]!;
        const next = outbound.run.stops[1]!;
        const expected = pointAlongSegment(first.line, Math.min(first.lineIndex, next.lineIndex),
          first.lineIndex < next.lineIndex ? 0 : 1);
        assert.equal(train.lat, expected.lat);
        assert.equal(train.lng, expected.lng);
      }
      assert.equal(markerAt(outbound.run.departMin).waitingForDeparture, false);
      const moving = markerAt((outbound.run.departMin + outbound.run.stops[1]!.timeMin) / 2);
      assert.equal(moving.runId, outbound.run.id);
      assert.equal(moving.atStation, false);
      assert.ok(moving.progress > 0 && moving.progress < 1);
    }
  });

  test("reverse departures are matched once, with no overlaps or invented trips", () => {
    for (const day of ["weekday", "saturday", "sunday"] as const) {
      const display = displayTrainRuns(day);
      const links = display.flatMap((d) => d.nextRunId ? [d.nextRunId] : []);
      assert.equal(new Set(links).size, links.length);
      for (const d of display) {
        assert.ok(d.visibleFromMin <= d.run.departMin);
        if (!d.nextRunId) continue;
        const next = display.find((n) => n.run.id === d.nextRunId)!;
        assert.equal(next.id, d.id);
        assert.equal(next.visibleFromMin, d.run.arriveMin);
        assert.ok(next.run.departMin >= d.run.arriveMin);
        assert.equal(next.run.originId, d.run.destinationId);
      }
    }
  });

  test("the final trip reaches the terminal and disappears when no return is scheduled", () => {
    const last = displayTrainRuns().filter((d) => d.run.line === "yellow" && !d.nextRunId).at(-1)!;
    const end = activeTrains({ nowMin: last.run.arriveMin % 1440, sunday: false }).find((t) => t.id === last.id)!;
    assert.equal(end.currentStationId, last.run.destinationId);
    assert.equal(end.progress, 1);
    const a = last.run.stops.at(-2)!;
    const b = last.run.stops.at(-1)!;
    const expected = pointAlongSegment(a.line, Math.min(a.lineIndex, b.lineIndex), a.lineIndex < b.lineIndex ? 1 : 0);
    assert.equal(end.lat, expected.lat);
    assert.equal(end.lng, expected.lng);
    assert.equal(activeTrains({ nowMin: (last.run.arriveMin + 0.01) % 1440, sunday: false }).some((t) => t.id === last.id), false);
  });
});