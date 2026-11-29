import { describe, expect, it } from "vitest";
import { getMeteoconSvg } from "../icons/meteocons";
import type { IconStyle, MeteoconName } from "../icons/allowlist";
import { composeIconWithHat } from "./compose";
import { BEANIE_TRANSFORMS } from "./rules";
import { CLOUD_ICONS } from "./registry";
import { iconDecorationFor } from "./rules";

const STYLES: IconStyle[] = ["fill", "flat", "line", "monochrome"];
const ICONS = Object.keys(BEANIE_TRANSFORMS) as MeteoconName[];

function compose(icon: MeteoconName, style: IconStyle, animated: boolean) {
  const d = iconDecorationFor("christmas", icon);
  if (d?.kind !== "beanie") throw new Error("no beanie");
  return composeIconWithHat(
    getMeteoconSvg(icon, style, animated, "main"),
    getMeteoconSvg("beanie", style, animated, "main"),
    d.transform,
    d.motion,
  );
}

describe("composeIconWithHat: every icon in every style", () => {
  for (const style of STYLES) {
    for (const animated of [true, false]) {
      it(`${style}, ${animated ? "animated" : "static"}`, () => {
        for (const icon of ICONS) {
          const out = compose(icon, style, animated);
          expect(out, icon).toContain('class="season-hat"');
          expect(out.endsWith("</svg>"), icon).toBe(true);
          // One root svg only: the hat is merged, not nested.
          expect(out.match(/<svg\b/g)!.length, icon).toBe(1);
        }
      });
    }
  }

  it("copies the moon's rocking exactly, whichever style it comes from", () => {
    for (const style of STYLES) {
      for (const icon of ICONS.filter((i) => i.startsWith("moon-") && i !== "moon-new" || i === "clear-night")) {
        const out = compose(icon, style, true);
        const tags = out.match(/<animateTransform\b[^>]*values="-6 [^"]*"[^>]*\/>/g) ?? [];
        expect(tags.length, `${style} ${icon}`).toBe(2);
        expect(tags[0], `${style} ${icon}`).toBe(tags[1]);
      }
    }
  });

  it("copies the front cloud's bobbing on every cloud icon and style", () => {
    const bob = /<animateTransform\b[^>]*type="translate"[^>]*values="0 0;0 -3;0 0"[^>]*\/>/g;
    for (const style of STYLES) {
      for (const icon of CLOUD_ICONS) {
        const out = compose(icon, style, true);
        const own = getMeteoconSvg(icon, style, true, "main").match(bob)!.length;
        expect(out.match(bob)!.length, `${style} ${icon}`).toBe(own + 1);
      }
    }
  });

  it("lets the hat reach past the icon box instead of cutting the pom-pom", () => {
    expect(compose("moon-full", "fill", true)).toMatch(/^<svg style="overflow:visible"/);
  });

  it("static icons get a still hat", () => {
    for (const style of STYLES) {
      for (const icon of ICONS) {
        expect(compose(icon, style, false), `${style} ${icon}`).not.toContain("animateTransform");
      }
    }
  });

  it("the new moon does not move even when animated", () => {
    for (const style of STYLES) {
      const out = compose("moon-new", style, true);
      const own = (getMeteoconSvg("moon-new", style, true, "main").match(/<animateTransform/g) ?? []).length;
      expect((out.match(/<animateTransform/g) ?? []).length).toBe(own);
    }
  });

  it("copies the hat and the icon literally, even when they contain $ sequences", () => {
    const icon = '<svg viewBox="0 0 128 128"><path id="a$&b" d="M0 0"/></svg>';
    const hat = '<svg viewBox="0 0 128 128"><path id="h$&$1$`$\'" d="M1 1"/></svg>';
    const out = composeIconWithHat(icon, hat, BEANIE_TRANSFORMS["clear-day"]!, null);
    expect(out).toContain('id="a$&b"');
    expect(out).toContain('id="h$&$1$`$\'"');
    expect(out.match(/<svg\b/g)!.length).toBe(1);
    expect(out.endsWith("</svg>")).toBe(true);
  });

  it("leaves the icon alone when it is not an svg", () => {
    expect(composeIconWithHat("nope", "<svg></svg>", BEANIE_TRANSFORMS["clear-day"]!, null)).toBe("nope");
  });
});
