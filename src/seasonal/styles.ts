import { css, unsafeCSS } from "lit";

/**
 * Masks for the Christmas light string, drawn on a 36 x 24 grid per swag:
 * the wire sags between two points with a socket at the low point, and each
 * bulb is a teardrop hanging from its socket. Only the alpha channel matters;
 * the colour comes from CSS so the lights follow the theme.
 */
const svgImage = (body: string, width: number, height: number): string =>
  `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${width} ${height}'>${body}</svg>`,
  )}")`;
const svgUrl = (body: string, width: number): string =>
  svgImage(body, width, 24);
const WIRE_MASK = svgUrl(
  "<path d='M0 1Q18 10 36 1' fill='none' stroke='#000' stroke-width='1.4'/><rect x='16.4' y='5' width='3.2' height='3.4' rx='.7'/>",
  36,
);
/** One bulb, in swag `k` of a four-swag tile. */
const bulbMask = (k: number): string => {
  const c = 18 + 36 * k;
  return svgUrl(
    `<path d='M${c - 2} 8H${c + 2}C${c + 4.6} 11 ${c + 3.8} 15 ${c} 18.8C${c - 3.8} 15 ${c - 4.6} 11 ${c - 2} 8Z'/>`,
    144,
  );
};


/** Burst start points (% of the 120 s loop) and where each one goes off. */
export const FIREWORK_BURSTS: ReadonlyArray<{ at: number; left: number; top: number }> =
  [
    { at: 2, left: 52, top: 40 },
    { at: 14, left: 82, top: 36 },
    { at: 33, left: 64, top: 62 },
    { at: 47, left: 92, top: 56 },
    { at: 66, left: 40, top: 38 },
    { at: 83, left: 74, top: 50 },
  ];

/** A burst lasts this many % of the loop (1.4% of 120 s is about 1.7 s). */
export const FIREWORK_LEN = 1.4;
const pct = (n: number): string => `${n.toFixed(2)}%`;

/**
 * Keyframes for the burst position and for every spark, from the table.
 * The position jumps half a percent before a burst starts and stays put until
 * the next one, so a burst can never be moved while it is still showing. Each
 * burst has its own explicit start (zero distance) and end, so the trails
 * only move while it plays.
 */
const FIREWORK_CSS = (() => {
  const pos = FIREWORK_BURSTS.map(
    (b) => `${pct(b.at - 0.5)}{left:${b.left}%;top:${b.top}%}`,
  ).join("");
  const rest = "opacity:0;transform:rotate(var(--rot)) translateY(0)";
  const burst = FIREWORK_BURSTS.map(
    (b) =>
      `${pct(b.at)}{${rest};animation-timing-function:cubic-bezier(.1,.7,.3,1)}` +
      `${pct(b.at + 0.15)}{opacity:1}` +
      `${pct(b.at + FIREWORK_LEN * 0.55)}{opacity:1}` +
      `${pct(b.at + FIREWORK_LEN)}{opacity:0;transform:rotate(var(--rot)) translateY(-34px)}` +
      `${pct(b.at + FIREWORK_LEN + 0.05)}{${rest}}`,
  ).join("");
  return (
    `@keyframes vk-season-fw-pos{${pos}}` +
    `@keyframes vk-season-fw-burst{0%{${rest}}${burst}100%{${rest}}}`
  );
})();

/** Santa, his sleigh and two reindeer, facing right. */
const reindeer = (shift: string): string =>
  `<g transform='${shift}' fill='#b98450' stroke='#b98450'>` +
    "<ellipse cx='55' cy='14' rx='6' ry='3.3' stroke='none'/>" +
    "<path d='M59 12L63 8' stroke-width='2.2' fill='none'/>" +
    "<circle cx='64' cy='7.5' r='2.3' stroke='none'/>" +
    "<path d='M51 16l-2 6M54 17l1 5M58 16l2 5M60 15l3 4' stroke-width='1.1' fill='none'/>" +
    "<path d='M64 5.5l-1-4m1 2.2l2-2M66 7l2-3' stroke-width='.8' fill='none'/>" +
    "<circle cx='66.2' cy='8.6' r='1' fill='#e02e2e' stroke='none'/></g>";
const REINDEER_IMAGE = svgImage(
  reindeer("translate(-17 1.5)") + reindeer("translate(0 0)"),
  72,
  30,
);
const SLEIGH_IMAGE = svgImage(
  "<path d='M36 14.5H44M30 15H36' stroke='#e9b949' stroke-width='.8' fill='none'/>" +
    "<path d='M4 8C4 12 6 14 9 14.5L10 22H31Q33 22 33 16V12H10Z' fill='#d9333f'/>" +
    "<path d='M3 25H30Q35 25 35 20' stroke='#e9b949' stroke-width='1.5' fill='none' stroke-linecap='round'/>" +
    "<path d='M13 22V25M27 22V25' stroke='#e9b949' stroke-width='1'/>" +
    "<ellipse cx='20' cy='11' rx='4' ry='3.6' fill='#d9333f' stroke='#fff' stroke-width='.6'/>" +
    "<circle cx='20' cy='6.2' r='2.1' fill='#ffd9b8'/>" +
    "<circle cx='20.6' cy='8' r='1.5' fill='#fff'/>" +
    "<path d='M17.8 5.5Q20 .8 23.6 4Z' fill='#d9333f'/><circle cx='23.8' cy='4.2' r='.9' fill='#fff'/>",
  72,
  30,
);

/**
 * Seasonal decoration layer. Sits above the weather scene (`.vk-bg`, z-index 0,
 * earlier in the DOM) and below `.content` (z-index 1). The card's own
 * `overflow: hidden` clips it, and the radius below matches the scene's, so
 * edge decorations follow the card's rounded corners.
 *
 * Colours come from Home Assistant theme variables so the layer follows light
 * and dark appearance. All motion is CSS and is paused through the card's
 * `data-effects-paused` attribute (see `backgroundStyles`).
 */
export const seasonalStyles = css`
  .vk-season {
    position: absolute;
    inset: 0;
    overflow: hidden;
    border-radius: var(--ha-card-border-radius, 12px);
    pointer-events: none;
    z-index: 0;
    container-type: size;
    /* One swag of the light string; smaller on narrow cards. */
    --vk-tile: 36px;
  }
  @container (max-width: 260px) {
    .vk-season__lights {
      --vk-tile: 26px;
    }
    .vk-season__gold {
      --vk-bw: 17px;
      --vk-bh: 24px;
    }
    /* Keep the middle clear for the balloons on narrow cards. */
    .vk-season__star--inner {
      display: none;
    }
  }

  /* ---- Christmas: string of lights along the top edge ---- */
  .vk-season__lights {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    /* One swag is 36 x 24 units; the glow may overflow (nothing clips it). */
    height: calc(var(--vk-tile) * 0.667);
    --vk-wire: #1c2220;
    --vk-lamp-a: var(--error-color, #e53935);
    --vk-lamp-b: var(--accent-color, #ffa726);
    --vk-lamp-c: var(--success-color, #43a047);
    --vk-lamp-d: var(--primary-color, #29b6f6);
  }
  .vk-season__wire,
  .vk-season__wire i,
  .vk-season__bulbs,
  .vk-season__bulbs i {
    position: absolute;
    inset: 0;
  }
  /* Near-black wire; a faint light edge keeps it visible on dark cards. */
  .vk-season__wire {
    filter: drop-shadow(0 0 1px rgba(255, 255, 255, 0.9));
  }
  .vk-season__wire i {
    background: var(--vk-wire);
    -webkit-mask: ${unsafeCSS(WIRE_MASK)} repeat-x 0 0 / var(--vk-tile) 100%;
    mask: ${unsafeCSS(WIRE_MASK)} repeat-x 0 0 / var(--vk-tile) 100%;
  }
  /*
   * Four layers, one bulb per swag each (every swag has a bulb). The glow is a
   * drop-shadow on the wrapper because a mask would clip it; the wrapper
   * blinks, the child carries the bulb shape.
   */
  .vk-season__bulbs {
    filter: drop-shadow(
      0 0 3px color-mix(in srgb, var(--vk-lamp) 85%, transparent)
    );
    animation: vk-season-blink 4.5s ease-in-out infinite;
  }
  .vk-season__bulbs i {
    background: linear-gradient(
      to bottom,
      color-mix(in srgb, var(--vk-lamp) 55%, #fff),
      var(--vk-lamp) 60%
    );
    -webkit-mask-repeat: repeat-x;
    mask-repeat: repeat-x;
    -webkit-mask-size: calc(var(--vk-tile) * 4) 100%;
    mask-size: calc(var(--vk-tile) * 4) 100%;
  }
  .vk-season__bulbs--a {
    --vk-lamp: var(--vk-lamp-a);
  }
  .vk-season__bulbs--b {
    --vk-lamp: var(--vk-lamp-b);
    animation-delay: -1.1s;
  }
  .vk-season__bulbs--c {
    --vk-lamp: var(--vk-lamp-c);
    animation-delay: -2.2s;
  }
  .vk-season__bulbs--d {
    --vk-lamp: var(--vk-lamp-d);
    animation-delay: -3.4s;
  }
  .vk-season__bulbs--a i {
    -webkit-mask-image: ${unsafeCSS(bulbMask(0))};
    mask-image: ${unsafeCSS(bulbMask(0))};
  }
  .vk-season__bulbs--b i {
    -webkit-mask-image: ${unsafeCSS(bulbMask(1))};
    mask-image: ${unsafeCSS(bulbMask(1))};
  }
  .vk-season__bulbs--c i {
    -webkit-mask-image: ${unsafeCSS(bulbMask(2))};
    mask-image: ${unsafeCSS(bulbMask(2))};
  }
  .vk-season__bulbs--d i {
    -webkit-mask-image: ${unsafeCSS(bulbMask(3))};
    mask-image: ${unsafeCSS(bulbMask(3))};
  }
  @keyframes vk-season-blink {
    0%,
    100% {
      opacity: 0.55;
    }
    50% {
      opacity: 1;
    }
  }

  /* ---- Christmas: snow drift along the bottom edge (only while snowing) ---- */
  .vk-season__drift {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 16px;
    filter: drop-shadow(0 -1px 1px rgba(90, 120, 170, 0.5));
  }
  .vk-season__drift-back,
  .vk-season__drift-front {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    background-repeat: repeat-x;
  }
  .vk-season__drift-back {
    height: 14px;
    background-image: radial-gradient(
      ellipse 45px 14px at 45px 100%,
      #cfdff1 0 96%,
      transparent 100%
    );
    background-size: 90px 100%;
  }
  .vk-season__drift-front {
    height: 10px;
    opacity: 0.95;
    background-image: radial-gradient(
      ellipse 30px 10px at 30px 100%,
      #fff 0 96%,
      transparent 100%
    );
    background-size: 60px 100%;
    background-position: 22px 0;
  }

  /* ---- New Year: thin gold line with a few hanging stars ---- */
  .vk-season__gold {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 28px;
    --vk-gold: #d9a920;
    --vk-gold-light: #f4de85;
  }
  .vk-season__gold-line {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 2px;
    background: linear-gradient(
      90deg,
      var(--vk-gold),
      var(--vk-gold-light) 50%,
      var(--vk-gold)
    );
    box-shadow: 0 0 6px color-mix(in srgb, var(--vk-gold) 55%, transparent);
  }
  /* A star on a thin string, hanging from the line. */
  .vk-season__star {
    position: absolute;
    top: 2px;
    width: 1px;
    height: var(--vk-h);
    background: color-mix(in srgb, var(--vk-gold) 70%, transparent);
  }
  .vk-season__star::after {
    content: "";
    position: absolute;
    left: 50%;
    top: 100%;
    width: var(--vk-s);
    height: var(--vk-s);
    transform: translate(-50%, -10%);
    background: linear-gradient(160deg, var(--vk-gold-light), var(--vk-gold));
    clip-path: polygon(
      50% 0%,
      61% 35%,
      98% 35%,
      68% 57%,
      79% 91%,
      50% 70%,
      21% 91%,
      32% 57%,
      2% 35%,
      39% 35%
    );
    animation: vk-season-twinkle 3.2s ease-in-out infinite;
    animation-delay: inherit;
  }
  @keyframes vk-season-twinkle {
    0%,
    100% {
      opacity: 1;
    }
    50% {
      opacity: 0.55;
    }
  }

  /*
   * ---- New Year: year balloons ----
   * Four close-set number balloons (one digit each), floating against the gold line at
   * the centre of the card where there is little content. Gold, black and silver.
   */
  .vk-season__gold {
    --vk-bw: 21px;
    --vk-bh: 30px;
  }
  .vk-season__balloons {
    position: absolute;
    top: 2px;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    gap: 2px;
    align-items: flex-start;
  }
  .vk-season__balloon {
    position: relative;
    margin-top: var(--vk-h);
    width: var(--vk-bw);
    /* Swing from where the string is tied to the line. */
    transform-origin: 50% calc(var(--vk-h) * -1);
    animation: vk-season-bob 5.5s ease-in-out infinite;
  }
  /*
   * Number-shaped foil balloon: the digit itself is the balloon. A gradient
   * fill clipped to the glyph, a thick edge in the darker tone, and a shadow.
   */
  .vk-season__balloon-body {
    display: block;
    height: var(--vk-bh);
    font: 900 var(--vk-bh) / 0.92 "Arial Rounded MT Bold", "Nunito", system-ui,
      sans-serif;
    text-align: center;
    letter-spacing: 0;
    background: var(--vk-fill);
    -webkit-background-clip: text;
    background-clip: text;
    -webkit-text-fill-color: transparent;
    color: transparent;
    -webkit-text-stroke: 1px var(--vk-edge);
    paint-order: stroke fill;
    filter: drop-shadow(0 1px 1.5px rgba(0, 0, 0, 0.45));
  }
  /* A string from the gold line down to each balloon. */
  .vk-season__balloon::before {
    content: "";
    position: absolute;
    top: calc(var(--vk-h) * -1);
    left: 50%;
    width: 1px;
    height: var(--vk-h);
    background: color-mix(in srgb, var(--vk-gold) 80%, transparent);
  }
  .vk-season__balloon--gold {
    --vk-fill: linear-gradient(150deg, var(--vk-gold-light), var(--vk-gold));
    --vk-edge: #b88a10;
  }
  .vk-season__balloon--black {
    --vk-fill: linear-gradient(150deg, #4a4a52, #101014);
    --vk-edge: #d9a920;
  }
  .vk-season__balloon--silver {
    --vk-fill: linear-gradient(150deg, #f4f6f9, #a9b0ba);
    --vk-edge: #8a929d;
  }
  .vk-season__balloon:nth-child(2) {
    animation-delay: -1.4s;
  }
  .vk-season__balloon:nth-child(3) {
    animation-delay: -2.8s;
  }
  .vk-season__balloon:nth-child(4) {
    animation-delay: -4.1s;
  }
  @keyframes vk-season-bob {
    0%,
    100% {
      transform: rotate(-2deg);
    }
    50% {
      transform: rotate(2deg);
    }
  }

  /*
   * ---- New Year: occasional fireworks ----
   * One burst of 14 soft trails, moved between six positions on a 120 s loop,
   * at uneven gaps (about 12 to 22 seconds), each lasting under 2 seconds, so only one is ever visible.
   * Positions sit in the middle and right of the card, away from the main
   * text on the left. Each card starts at a random offset so several cards
   * do not fire in sync.
   */
  .vk-season__fireworks {
    position: absolute;
    width: 0;
    height: 0;
    left: 52%;
    top: 26%;
    animation: vk-season-fw-pos 120s step-end infinite;
  }
  ${unsafeCSS(FIREWORK_CSS)}
  .vk-season__spark {
    position: absolute;
    left: -1px;
    top: -3px;
    width: 2px;
    height: 8px;
    border-radius: 2px;
    opacity: 0;
    background: linear-gradient(
      to bottom,
      var(--vk-spark, var(--vk-gold, #d9a920)),
      transparent
    );
    transform: rotate(var(--rot)) translateY(0);
    animation: vk-season-fw-burst 120s linear infinite;
  }
  .vk-season__spark:nth-child(3n + 1) {
    --vk-spark: #f4de85;
  }
  .vk-season__spark:nth-child(3n + 2) {
    --vk-spark: var(--primary-color, #03a9f4);
  }
  .vk-season__spark:nth-child(3n) {
    --vk-spark: var(--accent-color, #ff9800);
  }

  /*
   * ---- Christmas: Santa's sleigh ----
   * Crosses the sky left to right in about 10 s, twice per 150 s loop at
   * uneven gaps and at a different height each time. Several nested layers
   * each carry one motion so they can use their own timing:
   *   .santa          flies across (eased, so it speeds up mid-sky), fades
   *   .santa-depth    far -> near -> far (smaller at the edges)
   *   .santa-path     gentle wave; the tilt follows the slope of the wave
   *   .reindeer       leaps; .sleigh swings behind it on the reins
   */
  .vk-season-front {
    position: absolute;
    inset: 0;
    overflow: hidden;
    border-radius: var(--ha-card-border-radius, 12px);
    pointer-events: none;
    z-index: 2;
  }
  .vk-season__santa {
    position: absolute;
    top: 22%;
    left: -80px;
    width: 72px;
    height: 30px;
    opacity: 0;
    animation: vk-season-santa-x 150s linear infinite;
  }
  .vk-season__santa-depth,
  .vk-season__santa-path,
  .vk-season__reindeer,
  .vk-season__sleigh,
  .vk-season__santa-trail {
    position: absolute;
    inset: 0;
    display: block;
  }
  .vk-season__santa-depth {
    transform-origin: 50% 50%;
    animation: vk-season-santa-depth 150s linear infinite;
  }
  .vk-season__santa-path {
    filter: drop-shadow(0 0 3px rgba(255, 236, 170, 0.75));
    animation: vk-season-santa-wave 10s ease-in-out infinite;
  }
  .vk-season__reindeer {
    background: ${unsafeCSS(REINDEER_IMAGE)} center / contain no-repeat;
    transform-origin: 80% 60%;
    animation: vk-season-santa-leap 1.4s ease-in-out infinite;
  }
  .vk-season__sleigh {
    background: ${unsafeCSS(SLEIGH_IMAGE)} center / contain no-repeat;
    transform-origin: 60% 50%;
    animation: vk-season-santa-swing 1.4s ease-in-out -0.4s infinite;
  }
  /* Two faint gold sparks left behind the sleigh. */
  .vk-season__santa-trail {
    inset: 10px auto 6px auto;
    right: 100%;
    left: auto;
    width: 28px;
    transform: translateX(8px);
    background:
      radial-gradient(circle, #fff3b0 0 .7px, transparent 1.2px) 20px 8px / 9px 9px,
      radial-gradient(circle, #ffd45e 0 .6px, transparent 1.1px) 6px 3px / 10px 10px;
    -webkit-mask-image: linear-gradient(to left, #000, transparent);
    mask-image: linear-gradient(to left, #000, transparent);
    opacity: 0.55;
    animation: vk-season-santa-twinkle 0.9s ease-in-out infinite alternate;
  }
  @keyframes vk-season-santa-x {
    0%,
    4% {
      left: -80px;
      top: 22%;
      opacity: 0;
      animation-timing-function: cubic-bezier(0.3, 0.1, 0.7, 0.9);
    }
    5.5% {
      opacity: 1;
    }
    9.5% {
      opacity: 1;
    }
    10.5% {
      left: 100%;
      opacity: 0;
    }
    10.51%,
    62% {
      left: -80px;
      top: 40%;
      opacity: 0;
      animation-timing-function: cubic-bezier(0.3, 0.1, 0.7, 0.9);
    }
    63.5% {
      opacity: 1;
    }
    67.5% {
      opacity: 1;
    }
    68.5% {
      left: 100%;
      opacity: 0;
    }
    68.51%,
    100% {
      left: -80px;
      top: 22%;
      opacity: 0;
    }
  }
  @keyframes vk-season-santa-depth {
    0%,
    4% {
      transform: scale(0.6);
    }
    7.25% {
      transform: scale(1);
    }
    10.5%,
    62% {
      transform: scale(0.6);
    }
    65.25% {
      transform: scale(1);
    }
    68.5%,
    100% {
      transform: scale(0.6);
    }
  }
  /* One slow wave per pass; nose up while climbing, nose down while diving. */
  @keyframes vk-season-santa-wave {
    0%,
    100% {
      transform: translateY(0) rotate(-2deg);
    }
    25% {
      transform: translateY(-2.5px) rotate(0deg);
    }
    50% {
      transform: translateY(0) rotate(2deg);
    }
    75% {
      transform: translateY(2.5px) rotate(0deg);
    }
  }
  @keyframes vk-season-santa-leap {
    0%,
    100% {
      transform: translateY(0.5px) rotate(1deg);
    }
    50% {
      transform: translateY(-0.8px) rotate(-1.5deg);
    }
  }
  @keyframes vk-season-santa-swing {
    0%,
    100% {
      transform: rotate(-1.2deg);
    }
    50% {
      transform: rotate(1.2deg);
    }
  }
  @keyframes vk-season-santa-twinkle {
    from {
      opacity: 0.2;
    }
    to {
      opacity: 0.6;
    }
  }

  /* ---- Main-icon decorations ---- */
  .main-icon-wrap {
    position: relative;
    display: flex;
    flex-shrink: 0;
  }

  /*
   * Reduced motion: decorations stay as still images. The lights stay lit and
   * stop blinking; effects and twinkles do not run. The seasonal layer is
   * deliberately independent of the card's weather-animation
   * settings: only this OS preference stops it.
   */
  @media (prefers-reduced-motion: reduce) {
    .vk-season *,
    .vk-season *::before,
    .vk-season *::after,
    .season-sparkle,
    .season-sparkle::before,
    .season-sparkle::after {
      animation: none !important;
    }
    .vk-season__bulbs {
      opacity: 0.95;
    }
    .vk-season__fireworks,
    .vk-season-front {
      display: none !important;
    }
  }

  /* New Year: a small four-point twinkle at the corner of the moon icon. */
  .season-sparkle {
    position: absolute;
    top: 6%;
    right: 4%;
    left: auto;
    width: 22%;
    aspect-ratio: 1;
    pointer-events: none;
    background: linear-gradient(135deg, #fff6c9, #f0c940);
    clip-path: polygon(
      50% 0%,
      61% 39%,
      100% 50%,
      61% 61%,
      50% 100%,
      39% 61%,
      0% 50%,
      39% 39%
    );
    animation: vk-season-sparkle 2.6s ease-in-out infinite;
  }
  /* On the lit side of the moon. */
  .season-sparkle--left {
    left: 4%;
    right: auto;
  }
  @keyframes vk-season-sparkle {
    0%,
    100% {
      opacity: 1;
      transform: scale(1) rotate(0deg);
    }
    50% {
      opacity: 0.6;
      transform: scale(0.8) rotate(12deg);
    }
  }
`;
