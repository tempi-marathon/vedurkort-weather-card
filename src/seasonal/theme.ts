import {
  SEASONAL_THEMES,
  THEME_IDS,
  getTheme,
  isThemeId,
  type ThemeId,
} from "./registry";

/** Values allowed for the `seasonal_theme` option. */
export type SeasonalThemeSetting = "off" | "auto" | ThemeId;

export const SEASONAL_THEME_SETTINGS: readonly SeasonalThemeSetting[] = [
  "off",
  "auto",
  ...THEME_IDS,
];

/** Any other value (including non-strings) normalizes to "off". */
export function normalizeSeasonalTheme(value: unknown): SeasonalThemeSetting {
  return SEASONAL_THEME_SETTINGS.includes(value as SeasonalThemeSetting)
    ? (value as SeasonalThemeSetting)
    : "off";
}

/**
 * Coerced to boolean; absent means true, and so does an empty value (YAML
 * `seasonal_effects:` parses to null). The strings "false", "0", "off" and
 * "no" count as false, because hand-written YAML often quotes booleans.
 */
export function normalizeSeasonalEffects(value: unknown): boolean {
  if (value === undefined || value === null) return true;
  if (typeof value === "string") {
    return !["", "false", "0", "off", "no"].includes(
      value.trim().toLowerCase(),
    );
  }
  return Boolean(value);
}

/** Milliseconds from `now` to the next local midnight (always > 0). */
export function msUntilNextLocalMidnight(now: Date): number {
  const next = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate() + 1,
    0,
    0,
    0,
    0,
  );
  return next.getTime() - now.getTime();
}

/**
 * Whether the effects option can matter for this setting: a specific theme
 * with effects, or `auto` (which can resolve to one). `off` and themes
 * without effects never run any.
 */
export function settingHasEffects(setting: SeasonalThemeSetting): boolean {
  if (setting === "auto") return SEASONAL_THEMES.some((t) => !!t.effects);
  if (isThemeId(setting)) return !!getTheme(setting).effects;
  return false;
}
