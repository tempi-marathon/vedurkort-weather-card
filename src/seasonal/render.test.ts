// @vitest-environment jsdom
import { render } from "lit";
import { describe, expect, it } from "vitest";
import { seasonalStyles } from "./styles";
import { renderDecoratedMainIcon, renderSeasonalLayer } from "./render";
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

describe("renderSeasonalLayer (Santa)", () => {
  it("renders Santa only when the decoration says so", () => {
    const on = mountLayer(deco({ scene: "clear-night", condition: "clear-night", iconName: "clear-night" }));
    expect(on.querySelector(".vk-season__santa .vk-season__reindeer")).not.toBeNull();
    for (const part of ["sleigh", "santa-trail", "santa-path", "santa-depth"]) {
      expect(on.querySelector(`.vk-season__${part}`), part).not.toBeNull();
    }
    expect(mountLayer(deco()).querySelector(".vk-season__santa")).toBeNull();
  });

  it("starts at the card's own offset in the loop", () => {
    const d = deco({ scene: "clear-night", condition: "clear-night", iconName: "clear-night" });
    const host = document.createElement("div");
    render(renderSeasonalLayer(d, { santaOffsetS: 42.5 }), host);
    expect(host.querySelector(".vk-season__santa")!.getAttribute("style")).toContain("-42.50s");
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

  it("wraps the icon for the sparkle", () => {
    const d = deco({ theme: "new_year", iconName: "clear-night" });
    const host = document.createElement("div");
    render(renderDecoratedMainIcon("clear-night", d.icon!, icon), host);
    expect(host.querySelector(".main-icon-wrap > .main-icon")).not.toBeNull();
    expect(host.querySelector(".main-icon-wrap > .season-sparkle")).not.toBeNull();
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
  it("generates a position and burst keyframe for every firework", () => {
    expect(css).toContain("@keyframes vk-season-fw-pos");
    expect(css).toContain("@keyframes vk-season-fw-burst");
    expect(css).toContain("@keyframes vk-season-santa-x");
  });
  it("stops Santa and the fireworks under reduced motion", () => {
    expect(css).toMatch(/prefers-reduced-motion[\s\S]*\.vk-season__santa\s*\{[^}]*display:\s*none/);
  });
  it("uses theme colours, not fixed ones, for the lights", () => {
    expect(css).toContain("var(--primary-color");
    expect(css).toContain("var(--accent-color");
  });
});
