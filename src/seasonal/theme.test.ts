import { describe, expect, it } from "vitest";
import {
  SEASONAL_THEME_SETTINGS,
  msUntilNextLocalMidnight,
  normalizeSeasonalEffects,
  normalizeSeasonalTheme,
} from "./theme";

describe("normalizeSeasonalTheme", () => {
  it("accepts every allowed value", () => {
    for (const value of ["off", "auto", "christmas", "new_year"]) {
      expect(normalizeSeasonalTheme(value)).toBe(value);
    }
  });

  it("derives the allowed values from the registry", () => {
    expect(SEASONAL_THEME_SETTINGS).toEqual([
      "off",
      "auto",
      "christmas",
      "new_year",
    ]);
  });

  it.each([
    undefined,
    null,
    1,
    true,
    {},
    [],
    "",
    "halloween",
    "Christmas",
    "AUTO",
  ])("normalizes %j to off", (value) => {
    expect(normalizeSeasonalTheme(value)).toBe("off");
  });
});

describe("normalizeSeasonalEffects", () => {
  it("absent or empty (YAML null) means true", () => {
    expect(normalizeSeasonalEffects(undefined)).toBe(true);
    expect(normalizeSeasonalEffects(null)).toBe(true);
  });
  it("keeps booleans", () => {
    expect(normalizeSeasonalEffects(true)).toBe(true);
    expect(normalizeSeasonalEffects(false)).toBe(false);
  });
  it("treats quoted false-like strings as false and other strings as true", () => {
    for (const v of ["false", "False", "0", "off", "no", ""]) {
      expect(normalizeSeasonalEffects(v), v).toBe(false);
    }
    for (const v of ["true", "yes", "1", "on"]) {
      expect(normalizeSeasonalEffects(v), v).toBe(true);
    }
  });
  it("coerces other values to boolean", () => {
    expect(normalizeSeasonalEffects(0)).toBe(false);
    expect(normalizeSeasonalEffects(1)).toBe(true);
  });
});

describe("msUntilNextLocalMidnight", () => {
  it("is one second at 23:59:59", () => {
    expect(msUntilNextLocalMidnight(new Date(2026, 11, 26, 23, 59, 59))).toBe(
      1000,
    );
  });

  it("is a full day just after midnight", () => {
    const ms = msUntilNextLocalMidnight(new Date(2026, 5, 10, 0, 0, 0, 0));
    expect(ms).toBeGreaterThanOrEqual(23 * 3_600_000);
    expect(ms).toBeLessThanOrEqual(25 * 3_600_000);
  });

  it("is positive at midday", () => {
    const ms = msUntilNextLocalMidnight(new Date(2026, 5, 10, 12, 0, 0));
    expect(ms).toBeGreaterThan(0);
    expect(ms).toBeLessThanOrEqual(13 * 3_600_000);
  });

  it("crosses month and year ends", () => {
    expect(msUntilNextLocalMidnight(new Date(2026, 11, 31, 23, 0, 0))).toBe(
      3_600_000,
    );
  });
});

describe("settingHasEffects", () => {
  it("is false for off, true for every theme with effects and auto", async () => {
    const { settingHasEffects } = await import("./theme");
    expect(settingHasEffects("off")).toBe(false);
    expect(settingHasEffects("christmas")).toBe(true);
    expect(settingHasEffects("new_year")).toBe(true);
    expect(settingHasEffects("auto")).toBe(true);
  });
});
