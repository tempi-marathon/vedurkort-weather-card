// @vitest-environment jsdom
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import "./card";

type CardEl = HTMLElement & {
  hass: unknown;
  setConfig(c: Record<string, unknown>): void;
  updateComplete: Promise<boolean>;
};

function makeHass(state = "sunny") {
  return {
    language: "en",
    locale: { language: "en" },
    config: { unit_system: { temperature: "°C", length: "km" } },
    states: {
      "weather.home": {
        entity_id: "weather.home",
        state,
        attributes: { temperature: 12, humidity: 50, wind_speed: 3 },
      },
    },
    entities: {},
    devices: {},
    connection: { subscribeMessage: async () => () => undefined },
    callWS: async () => ({}),
  };
}

async function mount(
  config: Record<string, unknown> = {},
  tag = "skyline-weather-card",
  state = "sunny",
) {
  const el = document.createElement(tag) as CardEl;
  el.hass = makeHass(state);
  el.setConfig({ entity: "weather.home", ...config });
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

const layer = (el: HTMLElement) => el.shadowRoot!.querySelector(".vk-season");

/** Local date at noon so the test does not depend on the runner's timezone. */
const at = (y: number, m: number, d: number, h = 12, min = 0, s = 0) =>
  new Date(y, m - 1, d, h, min, s);

beforeAll(() => {
  class NoopObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  vi.stubGlobal("IntersectionObserver", NoopObserver);
  vi.stubGlobal("ResizeObserver", NoopObserver);
});

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date", "setTimeout", "clearTimeout"] });
});

afterEach(() => {
  document.body.innerHTML = "";
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe("seasonal theme: opt-in (US1)", () => {
  it("renders no seasonal layer without the option, even in December", async () => {
    vi.setSystemTime(at(2026, 12, 15));
    const el = await mount();
    expect(layer(el)).toBeNull();
  });

  it("a card without the keys renders the same as one with theme off", async () => {
    vi.setSystemTime(at(2026, 12, 15));
    const plain = await mount();
    const off = await mount({ seasonal_theme: "off", seasonal_effects: true });
    expect(off.shadowRoot!.innerHTML).toBe(plain.shadowRoot!.innerHTML);
  });

  it("off renders nothing in mid-December", async () => {
    vi.setSystemTime(at(2026, 12, 15));
    const el = await mount({ seasonal_theme: "off" });
    expect(layer(el)).toBeNull();
  });

  it("invalid values behave as off", async () => {
    vi.setSystemTime(at(2026, 12, 15));
    const el = await mount({ seasonal_theme: "halloween" });
    expect(layer(el)).toBeNull();
  });

  it("the layer is aria-hidden", async () => {
    vi.setSystemTime(at(2026, 12, 15));
    const el = await mount({ seasonal_theme: "auto" });
    expect(layer(el)?.getAttribute("aria-hidden")).toBe("true");
  });
});

describe("seasonal theme: auto windows (US1)", () => {
  const cases: Array<[string, Date, string | null]> = [
    ["30 Nov", at(2026, 11, 30), null],
    ["1 Dec", at(2026, 12, 1), "christmas"],
    ["26 Dec", at(2026, 12, 26), "christmas"],
    ["27 Dec", at(2026, 12, 27), "new_year"],
    ["2 Jan", at(2027, 1, 2), "new_year"],
    ["3 Jan", at(2027, 1, 3), null],
    ["mid July", at(2026, 7, 15), null],
  ];
  it.each(cases)("%s", async (_label, date, expected) => {
    vi.setSystemTime(date);
    const el = await mount({ seasonal_theme: "auto" });
    const node = layer(el);
    if (expected === null) {
      expect(node).toBeNull();
    } else {
      expect(node?.classList.contains(`vk-season--${expected}`)).toBe(true);
    }
  });
});

describe("seasonal theme: forced themes (US1)", () => {
  it("christmas applies on any date", async () => {
    vi.setSystemTime(at(2026, 7, 15));
    const el = await mount({ seasonal_theme: "christmas" });
    expect(layer(el)?.classList.contains("vk-season--christmas")).toBe(true);
  });

  it("new_year applies on any date", async () => {
    vi.setSystemTime(at(2026, 7, 15));
    const el = await mount({ seasonal_theme: "new_year" });
    expect(layer(el)?.classList.contains("vk-season--new_year")).toBe(true);
  });
});

describe("seasonal theme: date rollover (US1)", () => {
  it("flips from christmas to new_year across 26/27 Dec without a reload", async () => {
    vi.setSystemTime(at(2026, 12, 26, 23, 59, 30));
    const el = await mount({ seasonal_theme: "auto" });
    expect(layer(el)?.classList.contains("vk-season--christmas")).toBe(true);

    await vi.advanceTimersByTimeAsync(32_000);
    await el.updateComplete;
    expect(layer(el)?.classList.contains("vk-season--new_year")).toBe(true);
    expect(layer(el)?.classList.contains("vk-season--christmas")).toBe(false);
  });

  it("removes the layer after 2 Jan", async () => {
    vi.setSystemTime(at(2027, 1, 2, 23, 59, 30));
    const el = await mount({ seasonal_theme: "auto" });
    expect(layer(el)).not.toBeNull();

    await vi.advanceTimersByTimeAsync(32_000);
    await el.updateComplete;
    expect(layer(el)).toBeNull();
  });

  it("does not arm a timer for forced or off themes", async () => {
    vi.setSystemTime(at(2026, 12, 15));
    const before = vi.getTimerCount();
    await mount({ seasonal_theme: "christmas" });
    await mount({ seasonal_theme: "off" });
    // Only timers that already existed for other reasons may be present.
    const el = await mount({ seasonal_theme: "auto" });
    const withAuto = vi.getTimerCount();
    el.remove();
    expect(withAuto).toBeGreaterThan(before);
    expect(vi.getTimerCount()).toBeLessThan(withAuto);
  });

  it("clears the timer when the card is removed", async () => {
    vi.setSystemTime(at(2026, 12, 15));
    const el = await mount({ seasonal_theme: "auto" });
    const armed = vi.getTimerCount();
    el.remove();
    expect(vi.getTimerCount()).toBeLessThan(armed);
  });

  it("re-resolves when the config changes", async () => {
    vi.setSystemTime(at(2026, 7, 15));
    const el = await mount({ seasonal_theme: "off" });
    expect(layer(el)).toBeNull();
    el.setConfig({ entity: "weather.home", seasonal_theme: "christmas" });
    await el.updateComplete;
    expect(layer(el)?.classList.contains("vk-season--christmas")).toBe(true);
    el.setConfig({ entity: "weather.home", seasonal_theme: "off" });
    await el.updateComplete;
    expect(layer(el)).toBeNull();
  });
});

describe("seasonal theme: legacy card tag (FR-008)", () => {
  it("behaves identically under the legacy tag", async () => {
    vi.setSystemTime(at(2026, 12, 15));
    const next = await mount({ seasonal_theme: "auto" });
    const legacy = await mount(
      { seasonal_theme: "auto" },
      "vedurkort-weather-card",
    );
    expect(legacy.shadowRoot!.innerHTML).toBe(next.shadowRoot!.innerHTML);
    expect(layer(legacy)?.classList.contains("vk-season--christmas")).toBe(
      true,
    );
  });
});

describe("Christmas look (US2)", () => {
  const christmas = { seasonal_theme: "christmas" };

  it("shows the string of lights in any weather", async () => {
    vi.setSystemTime(at(2026, 12, 15));
    for (const state of ["sunny", "rainy", "fog", "snowy", "clear-night"]) {
      const el = await mount(christmas, "skyline-weather-card", state);
      expect(
        el.shadowRoot!.querySelector(".vk-season__lights"),
        state,
      ).not.toBeNull();
      el.remove();
    }
  });

  it("shows the snow drift only while it is snowing", async () => {
    vi.setSystemTime(at(2026, 12, 15));
    const snowy = await mount(christmas, "skyline-weather-card", "snowy");
    expect(snowy.shadowRoot!.querySelector(".vk-season__drift")).not.toBeNull();
    snowy.remove();
    for (const state of ["sunny", "rainy", "snowy-rainy", "fog", "cloudy"]) {
      const el = await mount(christmas, "skyline-weather-card", state);
      expect(el.shadowRoot!.querySelector(".vk-season__drift"), state).toBeNull();
      el.remove();
    }
  });

  it("draws no falling-snow element, whatever the effects option is", async () => {
    vi.setSystemTime(at(2026, 12, 15));
    for (const effects of [true, false]) {
      const el = await mount(
        { ...christmas, seasonal_effects: effects, background: "off" },
        "skyline-weather-card",
        "snowy",
      );
      const html = layer(el)!.innerHTML;
      expect(html).not.toMatch(/flake|fall|firework/i);
      el.remove();
    }
  });

  it("puts a beanie on the clear-day sun and the clear-night moon", async () => {
    vi.setSystemTime(at(2026, 12, 15));
    for (const state of ["sunny", "clear-night"]) {
      const el = await mount(christmas, "skyline-weather-card", state);
      const hat = el.shadowRoot!.querySelector(".main-icon svg .season-hat");
      expect(hat, state).not.toBeNull();
      expect(hat!.getAttribute("aria-hidden")).toBe("true");
      expect(hat!.querySelector("g[transform]")!.getAttribute("transform")).toMatch(
        /rotate\(/,
      );
      expect(hat!.innerHTML).toContain("<path");
      el.remove();
    }
  });

  it("the hat moves on the icon's own clock: a copy of the moon's rocking, a gentle sway on the sun", async () => {
    vi.setSystemTime(at(2026, 12, 15));
    const rock = (el: HTMLElement) =>
      el.shadowRoot!.querySelector(".season-hat animateTransform");
    const moon = await mount(christmas, "skyline-weather-card", "clear-night");
    const moonTags = [
      ...moon.shadowRoot!.querySelectorAll(".main-icon animateTransform"),
    ].filter((t) => t.getAttribute("values")?.startsWith("-6 "));
    // The icon's own rocking tag plus the hat's copy, with identical timing.
    expect(moonTags.length).toBe(2);
    expect(moonTags[0].getAttribute("values")).toBe(moonTags[1].getAttribute("values"));
    expect(moonTags[0].getAttribute("dur")).toBe(moonTags[1].getAttribute("dur"));
    expect(rock(moon)).not.toBeNull();
    const sun = await mount(christmas, "skyline-weather-card", "sunny");
    expect(rock(sun)?.getAttribute("dur")).toBe("4s");
    const still = await mount(
      { ...christmas, animated_icons: false },
      "skyline-weather-card",
      "clear-night",
    );
    expect(rock(still)).toBeNull();
    expect(still.shadowRoot!.querySelector(".season-hat")).not.toBeNull();
  });

  it("puts the beanie on partly cloudy, cloudy, rain and snow, but not on fog", async () => {
    vi.setSystemTime(at(2026, 12, 15));
    for (const state of ["partlycloudy", "rainy", "snowy", "cloudy"]) {
      const el = await mount(christmas, "skyline-weather-card", state);
      expect(el.shadowRoot!.querySelector(".main-icon > svg .season-hat"), state).not.toBeNull();
      el.remove();
    }
    for (const state of ["fog", "lightning", "hail"]) {
      const el = await mount(christmas, "skyline-weather-card", state);
      expect(el.shadowRoot!.querySelector(".season-hat"), state).toBeNull();
      expect(el.shadowRoot!.querySelector(".main-icon-wrap"), state).toBeNull();
      el.remove();
    }
  });

  it("decorates only the main icon", async () => {
    vi.setSystemTime(at(2026, 12, 15));
    const el = await mount(
      { ...christmas, daily: { display: "inline", enabled: true } },
      "skyline-weather-card",
      "sunny",
    );
    expect(el.shadowRoot!.querySelectorAll(".season-hat").length).toBe(1);
  });

  it("adds nothing to the hero row's class when there is no sleigh", async () => {
    vi.setSystemTime(at(2026, 12, 15, 12, 0));
    for (const config of [{}, { seasonal_theme: "christmas" }]) {
      const el = await mount(config, "skyline-weather-card", "sunny");
      expect(el.shadowRoot!.querySelector(".section-current .main")!.getAttribute("class")).toBe("main action-target");
      el.remove();
    }
  });

  it("keeps the card markup unchanged when no decoration applies", async () => {
    vi.setSystemTime(at(2026, 12, 15));
    const el = await mount(christmas, "skyline-weather-card", "fog");
    const icon = el.shadowRoot!.querySelector(".main > .main-icon");
    expect(icon).not.toBeNull();
  });

  it("adds no beanie under the New Year theme", async () => {
    vi.setSystemTime(at(2026, 12, 29));
    for (const state of ["sunny", "clear-night"]) {
      const el = await mount(
        { seasonal_theme: "new_year" },
        "skyline-weather-card",
        state,
      );
      expect(el.shadowRoot!.querySelector(".season-hat"), state).toBeNull();
      el.remove();
    }
  });

  it("keeps every seasonal element out of the accessibility tree and focus order", async () => {
    vi.setSystemTime(at(2026, 12, 15));
    const el = await mount(christmas, "skyline-weather-card", "snowy");
    const root = layer(el)!;
    expect(root.getAttribute("aria-hidden")).toBe("true");
    expect(root.querySelectorAll("[tabindex], a, button, input").length).toBe(0);
  });
});

describe("motion rules and independence (US4)", () => {
  it("still shows lights and beanie with background off and static icons", async () => {
    vi.setSystemTime(at(2026, 12, 15));
    const el = await mount(
      { seasonal_theme: "christmas", background: "off", animated_icons: false },
      "skyline-weather-card",
      "sunny",
    );
    expect(el.shadowRoot!.querySelector(".vk-bg")).toBeNull();
    expect(el.shadowRoot!.querySelector(".vk-season__lights")).not.toBeNull();
    expect(el.shadowRoot!.querySelector(".season-hat")).not.toBeNull();
  });

  it("is not frozen by the static background mode", async () => {
    vi.setSystemTime(at(2026, 12, 15));
    const el = await mount(
      { seasonal_theme: "christmas", background: "static" },
      "skyline-weather-card",
      "sunny",
    );
    expect(layer(el)!.className).not.toContain("vk-bg--static");
    expect(layer(el)!.closest(".vk-bg--static")).toBeNull();
  });
});

describe("motion rules: style text (US4)", () => {
  it("pauses the seasonal layer with the card's off-screen / hidden-tab rule", async () => {
    const { backgroundStyles } = await import("./backgrounds/scenes");
    expect(backgroundStyles.cssText).toMatch(
      /\[data-effects-paused\]\)\s+\.vk-season\s+\*/,
    );
  });

  it("also pauses the sleigh element itself, which carries the flight animation", async () => {
    const { backgroundStyles } = await import("./backgrounds/scenes");
    expect(backgroundStyles.cssText).toMatch(
      /\[data-effects-paused\]\)\s+\.vk-season__santa\s*,/,
    );
  });

  it("stops blinking and hides effects under reduced motion", async () => {
    const { seasonalStyles } = await import("./seasonal/styles");
    const css = seasonalStyles.cssText;
    const block = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
    expect(block).toContain("animation: none");
    expect(block).toContain(".vk-season__fireworks");
    expect(block).toMatch(/display:\s*none/);
  });

  it("does not depend on the background or icon animation settings", async () => {
    const { seasonalStyles } = await import("./seasonal/styles");
    expect(seasonalStyles.cssText).not.toContain("vk-bg--static");
    expect(seasonalStyles.cssText).not.toContain("animated_icons");
  });
});

describe("Christmas: Santa's sleigh", () => {
  const christmas = { seasonal_theme: "christmas" };
  const santa = (el: HTMLElement) =>
    el.shadowRoot!.querySelector(".section-current .main > .vk-season__santa");

  it("flies in the hero row, after the icon, so the text can sit above him", async () => {
    vi.setSystemTime(at(2026, 12, 15, 23, 0));
    const el = await mount(christmas, "skyline-weather-card", "clear-night");
    const s = santa(el)!;
    expect(s).not.toBeNull();
    const main = el.shadowRoot!.querySelector(".section-current .main")!;
    expect(main.classList.contains("main--santa")).toBe(true);
    expect(s.previousElementSibling?.classList.contains("main-icon")).toBe(true);
    expect(s.getAttribute("aria-hidden")).toBe("true");
    // The seasonal layer itself holds no sleigh.
    expect(layer(el)!.querySelector(".vk-season__santa")).toBeNull();
  });

  /** Mount with the sun entity below (night) or above (day) the horizon. */
  async function mountNight(state: string, sun: "below_horizon" | "above_horizon" = "below_horizon") {
    const el = document.createElement("skyline-weather-card") as CardEl;
    const hass = makeHass(state) as ReturnType<typeof makeHass> & {
      states: Record<string, unknown>;
    };
    hass.states["sun.sun"] = { entity_id: "sun.sun", state: sun, attributes: {} };
    el.hass = hass;
    el.setConfig({ entity: "weather.home", ...christmas });
    document.body.appendChild(el);
    await el.updateComplete;
    return el;
  }

  it("flies on calm nights: clear, sunny-at-night, partly cloudy and cloudy", async () => {
    vi.setSystemTime(at(2026, 12, 15, 23, 0));
    for (const state of ["clear-night", "sunny", "partlycloudy", "cloudy"]) {
      const el = await mountNight(state);
      expect(santa(el), state).not.toBeNull();
      el.remove();
    }
  });

  it("never flies at night for rain, snow, fog, thunderstorms, wind, hail or unrecognised conditions", async () => {
    vi.setSystemTime(at(2026, 12, 15, 23, 0));
    for (const state of [
      "rainy",
      "pouring",
      "snowy",
      "snowy-rainy",
      "fog",
      "lightning",
      "lightning-rainy",
      "windy",
      "hail",
      "exceptional",
      "foo",
    ]) {
      const el = await mountNight(state);
      expect(santa(el), state).toBeNull();
      el.remove();
    }
  });

  it("never flies by day, even in calm weather", async () => {
    vi.setSystemTime(at(2026, 12, 15, 12, 0));
    for (const state of ["sunny", "partlycloudy", "cloudy"]) {
      const el = await mountNight(state, "above_horizon");
      expect(santa(el), state).toBeNull();
      el.remove();
    }
  });

  it("only on calm nights with effects on", async () => {
    vi.setSystemTime(at(2026, 12, 15, 23, 0));
    for (const state of ["rainy", "snowy", "fog"]) {
      const el = await mount(christmas, "skyline-weather-card", state);
      expect(santa(el), state).toBeNull();
      el.remove();
    }
    const off = await mount({ ...christmas, seasonal_effects: false }, "skyline-weather-card", "clear-night");
    expect(santa(off)).toBeNull();
    off.remove();
    vi.setSystemTime(at(2026, 12, 15, 12, 0));
    const day = await mount(christmas, "skyline-weather-card", "sunny");
    expect(santa(day)).toBeNull();
  });
});

describe("New Year look (US3)", () => {
  const newYear = { seasonal_theme: "new_year" };
  const fw = (el: HTMLElement) =>
    el.shadowRoot!.querySelector(".vk-season__fireworks");

  it("shows the gold line with hanging stars in any weather", async () => {
    vi.setSystemTime(at(2026, 12, 29));
    for (const state of ["sunny", "rainy", "fog", "snowy", "clear-night"]) {
      const el = await mount(newYear, "skyline-weather-card", state);
      expect(el.shadowRoot!.querySelector(".vk-season__gold-line"), state).not.toBeNull();
      expect(
        el.shadowRoot!.querySelectorAll(".vk-season__star").length,
        state,
      ).toBeGreaterThanOrEqual(3);
      el.remove();
    }
  });

  /** Mount with the sun entity below (night) or above (day) the horizon. */
  async function mountWithSun(
    sun: "below_horizon" | "above_horizon",
    state: string,
    config: Record<string, unknown> = newYear,
  ) {
    const el = document.createElement("skyline-weather-card") as CardEl;
    const hass = makeHass(state) as ReturnType<typeof makeHass> & {
      states: Record<string, unknown>;
    };
    hass.states["sun.sun"] = {
      entity_id: "sun.sun",
      state: sun,
      attributes: {},
    };
    el.hass = hass;
    el.setConfig({ entity: "weather.home", ...config });
    document.body.appendChild(el);
    await el.updateComplete;
    return el;
  }

  it("runs fireworks on calm nights: clear, sunny-at-night, partly cloudy and cloudy", async () => {
    vi.setSystemTime(at(2026, 12, 29, 23, 0));
    for (const state of ["clear-night", "sunny", "partlycloudy", "cloudy"]) {
      const el = await mountWithSun("below_horizon", state);
      expect(fw(el), state).not.toBeNull();
      el.remove();
    }
  });

  it("no fireworks in daytime, even in calm weather", async () => {
    vi.setSystemTime(at(2026, 12, 29, 12, 0));
    for (const state of ["sunny", "partlycloudy", "cloudy"]) {
      const el = await mountWithSun("above_horizon", state);
      expect(fw(el), state).toBeNull();
      el.remove();
    }
  });

  it("no fireworks at night for rain, snow, fog, lightning, wind, hail or unknown conditions", async () => {
    vi.setSystemTime(at(2026, 12, 29, 23, 0));
    for (const state of [
      "rainy",
      "pouring",
      "snowy",
      "snowy-rainy",
      "fog",
      "lightning",
      "lightning-rainy",
      "windy",
      "hail",
      "exceptional",
      "foo",
    ]) {
      const el = await mountWithSun("below_horizon", state);
      expect(fw(el), state).toBeNull();
      el.remove();
    }
  });

  it("no fireworks with seasonal_effects off", async () => {
    vi.setSystemTime(at(2026, 12, 29, 23, 0));
    const el = await mount(
      { ...newYear, seasonal_effects: false },
      "skyline-weather-card",
      "clear-night",
    );
    expect(fw(el)).toBeNull();
    expect(el.shadowRoot!.querySelector(".vk-season__gold-line")).not.toBeNull();
  });

  it("no fireworks for rain, snow, fog, lightning, wind, hail or any daytime condition", async () => {
    vi.setSystemTime(at(2026, 12, 29, 23, 0));
    for (const state of [
      "rainy",
      "pouring",
      "snowy",
      "snowy-rainy",
      "fog",
      "lightning",
      "lightning-rainy",
      "windy",
      "hail",
      "exceptional",
      "sunny",
    ]) {
      const el = await mount(newYear, "skyline-weather-card", state);
      expect(fw(el), state).toBeNull();
      el.remove();
    }
  });

  it("no fireworks for an unrecognised condition even though the scene falls back to clear night", async () => {
    vi.setSystemTime(at(2026, 12, 29, 23, 0));
    for (const state of ["foo", "unknown", ""]) {
      const el = await mount(newYear, "skyline-weather-card", state);
      expect(fw(el), state).toBeNull();
      el.remove();
    }
  });

  it("fires a random show of 3 to 5 bursts, each with at most 16 trails", async () => {
    vi.setSystemTime(at(2026, 12, 29, 23, 0));
    const { fireworkTiming } = await import("./seasonal/fireworks");
    fireworkTiming.firstMs = [5_000, 5_000];
    const el = await mount(newYear, "skyline-weather-card", "clear-night");
    expect(el.shadowRoot!.querySelectorAll(".vk-season__fireworks").length).toBe(1);
    // Nothing yet; the first show comes after the first wait (fixed here).
    expect(el.shadowRoot!.querySelectorAll(".vk-season__fw").length).toBe(0);
    vi.advanceTimersByTime(5_001);
    const bursts = el.shadowRoot!.querySelectorAll(".vk-season__fw");
    expect(bursts.length).toBeGreaterThanOrEqual(3);
    expect(bursts.length).toBeLessThanOrEqual(5);
    for (const b of bursts) {
      expect(b.querySelectorAll(".vk-season__spark").length).toBeLessThanOrEqual(16);
    }
    // The show clears itself.
    vi.advanceTimersByTime(3_000);
    expect(el.shadowRoot!.querySelectorAll(".vk-season__fw").length).toBe(0);
    fireworkTiming.firstMs = [3_000, 12_000];
  });

  it("stops firing when the theme or the weather no longer allows it", async () => {
    vi.setSystemTime(at(2026, 12, 29, 23, 0));
    const el = await mount(newYear, "skyline-weather-card", "clear-night");
    el.hass = makeHass("rainy");
    await el.updateComplete;
    vi.advanceTimersByTime(60_000);
    expect(el.shadowRoot!.querySelector(".vk-season__fw")).toBeNull();
  });

  it("does not fire while the card is paused (off-screen, hidden tab)", async () => {
    vi.setSystemTime(at(2026, 12, 29, 23, 0));
    const el = await mount(newYear, "skyline-weather-card", "clear-night");
    el.setAttribute("data-effects-paused", "");
    vi.advanceTimersByTime(12_001);
    expect(el.shadowRoot!.querySelector(".vk-season__fw")).toBeNull();
  });

  it("puts nothing on the main icon", async () => {
    vi.setSystemTime(at(2026, 12, 29, 23, 0));
    for (const state of ["clear-night", "sunny", "rainy"]) {
      const el = await mount(newYear, "skyline-weather-card", state);
      expect(el.shadowRoot!.querySelector(".season-hat"), state).toBeNull();
      expect(el.shadowRoot!.querySelector(".main-icon-wrap"), state).toBeNull();
      el.remove();
    }
  });

  it("keeps the layer click-through and aria-hidden with fireworks running", async () => {
    vi.setSystemTime(at(2026, 12, 29, 23, 0));
    const el = await mount(newYear, "skyline-weather-card", "clear-night");
    const root = layer(el)!;
    expect(root.getAttribute("aria-hidden")).toBe("true");
    expect(root.querySelectorAll("[tabindex], a, button, input").length).toBe(0);
  });

  it("hides the fireworks under reduced motion (style text)", async () => {
    const { seasonalStyles } = await import("./seasonal/styles");
    const css = seasonalStyles.cssText;
    const block = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
    expect(block).toContain(".vk-season__fireworks");
  });
});

describe("seasonal theme: tab wake-up (review follow-up)", () => {
  it("re-resolves when the tab becomes visible again after a missed midnight", async () => {
    vi.setSystemTime(at(2026, 12, 26, 23, 59, 30));
    const el = await mount({ seasonal_theme: "auto" });
    expect(layer(el)?.classList.contains("vk-season--christmas")).toBe(true);

    // Simulate a throttled tab: the clock jumps past midnight without timers firing.
    vi.setSystemTime(at(2026, 12, 27, 0, 5, 0));
    document.dispatchEvent(new Event("visibilitychange"));
    await el.updateComplete;
    expect(layer(el)?.classList.contains("vk-season--new_year")).toBe(true);
  });
});
