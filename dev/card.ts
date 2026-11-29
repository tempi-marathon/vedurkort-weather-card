export {};
// A single card with fake Home Assistant data and a fixed date, driven by
// query parameters (see grid.ts). Dev-only.
const q = new URLSearchParams(location.search);
const at = Number(q.get("at")) || Date.now();
const RealDate = Date;
const offset = at - RealDate.now();

// The card reads the clock for the season and the moon phase: freeze the date.
class FixedDate extends RealDate {
  constructor(...args: unknown[]) {
    if (args.length === 0) super(RealDate.now() + offset);
    else super(...(args as [number]));
  }
  static override now(): number {
    return RealDate.now() + offset;
  }
}
(globalThis as unknown as { Date: unknown }).Date = FixedDate;

document.documentElement.classList.add(q.get("appearance") === "light" ? "light" : "dark");

// Minimal stand-in for Home Assistant's <ha-card>.
class HaCard extends HTMLElement {
  constructor() {
    super();
    const root = this.attachShadow({ mode: "open" });
    root.innerHTML = `<style>:host{display:block;position:relative;overflow:hidden;
      background:var(--ha-card-background,var(--card-background-color,#fff));
      color:var(--primary-text-color);border-radius:var(--ha-card-border-radius,12px);
      box-shadow:0 1px 3px rgba(0,0,0,.3)}</style><slot></slot>`;
  }
}
customElements.define("ha-card", HaCard);

// Browsers report a background or embedded tab as hidden, and the card then
// pauses its effects. The preview always wants them running.
Object.defineProperty(document, "visibilityState", { get: () => "visible" });
Object.defineProperty(document, "hidden", { get: () => false });
await import("../src/main");
const { fireworkTiming } = await import("../src/seasonal/fireworks");

const night = q.get("night") === "1" || q.get("state") === "clear-night";
const hass = {
  language: "en",
  locale: { language: "en" },
  config: { unit_system: { temperature: "°C", length: "km" } },
  states: {
    "weather.home": {
      entity_id: "weather.home",
      state: q.get("state") ?? "clear-night",
      attributes: {
        temperature: 1,
        humidity: 90,
        wind_speed: 20,
        wind_gust_speed: 32,
        wind_bearing: 220,
        pressure: 1012,
        uv_index: 4,
        friendly_name: "Home",
      },
    },
    "sun.sun": {
      entity_id: "sun.sun",
      state: night ? "below_horizon" : "above_horizon",
      attributes: {},
    },
  },
  entities: {},
  devices: {},
  connection: { subscribeMessage: async () => () => undefined },
  callWS: async () => ({}),
};

const card = document.createElement("skyline-weather-card") as HTMLElement & {
  hass: unknown;
  setConfig(c: Record<string, unknown>): void;
};
card.style.display = "block";
card.style.width = `${Number(q.get("width")) || 420}px`;
// ?zoom=3 magnifies the card to inspect small details.
document.body.style.zoom = q.get("zoom") ?? "1";
card.hass = hass;
card.setConfig({
  entity: "weather.home",
  seasonal_theme: q.get("theme") ?? "christmas",
  seasonal_effects: q.get("effects") !== "0",
  // ?bg=animated|static|off, ?anim=0 for static icons, ?chips=1 for fake chips.
  background: q.get("bg") ?? "off",
  animated_icons: q.get("anim") !== "0",
  ...(q.get("chips") === "1"
    ? {
        show_humidity: true,
        show_wind: true,
        show_pressure: true,
        show_uv_index: true,
        show_sun: true,
        show_moon: true,
      }
    : {}),
});
// ?soon=1 brings the first fireworks show and Santa's first pass forward, so
// they can be seen without waiting.
if (q.get("soon") === "1") {
  fireworkTiming.firstMs = [1000, 2000];
  Object.assign(card, { _santaOffsetS: 3 });
}
// ?freeze=1 shows a still of Santa mid-flight and a firework volley mid-burst
// (for screenshots): it starts them right away and pauses all motion shortly after.
if (q.get("freeze") === "1") {
  fireworkTiming.firstMs = [1000, 1000];
  fireworkTiming.gapMs = [700, 700];
  // ?santa=<seconds> picks the point in the 150 s loop (6 to 15.75 s is the first pass).
  Object.assign(card, { _santaOffsetS: Number(q.get("santa")) || 9.5 });
  setTimeout(() => {
    const style = document.createElement("style");
    style.textContent = "*,*::before,*::after{animation-play-state:paused!important}";
    card.shadowRoot!.append(style);
    // ?santaleft=<px> pins the sleigh at that distance from the left of the hero row.
    const pin = q.get("santaleft");
    const sa = card.shadowRoot!.querySelector(".vk-season__santa") as HTMLElement | null;
    if (pin !== null && sa) {
      sa.style.cssText += `;animation:none;opacity:1;left:${Number(pin)}px`;
      const depth = sa.querySelector(".vk-season__santa-depth") as HTMLElement | null;
      if (depth) depth.style.animation = "none";
    }
    // Pausing CSS does not stop the element's own timers, which clear the bursts.
    const fw = card.shadowRoot!.querySelector("vk-season-fireworks") as unknown as
      | { _timer?: number; _clearTimer?: number }
      | null;
    if (fw) {
      clearTimeout(fw._timer);
      clearTimeout(fw._clearTimer);
    }
  }, 2300);
}
document.getElementById("host")!.append(card);
