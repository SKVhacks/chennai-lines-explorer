import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { officialFare } from "./fares.generated";
import { planJourney } from "./engine";
import { trainRuns } from "./timetable";
import { YELLOW_UNOPENED_STATIONS, yellowDepartures } from "./yellow-service";

describe("Yellow Line service (CMRL timetable w.e.f. 24 Nov 2026)", () => {
  test("first train 7:00 am and last train 9:00 pm", () => {
    for (const day of ["weekday", "saturday", "sunday"] as const) {
      const departures = yellowDepartures(day);
      assert.equal(departures[0], 7 * 60);
      assert.equal(departures.at(-1), 21 * 60);
    }
  });

  test("every 10 minutes at peak Monday to Saturday, 15 minutes otherwise", () => {
    const gapAfter = (list: number[], min: number) => {
      const i = list.findIndex((t) => t >= min);
      return (list[i + 1] ?? 0) - (list[i] ?? 0);
    };
    for (const day of ["weekday", "saturday"] as const) {
      const d = yellowDepartures(day);
      assert.equal(gapAfter(d, 9 * 60), 10);
      assert.equal(gapAfter(d, 18 * 60), 10);
      assert.equal(gapAfter(d, 13 * 60), 15);
    }
    const sunday = yellowDepartures("sunday");
    assert.equal(gapAfter(sunday, 9 * 60), 15);
    assert.equal(gapAfter(sunday, 18 * 60), 15);
  });

  test("trains run Vadapalani - Poonamallee Bypass and skip unopened stations", () => {
    const yellow = trainRuns("weekday").filter((run) => run.line === "yellow");
    assert.ok(yellow.length > 0);
    for (const run of yellow) {
      assert.equal(run.stops.length, 11);
      assert.deepEqual(
        [run.originId, run.destinationId].sort(),
        ["poonamallee-bypass", "vadapalani"],
      );
      for (const stop of run.stops) assert.equal(YELLOW_UNOPENED_STATIONS.includes(stop.stationId), false);
    }
  });

  test("the planner changes at Vadapalani between Yellow and the other lines", () => {
    const plan = planJourney("porur-junction", "koyambedu", 10 * 60, false);
    assert.deepEqual(plan?.legs.map((leg) => leg.line), ["yellow", "green"]);
    assert.equal(plan?.legs[0]?.toId, "vadapalani");
    assert.equal(planJourney("saligramam", "vadapalani", 10 * 60, false), null);
  });
});

describe("Official CMRL fare chart", () => {
  test("Porur Junction to Vadapalani is Rs 30", () => {
    assert.equal(officialFare("porur-junction", "vadapalani"), 30);
    assert.equal(officialFare("vadapalani", "porur-junction"), 30);
  });

  test("stations outside the chart have no official fare", () => {
    assert.equal(officialFare("saligramam", "vadapalani"), null);
  });
});
