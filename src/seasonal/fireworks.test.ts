// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  FIREWORKS_TAG,
  FIREWORK_PALETTES,
  buildShow,
  fireworkTiming,
} from "./fireworks";

/** Deterministic rng that walks a list of values and then repeats. */
const seq = (...values: number[]) => {
  let i = 0;
  return () => values[i++ % values.length];
};

describe("buildShow", () => {
  it("has 3 to 5 bursts", () => {
    expect(buildShow(() => 0).length).toBe(3);
    expect(buildShow(() => 0.999).length).toBe(5);
  });

  it("keeps every value in range, whatever the random numbers", () => {
    for (let n = 0; n < 300; n++) {
      for (const b of buildShow()) {
        expect(b.x).toBeGreaterThanOrEqual(34);
        expect(b.x).toBeLessThanOrEqual(96);
        expect(b.y).toBeGreaterThanOrEqual(b.radius + 12);
        expect(b.y).toBeLessThanOrEqual(150);
        expect(b.radius).toBeGreaterThanOrEqual(16);
        expect(b.radius).toBeLessThanOrEqual(44);
        expect(b.particles).toBeGreaterThanOrEqual(8);
        expect(b.particles).toBeLessThanOrEqual(16);
        expect(b.delayMs).toBeGreaterThanOrEqual(0);
        expect(b.delayMs).toBeLessThanOrEqual(700);
        expect(b.durationMs).toBeGreaterThanOrEqual(1300);
        expect(b.durationMs).toBeLessThanOrEqual(2000);
        expect(FIREWORK_PALETTES).toContain(b.colors);
      }
    }
  });

  it("varies sizes and colours between shows", () => {
    const radii = new Set<number>();
    const palettes = new Set<unknown>();
    for (let n = 0; n < 50; n++) {
      for (const b of buildShow()) {
        radii.add(b.radius);
        palettes.add(b.colors);
      }
    }
    expect(radii.size).toBeGreaterThan(10);
    expect(palettes.size).toBe(FIREWORK_PALETTES.length);
  });

  it("keeps most bursts in the current-weather area at the top", () => {
    let near = 0;
    let all = 0;
    for (let n = 0; n < 400; n++) {
      for (const b of buildShow()) {
        all++;
        if (b.y <= 92) near++;
      }
    }
    expect(near / all).toBeGreaterThan(0.78);
    expect(near / all).toBeLessThan(0.98);
  });

  it("gives bigger bursts more trails", () => {
    const small = buildShow(seq(0, 0, 0, 0, 0, 0, 0, 0)).at(0)!;
    const big = buildShow(seq(0, 0.9, 0.9, 0.999, 0, 0, 0)).at(0)!;
    expect(big.radius).toBeGreaterThan(small.radius);
    expect(big.particles).toBeGreaterThanOrEqual(small.particles);
  });
});

describe("<vk-season-fireworks>", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    fireworkTiming.firstMs = [1_000, 1_000];
    fireworkTiming.gapMs = [5_000, 5_000];
  });
  afterEach(() => {
    vi.useRealTimers();
    document.body.innerHTML = "";
    fireworkTiming.firstMs = [3_000, 12_000];
    fireworkTiming.gapMs = [12_000, 22_000];
  });

  const mount = () => {
    const el = document.createElement(FIREWORKS_TAG);
    document.body.append(el);
    return el;
  };

  it("fires after the first wait, clears, then fires again after a random gap", () => {
    const el = mount();
    expect(el.children.length).toBe(0);
    vi.advanceTimersByTime(1_001);
    expect(el.children.length).toBeGreaterThanOrEqual(3);
    vi.advanceTimersByTime(3_000);
    expect(el.children.length).toBe(0);
    // Next show is 5 s after the first one started (at 6 s in total).
    vi.advanceTimersByTime(2_000);
    expect(el.children.length).toBeGreaterThanOrEqual(3);
  });

  it("writes each burst's size, colour and timing as custom properties", () => {
    const el = mount();
    vi.advanceTimersByTime(1_001);
    const burst = el.querySelector<HTMLElement>(".vk-season__fw")!;
    for (const prop of ["--fw-r", "--fw-a", "--fw-b", "--fw-delay", "--fw-dur"]) {
      expect(burst.style.getPropertyValue(prop), prop).not.toBe("");
    }
  });

  it("stops and empties when it is removed", () => {
    const el = mount();
    vi.advanceTimersByTime(1_001);
    el.remove();
    expect(el.children.length).toBe(0);
    vi.advanceTimersByTime(60_000);
    expect(el.children.length).toBe(0);
  });
});
