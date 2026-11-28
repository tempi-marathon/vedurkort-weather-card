// @vitest-environment jsdom
import { describe, expect, it } from "vitest";

describe("card picker registration", () => {
  it("lists exactly one entry, named Skyline Weather Card, and no legacy entry", async () => {
    window.customCards = [];
    await import("./main");
    expect(window.customCards).toHaveLength(1);
    expect(window.customCards[0]).toMatchObject({
      type: "skyline-weather-card",
      name: "Skyline Weather Card",
    });
    expect(
      window.customCards.some((c) => c.type === "vedurkort-weather-card"),
    ).toBe(false);
  });
});
