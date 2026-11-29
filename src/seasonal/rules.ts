import type { BackgroundScene } from "../backgrounds/scenes";
import type { MeteoconName } from "../icons/allowlist";
import type { HaWeatherCondition } from "../types";
import {
  CLOUD_ICONS,
  getTheme,
  type EdgeKind,
  type EffectKind,
  type GateId,
  type ResolvedSeasonalTheme,
  type ThemeId,
} from "./registry";

/**
 * Pure seasonal rules: weather gates and icon decorations. No rendering here.
 */

// --- Weather gates ------------------------------------------------------

/** Snow drift (Christmas): only while it is actually snowing. */
export function driftAllowed(scene: BackgroundScene): boolean {
  return scene === "snow";
}

const CALM_NIGHT_SCENES: readonly BackgroundScene[] = [
  "clear-night",
  "partlycloudy-night",
  "cloudy-night",
];

/** Raw HA conditions that count as calm weather for fireworks. */
const CALM_CONDITIONS: readonly string[] = [
  "clear-night",
  "sunny",
  "partlycloudy",
  "cloudy",
];

/**
 * Fireworks (New Year): only on a calm night. The scene must be one of the
 * three night scenes AND the raw condition a recognised calm one.
 * `conditionToScene` falls back to `clear-day` / `clear-night` for
 * unrecognised or missing conditions, so the scene alone is not enough.
 */
export function fireworksAllowed(
  scene: BackgroundScene,
  condition: HaWeatherCondition | string | undefined,
): boolean {
  return (
    CALM_NIGHT_SCENES.includes(scene) &&
    typeof condition === "string" &&
    CALM_CONDITIONS.includes(condition)
  );
}

/**
 * Whether a named gate lets its decoration or effect show.
 * `condition` is the raw HA condition; gates that need it must not rely on the
 * scene alone, because `conditionToScene` falls back to a clear scene for
 * unrecognised conditions.
 */
export function gateAllows(
  gate: GateId,
  scene: BackgroundScene,
  condition?: HaWeatherCondition | string,
): boolean {
  switch (gate) {
    case "snow":
      return driftAllowed(scene);
    case "calmNight":
      return fireworksAllowed(scene, condition);
    default:
      return false;
  }
}

// --- Icon decorations ---------------------------------------------------

/**
 * Beanie placement in the 128-unit Meteocons icon space. The beanie icon is a
 * full-size 128x128 layer with the hat centred at (64, 86.5) at its base, so a
 * transform is: move the base to `(64 + dx, 86.5 + dy)`, then rotate and scale
 * about that base point.
 */
export interface BeanieTransform {
  dx: number;
  dy: number;
  /** Degrees, clockwise. Negative leans left, positive leans right. */
  rotateDeg: number;
  scale: number;
}

/** Base point of the hat inside its own 128x128 icon box. */
export const BEANIE_ORIGIN = { x: 64, y: 86.5 } as const;

/** Hat base (bottom edge) sits this far above the beanie icon's origin. */
const HAT_BASE_ABOVE_ORIGIN = 8;
/** The sun core is a disc of radius 19.5 centred at (64, 64). */
const SUN_CORE_TOP = 44.5;

/** The Meteocons moon is a disc of radius 32 centred at (64, 64). */
const MOON = { cx: 64, cy: 64, r: 32 } as const;
/** Steepest hat tilt, so a hat on a thin horn still looks worn, not fallen. */
const MAX_TILT_DEG = 22;

/**
 * Where the lit part of each moon icon reaches the top of the disc, measured
 * from the Meteocons artwork (x in icon units; the hat is placed from this, so
 * it follows the lit part as the phase grows and shrinks). Waxing phases mirror
 * the waning ones. The generic `clear-night` icon is drawn like a waning moon.
 */
export const LIT_HORN_X: Readonly<Partial<Record<MeteoconName, number>>> = {
  "clear-night": 58.5,
  "moon-waxing-crescent": 84.5,
  "moon-first-quarter": 79,
  "moon-waxing-gibbous": 73.5,
  "moon-waning-gibbous": 54.5,
  "moon-last-quarter": 49,
  "moon-waning-crescent": 43.5,
};

/** Which side of the disc is lit (for the hat and for the sparkle). */
export function litSide(iconName: MeteoconName): "left" | "right" {
  const x = LIT_HORN_X[iconName];
  return x !== undefined && x < MOON.cx ? "left" : "right";
}

/**
 * Transform that puts the hat's base centre on `(x, y)` (icon units), tilted
 * `rotateDeg` and scaled by `scale`.
 */
export function hatAt(
  x: number,
  y: number,
  rotateDeg: number,
  scale: number,
): BeanieTransform {
  const rad = (rotateDeg * Math.PI) / 180;
  const base = HAT_BASE_ABOVE_ORIGIN * scale;
  return {
    dx: round1(x - BEANIE_ORIGIN.x - base * Math.sin(rad)),
    dy: round1(y - BEANIE_ORIGIN.y + base * Math.cos(rad)),
    rotateDeg: round1(rotateDeg),
    scale,
  };
}

/**
 * Hat resting on the disc at x = `hornX`: the base centre lands on the disc
 * outline and the hat tilts along its tangent (or by `tiltDeg` when given).
 */
export function hatOnDisc(
  hornX: number,
  scale: number,
  tiltDeg?: number,
  sink = 0,
): BeanieTransform {
  const off = Math.max(-MOON.r, Math.min(MOON.r, hornX - MOON.cx));
  const rawTilt = (Math.asin(off / MOON.r) * 180) / Math.PI;
  const tilt =
    tiltDeg ?? Math.max(-MAX_TILT_DEG, Math.min(MAX_TILT_DEG, rawTilt));
  const surfaceY = MOON.cy - Math.sqrt(MOON.r ** 2 - off ** 2);
  // Overlap the outline by 1 unit so the hat sits on it, not above it.
  return hatAt(MOON.cx + off, surfaceY + 1 + sink, tilt, scale);
}
/**
 * Transform that puts the middle of the hat (its centre is at (64, 64) in its
 * own icon box) at `(x, y)`, rotated and scaled about that middle.
 */
export function hatCentredAt(
  x: number,
  y: number,
  rotateDeg: number,
  scale: number,
): BeanieTransform {
  const rad = (rotateDeg * Math.PI) / 180;
  const arm = (BEANIE_ORIGIN.y - 64) * scale;
  return {
    dx: round1(x - BEANIE_ORIGIN.x - arm * Math.sin(rad)),
    dy: round1(y - BEANIE_ORIGIN.y + arm * Math.cos(rad)),
    rotateDeg: round1(rotateDeg),
    scale,
  };
}
const round1 = (n: number): number => Math.round(n * 10) / 10;

const MOON_SCALES: Readonly<Partial<Record<MeteoconName, number>>> = {
  "clear-night": 0.95,
  "moon-waxing-crescent": 0.85,
  "moon-first-quarter": 0.95,
  "moon-waxing-gibbous": 1,
  "moon-waning-gibbous": 1,
  "moon-last-quarter": 0.95,
  "moon-waning-crescent": 0.85,
};

/**
 * One entry per eligible icon. `null` means no beanie for that icon (use when
 * a phase cannot look right). The full and new moon have no lit side, so the
 * hat sits on top with a small tilt.
 */
export const BEANIE_TRANSFORMS: Readonly<
  Partial<Record<MeteoconName, BeanieTransform | null>>
> = {
  // Large enough to hide the top rays and match the core width.
  "clear-day": hatAt(64, SUN_CORE_TOP + 1, 8, 1.25),
  ...Object.fromEntries(
    Object.keys(LIT_HORN_X).map((icon) => [
      icon,
      hatOnDisc(
        LIT_HORN_X[icon as MeteoconName]!,
        MOON_SCALES[icon as MeteoconName]!,
      ),
    ]),
  ),
  // No moon to wear it: the hat has dropped into the empty disc and lies on
  // its side at the bottom, like a discarded piece of clothing.
  "moon-new": hatCentredAt(51.5, 79, -78, 0.8),
  "moon-full": hatOnDisc(MOON.cx, 1, 6),
  // Front cloud, right-hand bump (all cloud icons share this cloud shape).
  ...Object.fromEntries(
    CLOUD_ICONS.map((icon) => [icon, hatAt(81, 43.5, 12, 0.85)]),
  ),
};

/** Beanie placement for `iconName`, or null when the icon gets none. */
export function beanieTransform(
  iconName: MeteoconName,
): BeanieTransform | null {
  return BEANIE_TRANSFORMS[iconName] ?? null;
}

/**
 * How the hat moves with an animated icon: `follow` the moon's own rocking, or
 * `sway` gently about a point (the sun's core does not move).
 */
export type HatMotion =
  | { kind: "follow" }
  | { kind: "sway"; x: number; y: number }
  | { kind: "bob" }
  | null;

export type IconDecoration =
  | { kind: "beanie"; transform: BeanieTransform; motion: HatMotion }
  | { kind: "sparkle"; side: "left" | "right" };

/**
 * What to put on the main current-conditions icon for `themeId`, or null.
 * Eligibility comes from the theme's registry `iconRule`.
 */
export function iconDecorationFor(
  themeId: ThemeId,
  iconName: MeteoconName,
): IconDecoration | null {
  const rule = getTheme(themeId).iconRule;
  if (!rule || !rule.icons.includes(iconName)) return null;
  if (rule.touch === "beanie") {
    const transform = beanieTransform(iconName);
    return transform
      ? { kind: "beanie", transform, motion: hatMotionFor(iconName) }
      : null;
  }
  return { kind: "sparkle", side: litSide(iconName) };
}

function hatMotionFor(iconName: MeteoconName): HatMotion {
  if (iconName === "clear-day") {
    return { kind: "sway", x: 64, y: SUN_CORE_TOP + 1 };
  }
  if (CLOUD_ICONS.includes(iconName)) return { kind: "bob" };
  // The new moon is only an outline and does not move.
  return iconName === "moon-new" ? null : { kind: "follow" };
}

// --- Whole decoration set -------------------------------------------------

export interface SeasonalDecoration {
  theme: ThemeId;
  edge: EdgeKind;
  /** Scene-gated extra edge decoration is showing (Christmas: snow drift). */
  drift: boolean;
  /** The theme's motion effect is running (New Year: fireworks). */
  fireworks: boolean;
  /** Santa's sleigh flies by (Christmas, calm night). */
  santa: boolean;
  /** Touch for the main icon, if any. */
  icon: IconDecoration | null;
}

export interface DecorationInput {
  theme: ResolvedSeasonalTheme;
  scene: BackgroundScene;
  /** Raw HA condition (needed by gates that must not trust the scene alone). */
  condition: HaWeatherCondition | string | undefined;
  /** The `seasonal_effects` option. */
  effectsEnabled: boolean;
  /** Icon the card is about to draw as its main icon. */
  iconName: MeteoconName;
}

/** Everything to draw for the current theme, scene and icon, or null for none. */
export function buildDecoration(
  input: DecorationInput,
): SeasonalDecoration | null {
  if (input.theme === "none") return null;
  const theme = getTheme(input.theme);
  const drift =
    !!theme.edgeExtra &&
    theme.edgeExtra.kind === "drift" &&
    gateAllows(theme.edgeExtra.gate, input.scene, input.condition);
  const effectOn = (kind: EffectKind) =>
    theme.effects?.kind === kind &&
    input.effectsEnabled &&
    gateAllows(theme.effects.gate, input.scene, input.condition);
  const fireworks = effectOn("fireworks");
  const santa = effectOn("santa");
  return {
    theme: theme.id,
    edge: theme.edge,
    drift,
    fireworks,
    santa,
    icon: iconDecorationFor(theme.id, input.iconName),
  };
}

/**
 * Year shown on the New Year balloons: the year that starts at the coming
 * New Year. In January that is the current year; any other month shows the
 * next one (so 27 to 31 December shows the year about to begin).
 */
export function newYearBalloonYear(date: Date): string {
  return String(
    date.getMonth() === 0 ? date.getFullYear() : date.getFullYear() + 1,
  );
}
