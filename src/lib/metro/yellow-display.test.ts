import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { YELLOW_PATH } from "./yellow";
import { isBrightYellowStation, yellowDisplaySections } from "./yellow-display";

describe("Yellow Line display boundaries", () => {
  test("upcoming routes switch hides only unopened Yellow track, keeping the opened section bright", () => {
    const off = yellowDisplaySections(false);
    const on = yellowDisplaySections(true);
    assert.deepEqual(off.map((section) => section.emphasis), ["bright"]);
    assert.deepEqual(off, on.filter((section) => section.emphasis === "bright"));
    assert.ok(on.some((section) => section.emphasis === "faded"));
  });
  test("Vadapalani through Poonamallee Bypass is emphasized inclusively", () => {
    for (const id of ["vadapalani", "saligramam", "porur-junction", "porur-bypass", "kattupakkam", "poonamallee-bypass"]) {
      assert.equal(isBrightYellowStation(id), true);
    }
    assert.equal(isBrightYellowStation("kodambakkam-powerhouse"), false);
    assert.equal(isBrightYellowStation("lighthouse"), false);
  });

  test("bright and faded sections share their boundary coordinates", () => {
    const sections = yellowDisplaySections();
    assert.deepEqual(sections.map((section) => section.emphasis), ["faded", "bright"]);
    assert.deepEqual(sections[0]?.path.at(-1), sections[1]?.path[0]);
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
