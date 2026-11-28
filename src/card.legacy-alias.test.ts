// @vitest-environment jsdom
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import "./card";

type CardEl = HTMLElement & {
  hass: unknown;
  setConfig(c: Record<string, unknown>): void;
  updateComplete: Promise<boolean>;
};

const hass = {
  language: "en",
  locale: { language: "en" },
  config: { unit_system: { temperature: "°C", length: "km" } },
  states: {
    "weather.home": {
      entity_id: "weather.home",
      state: "sunny",
      attributes: { temperature: 12, humidity: 50, wind_speed: 3 },
    },
  },
  entities: {},
  devices: {},
  connection: { subscribeMessage: async () => () => undefined },
  callWS: async () => ({}),
};

async function mount(tag: string) {
  const el = document.createElement(tag) as CardEl;
  el.hass = hass;
  el.setConfig({ entity: "weather.home" });
  document.body.appendChild(el);
  await el.updateComplete;
  return el;
}

beforeAll(() => {
  class NoopObserver {
    observe() {}
    unobserve() {}
    disconnect() {}
  }
  vi.stubGlobal("IntersectionObserver", NoopObserver);
  vi.stubGlobal("ResizeObserver", NoopObserver);
});

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("legacy tag alias", () => {
  it("registers both the new and the legacy card tag", () => {
    expect(customElements.get("skyline-weather-card")).toBeDefined();
    expect(customElements.get("vedurkort-weather-card")).toBeDefined();
  });

  it("legacy tag is a subclass of the new card, so it shares setConfig and the editor", () => {
    const next = customElements.get("skyline-weather-card")!;
    const legacy = customElements.get("vedurkort-weather-card")!;
    expect(legacy.prototype).toBeInstanceOf(next);
    expect(
      (legacy as unknown as { getConfigElement: unknown }).getConfigElement,
    ).toBe((next as unknown as { getConfigElement: unknown }).getConfigElement);
  });

  it("renders identically under both tags, side by side", async () => {
    const next = await mount("skyline-weather-card");
    const legacy = await mount("vedurkort-weather-card");
    expect(legacy.shadowRoot!.innerHTML).toBe(next.shadowRoot!.innerHTML);
  });

  it("legacy getConfigElement returns the skyline editor", async () => {
    const legacy = customElements.get("vedurkort-weather-card") as unknown as {
      getConfigElement(): Promise<HTMLElement>;
    };
    const editor = await legacy.getConfigElement();
    expect(editor.tagName.toLowerCase()).toBe("skyline-weather-card-editor");
  });

  it("logs no warning or error for the legacy tag", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    await mount("vedurkort-weather-card");
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
  });
});
