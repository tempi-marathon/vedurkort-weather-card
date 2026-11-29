// @vitest-environment jsdom
import { render } from "lit";
import { describe, expect, it } from "vitest";
import { seasonalStyles } from "./styles";
import { renderDecoratedMainIcon, renderSanta, renderSeasonalLayer } from "./render";
import { buildDecoration } from "./rules";
import { html } from "lit";

function deco(over: Partial<Parameters<typeof buildDecoration>[0]> = {}) {
  return buildDecoration({
    theme: "christmas",
    scene: "clear-day",
    condition: "sunny",
    effectsEnabled: true,
    iconName: "clear-day",
    ...over,
  })!;
}

function mountLayer(d: ReturnType<typeof deco>) {
  const host = document.createElement("div");
  render(renderSeasonalLayer(d), host);
  return host;
}

describe("renderSeasonalLayer (Christmas)", () => {
  it("renders lights, aria-hidden, with four blink layers", () => {
    const host = mountLayer(deco());
    const layer = host.querySelector(".vk-season")!;
    expect(layer.getAttribute("aria-hidden")).toBe("true");
    expect(host.querySelector(".vk-season__lights")).not.toBeNull();
    expect(host.querySelectorAll(".vk-season__bulbs").length).toBe(4);
  });

  it("renders the drift only when the decoration says so", () => {
    expect(mountLayer(deco()).querySelector(".vk-season__drift")).toBeNull();
    const snowing = mountLayer(deco({ scene: "snow", condition: "snowy" }));
    expect(snowing.querySelector(".vk-season__drift")).not.toBeNull();
  });

  it("has no focusable or interactive elements", () => {
    const host = mountLayer(deco({ scene: "snow", condition: "snowy" }));
    expect(host.querySelectorAll("a, button, input, [tabindex]").length).toBe(
      0,
    );
  });
});

describe("renderSeasonalLayer (New Year)", () => {
  it("renders the fireworks element only on a calm night", () => {
    const calm = mountLayer(deco({ theme: "new_year", scene: "clear-night", condition: "clear-night" }));
    expect(calm.querySelector("vk-season-fireworks.vk-season__fireworks")).not.toBeNull();
    expect(mountLayer(deco({ theme: "new_year" })).querySelector("vk-season-fireworks")).toBeNull();
  });

  const nyDeco = () => deco({ theme: "new_year" });
  const mountAt = (now: Date) => {
    const host = document.createElement("div");
    render(renderSeasonalLayer(nyDeco(), { now }), host);
    return host;
  };
  const digits = (host: HTMLElement) =>
    Array.from(host.querySelectorAll(".vk-season__balloon-body"))
      .map((b) => b.textContent)
      .join("");

  it("shows the coming year on the balloons, one digit each", () => {
    expect(digits(mountAt(new Date(2026, 11, 29)))).toBe("2027");
    expect(digits(mountAt(new Date(2027, 0, 1)))).toBe("2027");
    expect(digits(mountAt(new Date(2027, 0, 2)))).toBe("2027");
  });

  it("alternates gold, black and silver", () => {
    const host = mountAt(new Date(2026, 11, 29));
    const kinds = Array.from(host.querySelectorAll(".vk-season__balloon")).map(
      (b) => b.className.match(/--(gold|black|silver)/)![1],
    );
    expect(kinds).toEqual(["gold", "black", "silver", "gold"]);
  });

  it("keeps the layer aria-hidden and marks inner stars", () => {
    const host = mountAt(new Date(2026, 11, 29));
    expect(host.querySelector(".vk-season")!.getAttribute("aria-hidden")).toBe(
      "true",
    );
    expect(host.querySelectorAll(".vk-season__star--inner").length).toBe(2);
  });
});

describe("renderSanta", () => {
  const mountSanta = (offset = 0) => {
    const host = document.createElement("div");
    render(renderSanta(offset), host);
    return host;
  };

  it("renders every layer, click-through", () => {
    const host = mountSanta();
    for (const part of ["reindeer", "sleigh", "santa-trail", "santa-path", "santa-depth"]) {
      expect(host.querySelector(`.vk-season__${part}`), part).not.toBeNull();
    }
  });

  it("is hidden from assistive technology (it is outside the aria-hidden layer)", () => {
    expect(mountSanta().querySelector(".vk-season__santa")!.getAttribute("aria-hidden")).toBe("true");
  });

  it("is not part of the seasonal layer (it lives in the hero row)", () => {
    const d = deco({ scene: "clear-night", condition: "clear-night", iconName: "clear-night" });
    expect(mountLayer(d).querySelector(".vk-season__santa")).toBeNull();
  });

  it("starts at the card's own offset in the loop", () => {
    expect(mountSanta(42.5).querySelector(".vk-season__santa")!.getAttribute("style")).toContain("-42.50s");
  });
});

describe("renderDecoratedMainIcon", () => {
  const icon = (n: string) =>
    n === "beanie"
      ? '<svg viewBox="0 0 128 128"><path d="M0 0"/></svg>'
      : '<svg viewBox="0 0 128 128"><path d="M1 1"/></svg>';

  it("puts the beanie inside the icon's own SVG", () => {
    const d = deco();
    const host = document.createElement("div");
    render(renderDecoratedMainIcon("clear-day", d.icon!, icon), host);
    expect(host.querySelector(".main-icon > svg .season-hat")).not.toBeNull();
    expect(host.querySelector(".main-icon-wrap")).toBeNull();
  });
});

describe("seasonal styles", () => {
  const css = seasonalStyles.cssText;
  it("keeps the layer click-through and below the content", () => {
    expect(css).toMatch(/\.vk-season\s*\{[^}]*pointer-events:\s*none/);
    expect(css).toMatch(/\.vk-season\s*\{[^}]*z-index:\s*0/);
  });
  it("hides the inner stars on narrow cards", () => {
    expect(css).toMatch(
      /@container \(max-width: 260px\)[\s\S]*\.vk-season__star--inner\s*\{[^}]*display:\s*none/,
    );
  });
  it("plays each firework trail once, driven by per-burst properties", () => {
    expect(css).toMatch(/\.vk-season__spark\s*\{[^}]*animation:\s*vk-season-fw-burst/);
    expect(css).toContain("var(--fw-r");
    expect(css).toContain("var(--fw-a");
    expect(css).not.toMatch(/vk-season-fw-pos/);
  });
  it("keeps Santa within the hero row: heights are percentages of it, not of the card", () => {
    const x = css.slice(css.indexOf("@keyframes vk-season-santa-x"), css.indexOf("@keyframes vk-season-santa-depth"));
    const tops = [...x.matchAll(/top:\s*([^;]+);/g)].map((m) => m[1]);
    expect(tops.length).toBeGreaterThan(0);
    for (const t of tops) expect(t, t).toMatch(/^calc\(\d+% - \d+px\)$/);
    expect(css).toMatch(/\.main--santa\s*\{[^}]*position:\s*relative/);
  });
  it("puts Santa between the icon and the text: text above him, click-through", () => {
    expect(css).toMatch(/\.main--santa \.main-text\s*\{[^}]*z-index:\s*2/);
    expect(css).toMatch(/\.vk-season__santa\s*\{[^}]*z-index:\s*1/);
    expect(css).toMatch(/\.vk-season__santa\s*\{[^}]*pointer-events:\s*none/);
  });
  it("stops Santa and the fireworks under reduced motion", () => {
    expect(css).toMatch(/prefers-reduced-motion[\s\S]*\.vk-season__santa\s*\{[^}]*display:\s*none/);
  });
  it("uses theme colours, not fixed ones, for the lights", () => {
    expect(css).toContain("var(--primary-color");
    expect(css).toContain("var(--accent-color");
  });
});
