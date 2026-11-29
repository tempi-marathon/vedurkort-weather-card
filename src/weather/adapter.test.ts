import { describe, expect, it } from "vitest";
import type { VedurkortCardConfig } from "../config";
import type { HassEntity, HomeAssistant } from "../types";
import {
  fetchForecastOnce,
  formatNumber,
  formatTemp,
  getWeatherSnapshot,
  isDaytimeAt,
  isDaytimeForHourlyColumn,
  isSunUp,
  nextSunEvent,
  subscribeForecast,
} from "./adapter";

function mockHass(
  states: Record<string, Partial<HassEntity> & { entity_id: string }>,
): HomeAssistant {
  const full: Record<string, HassEntity> = {};
  for (const [id, partial] of Object.entries(states)) {
    full[id] = {
      entity_id: id,
      state: partial.state ?? "sunny",
      attributes: partial.attributes ?? {},
    };
  }
  return {
    states: full,
    config: {
      unit_system: {
        temperature: "°C",
        length: "km",
        pressure: "hPa",
        wind_speed: "km/h",
      },
    },
    connection: { subscribeMessage: async () => () => undefined },
    callWS: async <T>() => ({}) as T,
  };
}

const baseConfig: VedurkortCardConfig = {
  entity: "weather.home",
  show_name: true,
  layout: "default",
  icon_style: "fill",
  animated_icons: true,
  background: "off",
  seasonal_theme: "off",
  seasonal_effects: true,
  show_current: true,
  smart_chips: false,
  show_sun: false,
  show_moon: false,
  show_wind: true,
  wind_speed_unit: "native",
  show_humidity: false,
  show_uv_index: false,
  show_pressure: false,
  show_cloud_coverage: false,
  show_feels_like: false,
  show_dew_point: false,
  show_visibility: false,
  show_precipitation: false,
  show_precipitation_probability: false,
  show_alerts: false,
  show_pollen: false,
  forecast_tabs: false,
  forecast_tabs_order: "daily_first",
  forecast_tabs_default: "first",
  daily: {
    enabled: false,
    display: "off",
    days: 5,
    show_condition_icons: true,
    show_wind_speed: true,
    show_wind_direction: true,
    precip_type: "rainfall",
  },
  hourly: {
    enabled: false,
    hours: 12,
    show_condition_icons: true,
    show_wind_speed: true,
    show_wind_direction: true,
    precip_type: "rainfall",
  },
};

describe("weather adapter", () => {
  it("getWeatherSnapshot reads wind_gust from entity", () => {
    const hass = mockHass({
      "weather.home": {
        entity_id: "weather.home",
        state: "windy",
        attributes: {
          temperature: 15,
          wind_gust: 42,
          friendly_name: "Home",
        },
      },
      "sun.sun": {
        entity_id: "sun.sun",
        state: "above_horizon",
        attributes: {},
      },
    });
    const snap = getWeatherSnapshot(hass, baseConfig);
    expect(snap?.windGust).toBe(42);
  });

  it("getWeatherSnapshot uses wind_gust_entity override", () => {
    const hass = mockHass({
      "weather.home": {
        entity_id: "weather.home",
        state: "windy",
        attributes: { wind_gust: 10 },
      },
      "sensor.gust": {
        entity_id: "sensor.gust",
        state: "55",
        attributes: {},
      },
      "sun.sun": {
        entity_id: "sun.sun",
        state: "above_horizon",
        attributes: {},
      },
    });
    const snap = getWeatherSnapshot(hass, {
      ...baseConfig,
      wind_gust_entity: "sensor.gust",
    });
    expect(snap?.windGust).toBe(55);
  });

  it("isSunUp reads sun.sun state", () => {
    const hass = mockHass({
      "sun.sun": {
        entity_id: "sun.sun",
        state: "below_horizon",
        attributes: {},
      },
    });
    expect(isSunUp(hass)).toBe(false);
  });

  it("isDaytimeAt falls back to clock heuristic without sun attrs", () => {
    const hass = mockHass({
      "sun.sun": { entity_id: "sun.sun", state: "above_horizon", attributes: {} },
    });
    const noon = new Date();
    noon.setHours(12, 0, 0, 0);
    expect(isDaytimeAt(hass, noon.toISOString())).toBe(true);
  });
});

describe("isDaytimeForHourlyColumn", () => {
  function hassAfternoonSun() {
    const sunriseTomorrow = new Date(2026, 9, 10, 6, 24, 0, 0);
    const sunsetToday = new Date(2026, 9, 9, 19, 24, 0, 0);
    return mockHass({
      "sun.sun": {
        entity_id: "sun.sun",
        state: "above_horizon",
        attributes: {
          next_rising: sunriseTomorrow.toISOString(),
          next_setting: sunsetToday.toISOString(),
        },
      },
    });
  }

  it("keeps day icon through the sunset hour (19:00 when sunset 19:24)", () => {
    const hass = hassAfternoonSun();
    const hour19 = new Date(2026, 9, 9, 19, 0, 0, 0);
    const hour20 = new Date(2026, 9, 9, 20, 0, 0, 0);
    expect(isDaytimeForHourlyColumn(hass, hour19.toISOString())).toBe(true);
    expect(isDaytimeForHourlyColumn(hass, hour20.toISOString())).toBe(false);
  });

  it("switches to day at the hour after sunrise (07:00 when sunrise 06:24)", () => {
    const hass = hassAfternoonSun();
    const hour6 = new Date(2026, 9, 9, 6, 0, 0, 0);
    const hour7 = new Date(2026, 9, 9, 7, 0, 0, 0);
    expect(isDaytimeForHourlyColumn(hass, hour6.toISOString())).toBe(false);
    expect(isDaytimeForHourlyColumn(hass, hour7.toISOString())).toBe(true);
  });
});

describe("nextSunEvent", () => {
  it("picks sunset when it is sooner than sunrise", () => {
    expect(
      nextSunEvent({
        sunrise: "2026-09-05T06:30:00+02:00",
        sunset: "2026-09-04T20:34:00+02:00",
      }),
    ).toEqual({ kind: "sunset", at: "2026-09-04T20:34:00+02:00" });
  });

  it("picks sunrise when it is sooner than sunset", () => {
    expect(
      nextSunEvent({
        sunrise: "2026-09-05T06:30:00+02:00",
        sunset: "2026-09-05T20:32:00+02:00",
      }),
    ).toEqual({ kind: "sunrise", at: "2026-09-05T06:30:00+02:00" });
  });

  it("picks sunrise after sunset even when isDay still true (HA lag)", () => {
    // next_setting already tomorrow; above_horizon still true for a few minutes.
    expect(
      nextSunEvent({
        sunrise: "2026-09-05T06:30:00+02:00",
        sunset: "2026-09-05T20:32:00+02:00",
      }),
    ).toEqual({ kind: "sunrise", at: "2026-09-05T06:30:00+02:00" });
  });

  it("picks sunset after sunrise even when isDay still false (HA lag)", () => {
    // next_rising already tomorrow; below_horizon still true for a few minutes.
    expect(
      nextSunEvent({
        sunrise: "2026-09-05T06:30:00+02:00",
        sunset: "2026-09-04T20:34:00+02:00",
      }),
    ).toEqual({ kind: "sunset", at: "2026-09-04T20:34:00+02:00" });
  });
});

describe("subscribeForecast", () => {
  it("delivers items from weather/subscribe_forecast", async () => {
    let handler: ((event: { forecast?: { datetime: string }[] }) => void) | undefined;
    const hass = mockHass({
      "weather.home": {
        entity_id: "weather.home",
        state: "sunny",
        attributes: {},
      },
    });
    hass.connection.subscribeMessage = async (cb) => {
      handler = cb as typeof handler;
      return () => undefined;
    };

    const updates: Array<{ data: { datetime: string }[]; error: string | null }> =
      [];
    const unsub = await subscribeForecast(
      hass,
      "weather.home",
      "daily",
      (data, error) => {
        updates.push({ data, error });
      },
    );
    handler?.({ forecast: [{ datetime: "2026-08-22" }] });
    expect(updates.at(-1)).toEqual({
      data: [{ datetime: "2026-08-22" }],
      error: null,
    });
    unsub();
  });

  it("does not fall back to attributes.forecast when subscribe and service fail", async () => {
    const hass = mockHass({
      "weather.home": {
        entity_id: "weather.home",
        state: "sunny",
        attributes: {
          forecast: [{ datetime: "2020-01-01", temperature: 1 }],
        },
      },
    });
    hass.connection.subscribeMessage = async () => {
      throw new Error("subscribe unavailable");
    };
    hass.callWS = async () => {
      throw new Error("service unavailable");
    };

    const updates: Array<[unknown[], string | null]> = [];
    await subscribeForecast(hass, "weather.home", "daily", (data, error) => {
      updates.push([data, error]);
    });

    expect(updates).toHaveLength(1);
    expect(updates[0]![0]).toEqual([]);
    expect(updates[0]![1]).toBe("subscribe unavailable");
  });

  it("uses service response instead of attributes.forecast when subscribe fails", async () => {
    const hass = mockHass({
      "weather.home": {
        entity_id: "weather.home",
        state: "sunny",
        attributes: {
          forecast: [{ datetime: "2020-01-01", temperature: 1 }],
        },
      },
    });
    hass.connection.subscribeMessage = async () => {
      throw new Error("subscribe unavailable");
    };
    hass.callWS = async <T>() =>
      ({
        response: {
          "weather.home": {
            forecast: [{ datetime: "2026-08-22", temperature: 20 }],
          },
        },
      }) as T;

    const updates: Array<[unknown[], string | null]> = [];
    await subscribeForecast(hass, "weather.home", "daily", (data, error) => {
      updates.push([data, error]);
    });

    expect(updates[0]![0]).toEqual([
      { datetime: "2026-08-22", temperature: 20 },
    ]);
    expect(updates[0]![1]).toBeNull();
  });
});

describe("fetchForecastOnce", () => {
  it("falls back to attributes.forecast when subscribe fails", async () => {
    const legacy = [{ datetime: "2020-01-01", temperature: 5 }];
    const hass = mockHass({
      "weather.home": {
        entity_id: "weather.home",
        state: "sunny",
        attributes: { forecast: legacy },
      },
    });
    hass.connection.subscribeMessage = async () => {
      throw new Error("subscribe unavailable");
    };

    const items = await fetchForecastOnce(hass, "weather.home", "daily");
    expect(items).toEqual(legacy);
  });
});

describe("formatTemp", () => {
  it("never shows a minus sign on a value that rounds to zero", () => {
    expect(formatTemp(-0.1, "°C")).toBe("0°C");
    expect(formatTemp(-0.4, "°C")).toBe("0°C");
    expect(formatTemp(0.2, "°C")).toBe("0°C");
    expect(formatTemp(0, "°C")).toBe("0°C");
    expect(formatTemp(-0, "°C")).toBe("0°C");
  });

  it("keeps the sign on values that round to non-zero", () => {
    expect(formatTemp(-0.6, "°C")).toBe("-1°C");
    expect(formatTemp(-12.3, "°C")).toBe("-12°C");
    expect(formatTemp(5.4, "°C")).toBe("5°C");
  });

  it("handles decimals", () => {
    expect(formatTemp(-0.04, "°C", 1)).toBe("0.0°C");
    expect(formatTemp(-0.004, "°C", 2)).toBe("0.00°C");
    expect(formatTemp(-0.14, "°C", 1)).toBe("-0.1°C");
  });

  it("returns a placeholder for missing values", () => {
    expect(formatTemp(null, "°C")).toBe("—");
    expect(formatTemp(undefined, "°C")).toBe("—");
    expect(formatTemp(Number.NaN, "°C")).toBe("—");
  });
});

describe("formatNumber", () => {
  it("never shows a minus sign on a value that rounds to zero", () => {
    expect(formatNumber(-0.1, "°F")).toBe("0°F");
    expect(formatNumber(-0.3, "°F")).toBe("0°F");
    expect(formatNumber(-0.04, "°C", 1)).toBe("0.0°C");
  });

  it("keeps the sign on values that round to non-zero", () => {
    expect(formatNumber(-0.6, "°F")).toBe("-1°F");
    expect(formatNumber(-7, "°C")).toBe("-7°C");
  });

  it("leaves other values unchanged", () => {
    expect(formatNumber(45, "%")).toBe("45%");
    expect(formatNumber(0, "")).toBe("0");
  });

  it("returns null for missing values", () => {
    expect(formatNumber(null)).toBeNull();
    expect(formatNumber(Number.NaN)).toBeNull();
  });
});
