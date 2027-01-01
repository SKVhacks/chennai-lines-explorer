import { test } from "node:test";
import assert from "node:assert/strict";
import { upcomingCorridors } from "./upcoming-network";
import { LINES } from "./data";

test("future corridors are absent when disabled and all sourced corridors appear when enabled", () => {
  assert.deepEqual(upcomingCorridors(false), []);
  assert.deepEqual(upcomingCorridors(true).map((line) => line.id), ["purple", "red", "koyambedu-pattabiram"]);
  for (const line of upcomingCorridors(true)) {
    assert.ok(line.paths.every((path) => path.length >= 2));
    assert.ok(line.wayIds.length > 0);
  }
});

test("future corridor display never adds routes to the service network", () => {
  upcomingCorridors(true);
  assert.deepEqual(LINES.map((line) => line.id), ["blue", "green", "yellow"]);
  assert.ok(upcomingCorridors(true).every((future) => !LINES.some((line) => line.id === future.id)));
});