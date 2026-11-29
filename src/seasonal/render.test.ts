// @vitest-environment jsdom
import { render } from "lit";
import { describe, expect, it } from "vitest";
import { FIREWORK_BURSTS, FIREWORK_LEN, seasonalStyles } from "./styles";
import { renderDecoratedMainIcon, renderSeasonalFront, renderSeasonalLayer } from "./render";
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

describe("renderSeasonalFront (Santa)", () => {
  const night = () =>
    deco({ scene: "clear-night", condition: "clear-night", iconName: "clear-night" });
  const mountFront = (d: ReturnType<typeof deco>, offset?: number) => {
    const host = document.createElement("div");
    render(renderSeasonalFront(d, offset), host);
    return host;
  };

  it("renders Santa only when the decoration says so", () => {
    const on = mountFront(night());
    expect(on.querySelector(".vk-season-front")!.getAttribute("aria-hidden")).toBe("true");
    for (const part of ["reindeer", "sleigh", "santa-trail", "santa-path", "santa-depth"]) {
      expect(on.querySelector(`.vk-season__${part}`), part).not.toBeNull();
    }
    expect(mountFront(deco()).querySelector(".vk-season-front")).toBeNull();
  });

  it("is not part of the seasonal layer, so it can sit above the content", () => {
    expect(mountLayer(night()).querySelector(".vk-season__santa")).toBeNull();
  });

  it("starts at the card's own offset in the loop", () => {
    expect(mountFront(night(), 42.5).querySelector(".vk-season__santa")!.getAttribute("style")).toContain("-42.50s");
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
  it("never moves a firework while it is showing, and keeps its trails still between bursts", () => {
    const keyframes = (name: string) =>
      css.match(new RegExp(`@keyframes ${name}\\s*\\{([\\s\\S]*?)\\}\\s*(?=@keyframes|\\.|\\}|$)`))?.[0] ?? "";
    const pos = keyframes("vk-season-fw-pos");
    const burst = keyframes("vk-season-fw-burst");
    expect(pos).not.toBe("");
    expect(burst).not.toBe("");
    // Position jumps strictly between the end of one burst and the start of the next.
    FIREWORK_BURSTS.forEach((b, i) => {
      const jump = b.at - 0.5;
      const prevEnd = i === 0 ? 0 : FIREWORK_BURSTS[i - 1].at + FIREWORK_LEN + 0.05;
      expect(jump).toBeGreaterThan(prevEnd);
      expect(pos).toContain(`${jump.toFixed(2)}%{left:${b.left}%;top:${b.top}%}`);
      // Every burst starts from zero distance, so nothing creeps between bursts.
      expect(burst).toContain(`${b.at.toFixed(2)}%{opacity:0;transform:rotate(var(--rot)) translateY(0)`);
    });
    // Percentages only ever go up.
    const marks = [...burst.matchAll(/(\d+\.\d+|\d+)%\{/g)].map((m) => Number(m[1]));
    expect(marks).toEqual([...marks].sort((a, b) => a - b));
  });
  it("paints Santa's overlay above the content and keeps it click-through", () => {
    expect(css).toMatch(/\.vk-season-front\s*\{[^}]*pointer-events:\s*none/);
    expect(css).toMatch(/\.vk-season-front\s*\{[^}]*z-index:\s*2/);
  });
  it("stops Santa and the fireworks under reduced motion", () => {
    expect(css).toMatch(/prefers-reduced-motion[\s\S]*\.vk-season-front\s*\{[^}]*display:\s*none/);
  });
  it("uses theme colours, not fixed ones, for the lights", () => {
    expect(css).toContain("var(--primary-color");
    expect(css).toContain("var(--accent-color");
  });
});
