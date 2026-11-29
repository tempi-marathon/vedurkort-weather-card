import { moonPhaseIcon, phaseFromAge, lunarAgeDays } from "../src/details/moon-phase";
import type { MeteoconName } from "../src/icons/allowlist";

const PHASES: MeteoconName[] = [
  "moon-new",
  "moon-waxing-crescent",
  "moon-first-quarter",
  "moon-waxing-gibbous",
  "moon-full",
  "moon-waning-gibbous",
  "moon-last-quarter",
  "moon-waning-crescent",
];

const form = document.getElementById("controls") as HTMLFormElement;
const grid = document.getElementById("grid")!;

/** First day on or after `from` whose moon icon is `icon`, at 21:00 local. */
function dateForPhase(from: Date, icon: MeteoconName): Date {
  for (let i = 0; i < 32; i++) {
    const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + i, 21);
    if (moonPhaseIcon(phaseFromAge(lunarAgeDays(d))) === icon) return d;
  }
  return new Date(from.getFullYear(), from.getMonth(), from.getDate(), 21);
}

function frame(caption: string, params: Record<string, string>): HTMLElement {
  const fig = document.createElement("figure");
  const cap = document.createElement("figcaption");
  cap.textContent = caption;
  const f = document.createElement("iframe");
  f.src = `./card.html?${new URLSearchParams(params)}`;
  fig.append(cap, f);
  return fig;
}

function render(): void {
  const data = new FormData(form);
  const theme = String(data.get("theme"));
  const picked = String(data.get("state"));
  // "clear-night" is itself a condition; the other "-night" entries are
  // a day condition shown with the sun below the horizon.
  const night = picked.endsWith("-night") && picked !== "clear-night";
  const state = night ? picked.slice(0, -"-night".length) : picked;
  const appearance = String(data.get("appearance"));
  const width = String(data.get("width"));
  const effects = data.get("effects") ? "1" : "0";
  const [y, m, d] = String(data.get("date")).split("-").map(Number);
  const base = new Date(y, m - 1, d);
  document.body.classList.toggle("dark", appearance === "dark");
  grid.style.setProperty("--w", `${Number(width) + 20}px`);
  grid.replaceChildren();
  const common: Record<string, string> = {
    theme,
    state,
    appearance,
    width,
    effects,
    soon: data.get("soon") ? "1" : "0",
    bg: String(data.get("bg")),
    anim: data.get("anim") ? "1" : "0",
    chips: data.get("chips") ? "1" : "0",
  };
  grid.style.setProperty("--h", data.get("chips") ? "310px" : "230px");
  if (night) common.night = "1";
  if (state === "clear-night") {
    for (const icon of PHASES) {
      const at = dateForPhase(base, icon);
      grid.append(frame(`${icon} (${at.toDateString()})`, { ...common, at: String(at.getTime()) }));
    }
  } else {
    grid.append(frame(picked, { ...common, at: String(new Date(y, m - 1, d, 12).getTime()) }));
  }
}

form.addEventListener("input", render);
render();
