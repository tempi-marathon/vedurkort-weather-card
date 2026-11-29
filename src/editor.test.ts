// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import "./editor";
import { SMART_CHIP_ORDER } from "./sections/smart-chips";

type EditorEl = HTMLElement & {
  hass: unknown;
  setConfig(c: Record<string, unknown>): void;
  updateComplete: Promise<boolean>;
};

const hass = {
  language: "en",
  locale: { language: "en" },
  config: { unit_system: {} },
  states: {
    "weather.home": {
      entity_id: "weather.home",
      state: "sunny",
      attributes: { humidity: 50, wind_speed: 3 },
    },
  },
  entities: {},
  devices: {},
};

async function mount(config: Record<string, unknown>) {
  const el = document.createElement("skyline-weather-card-editor") as EditorEl;
  el.hass = hass;
  el.setConfig({ entity: "weather.home", ...config });
  document.body.appendChild(el);
  await el.updateComplete;
  const events: Record<string, unknown>[] = [];
  el.addEventListener("config-changed", (ev) =>
    events.push((ev as CustomEvent).detail.config),
  );
  return { el, events, root: el.shadowRoot! };
}

const rowIds = (root: ShadowRoot) =>
  [...root.querySelectorAll<HTMLElement>("[data-chip-row]")].map(
    (r) => r.dataset.chipRow,
  );

afterEach(() => {
  document.body.innerHTML = "";
});

describe("editor chip list", () => {
  it("shows the legacy animated background as Animated", async () => {
    const { root } = await mount({ animated_background: true });
    const sel = root.querySelector<HTMLSelectElement>(
      'select[data-config="background"]',
    );
    expect(sel?.value).toBe("animated");
  });

  it("shows saved select values on first render", async () => {
    const { root } = await mount({
      layout: "compact",
      background: "static",
      daily: { display: "modal" },
    });
    const val = (k: string) =>
      root.querySelector<HTMLSelectElement>(`select[data-config="${k}"]`)?.value;
    expect(val("layout")).toBe("compact");
    expect(val("background")).toBe("static");
    expect(val("daily.display")).toBe("modal");
  });

  it("renders one row per chip in default order; pollen hidden when off", async () => {
    const { root } = await mount({});
    expect(rowIds(root)).toEqual(SMART_CHIP_ORDER.filter((id) => id !== "pollen"));
    const { root: withPollen } = await mount({ show_pollen: true });
    expect(rowIds(withPollen)).toEqual([...SMART_CHIP_ORDER]);
  });

  it("▼ moves a chip and writes chip_order; buttons have accessible names", async () => {
    const { root, events, el } = await mount({});
    const down = root.querySelector<HTMLButtonElement>(
      '[data-chip-row="sun"] .chip-move.down',
    )!;
    expect(down.getAttribute("aria-label")).toMatch(/down/i);
    expect(
      root.querySelector<HTMLButtonElement>('[data-chip-row="sun"] .chip-move.up')
        ?.disabled,
    ).toBe(true);
    down.click();
    await el.updateComplete;
    const cfg = events.at(-1)!;
    expect((cfg.chip_order as string[]).slice(0, 2)).toEqual(["moon", "sun"]);
    expect(rowIds(root).slice(0, 2)).toEqual(["moon", "sun"]);
  });

  it("toggling a chip off keeps its position", async () => {
    const { root, events, el } = await mount({
      chip_order: ["wind", "sun"],
      show_wind: true,
    });
    const box = root.querySelector<HTMLInputElement>(
      '[data-chip-row="wind"] input[data-config="show_wind"]',
    )!;
    box.checked = false;
    box.dispatchEvent(new Event("change"));
    await el.updateComplete;
    expect(events.at(-1)!.show_wind).toBe(false);
    expect((events.at(-1)!.chip_order as string[])[0]).toBe("wind");
    expect(rowIds(root)[0]).toBe("wind");
  });

  it("Reset order removes chip_order", async () => {
    const { root, events } = await mount({ chip_order: ["wind"] });
    const reset = [...root.querySelectorAll<HTMLButtonElement>(".preset-btn")].find(
      (b) => b.textContent?.includes("Reset order"),
    )!;
    expect(reset.disabled).toBe(false);
    reset.click();
    expect("chip_order" in events.at(-1)!).toBe(false);
  });

  it("keeps Feels like as a plain toggle outside the list", async () => {
    const { root } = await mount({});
    const feels = root.querySelector('input[data-config="show_feels_like"]');
    expect(feels).not.toBeNull();
    expect(feels?.closest("[data-chip-row]")).toBeNull();
    // Sits above the chip list, not after it (it is not a row chip).
    const list = root.querySelector(".chip-list")!;
    expect(
      feels!.compareDocumentPosition(list) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });
});

describe("editor forecast tabs", () => {
  const has = (root: ShadowRoot, key: string) =>
    root.querySelector(`[data-config="${key}"]`) != null;

  it("shows the toggle only when daily is inline and hourly is on", async () => {
    const { root } = await mount({
      daily: { display: "inline" },
      hourly: { enabled: true },
    });
    expect(has(root, "forecast_tabs")).toBe(true);
    expect(root.textContent).not.toContain("Tabs need the daily forecast");
  });

  it("shows order and default only once tabs are on", async () => {
    const off = await mount({
      daily: { display: "inline" },
      hourly: { enabled: true },
    });
    expect(has(off.root, "forecast_tabs_order")).toBe(false);
    expect(has(off.root, "forecast_tabs_default")).toBe(false);
    document.body.innerHTML = "";
    const on = await mount({
      forecast_tabs: true,
      daily: { display: "inline" },
      hourly: { enabled: true },
    });
    expect(has(on.root, "forecast_tabs_order")).toBe(true);
    expect(has(on.root, "forecast_tabs_default")).toBe(true);
  });

  it("shows a hint instead when daily is a dialog or hourly is off", async () => {
    for (const cfg of [
      { daily: { display: "modal" }, hourly: { enabled: true } },
      { daily: { display: "inline" }, hourly: { enabled: false } },
    ]) {
      const { root } = await mount({ forecast_tabs: true, ...cfg });
      expect(has(root, "forecast_tabs")).toBe(false);
      expect(has(root, "forecast_tabs_order")).toBe(false);
      expect(root.textContent).toContain("Tabs need the daily forecast");
      document.body.innerHTML = "";
    }
  });

  it("writes the order and default into the config", async () => {
    const { root, events, el } = await mount({
      forecast_tabs: true,
      daily: { display: "inline" },
      hourly: { enabled: true },
    });
    const order = root.querySelector<HTMLSelectElement>(
      'select[data-config="forecast_tabs_order"]',
    )!;
    order.value = "hourly_first";
    order.dispatchEvent(new Event("change"));
    await el.updateComplete;
    expect(events.at(-1)!.forecast_tabs_order).toBe("hourly_first");
    const def = root.querySelector<HTMLSelectElement>(
      'select[data-config="forecast_tabs_default"]',
    )!;
    def.value = "daily";
    def.dispatchEvent(new Event("change"));
    await el.updateComplete;
    expect(events.at(-1)!.forecast_tabs_default).toBe("daily");
  });

  it("keeps the legacy card type when saving a change", async () => {
    const { root, events, el } = await mount({
      type: "custom:vedurkort-weather-card",
    });
    const sel = root.querySelector<HTMLSelectElement>(
      'select[data-config="layout"]',
    )!;
    sel.value = "compact";
    sel.dispatchEvent(new Event("change"));
    await el.updateComplete;
    expect(events.at(-1)!.layout).toBe("compact");
    expect(events.at(-1)!.type).toBe("custom:vedurkort-weather-card");
  });
});

describe("editor seasonal theme", () => {
  const sel = (root: ShadowRoot) =>
    root.querySelector<HTMLSelectElement>('select[data-config="seasonal_theme"]')!;
  const effects = (root: ShadowRoot) =>
    root.querySelector<HTMLInputElement>(
      'input[data-config="seasonal_effects"]',
    )!;
  const hint = (root: ShadowRoot) =>
    [...root.querySelectorAll("p.hint")].find((p) =>
      p.textContent?.includes("extra motion"),
    );

  it("a new card shows off, effects checked but disabled, with the hint", async () => {
    const { root } = await mount({});
    expect(sel(root).value).toBe("off");
    expect(effects(root).checked).toBe(true);
    expect(effects(root).disabled).toBe(true);
    expect(hint(root)).toBeDefined();
  });

  it("offers off, automatic, Christmas and New Year", async () => {
    const { root } = await mount({});
    expect([...sel(root).options].map((o) => o.value)).toEqual([
      "off",
      "auto",
      "christmas",
      "new_year",
    ]);
  });

  it("Off disables the effects toggle", async () => {
    const { root } = await mount({ seasonal_theme: "off" });
    expect(effects(root).disabled).toBe(true);
    expect(hint(root)).toBeDefined();
  });

  it("New Year and automatic enable the effects toggle and hide the hint", async () => {
    for (const value of ["christmas", "new_year", "auto"]) {
      const { root } = await mount({ seasonal_theme: value });
      expect(effects(root).disabled, value).toBe(false);
      expect(hint(root), value).toBeUndefined();
      document.body.innerHTML = "";
    }
  });

  it("writes the theme and the effects option into the config", async () => {
    const { root, events, el } = await mount({});
    sel(root).value = "new_year";
    sel(root).dispatchEvent(new Event("change"));
    await el.updateComplete;
    expect(events.at(-1)!.seasonal_theme).toBe("new_year");
    expect(effects(root).disabled).toBe(false);

    const box = effects(root);
    box.checked = false;
    box.dispatchEvent(new Event("change"));
    await el.updateComplete;
    expect(events.at(-1)!.seasonal_effects).toBe(false);
  });

  it("opening an existing config and changing something else adds no behavioural seasonal key", async () => {
    const { root, events, el } = await mount({});
    const layout = root.querySelector<HTMLSelectElement>(
      'select[data-config="layout"]',
    )!;
    layout.value = "compact";
    layout.dispatchEvent(new Event("change"));
    await el.updateComplete;
    const saved = events.at(-1)!;
    expect(saved.layout).toBe("compact");
    expect(saved.seasonal_theme ?? "off").toBe("off");
  });

  it("shows localized labels in Dutch and Icelandic", async () => {
    for (const [lang, theme, off] of [
      ["nl", "Kerst", "Uit"],
      ["is", "Jól", "Slökkt"],
    ] as const) {
      const el = document.createElement(
        "skyline-weather-card-editor",
      ) as EditorEl;
      el.hass = { ...hass, language: lang, locale: { language: lang } };
      el.setConfig({ entity: "weather.home" });
      document.body.appendChild(el);
      await el.updateComplete;
      const text = [...sel(el.shadowRoot!).options].map((o) => o.textContent!.trim());
      expect(text, lang).toContain(theme);
      expect(text, lang).toContain(off);
      el.remove();
    }
  });
});
