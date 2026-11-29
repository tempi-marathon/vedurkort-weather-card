import { describe, expect, it } from "vitest";
import { getMeteoconSvg, uniquifySvgIds } from "./meteocons";

describe("uniquifySvgIds", () => {
  it("suffixes ids and matching url(#) references", () => {
    const svg =
      '<svg><defs><linearGradient id="paint0"><stop/></linearGradient></defs>' +
      '<path fill="url(#paint0)" clip-path="url(#clip0)" id="clip0"/></svg>';
    const out = uniquifySvgIds(svg, "_vk_test");

    expect(out).toContain('id="paint0_vk_test"');
    expect(out).toContain('fill="url(#paint0_vk_test)"');
    expect(out).toContain('clip-path="url(#clip0_vk_test)"');
    expect(out).toContain('id="clip0_vk_test"');
  });
});

describe("getMeteoconSvg", () => {
  it("caches the same markup within a scope so animated icons are not remounted", () => {
    const a = getMeteoconSvg("humidity", "fill", false, "main");
    const b = getMeteoconSvg("humidity", "fill", false, "main");
    expect(a).toBe(b);
    expect(a).toContain('fill="url(#');
  });

  it("isolates paint ids across scopes (card vs modal)", () => {
    const main = getMeteoconSvg("humidity", "fill", false, "main");
    const modal = getMeteoconSvg("humidity", "fill", false, "modal");

    expect(main).not.toBe(modal);

    const idMain = main.match(/id="(humidity__paint0[^"]+)"/)?.[1];
    const idModal = modal.match(/id="(humidity__paint0[^"]+)"/)?.[1];
    expect(idMain).toBeDefined();
    expect(idModal).toBeDefined();
    expect(idMain).not.toBe(idModal);
    expect(main).toContain(`url(#${idMain})`);
    expect(modal).toContain(`url(#${idModal})`);
  });
});

describe("moon phase icons", () => {
  const moons = [
    "moon-new",
    "moon-waxing-crescent",
    "moon-first-quarter",
    "moon-waxing-gibbous",
    "moon-full",
    "moon-waning-gibbous",
    "moon-last-quarter",
    "moon-waning-crescent",
  ] as const;

  it.each(moons)("renders %s in animated and static styles", (name) => {
    for (const animated of [true, false]) {
      expect(getMeteoconSvg(name, "fill", animated, "main")).toContain("<svg");
    }
  });
});

describe("beanie icon (seasonal theme)", () => {
  it("ships in every style, animated and static", () => {
    for (const style of ["fill", "flat", "line", "monochrome"] as const) {
      for (const animated of [true, false]) {
        const svg = getMeteoconSvg("beanie", style, animated, "season");
        expect(svg).toContain("<svg");
        // A missing asset falls back to the "?" placeholder.
        expect(svg).not.toContain(">?<");
      }
    }
  });

  it("isolates ids per scope", () => {
    const a = getMeteoconSvg("beanie", "fill", true, "season");
    const b = getMeteoconSvg("beanie", "fill", true, "main");
    expect(a).not.toBe(b);
  });
});
