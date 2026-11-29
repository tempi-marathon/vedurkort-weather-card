import { ICON_STYLES, type IconStyle } from "./icons/allowlist";
import {
  resolveChipOrder,
  type SmartChipId,
} from "./sections/smart-chips";
import {
  normalizeSeasonalEffects,
  normalizeSeasonalTheme,
  type SeasonalThemeSetting,
} from "./seasonal/theme";
import type { ActionConfig } from "./types";
import {
  WIND_SPEED_DISPLAY_UNITS,
  type WindSpeedDisplayUnit,
} from "./weather/wind-units";

export type PrecipType = "rainfall" | "probability";
export type CardLayout = "default" | "compact" | "minimal";
export const CARD_LAYOUTS: CardLayout[] = ["default", "compact", "minimal"];
export type ForecastTabsOrder = "daily_first" | "hourly_first";
export const FORECAST_TABS_ORDERS: ForecastTabsOrder[] = [
  "daily_first",
  "hourly_first",
];
export type ForecastTabsDefault = "first" | "daily" | "hourly";
export const FORECAST_TABS_DEFAULTS: ForecastTabsDefault[] = [
  "first",
  "daily",
  "hourly",
];
export type DailyDisplay = "off" | "inline" | "modal";
export const DAILY_DISPLAYS: DailyDisplay[] = ["off", "inline", "modal"];
/** Condition scene: off, frozen still, or full CSS animation. */
export type BackgroundMode = "off" | "static" | "animated";
export const BACKGROUND_MODES: BackgroundMode[] = [
  "off",
  "static",
  "animated",
];
export type { WindSpeedDisplayUnit };
export { WIND_SPEED_DISPLAY_UNITS };

export function hasBackground(mode: BackgroundMode): boolean {
  return mode !== "off";
}

export function isBackgroundAnimated(mode: BackgroundMode): boolean {
  return mode === "animated";
}

export interface ForecastBlockConfig {
  enabled: boolean;
  show_condition_icons: boolean;
  show_wind_speed: boolean;
  show_wind_direction: boolean;
  precip_type: PrecipType;
}

export interface DailyConfig extends ForecastBlockConfig {
  days: number;
  /**
   * How daily forecast appears: off, inline on the card, or dialog via link.
   * `enabled` is derived (`display !== "off"`) for older YAML / call sites.
   */
  display: DailyDisplay;
}

/** Inline daily section on the card. */
export function dailyShowsInline(daily: DailyConfig): boolean {
  return daily.display === "inline";
}

/** Text link that opens the daily forecast dialog. */
export function dailyShowsModalTrigger(daily: DailyConfig): boolean {
  return daily.display === "modal";
}

/** Subscribe to daily forecast + render charts when needed. */
export function dailyWantsData(daily: DailyConfig): boolean {
  return daily.display !== "off";
}

export interface HourlyConfig extends ForecastBlockConfig {
  hours: number;
}

export interface VedurkortCardConfig {
  type?: string;
  entity: string;
  name?: string;
  /** Show location/title header (uses `name` or entity friendly name). */
  show_name: boolean;
  /** Visual density: default, compact (inline hero), minimal (temp + icon). */
  layout: CardLayout;
  icon_style: IconStyle;
  animated_icons: boolean;
  /**
   * Condition CSS scene: off, static (frozen still), or animated.
   * Legacy `animated_background` boolean migrates on load.
   */
  background: BackgroundMode;
  /**
   * Opt-in seasonal decorations: `off`, `auto` (by date, every theme the card
   * knows about) or a specific theme. Independent of `background`.
   */
  seasonal_theme: SeasonalThemeSetting;
  /**
   * Motion effects of the active seasonal theme (today: New Year fireworks).
   * No effect when the theme has none.
   */
  seasonal_effects: boolean;
  /** Current conditions (condition, temp, icon, detail chips). */
  show_current: boolean;
  /**
   * When true, only noteworthy enabled detail chips sit in the primary row;
   * the rest go behind a More menu. `show_*` remains the allowlist.
   */
  smart_chips: boolean;
  /** Optional user chip order; omitted = default order. Normalized on load. */
  chip_order?: SmartChipId[];
  show_sun: boolean;
  /** Show moon phase chip (computed on-device; no moon entity required). */
  show_moon: boolean;
  /** Combined current-weather wind chip (speed, direction, gust). */
  show_wind: boolean;
  /** Display unit for current wind chip + wind detail sheet/chart. */
  wind_speed_unit: WindSpeedDisplayUnit;
  show_humidity: boolean;
  show_uv_index: boolean;
  show_pressure: boolean;
  show_cloud_coverage: boolean;
  show_feels_like: boolean;
  show_dew_point: boolean;
  show_visibility: boolean;
  show_precipitation: boolean;
  show_precipitation_probability: boolean;
  /**
   * Show weather alerts strip when an alert source is configured and active.
   * Default false — existing cards unchanged.
   */
  show_alerts: boolean;
  /** CAP Alerts (or similar) device id — discovers child alert sensors. */
  alerts_device?: string;
  /** MeteoAlarm / CAP alert entities to read (one or more). */
  alerts_entities?: string[];
  /**
   * Show pollen chip when a ha-pollen device is configured / discoverable.
   * Default false — existing cards unchanged.
   */
  show_pollen: boolean;
  /** ha-pollen device id — discovers species + overall sensors. */
  pollen_device?: string;
  /** Optional override for current condition (scene, icon, label). Forecast unchanged. */
  condition_entity?: string;
  temperature_entity?: string;
  humidity_entity?: string;
  wind_speed_entity?: string;
  wind_bearing_entity?: string;
  wind_gust_entity?: string;
  tap_action?: ActionConfig;
  hold_action?: ActionConfig;
  double_tap_action?: ActionConfig;
  uv_index_entity?: string;
  pressure_entity?: string;
  cloud_coverage_entity?: string;
  feels_like_entity?: string;
  dew_point_entity?: string;
  visibility_entity?: string;
  precipitation_entity?: string;
  precipitation_probability_entity?: string;
  sun_entity?: string;
  /**
   * Show daily and hourly as tabs in one forecast area instead of stacked.
   * Applies only when daily is inline and hourly is enabled. Default false.
   */
  forecast_tabs: boolean;
  /** Which tab sits on the left. */
  forecast_tabs_order: ForecastTabsOrder;
  /** Tab open on load: the leftmost one, or a specific tab. */
  forecast_tabs_default: ForecastTabsDefault;
  daily: DailyConfig;
  hourly: HourlyConfig;
}

const DEFAULT_FORECAST_BLOCK: ForecastBlockConfig = {
  enabled: false,
  show_condition_icons: true,
  show_wind_speed: true,
  show_wind_direction: true,
  precip_type: "rainfall",
};

export const DEFAULT_CONFIG: Omit<VedurkortCardConfig, "entity"> = {
  icon_style: "fill",
  animated_icons: true,
  background: "off",
  seasonal_theme: "off",
  seasonal_effects: true,
  show_name: true,
  layout: "default",
  show_current: true,
  smart_chips: false,
  show_sun: false,
  show_moon: false,
  show_wind: false,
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
  sun_entity: "sun.sun",
  forecast_tabs: false,
  forecast_tabs_order: "daily_first",
  forecast_tabs_default: "first",
  daily: {
    ...DEFAULT_FORECAST_BLOCK,
    days: 5,
    display: "off",
  },
  hourly: {
    ...DEFAULT_FORECAST_BLOCK,
    hours: 12,
  },
};

/** Config while editing; entity may be blank until the user picks one. */
export type VedurkortEditorConfig = Omit<VedurkortCardConfig, "entity"> & {
  entity?: string;
};

function mergeConfigFields(
  input: Partial<VedurkortCardConfig> & {
    entity?: string;
    show_wind_speed?: boolean;
    show_wind_direction?: boolean;
    show_wind_gust?: boolean;
    /** @deprecated Prefer `background`. */
    animated_background?: boolean;
  },
): VedurkortEditorConfig {
  const daily = {
    ...DEFAULT_CONFIG.daily,
    ...(input.daily ?? {}),
  };
  const hourly = {
    ...DEFAULT_CONFIG.hourly,
    ...(input.hourly ?? {}),
  };

  daily.days = clampInt(daily.days, 2, 7, DEFAULT_CONFIG.daily.days);
  hourly.hours = clampInt(hourly.hours, 2, 48, DEFAULT_CONFIG.hourly.hours);
  daily.display = normalizeDailyDisplay(
    (input.daily as { display?: unknown; enabled?: unknown } | undefined)
      ?.display,
    (input.daily as { enabled?: unknown } | undefined)?.enabled,
  );
  daily.enabled = daily.display !== "off";
  hourly.enabled = Boolean(hourly.enabled);

  const alertsEntities = normalizeAlertEntities(input);
  const showWind = migrateShowWind(input);
  const background = normalizeBackgroundMode(
    input.background,
    input.animated_background,
  );

  const {
    show_wind_speed: _legacySpeed,
    show_wind_direction: _legacyDir,
    show_wind_gust: _legacyGust,
    animated_background: _legacyBg,
    chip_order: rawChipOrder,
    ...rest
  } = input;

  return {
    ...(rawChipOrder === undefined
      ? {}
      : { chip_order: resolveChipOrder(rawChipOrder) }),
    ...DEFAULT_CONFIG,
    ...rest,
    entity: input.entity ?? "",
    show_name: Boolean(input.show_name ?? DEFAULT_CONFIG.show_name),
    show_current: Boolean(
      input.show_current ?? DEFAULT_CONFIG.show_current,
    ),
    smart_chips: Boolean(input.smart_chips ?? DEFAULT_CONFIG.smart_chips),
    show_moon: Boolean(input.show_moon ?? DEFAULT_CONFIG.show_moon),
    show_wind: showWind,
    wind_speed_unit: normalizeWindSpeedUnit(input.wind_speed_unit),
    show_alerts: Boolean(input.show_alerts ?? DEFAULT_CONFIG.show_alerts),
    alerts_device: emptyToUndef(input.alerts_device),
    alerts_entities: alertsEntities.length ? alertsEntities : undefined,
    show_pollen: Boolean(input.show_pollen ?? DEFAULT_CONFIG.show_pollen),
    forecast_tabs: Boolean(
      input.forecast_tabs ?? DEFAULT_CONFIG.forecast_tabs,
    ),
    forecast_tabs_order: normalizeForecastTabsOrder(input.forecast_tabs_order),
    forecast_tabs_default: normalizeForecastTabsDefault(
      input.forecast_tabs_default,
    ),
    pollen_device: emptyToUndef(input.pollen_device),
    daily,
    hourly,
    icon_style: normalizeIconStyle(input.icon_style),
    layout: normalizeLayout(input.layout),
    animated_icons: input.animated_icons ?? DEFAULT_CONFIG.animated_icons,
    background,
    seasonal_theme: normalizeSeasonalTheme(input.seasonal_theme),
    seasonal_effects: normalizeSeasonalEffects(input.seasonal_effects),
    tap_action: input.tap_action,
    hold_action: input.hold_action,
    double_tap_action: input.double_tap_action,
  };
}

/** Prefer `show_wind`; else OR legacy current-wind flags. */
function migrateShowWind(input: {
  show_wind?: boolean;
  show_wind_speed?: boolean;
  show_wind_direction?: boolean;
  show_wind_gust?: boolean;
}): boolean {
  if (typeof input.show_wind === "boolean") return input.show_wind;
  return Boolean(
    input.show_wind_speed ||
      input.show_wind_direction ||
      input.show_wind_gust,
  );
}

function normalizeForecastTabsOrder(value: unknown): ForecastTabsOrder {
  return FORECAST_TABS_ORDERS.includes(value as ForecastTabsOrder)
    ? (value as ForecastTabsOrder)
    : DEFAULT_CONFIG.forecast_tabs_order;
}

function normalizeForecastTabsDefault(value: unknown): ForecastTabsDefault {
  return FORECAST_TABS_DEFAULTS.includes(value as ForecastTabsDefault)
    ? (value as ForecastTabsDefault)
    : DEFAULT_CONFIG.forecast_tabs_default;
}

function normalizeWindSpeedUnit(value: unknown): WindSpeedDisplayUnit {
  return WIND_SPEED_DISPLAY_UNITS.includes(value as WindSpeedDisplayUnit)
    ? (value as WindSpeedDisplayUnit)
    : DEFAULT_CONFIG.wind_speed_unit;
}

export function normalizeEditorConfig(
  input: Partial<VedurkortEditorConfig>,
): VedurkortEditorConfig {
  return mergeConfigFields(input);
}

/**
 * Editor entry point for a raw (possibly legacy) config. Do NOT pre-spread
 * `DEFAULT_CONFIG`: explicit defaults would mask legacy keys such as
 * `animated_background` or `show_wind_speed`. `mergeConfigFields` fills defaults.
 */
export function editorConfigFromRaw(
  raw: Partial<VedurkortEditorConfig> & {
    /** @deprecated Prefer `background`. */
    animated_background?: boolean;
    show_wind_speed?: boolean;
    show_wind_direction?: boolean;
    show_wind_gust?: boolean;
  },
): VedurkortEditorConfig {
  return mergeConfigFields(raw);
}

export function normalizeConfig(
  input: Partial<VedurkortCardConfig> & { entity?: string },
): VedurkortCardConfig {
  if (!input.entity) {
    throw new Error("Please define a weather entity");
  }

  return mergeConfigFields(input) as VedurkortCardConfig;
}

function normalizeIconStyle(value: unknown): IconStyle {
  return ICON_STYLES.includes(value as IconStyle)
    ? (value as IconStyle)
    : DEFAULT_CONFIG.icon_style;
}

function normalizeLayout(value: unknown): CardLayout {
  return CARD_LAYOUTS.includes(value as CardLayout)
    ? (value as CardLayout)
    : DEFAULT_CONFIG.layout;
}

/**
 * Prefer explicit `background`; else migrate legacy `animated_background`
 * (`true` → animated, `false`/missing → off).
 */
function normalizeBackgroundMode(
  background: unknown,
  animatedBackground: unknown,
): BackgroundMode {
  if (BACKGROUND_MODES.includes(background as BackgroundMode)) {
    return background as BackgroundMode;
  }
  if (animatedBackground === true || animatedBackground === "true") {
    return "animated";
  }
  return "off";
}

/**
 * Prefer explicit `display`; else migrate legacy `enabled` boolean
 * (`true` → inline, `false`/missing → off).
 * Pre-release `both` maps to `inline` (keeps the on-card chart).
 */
function normalizeDailyDisplay(
  display: unknown,
  enabled: unknown,
): DailyDisplay {
  if (display === "both") return "inline";
  if (DAILY_DISPLAYS.includes(display as DailyDisplay)) {
    return display as DailyDisplay;
  }
  if (enabled === true || enabled === "true") return "inline";
  return "off";
}

function clampInt(
  value: unknown,
  min: number,
  max: number,
  fallback: number,
): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, Math.round(n)));
}

function emptyToUndef(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const t = value.trim();
  return t ? t : undefined;
}

function normalizeStringList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of value) {
    if (typeof item !== "string") continue;
    const t = item.trim();
    if (!t || seen.has(t)) continue;
    seen.add(t);
    out.push(t);
  }
  return out;
}

/** Merge legacy `alerts_entity` into `alerts_entities` on load. */
function normalizeAlertEntities(
  input: Partial<VedurkortCardConfig> & {
    alerts_entity?: string;
    alerts_entities?: string[];
  },
): string[] {
  const list = normalizeStringList(input.alerts_entities);
  const legacy =
    typeof input.alerts_entity === "string"
      ? input.alerts_entity.trim()
      : "";
  if (legacy && !list.includes(legacy)) {
    return [legacy, ...list];
  }
  return list;
}
