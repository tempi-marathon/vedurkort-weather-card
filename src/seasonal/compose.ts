import { BEANIE_ORIGIN, type BeanieTransform, type HatMotion } from "./rules";

/**
 * Put the beanie inside the icon's own SVG, in the same coordinate space, so
 * it moves on the icon's own animation clock instead of drifting against it:
 *
 * - `follow`: the animated Meteocons moon rocks with an `animateTransform`;
 *   the hat gets a copy of it (same pivot, duration and easing), so the two
 *   can never fall out of step. Static icons have no such tag, so the hat
 *   just stays put.
 * - `bob`: the front cloud floats up and down; the hat copies that tag.
 * - `sway`: a small slow sway for the sun, whose core does not move.
 *
 * Works on any icon style: the tag is read from the icon, not assumed.
 */

/** The moon's rocking animation tag (the one that rotates by a few degrees). */
const MOON_ROCK_TAG =
  /<animateTransform\b[^>]*\btype="rotate"[^>]*\bvalues="-6 [^"]*"[^>]*\/>/;

/**
 * The front cloud's bobbing tag (a 3 px up/down translate). The secondary
 * cloud uses the opposite phase, so the values tell them apart.
 */
const CLOUD_BOB_TAG =
  /<animateTransform\b[^>]*\btype="translate"[^>]*\bvalues="0 0;0 -3;0 0"[^>]*\/>/;

function swayTag(x: number, y: number): string {
  const v = (deg: number) => `${deg} ${x} ${y}`;
  return (
    `<animateTransform attributeName="transform" type="rotate" begin="0s" ` +
    `dur="4s" repeatCount="indefinite" calcMode="spline" ` +
    `keySplines=".42 0 .58 1; .42 0 .58 1" values="${v(-2)};${v(2)};${v(-2)}"/>`
  );
}

/** Inner markup of an `<svg>…</svg>` string, or null when it is not one. */
function innerSvg(svg: string): string | null {
  const m = /^\s*<svg\b[^>]*>([\s\S]*)<\/svg>\s*$/.exec(svg);
  return m ? m[1] : null;
}

/** SVG `transform` equal to the CSS placement the card used to apply. */
function placement(t: BeanieTransform): string {
  const { x, y } = BEANIE_ORIGIN;
  return (
    `translate(${t.dx} ${t.dy}) translate(${x} ${y}) ` +
    `rotate(${t.rotateDeg}) scale(${t.scale}) translate(${-x} ${-y})`
  );
}

export function composeIconWithHat(
  iconSvg: string,
  hatSvg: string,
  transform: BeanieTransform,
  motion: HatMotion,
): string {
  const hat = innerSvg(hatSvg);
  if (hat === null || !/<\/svg>\s*$/.test(iconSvg)) return iconSvg;
  let motionTag = "";
  if (motion?.kind === "follow") {
    motionTag = MOON_ROCK_TAG.exec(iconSvg)?.[0] ?? "";
  } else if (motion?.kind === "bob") {
    motionTag = CLOUD_BOB_TAG.exec(iconSvg)?.[0] ?? "";
  } else if (motion?.kind === "sway" && /<animate/.test(iconSvg)) {
    motionTag = swayTag(motion.x, motion.y);
  }
  const layer =
    `<g class="season-hat" aria-hidden="true"><g>${motionTag}` +
    `<g transform="${placement(transform)}">${hat}</g></g></g>`;
  // A hat on a high icon (or the pom-pom) can reach past the icon's box.
  return iconSvg
    .replace(/^\s*<svg\b/, () => '<svg style="overflow:visible"')
    .replace(/<\/svg>\s*$/, () => `${layer}</svg>`);
}
