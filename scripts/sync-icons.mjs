import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const __dirname = dirname(fileURLToPath(import.meta.url));
const root = join(__dirname, "..");

const ICONS = [
  "clear-day",
  "clear-night",
  "cloudy",
  "fog",
  "fog-day",
  "fog-night",
  "hail",
  "overcast",
  "overcast-day",
  "overcast-night",
  "overcast-day-rain",
  "overcast-night-rain",
  "overcast-day-snow",
  "overcast-night-snow",
  "overcast-day-sleet",
  "overcast-night-sleet",
  "overcast-day-hail",
  "overcast-night-hail",
  "extreme-rain",
  "extreme-day-rain",
  "extreme-night-rain",
  "extreme",
  "extreme-day",
  "extreme-night",
  "extreme-snow",
  "extreme-day-snow",
  "extreme-night-snow",
  "extreme-sleet",
  "extreme-day-sleet",
  "extreme-night-sleet",
  "extreme-hail",
  "extreme-day-hail",
  "extreme-night-hail",
  "extreme-fog",
  "extreme-day-fog",
  "extreme-night-fog",
  "extreme-thunderstorms-extreme",
  "extreme-thunderstorms-extreme-day",
  "extreme-thunderstorms-extreme-night",
  "extreme-thunderstorms-extreme-rain",
  "extreme-thunderstorms-extreme-day-rain",
  "extreme-thunderstorms-extreme-night-rain",
  "rain",
  "snow",
  "sleet",
  "partly-cloudy-day",
  "partly-cloudy-night",
  "thunderstorms",
  "thunderstorms-day",
  "thunderstorms-night",
  "thunderstorms-rain",
  "thunderstorms-day-rain",
  "thunderstorms-night-rain",
  "wind",
  "weather-alert",
  "code-yellow",
  "code-orange",
  "code-red",
  "avalanche-danger-alert",
  "cyclone-alert",
  "dust",
  "extreme-smoke",
  "not-available",
  "sunrise",
  "sunset",
  "moon-new",
  "moon-waxing-crescent",
  "moon-first-quarter",
  "moon-waxing-gibbous",
  "moon-full",
  "moon-waning-gibbous",
  "moon-last-quarter",
  "moon-waning-crescent",
  "humidity",
  "barometer",
  "barometer-low",
  "barometer-moderate",
  "barometer-high",
  "barometer-very-high",
  "barometer-extreme",
  "thermometer",
  "thermometer-raindrop",
  "pollen",
  "pollen-grass",
  "pollen-grass-low",
  "pollen-grass-high",
  "pollen-tree",
  "pollen-tree-low",
  "pollen-tree-high",
  "pollen-weed",
  "pollen-weed-low",
  "pollen-weed-high",
  "uv-index",
  "uv-index-1",
  "uv-index-2",
  "uv-index-3",
  "uv-index-4",
  "uv-index-5",
  "uv-index-6",
  "uv-index-7",
  "uv-index-8",
  "uv-index-9",
  "uv-index-10",
  "uv-index-11",
  "uv-index-11-plus",
  "wind-beaufort-0",
  "wind-beaufort-1",
  "wind-beaufort-2",
  "wind-beaufort-3",
  "wind-beaufort-4",
  "wind-beaufort-5",
  "wind-beaufort-6",
  "wind-beaufort-7",
  "wind-beaufort-8",
  "wind-beaufort-9",
  "wind-beaufort-10",
  "wind-beaufort-11",
  "wind-beaufort-12",
  "wind-direction-n",
  "wind-direction-ne",
  "wind-direction-e",
  "wind-direction-se",
  "wind-direction-s",
  "wind-direction-sw",
  "wind-direction-w",
  "wind-direction-nw",
  "beanie",
];

const STYLES = ["fill", "flat", "line", "monochrome"];
const PACKAGES = [
  { name: "@meteocons/svg", dest: "animated" },
  { name: "@meteocons/svg-static", dest: "static" },
];

const UNSAFE_SVG_PATTERNS = [
  /<script\b/i,
  /\bon[a-z]+\s*=/i,
  /javascript:/i,
];

function assertSafeSvg(content, label) {
  for (const pattern of UNSAFE_SVG_PATTERNS) {
    if (pattern.test(content)) {
      throw new Error(`Unsafe SVG content in ${label}`);
    }
  }
}

function resolvePkg(name) {
  return dirname(require.resolve(`${name}/package.json`));
}

function sync() {
  const outRoot = join(root, "src/assets/meteocons");
  let copied = 0;
  let missing = 0;

  for (const pkg of PACKAGES) {
    const pkgRoot = resolvePkg(pkg.name);
    for (const style of STYLES) {
      const styleDir = join(pkgRoot, style);
      if (!existsSync(styleDir)) {
        console.warn(`Missing style dir: ${styleDir}`);
        continue;
      }
      const destDir = join(outRoot, pkg.dest, style);
      mkdirSync(destDir, { recursive: true });
      for (const icon of ICONS) {
        const src = join(styleDir, `${icon}.svg`);
        const dest = join(destDir, `${icon}.svg`);
        if (!existsSync(src)) {
          console.warn(`Missing icon: ${pkg.name}/${style}/${icon}.svg`);
          missing += 1;
          continue;
        }
        const label = `${pkg.name}/${style}/${icon}.svg`;
        const content = readFileSync(src, "utf8");
        assertSafeSvg(content, label);
        copyFileSync(src, dest);
        copied += 1;
      }
    }
  }

  console.log(`Synced ${copied} icons (${missing} missing)`);
  console.log(
    `Sample: ${readdirSync(join(outRoot, "animated", "fill")).slice(0, 8).join(", ")}`,
  );
}

sync();
