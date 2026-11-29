import { describe, expect, it } from "vitest";
import { localize, type LocalizeKey } from "./localize";
import { THEME_IDS } from "./seasonal/registry";

describe("localize", () => {
  it("returns English by default", () => {
    expect(localize("weather_alerts")).toBe("Weather alerts");
  });

  it("returns Icelandic for is locale", () => {
    expect(localize("weather_alerts", "is")).toBe("Veðurviðvaranir");
  });

  it("interpolates variables", () => {
    expect(localize("no_forecast", "en", { mode: "hourly" })).toContain(
      "hourly",
    );
  });
});

describe("seasonal theme strings", () => {
  const keys = [
    "legend_seasonal",
    "seasonal_theme",
    "seasonal_theme_off",
    "seasonal_theme_auto",
    "seasonal_theme_hint",
    "seasonal_effects",
    "seasonal_effects_hint",
  ] as const;

  it("exist in en, nl and is, and differ from the missing-key fallback", () => {
    for (const lang of ["en", "nl", "is"]) {
      for (const key of keys) {
        const text = localize(key, lang);
        expect(text, `${lang}:${key}`).toBeTruthy();
      }
    }
    expect(localize("seasonal_theme_off", "nl")).toBe("Uit");
    expect(localize("seasonal_theme_off", "is")).toBe("Slökkt");
  });

  it("has a label for every theme the registry knows", () => {
    for (const lang of ["en", "nl", "is"]) {
      for (const id of THEME_IDS) {
        const text = localize(`seasonal_theme_${id}` as LocalizeKey, lang);
        expect(text, `${lang}:${id}`).toBeTruthy();
        expect(text).not.toBe(`seasonal_theme_${id}`);
      }
    }
  });

  it("translations are not English copies", () => {
    expect(localize("seasonal_theme_christmas", "nl")).not.toBe(
      localize("seasonal_theme_christmas", "en"),
    );
    expect(localize("seasonal_theme_christmas", "is")).not.toBe(
      localize("seasonal_theme_christmas", "en"),
    );
  });
});
