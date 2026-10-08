import { describe, expect, test } from "bun:test";
import { SERVICE_LINES } from "./data";
import { isBrightYellowStation, yellowDisplaySections } from "./yellow-display";

describe("Yellow Line display boundaries", () => {
  test("Vadapalani through Porur Junction is emphasized inclusively", () => {
    for (const id of ["vadapalani", "saligramam", "virugambakkam-south", "alwarthirunagar", "valasaravakkam", "karambakkam", "alapakkam", "porur-junction"]) {
      expect(isBrightYellowStation(id)).toBe(true);
    }
    expect(isBrightYellowStation("kodambakkam-powerhouse")).toBe(false);
    expect(isBrightYellowStation("porur-bypass")).toBe(false);
    expect(isBrightYellowStation("lighthouse")).toBe(false);
    expect(isBrightYellowStation("poonamallee-bypass")).toBe(false);
  });

  test("visual emphasis never adds Yellow Line scheduled services", () => {
    expect(SERVICE_LINES.map((line) => line.id)).toEqual(["blue", "green"]);
  });

  test("bright and faded sections share their boundary coordinates", () => {
    const sections = yellowDisplaySections();
    expect(sections.map((section) => section.emphasis)).toEqual(["faded", "bright", "faded"]);
    expect(sections[0]?.path.at(-1)).toEqual(sections[1]?.path[0]);
    expect(sections[1]?.path.at(-1)).toEqual(sections[2]?.path[0]);
  });
});