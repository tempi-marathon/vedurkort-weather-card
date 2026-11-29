import { describe, expect, it } from "vitest";
import {
  dailyShowsInline,
  dailyShowsModalTrigger,
  dailyWantsData,
  DEFAULT_CONFIG,
  editorConfigFromRaw,
  hasBackground,
  isBackgroundAnimated,
  normalizeConfig,
  normalizeEditorConfig,
} from "./config";

describe("alerts config compatibility", () => {
  it("defaults show_alerts to false for legacy configs", () => {
    const cfg = normalizeConfig({ entity: "weather.home" });
    expect(cfg.show_alerts).toBe(false);
    expect(cfg.alerts_device).toBeUndefined();
    expect(cfg.alerts_entities).toBeUndefined();
  });

  it("defaults show_pollen to false for legacy configs", () => {
    const cfg = normalizeConfig({ entity: "weather.home" });
    expect(cfg.show_pollen).toBe(false);
    expect(cfg.pollen_device).toBeUndefined();
  });

  it("defaults show_name to true for legacy configs", () => {
    const cfg = normalizeConfig({ entity: "weather.home" });
    expect(cfg.show_name).toBe(true);
  });

  it("preserves show_name false", () => {
    const cfg = normalizeEditorConfig({
      entity: "weather.home",
      show_name: false,
    });
    expect(cfg.show_name).toBe(false);
  });

  it("normalizes alerts_entities lists", () => {
    const cfg = normalizeEditorConfig({
      entity: "weather.home",
      show_alerts: true,
      alerts_entities: [" binary_sensor.a ", "binary_sensor.a", "sensor.b", ""],
    });
    expect(cfg.show_alerts).toBe(true);
    expect(cfg.alerts_entities).toEqual(["binary_sensor.a", "sensor.b"]);
  });

  it("merges legacy alerts_entity into alerts_entities", () => {
    const cfg = normalizeEditorConfig({
      entity: "weather.home",
      show_alerts: true,
      alerts_entities: ["sensor.cap_alert"],
      ...({ alerts_entity: "binary_sensor.meteoalarm" } as Record<
        string,
        unknown
      >),
    });
    expect(cfg.alerts_entities).toEqual([
      "binary_sensor.meteoalarm",
      "sensor.cap_alert",
    ]);
  });
});

describe("config normalization", () => {
  it("defaults layout to default", () => {
    const cfg = normalizeConfig({ entity: "weather.home" });
    expect(cfg.layout).toBe("default");
  });

  it("preserves compact layout", () => {
    const cfg = normalizeEditorConfig({
      entity: "weather.home",
      layout: "compact",
    });
    expect(cfg.layout).toBe("compact");
  });

  it("falls back invalid layout to default", () => {
    const cfg = normalizeEditorConfig({
      entity: "weather.home",
      layout: "invalid" as "default",
    });
    expect(cfg.layout).toBe("default");
  });

  it("defaults show_wind to false", () => {
    const cfg = normalizeConfig({ entity: "weather.home" });
    expect(cfg.show_wind).toBe(false);
  });

  it("defaults smart_chips to false", () => {
    const cfg = normalizeConfig({ entity: "weather.home" });
    expect(cfg.smart_chips).toBe(false);
  });

  it("defaults background to off", () => {
    const cfg = normalizeConfig({ entity: "weather.home" });
    expect(cfg.background).toBe("off");
    expect(hasBackground(cfg.background)).toBe(false);
    expect(isBackgroundAnimated(cfg.background)).toBe(false);
  });

  it("migrates animated_background true to animated", () => {
    const cfg = normalizeEditorConfig({
      entity: "weather.home",
      animated_background: true,
    } as never);
    expect(cfg.background).toBe("animated");
    expect(
      (cfg as Record<string, unknown>).animated_background,
    ).toBeUndefined();
    expect(isBackgroundAnimated(cfg.background)).toBe(true);
  });

  it("prefers explicit background over animated_background", () => {
    const cfg = normalizeEditorConfig({
      entity: "weather.home",
      background: "static",
      animated_background: true,
    } as never);
    expect(cfg.background).toBe("static");
    expect(hasBackground(cfg.background)).toBe(true);
    expect(isBackgroundAnimated(cfg.background)).toBe(false);
  });

  it("preserves smart_chips true", () => {
    const cfg = normalizeEditorConfig({
      entity: "weather.home",
      smart_chips: true,
    });
    expect(cfg.smart_chips).toBe(true);
  });

  it("defaults wind_speed_unit to native", () => {
    const cfg = normalizeConfig({ entity: "weather.home" });
    expect(cfg.wind_speed_unit).toBe("native");
  });

  it("migrates legacy current wind flags to show_wind", () => {
    const cfg = normalizeEditorConfig({
      entity: "weather.home",
      show_wind_speed: true,
      show_wind_direction: false,
      show_wind_gust: false,
    } as never);
    expect(cfg.show_wind).toBe(true);
    expect(
      (cfg as Record<string, unknown>).show_wind_speed,
    ).toBeUndefined();
    expect(
      (cfg as Record<string, unknown>).show_wind_gust,
    ).toBeUndefined();
  });

  it("prefers explicit show_wind over legacy flags", () => {
    const cfg = normalizeEditorConfig({
      entity: "weather.home",
      show_wind: false,
      show_wind_speed: true,
    } as never);
    expect(cfg.show_wind).toBe(false);
  });

  it("preserves wind_speed_unit", () => {
    const cfg = normalizeEditorConfig({
      entity: "weather.home",
      wind_speed_unit: "beaufort",
    });
    expect(cfg.wind_speed_unit).toBe("beaufort");
  });

  it("falls back invalid wind_speed_unit to native", () => {
    const cfg = normalizeEditorConfig({
      entity: "weather.home",
      wind_speed_unit: "knots" as "native",
    });
    expect(cfg.wind_speed_unit).toBe("native");
  });

  it("clamps hourly hours", () => {
    const cfg = normalizeConfig({
      entity: "weather.home",
      hourly: { enabled: true, hours: 99 } as never,
    });
    expect(cfg.hourly.hours).toBe(48);
  });

  it("clamps daily days", () => {
    const cfg = normalizeConfig({
      entity: "weather.home",
      daily: { enabled: true, days: 1 } as never,
    });
    expect(cfg.daily.days).toBe(2);
  });

  it("defaults daily.display to off", () => {
    const cfg = normalizeConfig({ entity: "weather.home" });
    expect(cfg.daily.display).toBe("off");
    expect(cfg.daily.enabled).toBe(false);
  });

  it("migrates daily.enabled true to display inline", () => {
    const cfg = normalizeConfig({
      entity: "weather.home",
      daily: { enabled: true } as never,
    });
    expect(cfg.daily.display).toBe("inline");
    expect(cfg.daily.enabled).toBe(true);
  });

  it("prefers daily.display over enabled", () => {
    const cfg = normalizeConfig({
      entity: "weather.home",
      daily: { enabled: false, display: "modal" } as never,
    });
    expect(cfg.daily.display).toBe("modal");
    expect(cfg.daily.enabled).toBe(true);
  });

  it("maps pre-release daily.display both to inline", () => {
    const cfg = normalizeEditorConfig({
      entity: "weather.home",
      daily: { display: "both" } as never,
    });
    expect(cfg.daily.display).toBe("inline");
    expect(cfg.daily.enabled).toBe(true);
  });

  it("daily helpers match display modes", () => {
    expect(dailyShowsInline({ display: "off" } as never)).toBe(false);
    expect(dailyShowsInline({ display: "inline" } as never)).toBe(true);
    expect(dailyShowsInline({ display: "modal" } as never)).toBe(false);
    expect(dailyShowsModalTrigger({ display: "modal" } as never)).toBe(true);
    expect(dailyShowsModalTrigger({ display: "inline" } as never)).toBe(
      false,
    );
    expect(dailyWantsData({ display: "modal" } as never)).toBe(true);
    expect(dailyWantsData({ display: "off" } as never)).toBe(false);
  });
});

describe("editor background migration", () => {
  it("old pre-spread path loses the legacy flag (regression guard)", () => {
    const cfg = normalizeEditorConfig({
      ...DEFAULT_CONFIG,
      animated_background: true,
    } as Parameters<typeof normalizeEditorConfig>[0]);
    expect(cfg.background).toBe("off");
  });

  it("migrates animated_background true to animated", () => {
    const cfg = editorConfigFromRaw({
      entity: "weather.home",
      animated_background: true,
    });
    expect(cfg.background).toBe("animated");
    expect(
      (cfg as Record<string, unknown>).animated_background,
    ).toBeUndefined();
  });

  it("legacy false or missing stays off", () => {
    expect(
      editorConfigFromRaw({ animated_background: false }).background,
    ).toBe("off");
    expect(editorConfigFromRaw({}).background).toBe("off");
  });

  it("explicit background wins over the legacy flag", () => {
    expect(
      editorConfigFromRaw({ background: "static", animated_background: true })
        .background,
    ).toBe("static");
  });

  it("invalid background falls back to the legacy flag", () => {
    expect(
      editorConfigFromRaw({
        background: "bogus" as never,
        animated_background: true,
      }).background,
    ).toBe("animated");
  });

  it("keeps legacy current-wind flags migrating in the editor", () => {
    expect(editorConfigFromRaw({ show_wind_speed: true }).show_wind).toBe(true);
  });

  it("fills defaults without a pre-spread", () => {
    const cfg = editorConfigFromRaw({});
    expect(cfg.daily).toEqual(DEFAULT_CONFIG.daily);
    expect(cfg.smart_chips).toBe(DEFAULT_CONFIG.smart_chips);
  });
});

describe("chip_order", () => {
  it("stays undefined when omitted", () => {
    const cfg = normalizeConfig({ entity: "weather.home" });
    expect(cfg.chip_order).toBeUndefined();
    expect("chip_order" in cfg).toBe(false);
  });

  it("normalizes to a full permutation starting with the user's choice", () => {
    const cfg = normalizeConfig({
      entity: "weather.home",
      chip_order: ["wind", "x", "wind"] as never,
    });
    expect(cfg.chip_order?.[0]).toBe("wind");
    expect(cfg.chip_order).toHaveLength(12);
    expect(new Set(cfg.chip_order).size).toBe(12);
  });

  it("is kept by the editor path", () => {
    const cfg = editorConfigFromRaw({ chip_order: ["pollen"] as never });
    expect(cfg.chip_order?.[0]).toBe("pollen");
  });
});

describe("forecast tabs config", () => {
  it("defaults forecast_tabs to false for legacy configs", () => {
    expect(normalizeConfig({ entity: "weather.home" }).forecast_tabs).toBe(
      false,
    );
    expect(editorConfigFromRaw({}).forecast_tabs).toBe(false);
  });

  it("preserves forecast_tabs true in card and editor paths", () => {
    expect(
      normalizeConfig({ entity: "weather.home", forecast_tabs: true })
        .forecast_tabs,
    ).toBe(true);
    expect(
      normalizeEditorConfig({ forecast_tabs: true }).forecast_tabs,
    ).toBe(true);
  });
});

describe("forecast tabs order and default", () => {
  it("defaults for legacy configs", () => {
    const cfg = normalizeConfig({ entity: "weather.home" });
    expect(cfg.forecast_tabs_order).toBe("daily_first");
    expect(cfg.forecast_tabs_default).toBe("first");
  });

  it("preserves valid values", () => {
    const cfg = normalizeConfig({
      entity: "weather.home",
      forecast_tabs_order: "hourly_first",
      forecast_tabs_default: "daily",
    });
    expect(cfg.forecast_tabs_order).toBe("hourly_first");
    expect(cfg.forecast_tabs_default).toBe("daily");
  });

  it("falls back to defaults for invalid values", () => {
    const cfg = normalizeConfig({
      entity: "weather.home",
      forecast_tabs_order: "sideways" as never,
      forecast_tabs_default: "weekly" as never,
    });
    expect(cfg.forecast_tabs_order).toBe("daily_first");
    expect(cfg.forecast_tabs_default).toBe("first");
  });
});

describe("seasonal theme config", () => {
  it("defaults seasonal_theme to off and seasonal_effects to true", () => {
    const cfg = normalizeConfig({ entity: "weather.home" });
    expect(cfg.seasonal_theme).toBe("off");
    expect(cfg.seasonal_effects).toBe(true);
    expect(DEFAULT_CONFIG.seasonal_theme).toBe("off");
    expect(DEFAULT_CONFIG.seasonal_effects).toBe(true);
  });

  it("keeps valid seasonal_theme values", () => {
    for (const value of ["off", "auto", "christmas", "new_year"]) {
      const cfg = normalizeConfig({
        entity: "weather.home",
        seasonal_theme: value,
      } as never);
      expect(cfg.seasonal_theme).toBe(value);
    }
  });

  it("falls back invalid seasonal_theme to off", () => {
    for (const value of ["halloween", 5, null, {}, "Christmas"]) {
      const cfg = normalizeConfig({
        entity: "weather.home",
        seasonal_theme: value,
      } as never);
      expect(cfg.seasonal_theme).toBe("off");
    }
  });

  it("keeps seasonal_effects false and coerces other values", () => {
    expect(
      normalizeConfig({ entity: "weather.home", seasonal_effects: false })
        .seasonal_effects,
    ).toBe(false);
    expect(
      normalizeConfig({ entity: "weather.home", seasonal_effects: true })
        .seasonal_effects,
    ).toBe(true);
  });

  it("does not change how existing options normalize (SC-001)", () => {
    const legacy = normalizeEditorConfig({
      entity: "weather.home",
      animated_background: true,
      layout: "compact",
    } as never);
    const { seasonal_theme, seasonal_effects, ...rest } = legacy;
    expect(seasonal_theme).toBe("off");
    expect(seasonal_effects).toBe(true);
    expect(rest.background).toBe("animated");
    expect(rest.layout).toBe("compact");
    expect(
      (rest as Record<string, unknown>).animated_background,
    ).toBeUndefined();
  });

  it("works through the editor entry points too", () => {
    const cfg = editorConfigFromRaw({
      entity: "weather.home",
      seasonal_theme: "auto",
    } as never);
    expect(cfg.seasonal_theme).toBe("auto");
    expect(cfg.seasonal_effects).toBe(true);
  });
});
