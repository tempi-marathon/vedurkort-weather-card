import { describe, expect, it } from "vitest";
import {
  SEASONAL_THEMES,
  THEME_IDS,
  dateInWindow,
  getTheme,
  isThemeId,
  resolveSeasonalTheme,
  type DateWindow,
} from "./registry";

/** Local-date helper (month is 1-based). */
function d(year: number, month: number, day: number): Date {
  return new Date(year, month - 1, day, 12, 0, 0);
}

describe("resolveSeasonalTheme: auto windows", () => {
  const cases: Array<[string, Date, string]> = [
    ["30 Nov", d(2026, 11, 30), "none"],
    ["1 Dec", d(2026, 12, 1), "christmas"],
    ["15 Dec", d(2026, 12, 15), "christmas"],
    ["26 Dec", d(2026, 12, 26), "christmas"],
    ["27 Dec", d(2026, 12, 27), "new_year"],
    ["31 Dec", d(2026, 12, 31), "new_year"],
    ["1 Jan", d(2027, 1, 1), "new_year"],
    ["2 Jan", d(2027, 1, 2), "new_year"],
    ["3 Jan", d(2027, 1, 3), "none"],
  ];
  it.each(cases)("%s", (_label, date, expected) => {
    expect(resolveSeasonalTheme("auto", date)).toBe(expected);
  });

  it("sweeps every day of a normal and a leap year", () => {
    for (const year of [2026, 2028]) {
      const start = new Date(year, 0, 1, 12);
      for (let i = 0; i < 366; i++) {
        const date = new Date(start.getTime());
        date.setDate(start.getDate() + i);
        if (date.getFullYear() !== year) break;
        const m = date.getMonth() + 1;
        const day = date.getDate();
        let expected = "none";
        if (m === 12 && day <= 26) expected = "christmas";
        else if (m === 12) expected = "new_year";
        else if (m === 1 && day <= 2) expected = "new_year";
        expect(resolveSeasonalTheme("auto", date), `${year}-${m}-${day}`).toBe(
          expected,
        );
      }
    }
  });

  it("uses the local date, not UTC", () => {
    // 23:30 local on 26 Dec is still Christmas whatever the UTC date is.
    expect(resolveSeasonalTheme("auto", new Date(2026, 11, 26, 23, 30))).toBe(
      "christmas",
    );
    expect(resolveSeasonalTheme("auto", new Date(2026, 11, 27, 0, 30))).toBe(
      "new_year",
    );
  });
});

describe("resolveSeasonalTheme: forced and off", () => {
  it("a forced theme applies on any date", () => {
    expect(resolveSeasonalTheme("christmas", d(2026, 7, 4))).toBe("christmas");
    expect(resolveSeasonalTheme("new_year", d(2026, 7, 4))).toBe("new_year");
  });

  it("off is none, even in the middle of December", () => {
    expect(resolveSeasonalTheme("off", d(2026, 12, 15))).toBe("none");
  });

  it("unknown or missing settings are none", () => {
    expect(resolveSeasonalTheme(undefined, d(2026, 12, 15))).toBe("none");
    expect(resolveSeasonalTheme("halloween", d(2026, 12, 15))).toBe("none");
    expect(resolveSeasonalTheme("", d(2026, 12, 15))).toBe("none");
  });
});

describe("registry integrity", () => {
  it("ids are unique", () => {
    expect(new Set(THEME_IDS).size).toBe(THEME_IDS.length);
  });

  it("windows do not overlap on any day of the year", () => {
    const start = new Date(2028, 0, 1, 12); // leap year covers 29 Feb
    for (let i = 0; i < 366; i++) {
      const date = new Date(start.getTime());
      date.setDate(start.getDate() + i);
      const matches = SEASONAL_THEMES.filter((t) =>
        dateInWindow(date, t.window),
      );
      expect(matches.length, date.toDateString()).toBeLessThanOrEqual(1);
    }
  });

  it("the New Year window wraps the year end", () => {
    const w = getTheme("new_year").window;
    expect(w.start.month).toBeGreaterThan(w.end.month);
  });

  it("every themed effect or extra names a gate", () => {
    for (const t of SEASONAL_THEMES) {
      if (t.effects) expect(t.effects.gate).toBeTruthy();
      if (t.edgeExtra) expect(t.edgeExtra.gate).toBeTruthy();
    }
  });

  it("isThemeId only accepts registry ids", () => {
    expect(isThemeId("christmas")).toBe(true);
    expect(isThemeId("auto")).toBe(false);
    expect(isThemeId(undefined)).toBe(false);
  });
});

describe("dateInWindow", () => {
  const plain: DateWindow = {
    start: { month: 3, day: 1 },
    end: { month: 3, day: 31 },
  };
  it("handles a window inside one year", () => {
    expect(dateInWindow(d(2026, 3, 1), plain)).toBe(true);
    expect(dateInWindow(d(2026, 3, 31), plain)).toBe(true);
    expect(dateInWindow(d(2026, 2, 28), plain)).toBe(false);
    expect(dateInWindow(d(2026, 4, 1), plain)).toBe(false);
  });
});
