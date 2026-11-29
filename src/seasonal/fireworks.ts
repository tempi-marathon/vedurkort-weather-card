/**
 * New Year fireworks. Everything about a show is random: when it happens, how
 * many bursts it has, and where, how big and in which colours each burst is.
 * The bursts of one show go off at roughly the same time (within a fraction
 * of a second), so it looks like a small volley, not a single rocket.
 *
 * The scheduling lives in a tiny element so the card needs no timers of its
 * own: the element starts when the effect is rendered and stops when it is
 * removed (theme change, weather change, card disconnect).
 */

export interface FireworkBurst {
  /** Horizontal position in the card (percent). */
  x: number;
  /** Distance from the top of the card (px), so it does not depend on how tall the card is. */
  y: number;
  /** How far the trails fly (px): the size of the burst. */
  radius: number;
  /** Number of trails. */
  particles: number;
  /** Two colours the trails alternate between. */
  colors: readonly [string, string];
  /** Start delay within the show (ms) and how long the burst plays (ms). */
  delayMs: number;
  durationMs: number;
}

/** Colour pairs (strong, light). Two follow the card's theme colours. */
export const FIREWORK_PALETTES: ReadonlyArray<readonly [string, string]> = [
  ["#ffd45e", "#fff3b0"],
  ["var(--primary-color, #03a9f4)", "#bfe6ff"],
  ["var(--accent-color, #ff9800)", "#ffd0a0"],
  ["#ff6fae", "#ffd1e6"],
  ["#6be08a", "#d6ffe0"],
  ["#b48cff", "#e6dcff"],
];

/** Tunable timing (the preview page shortens the first wait). */
export const fireworkTiming = {
  /** Wait before the first show after the effect starts. */
  firstMs: [3_000, 12_000] as [number, number],
  /** Wait between shows. */
  gapMs: [12_000, 22_000] as [number, number],
};

const BURSTS: [number, number] = [3, 5];
const SIZE: [number, number] = [16, 44];
const STAGGER_MS = 700;
const MAX_PARTICLES = 16;

export type Rng = () => number;

const between = (rng: Rng, [lo, hi]: [number, number]): number =>
  lo + rng() * (hi - lo);
const whole = (rng: Rng, [lo, hi]: [number, number]): number =>
  Math.floor(between(rng, [lo, hi + 1]));

/**
 * Most bursts go off in the current-weather area at the top of the card (the
 * first `NEAR_TOP_PX` pixels); now and then one goes off lower, so tall cards
 * do not get all their fireworks far above the forecast.
 */
const NEAR_TOP_PX = 92;
const LOWER_PX = 150;
const LOWER_CHANCE = 0.15;

/** One random show: 3 to 5 bursts that avoid sitting on top of each other. */
export function buildShow(rng: Rng = Math.random): FireworkBurst[] {
  const count = whole(rng, BURSTS);
  const bursts: FireworkBurst[] = [];
  for (let i = 0; i < count; i++) {
    const radius = Math.round(between(rng, SIZE));
    const palette =
      FIREWORK_PALETTES[Math.floor(rng() * FIREWORK_PALETTES.length)];
    // Keep the whole burst below the top edge (lights, balloons).
    const minY = radius + 12;
    const maxY = rng() < LOWER_CHANCE ? LOWER_PX : NEAR_TOP_PX;
    let x = 0;
    let y = 0;
    // Middle and right of the card, away from the text on the left; try a few
    // times to stay clear of the bursts already placed.
    for (let attempt = 0; attempt < 8; attempt++) {
      x = between(rng, [40, 96]);
      y = between(rng, [minY, Math.max(minY, maxY)]);
      if (bursts.every((b) => Math.abs(b.x - x) > 14 || Math.abs(b.y - y) > 30))
        break;
    }
    bursts.push({
      x: Math.round(x * 10) / 10,
      y: Math.round(y),
      radius,
      // Bigger bursts get more trails.
      particles: Math.min(MAX_PARTICLES, 6 + Math.round(radius / 5)),
      colors: palette,
      delayMs: Math.round(between(rng, [0, STAGGER_MS])),
      durationMs: Math.round(between(rng, [1300, 2000])),
    });
  }
  return bursts;
}

/** Longest a show can take, so the bursts can be cleared afterwards. */
const SHOW_MAX_MS = STAGGER_MS + 2_000 + 200;

function burstElement(b: FireworkBurst): HTMLElement {
  const el = document.createElement("span");
  el.className = "vk-season__fw";
  el.style.cssText =
    `left:${b.x}%;top:${b.y}px;--fw-r:${b.radius}px;` +
    `--fw-a:${b.colors[0]};--fw-b:${b.colors[1]};` +
    `--fw-delay:${b.delayMs}ms;--fw-dur:${b.durationMs}ms`;
  for (let i = 0; i < b.particles; i++) {
    const spark = document.createElement("i");
    spark.className = "vk-season__spark";
    spark.style.setProperty("--rot", `${(360 / b.particles) * i}deg`);
    el.append(spark);
  }
  return el;
}

export class SeasonFireworksElement extends HTMLElement {
  private _timer: ReturnType<typeof setTimeout> | undefined;
  private _clearTimer: ReturnType<typeof setTimeout> | undefined;

  connectedCallback(): void {
    this._schedule(between(Math.random, fireworkTiming.firstMs));
  }

  disconnectedCallback(): void {
    clearTimeout(this._timer);
    clearTimeout(this._clearTimer);
    this._timer = this._clearTimer = undefined;
    this.replaceChildren();
  }

  private _schedule(ms: number): void {
    this._timer = setTimeout(() => {
      this._fire();
      this._schedule(between(Math.random, fireworkTiming.gapMs));
    }, ms);
  }

  /**
   * The card marks itself paused when off-screen, hidden or reduced motion.
   * The `background` mode is deliberately not consulted: seasonal effects
   * have their own switch (`seasonal_effects`), see the docs.
   */
  private _paused(): boolean {
    const host = (this.getRootNode() as ShadowRoot).host;
    return !!host && host.hasAttribute("data-effects-paused");
  }

  private _fire(): void {
    if (this._paused()) return;
    this.replaceChildren(...buildShow().map(burstElement));
    clearTimeout(this._clearTimer);
    this._clearTimer = setTimeout(() => this.replaceChildren(), SHOW_MAX_MS);
  }
}

export const FIREWORKS_TAG = "vk-season-fireworks";
if (!customElements.get(FIREWORKS_TAG)) {
  customElements.define(FIREWORKS_TAG, SeasonFireworksElement);
}
