import { test } from "node:test";
import assert from "node:assert/strict";
import { restoreSettings, type Settings } from "./settings";

test("upcoming routes are off by default and preserve an explicitly enabled preference", () => {
  assert.equal(restoreSettings({}).showUpcomingRoutes, false);
  assert.equal(restoreSettings({ showUpcomingRoutes: true }).showUpcomingRoutes, true);
  assert.equal(restoreSettings({ showUpcomingRoutes: false }).showUpcomingRoutes, false);
});

test("old hidden-line preferences are discarded without resetting other settings", () => {
  const stored: Partial<Settings> & { visibleLines: string[] } = {
    visibleLines: [], lang: "ta", theme: "dark", use24h: true,
  };
  const settings = restoreSettings(stored);
  assert.equal("visibleLines" in settings, false);
  assert.equal(settings.lang, "ta");
  assert.equal(settings.theme, "dark");
  assert.equal(settings.use24h, true);
});