import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { SERVICE_LINES } from "./data";
import { isBrightYellowStation, yellowDisplaySections } from "./yellow-display";

describe("Yellow Line display boundaries", () => {
  test("Vadapalani through Porur Junction is emphasized inclusively", () => {
    for (const id of ["vadapalani", "saligramam", "virugambakkam-south", "alwarthirunagar", "valasaravakkam", "karambakkam", "alapakkam", "porur-junction"]) {
      assert.equal(isBrightYellowStation(id), true);
    }
    assert.equal(isBrightYellowStation("kodambakkam-powerhouse"), false);
    assert.equal(isBrightYellowStation("porur-bypass"), false);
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
});