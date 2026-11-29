import type { MeteoconName } from "../icons/allowlist";

/**
 * Seasonal themes are table-driven: adding a theme means adding an entry here
 * (plus its styles, labels and tests). Nothing else in the card names a
 * specific theme.
 */

export type ThemeId = "christmas" | "new_year";

/** Top-edge decoration. */
export type EdgeKind = "lights" | "gold-line";
/** Scene-gated extra edge decoration. */
export type EdgeExtraKind = "drift";
/** Motion effect. */
export type EffectKind = "fireworks" | "santa";
/** Touch added to the main current-conditions icon. */
export type IconTouch = "beanie" | "sparkle";
/** Named weather gates, implemented in `rules.ts`. */
export type GateId = "snow" | "calmNight";

export interface MonthDay {
  /** 1–12 */
  month: number;
  /** 1–31 */
  day: number;
}

/** Inclusive date window. `start` after `end` wraps over the year end. */
export interface DateWindow {
  start: MonthDay;
  end: MonthDay;
}

export interface SeasonalTheme {
  id: ThemeId;
  window: DateWindow;
  edge: EdgeKind;
  edgeExtra?: { kind: EdgeExtraKind; gate: GateId };
  iconRule?: { touch: IconTouch; icons: readonly MeteoconName[] };
  effects?: { kind: EffectKind; gate: GateId };
}

/** Main-icon names the moon can have (generic clear night + eight phases). */
export const MOON_ICONS: readonly MeteoconName[] = [
  "clear-night",
  "moon-new",
  "moon-waxing-crescent",
  "moon-first-quarter",
  "moon-waxing-gibbous",
  "moon-full",
  "moon-waning-gibbous",
  "moon-last-quarter",
  "moon-waning-crescent",
];

/**
 * Cloud icons that get a beanie on the front cloud's right bump. Rain and
 * snow are the same cloud with precipitation underneath.
 */
export const CLOUD_ICONS: readonly MeteoconName[] = [
  "partly-cloudy-day",
  "partly-cloudy-night",
  "cloudy",
  "overcast",
  "overcast-day",
  "overcast-night",
  "overcast-day-rain",
  "overcast-night-rain",
  "overcast-day-snow",
  "overcast-night-snow",
  "rain",
  "snow",
];

export const SEASONAL_THEMES: readonly SeasonalTheme[] = [
  {
    id: "christmas",
    window: { start: { month: 12, day: 1 }, end: { month: 12, day: 26 } },
    edge: "lights",
    edgeExtra: { kind: "drift", gate: "snow" },
    iconRule: {
      touch: "beanie",
      icons: ["clear-day", ...MOON_ICONS, ...CLOUD_ICONS],
    },
    effects: { kind: "santa", gate: "calmNight" },
  },
  {
    id: "new_year",
    window: { start: { month: 12, day: 27 }, end: { month: 1, day: 2 } },
    edge: "gold-line",
    iconRule: { touch: "sparkle", icons: MOON_ICONS },
    effects: { kind: "fireworks", gate: "calmNight" },
  },
];

export const THEME_IDS: readonly ThemeId[] = SEASONAL_THEMES.map((t) => t.id);

export function getTheme(id: ThemeId): SeasonalTheme {
  const theme = SEASONAL_THEMES.find((t) => t.id === id);
  if (!theme) throw new Error(`Unknown seasonal theme: ${id}`);
  return theme;
}

export function isThemeId(value: unknown): value is ThemeId {
  return THEME_IDS.includes(value as ThemeId);
}

function ordinal(md: MonthDay): number {
  return md.month * 100 + md.day;
}

/** True when the local date of `date` falls inside the inclusive window. */
export function dateInWindow(date: Date, window: DateWindow): boolean {
  const value = (date.getMonth() + 1) * 100 + date.getDate();
  const start = ordinal(window.start);
  const end = ordinal(window.end);
  return start <= end
    ? value >= start && value <= end
    : value >= start || value <= end;
}

export type ResolvedSeasonalTheme = ThemeId | "none";

/**
 * Resolve the setting to the theme to show now.
 * - `off` → none
 * - a theme id → that theme on any date
 * - `auto` → the theme whose window contains the local date, or none
 */
export function resolveSeasonalTheme(
  setting: string | undefined,
  date: Date,
): ResolvedSeasonalTheme {
  if (isThemeId(setting)) return setting;
  if (setting !== "auto") return "none";
  const match = SEASONAL_THEMES.find((t) => dateInWindow(date, t.window));
  return match ? match.id : "none";
}
