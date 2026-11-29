import { describe, expect, it } from "vitest";
import type { BackgroundScene } from "../backgrounds/scenes";
import type { MeteoconName } from "../icons/allowlist";
import { CLOUD_ICONS, MOON_ICONS, getTheme } from "./registry";
import { hatOnDisc } from "./rules";
import {
  BEANIE_TRANSFORMS,
  beanieTransform,
  buildDecoration,
  driftAllowed,
  fireworksAllowed,
  gateAllows,
  iconDecorationFor,
} from "./rules";

const ALL_SCENES: BackgroundScene[] = [
  "clear-day",
  "clear-night",
  "partlycloudy-day",
  "partlycloudy-night",
  "cloudy",
  "cloudy-night",
  "rain",
  "pouring",
  "snow",
  "snowy-rainy",
  "lightning",
  "lightning-rainy",
  "hail",
  "fog",
  "fog-night",
  "wind",
  "exceptional",
];

describe("driftAllowed (Christmas snow drift)", () => {
  it("is true only for the snow scene", () => {
    for (const scene of ALL_SCENES) {
      expect(driftAllowed(scene), scene).toBe(scene === "snow");
    }
  });

  it("excludes sleet, rain and the alert-escalated scene", () => {
    expect(driftAllowed("snowy-rainy")).toBe(false);
    expect(driftAllowed("rain")).toBe(false);
    expect(driftAllowed("exceptional")).toBe(false);
  });

  it("the snow gate follows the same rule", () => {
    expect(gateAllows("snow", "snow", "snowy")).toBe(true);
    expect(gateAllows("snow", "clear-night", "snowy")).toBe(false);
  });
});

describe("beanie table (Christmas)", () => {
  const eligible: MeteoconName[] = ["clear-day", ...MOON_ICONS, ...CLOUD_ICONS];

  it("has an entry for every eligible icon", () => {
    for (const icon of eligible) {
      expect(beanieTransform(icon), icon).not.toBeNull();
    }
  });

  it("matches the registry's Christmas icon list exactly", () => {
    const rule = getTheme("christmas").iconRule!;
    expect([...rule.icons].sort()).toEqual([...eligible].sort());
    expect(Object.keys(BEANIE_TRANSFORMS).sort()).toEqual([...eligible].sort());
  });

  it("gives no beanie to other icons", () => {
    const others: MeteoconName[] = [
      "overcast-day-sleet",
      "overcast-day-hail",
      "extreme-day-rain",
      "fog-night",
      "extreme-night",
      "extreme-day",
      "weather-alert",
      "not-available",
      "thunderstorms-night",
    ];
    for (const icon of others) {
      expect(beanieTransform(icon), icon).toBeNull();
      expect(iconDecorationFor("christmas", icon), icon).toBeNull();
    }
  });

  it("sits on the lit side: right for waxing phases, left for waning phases", () => {
    for (const icon of [
      "moon-waxing-crescent",
      "moon-first-quarter",
      "moon-waxing-gibbous",
    ] as MeteoconName[]) {
      expect(beanieTransform(icon)!.dx, icon).toBeGreaterThan(0);
      expect(beanieTransform(icon)!.rotateDeg, icon).toBeGreaterThan(0);
    }
    for (const icon of [
      "moon-waning-gibbous",
      "moon-last-quarter",
      "moon-waning-crescent",
    ] as MeteoconName[]) {
      expect(beanieTransform(icon)!.dx, icon).toBeLessThan(0);
      expect(beanieTransform(icon)!.rotateDeg, icon).toBeLessThan(0);
    }
  });

  it("shifts crescents onto the lit horn and scales them down", () => {
    const waxing = beanieTransform("moon-waxing-crescent")!;
    const waning = beanieTransform("moon-waning-crescent")!;
    expect(waxing.dx).toBeGreaterThan(0);
    expect(waning.dx).toBeLessThan(0);
    expect(waxing.scale).toBeLessThan(1);
    expect(waning.scale).toBeLessThan(1);
  });

  it("the full moon hat sits on top with a slight tilt", () => {
    for (const icon of ["moon-full"] as MeteoconName[]) {
      const t = beanieTransform(icon)!;
      expect(Math.abs(t.rotateDeg), icon).toBeGreaterThan(0);
      expect(Math.abs(t.rotateDeg), icon).toBeLessThanOrEqual(10);
    }
  });

  it("the sun hat is larger than the moon hats, to cover the rays", () => {
    expect(beanieTransform("clear-day")!.scale).toBeGreaterThanOrEqual(1.15);
  });

  it("moves with the animated moon, sways on the sun, stays still on the new moon", () => {
    const motion = (i: MeteoconName) => {
      const d = iconDecorationFor("christmas", i);
      return d?.kind === "beanie" ? d.motion : undefined;
    };
    expect(motion("moon-waning-crescent")).toEqual({ kind: "follow" });
    expect(motion("clear-night")).toEqual({ kind: "follow" });
    expect(motion("clear-day")?.kind).toBe("sway");
    expect(motion("moon-new")).toBeNull();
  });

  it("the new moon hat lies on its side inside the empty disc", () => {
    const t = beanieTransform("moon-new")!;
    expect(Math.abs(t.rotateDeg)).toBeGreaterThanOrEqual(60);
    // Lower than a hat worn on top of the disc would be.
    expect(t.dy).toBeGreaterThan(hatOnDisc(64, 0.9).dy);
  });

  it("the generic clear-night icon is lit on the left, so the hat sits left", () => {
    const t = beanieTransform("clear-night")!;
    expect(t.dx).toBeLessThan(0);
    expect(t.rotateDeg).toBeLessThan(0);
  });

  it("returns a beanie decoration for eligible icons under Christmas", () => {
    const d = iconDecorationFor("christmas", "clear-day");
    expect(d?.kind).toBe("beanie");
  });

  it("never gives a beanie under the New Year theme", () => {
    for (const icon of ["clear-day", ...MOON_ICONS] as MeteoconName[]) {
      const d = iconDecorationFor("new_year", icon);
      expect(d?.kind === "beanie", icon).toBe(false);
    }
  });
});

describe("sparkle (New Year)", () => {
  it("applies to the clear-night family and not to the sun", () => {
    for (const icon of MOON_ICONS) {
      expect(iconDecorationFor("new_year", icon)?.kind, icon).toBe("sparkle");
    }
    expect(iconDecorationFor("new_year", "clear-day")).toBeNull();
    expect(iconDecorationFor("new_year", "rain")).toBeNull();
  });

  it("is not used under Christmas", () => {
    for (const icon of MOON_ICONS) {
      expect(iconDecorationFor("christmas", icon)?.kind).not.toBe("sparkle");
    }
  });
});

describe("fireworksAllowed (New Year calm night)", () => {
  const CALM_NIGHT: BackgroundScene[] = [
    "clear-night",
    "partlycloudy-night",
    "cloudy-night",
  ];

  it("is true for exactly the three night scenes with a recognised calm condition", () => {
    const pairs: Array<[BackgroundScene, string]> = [
      ["clear-night", "clear-night"],
      ["clear-night", "sunny"],
      ["partlycloudy-night", "partlycloudy"],
      ["cloudy-night", "cloudy"],
    ];
    for (const [scene, cond] of pairs) {
      expect(fireworksAllowed(scene, cond), `${scene}/${cond}`).toBe(true);
    }
  });

  it("is false for every other scene, whatever the condition", () => {
    for (const scene of ALL_SCENES) {
      if (CALM_NIGHT.includes(scene)) continue;
      for (const cond of ["clear-night", "sunny", "partlycloudy", "cloudy"]) {
        expect(fireworksAllowed(scene, cond), `${scene}/${cond}`).toBe(false);
      }
    }
  });

  it("is false for day scenes, rain, snow, fog, thunderstorm, wind, hail and the alert scene", () => {
    for (const scene of [
      "clear-day",
      "partlycloudy-day",
      "cloudy",
      "rain",
      "pouring",
      "snow",
      "snowy-rainy",
      "lightning",
      "lightning-rainy",
      "hail",
      "fog",
      "fog-night",
      "wind",
      "exceptional",
    ] as BackgroundScene[]) {
      expect(fireworksAllowed(scene, "clear-night"), scene).toBe(false);
    }
  });

  it("is false for an unrecognised or missing condition even on a clear-night scene (conditionToScene default)", () => {
    expect(fireworksAllowed("clear-night", "foo")).toBe(false);
    expect(fireworksAllowed("clear-night", "")).toBe(false);
    expect(fireworksAllowed("clear-night", undefined)).toBe(false);
    expect(fireworksAllowed("cloudy-night", "unknown")).toBe(false);
  });

  it("is false for non-calm raw conditions on a night scene", () => {
    for (const cond of [
      "rainy",
      "snowy",
      "fog",
      "lightning",
      "windy",
      "hail",
    ]) {
      expect(fireworksAllowed("clear-night", cond), cond).toBe(false);
    }
  });

  it("the calmNight gate follows the same rule", () => {
    expect(gateAllows("calmNight", "clear-night", "clear-night")).toBe(true);
    expect(gateAllows("calmNight", "clear-night", "foo")).toBe(false);
  });
});

describe("buildDecoration", () => {
  const base = {
    scene: "clear-night" as BackgroundScene,
    condition: "clear-night",
    effectsEnabled: true,
    iconName: "moon-full" as MeteoconName,
  };

  it("returns null when there is no theme", () => {
    expect(buildDecoration({ ...base, theme: "none" })).toBeNull();
  });

  it("New Year: fireworks only with effects on and a calm night", () => {
    expect(buildDecoration({ ...base, theme: "new_year" })!.fireworks).toBe(
      true,
    );
    expect(
      buildDecoration({ ...base, theme: "new_year", effectsEnabled: false })!
        .fireworks,
    ).toBe(false);
    expect(
      buildDecoration({ ...base, theme: "new_year", condition: "foo" })!
        .fireworks,
    ).toBe(false);
    expect(
      buildDecoration({
        ...base,
        theme: "new_year",
        scene: "rain",
        condition: "rainy",
      })!.fireworks,
    ).toBe(false);
  });

  it("Christmas: Santa only with effects on and a calm night", () => {
    const santa = (o: object) =>
      buildDecoration({ ...base, theme: "christmas", ...o })!.santa;
    expect(santa({ scene: "clear-night", condition: "clear-night" })).toBe(true);
    expect(santa({ scene: "cloudy-night", condition: "cloudy" })).toBe(true);
    expect(santa({ scene: "clear-night", condition: "clear-night", effectsEnabled: false })).toBe(false);
    expect(santa({ scene: "clear-day", condition: "sunny" })).toBe(false);
    expect(santa({ scene: "snow", condition: "snowy" })).toBe(false);
    expect(santa({ scene: "clear-night", condition: "unknown" })).toBe(false);
  });

  it("New Year never has Santa", () => {
    const d = buildDecoration({ ...base, theme: "new_year", scene: "clear-night", condition: "clear-night" })!;
    expect(d.santa).toBe(false);
    expect(d.fireworks).toBe(true);
  });

  it("Christmas never runs fireworks, whatever the effects option is", () => {
    for (const effectsEnabled of [true, false]) {
      const d = buildDecoration({
        ...base,
        theme: "christmas",
        effectsEnabled,
      })!;
      expect(d.fireworks).toBe(false);
    }
  });

  it("Christmas: drift only on the snow scene", () => {
    expect(
      buildDecoration({
        ...base,
        theme: "christmas",
        scene: "snow",
        condition: "snowy",
      })!.drift,
    ).toBe(true);
    expect(buildDecoration({ ...base, theme: "christmas" })!.drift).toBe(false);
  });

  it("uses the theme's edge decoration", () => {
    expect(buildDecoration({ ...base, theme: "christmas" })!.edge).toBe(
      "lights",
    );
    expect(buildDecoration({ ...base, theme: "new_year" })!.edge).toBe(
      "gold-line",
    );
  });
});

describe("newYearBalloonYear", () => {
  it("is the coming year: next year before January, the current one in January", async () => {
    const { newYearBalloonYear } = await import("./rules");
    expect(newYearBalloonYear(new Date(2026, 11, 27))).toBe("2027");
    expect(newYearBalloonYear(new Date(2026, 11, 31, 23, 59))).toBe("2027");
    expect(newYearBalloonYear(new Date(2027, 0, 1))).toBe("2027");
    expect(newYearBalloonYear(new Date(2027, 0, 2))).toBe("2027");
    expect(newYearBalloonYear(new Date(2026, 6, 4))).toBe("2027");
  });
});

describe("beanie placement from the moon geometry", () => {
  it("puts the hat base on the disc outline at the lit horn", async () => {
    const { hatOnDisc, LIT_HORN_X, BEANIE_ORIGIN } = await import("./rules");
    for (const [icon, hornX] of Object.entries(LIT_HORN_X)) {
      const t = hatOnDisc(hornX!, 1);
      const rad = (t.rotateDeg * Math.PI) / 180;
      // Base centre after the transform (hat base is 8 units above the origin).
      const x = BEANIE_ORIGIN.x + t.dx + 8 * Math.sin(rad);
      const y = BEANIE_ORIGIN.y + t.dy - 8 * Math.cos(rad);
      const onCircle = Math.hypot(x - 64, y - 64);
      expect(onCircle, icon).toBeGreaterThan(30.5);
      expect(onCircle, icon).toBeLessThan(32.5);
      expect(x, icon).toBeCloseTo(hornX!, 0);
    }
  });

  it("follows the lit part: the hat moves toward the lit side as the phase shrinks", () => {
    const x = (i: MeteoconName) => beanieTransform(i)!.dx;
    expect(x("moon-waning-gibbous")).toBeGreaterThan(x("moon-last-quarter"));
    expect(x("moon-last-quarter")).toBeGreaterThan(x("moon-waning-crescent"));
    expect(x("moon-waxing-gibbous")).toBeLessThan(x("moon-first-quarter"));
    expect(x("moon-first-quarter")).toBeLessThan(x("moon-waxing-crescent"));
  });

  it("lit side: waxing right, waning and generic clear-night left", async () => {
    const { litSide } = await import("./rules");
    expect(litSide("moon-waxing-crescent")).toBe("right");
    expect(litSide("moon-waning-gibbous")).toBe("left");
    expect(litSide("clear-night")).toBe("left");
    expect(iconDecorationFor("new_year", "clear-night")).toEqual({
      kind: "sparkle",
      side: "left",
    });
    expect(iconDecorationFor("new_year", "moon-first-quarter")).toEqual({
      kind: "sparkle",
      side: "right",
    });
  });
});
