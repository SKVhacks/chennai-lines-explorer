import { test } from "node:test";
import assert from "node:assert/strict";
import { isSkywalkCardScale, usesVadapalaniSkywalk } from "./skywalk";

test("skywalk card appears only below the 20 m scale", () => {
  assert.equal(isSkywalkCardScale(19.99), true);
  assert.equal(isSkywalkCardScale(10), true);
  assert.equal(isSkywalkCardScale(20), false);
  assert.equal(isSkywalkCardScale(20.01), false);
  assert.equal(isSkywalkCardScale(100), false);
  assert.equal(isSkywalkCardScale(NaN), false);
  assert.equal(isSkywalkCardScale(0), false);
});

test("Yellow transfers at Vadapalani use the skywalk in either direction", () => {
  for (const line of ["green", "blue", "inter"]) {
    assert.equal(usesVadapalaniSkywalk({ stationId: "vadapalani", fromLine: "yellow", toLine: line }), true);
    assert.equal(usesVadapalaniSkywalk({ stationId: "vadapalani", fromLine: line, toLine: "yellow" }), true);
  }
});

test("other interchanges and same-line trips do not use the skywalk", () => {
  assert.equal(usesVadapalaniSkywalk({ stationId: "alandur", fromLine: "green", toLine: "blue" }), false);
  assert.equal(usesVadapalaniSkywalk({ stationId: "vadapalani", fromLine: "yellow", toLine: "yellow" }), false);
  assert.equal(usesVadapalaniSkywalk({ stationId: "vadapalani", fromLine: "green", toLine: "blue" }), false);
});