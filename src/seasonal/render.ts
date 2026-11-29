import { html, nothing, type TemplateResult } from "lit";
import type { MeteoconName } from "../icons/allowlist";
import { composeIconWithHat } from "./compose";
import {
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

/**
 * Overlay painted above the card content (still click-through and aria-hidden):
 * Santa's sleigh flies in front of the text and the icon. It cannot live in
 * the seasonal layer, whose stacking context keeps it below the content.
 */
export function renderSeasonalFront(
  deco: SeasonalDecoration,
  santaOffsetS = 0,
): TemplateResult | typeof nothing {
  if (!deco.santa) return nothing;
  return html`<div class="vk-season-front" aria-hidden="true">
    ${renderSanta(santaOffsetS)}
  </div>`;
}

/**
 * Santa's sleigh crossing the sky. The loop is long, so it is an occasional
 * treat; each layer carries one motion (see the styles).
 */
function renderSanta(offsetS: number): TemplateResult {
  const delay = `animation-delay:-${offsetS.toFixed(2)}s`;
  return html`
    <div class="vk-season__santa" style=${delay}>
      <span class="vk-season__santa-depth" style=${delay}>
        <span class="vk-season__santa-path">
          <i class="vk-season__santa-trail"></i>
          <i class="vk-season__reindeer"></i>
          <i class="vk-season__sleigh"></i>
        </span>
      </span>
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
export const FIREWORK_PARTICLES = 14;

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

/**
 * The main icon with its seasonal touch. A beanie is composed into the icon's
 * own SVG (so it moves on the icon's clock); a sparkle is an overlay in a
 * wrapper. Only called when a decoration applies.
 */
export function renderDecoratedMainIcon(
  iconName: MeteoconName,
  decoration: IconDecoration,
  icon: (name: MeteoconName) => string,
): TemplateResult {
  if (decoration.kind === "beanie") {
    const svg = composeIconWithHat(
      icon(iconName),
      icon("beanie"),
      decoration.transform,
      decoration.motion,
    );
    return html`<div class="main-icon" .innerHTML=${svg}></div>`;
  }
  return html`
    <div class="main-icon-wrap">
      <div class="main-icon" .innerHTML=${icon(iconName)}></div>
      <span
        class="season-sparkle season-sparkle--${decoration.side}"
        aria-hidden="true"
      ></span>
    </div>
  `;
}
