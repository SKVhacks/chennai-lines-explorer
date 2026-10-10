import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { SERVICE_LINES } from "./data";
import { YELLOW_PATH } from "./yellow";
import { isBrightYellowStation, yellowDisplaySections } from "./yellow-display";

describe("Yellow Line display boundaries", () => {
  test("Vadapalani through Porur Bypass is emphasized inclusively", () => {
    for (const id of ["vadapalani", "saligramam", "virugambakkam-south", "alwarthirunagar", "valasaravakkam", "karambakkam", "alapakkam", "porur-junction", "porur-bypass"]) {
      assert.equal(isBrightYellowStation(id), true);
    }
    assert.equal(isBrightYellowStation("kodambakkam-powerhouse"), false);
    assert.equal(isBrightYellowStation("thelliyaragaram"), false);
    assert.equal(isBrightYellowStation("lighthouse"), false);
    assert.equal(isBrightYellowStation("poonamallee-bypass"), false);
  });

  test("visual emphasis never adds Yellow Line scheduled services", () => {
    assert.deepEqual(SERVICE_LINES.map((line) => line.id), ["blue", "green"]);
  });

  test("bright and faded sections share their boundary coordinates", () => {
    const sections = yellowDisplaySections();
    assert.deepEqual(sections.map((section) => section.emphasis), ["faded", "bright", "faded"]);
    assert.deepEqual(sections[0]?.path.at(-1), sections[1]?.path[0]);
    assert.deepEqual(sections[1]?.path.at(-1), sections[2]?.path[0]);
  });

  test("the map uses continuous OSM track curves rather than 27 station joins", () => {
    assert.equal(YELLOW_PATH.length, 195);
    assert.deepEqual(YELLOW_PATH[0], [13.0443199, 80.2801487]);
    assert.deepEqual(YELLOW_PATH.at(-1), [13.0476975, 80.0810091]);
    for (let i = 1; i < YELLOW_PATH.length; i++) {
      const a = YELLOW_PATH[i - 1];
      const b = YELLOW_PATH[i];
      if (!a || !b) throw new Error("Missing OSM coordinate");
      assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.012);
    }
  });
});