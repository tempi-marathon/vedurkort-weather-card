import { html, nothing, type TemplateResult } from "lit";
import type { MeteoconName } from "../icons/allowlist";
import {
  beanieStyle,
  newYearBalloonYear,
  type IconDecoration,
  type SeasonalDecoration,
} from "./rules";

/**
 * Seasonal layer: a click-through, aria-hidden sibling of the weather scene,
 * painted above it and below the card content. All motion is CSS.
 */
export function renderSeasonalLayer(
  deco: SeasonalDecoration,
  options: { fireworksOffsetS?: number; now?: Date } = {},
): TemplateResult {
  return html`
    <div class="vk-season vk-season--${deco.theme}" aria-hidden="true">
      ${renderEdge(deco, options.now ?? new Date())}
      ${deco.drift ? renderDrift() : nothing}
      ${
        deco.fireworks
          ? renderFireworks(options.fireworksOffsetS ?? 0)
          : nothing
      }
    </div>
  `;
}

/** Hanging stars on the gold line: position (%), string length and star size (px). */
export const GOLD_STARS: ReadonlyArray<{
  left: number;
  h: number;
  s: number;
  d: number;
  /** Close to the balloons; hidden on narrow cards. */
  inner?: boolean;
}> = [
  { left: 9, h: 10, s: 7, d: 0 },
  { left: 27, h: 16, s: 9, d: -0.9, inner: true },
  { left: 73, h: 14, s: 8, d: -0.4, inner: true },
  { left: 91, h: 11, s: 7, d: -1.2 },
];

/** Balloon colours in order; cycles over the digits of the year. */
export const BALLOON_COLORS = ["gold", "black", "silver", "gold"] as const;
/** Length (px) of the string tying each balloon to the line, staggered. */
const BALLOON_STRINGS = [4, 7, 5, 8];

/** Particles in the single firework burst (cap: 16). */
export const FIREWORK_PARTICLES = 12;

function renderFireworks(offsetS: number): TemplateResult {
  const particles = Array.from({ length: FIREWORK_PARTICLES }, (_, i) => i);
  return html`
    <div
      class="vk-season__fireworks"
      style="animation-delay:-${offsetS.toFixed(2)}s"
    >
      ${particles.map(
        (i) =>
          html`<i
            class="vk-season__spark"
            style="--rot:${(360 / FIREWORK_PARTICLES) * i}deg;animation-delay:-${offsetS.toFixed(
              2,
            )}s"
          ></i>`,
      )}
    </div>
  `;
}

function renderEdge(
  deco: SeasonalDecoration,
  now: Date,
): TemplateResult | typeof nothing {
  switch (deco.edge) {
    case "lights":
      return html`
        <div class="vk-season__lights">
          <span class="vk-season__wire"><i></i></span>
          ${["a", "b", "c", "d"].map(
            (k) =>
              html`<span class="vk-season__bulbs vk-season__bulbs--${k}"
                ><i></i
              ></span>`,
          )}
        </div>
      `;
    case "gold-line":
      return html`
        <div class="vk-season__gold">
          <span class="vk-season__gold-line"></span>
          ${GOLD_STARS.map(
            (st) =>
              html`<span
                class=${
                  st.inner
                    ? "vk-season__star vk-season__star--inner"
                    : "vk-season__star"
                }
                style="left:${st.left}%;--vk-h:${st.h}px;--vk-s:${st.s}px;animation-delay:${st.d}s"
              ></span>`,
          )}
          <div class="vk-season__balloons">
            ${Array.from(newYearBalloonYear(now)).map(
              (digit, i) =>
                html`<span
                  class="vk-season__balloon vk-season__balloon--${
                    BALLOON_COLORS[i % BALLOON_COLORS.length]
                  }"
                  style="--vk-h:${BALLOON_STRINGS[i % BALLOON_STRINGS.length]}px"
                  ><span class="vk-season__balloon-body">${digit}</span></span
                >`,
            )}
          </div>
        </div>
      `;
    default:
      return nothing;
  }
}

function renderDrift(): TemplateResult {
  return html`
    <div class="vk-season__drift">
      <span class="vk-season__drift-back"></span>
      <span class="vk-season__drift-front"></span>
    </div>
  `;
}

/** Icon units (of 128) as a percentage of the icon box. */
const pct = (units: number): number => Math.round((units / 128) * 10000) / 100;

/**
 * Wrap the main icon so a decoration can sit on top of it. Only called when a
 * decoration applies; otherwise the card renders the bare icon as before.
 */
export function renderDecoratedMainIcon(
  mainIcon: TemplateResult,
  decoration: IconDecoration,
  icon: (name: MeteoconName) => string,
  animated = false,
): TemplateResult {
  return html`
    <div class="main-icon-wrap">
      ${mainIcon}
      ${decoration.kind === "beanie"
        ? renderHat(decoration, icon, animated)
        : html`<span
            class="season-sparkle season-sparkle--${decoration.side}"
            aria-hidden="true"
          ></span>`}
    </div>
  `;
}

function renderHat(
  decoration: Extract<IconDecoration, { kind: "beanie" }>,
  icon: (name: MeteoconName) => string,
  animated: boolean,
): TemplateResult {
  const pivot = decoration.rockPivot;
  return html`<span
    class=${animated && pivot ? "season-hat season-hat--rock" : "season-hat"}
    aria-hidden="true"
    style=${pivot
      ? `--vk-rock-origin:${pct(pivot.x)}% ${pct(pivot.y)}%`
      : ""}
    ><span
      class="season-hat__pose"
      style=${beanieStyle(decoration.transform)}
      .innerHTML=${icon("beanie")}
    ></span
  ></span>`;
}
