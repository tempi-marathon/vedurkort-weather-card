# Skyline Weather Card

[![HACS](https://img.shields.io/badge/HACS-41BDF5?style=for-the-badge&logo=homeassistantcommunitystore&logoColor=white)](https://hacs.xyz/)
[![Home Assistant](https://img.shields.io/badge/Home%20Assistant-Lovelace-18BCF2?style=for-the-badge&logo=homeassistant&logoColor=white)](https://www.home-assistant.io/)
[![License: MIT](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-Ready-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Buy me a coffee](https://img.shields.io/badge/Donate-Buy%20me%20a%20coffee-red?style=for-the-badge&logo=kofi)](https://ko-fi.com/tempi_marathon/tip)

> **Formerly Veðurkort Weather Card.** Existing `custom:vedurkort-weather-card` configs keep working unchanged; new setups should use `custom:skyline-weather-card`. (Veðurkort is Icelandic for “weather card”.)

Home Assistant Lovelace weather card with **[Meteocons](https://meteocons.com/)** icons, optional CSS weather backgrounds, and Chart.js daily/hourly forecasts.

**Custom type:** `custom:skyline-weather-card` (the legacy `custom:vedurkort-weather-card` still works)

| Daily tab | Hourly tab | Icon style | Pressure sheet | Fog |
| --- | --- | --- | --- | --- |
| ![Forecast tabs, Daily tab on a sunny day](https://raw.githubusercontent.com/tempi-marathon/vedurkort-weather-card/main/images/vedurkort-tabs-daily.png) | ![Forecast tabs, Hourly tab at night with the moon phase](https://raw.githubusercontent.com/tempi-marathon/vedurkort-weather-card/main/images/vedurkort-tabs-hourly.png) | ![Line icon style with the daily forecast](https://raw.githubusercontent.com/tempi-marathon/vedurkort-weather-card/main/images/vedurkort-line-icons.png) | ![Pressure detail sheet with low, normal and high scale](https://raw.githubusercontent.com/tempi-marathon/vedurkort-weather-card/main/images/vedurkort-pressure.png) | ![Fog scene with the Daily tab](https://raw.githubusercontent.com/tempi-marathon/vedurkort-weather-card/main/images/vedurkort-fog.png) |

Optional [seasonal theme](docs/02-configuration.md#seasonal-theme) (Christmas and New Year):

| Christmas, day | Christmas, night with Santa | Christmas, snow | New Year, fireworks |
| --- | --- | --- | --- |
| ![Christmas lights and a beanie on the sun](https://raw.githubusercontent.com/tempi-marathon/vedurkort-weather-card/main/images/vedurkort-christmas-day.png) | ![Christmas lights, a beanie on the moon and Santa's sleigh](https://raw.githubusercontent.com/tempi-marathon/vedurkort-weather-card/main/images/vedurkort-christmas-night.png) | ![Christmas lights, snow drift and a beanie on the snow cloud](https://raw.githubusercontent.com/tempi-marathon/vedurkort-weather-card/main/images/vedurkort-christmas-snow.png) | ![New Year gold line, balloons and fireworks](https://raw.githubusercontent.com/tempi-marathon/vedurkort-weather-card/main/images/vedurkort-new-year.png) |

## Features

- Compose sections independently: current weather, daily forecast, hourly forecast (any combination)
- **Meteocons** — styles `fill` / `flat` / `line` / `monochrome`, animated or static
- Day/night condition icons; cloudy / precip / storm icons follow `cloud_coverage`
- Optional CSS condition backgrounds (`off` / `static` / `animated`)
- Optional **seasonal theme** — Christmas lights, snow drift, a beanie on the sun, moon and clouds and Santa's sleigh at night, or a New Year gold edge with occasional fireworks; `auto` follows the calendar (see [Configuration](docs/02-configuration.md#seasonal-theme))
- Detail chips (sun, humidity, wind, UV, pressure, and more) with tap-to-open detail sheets
- Reorder detail chips in the visual editor (drag or ▲/▼); smart chips show sun and moon on the row only near sunrise/sunset or a major moon phase (otherwise under More), and humidity, dew point and pressure only at extremes
- Moon-phase icon on clear nights
- Pressure detail with a low/normal/high scale and forecast graph; the pressure icon shows five levels (low to extreme)
- Optional **Daily / Hourly tabs** to show both forecasts in one area, with configurable tab order and default tab
- Layout presets: `default`, `compact`, or `minimal`
- Full visual editor — configure everything in the UI, no YAML required
- Optional **weather alerts** via [CAP Alerts](https://github.com/seevee/cap_alerts) or core [MeteoAlarm](https://www.home-assistant.io/integrations/meteoalarm/)
- Optional **pollen** chip via companion [Pollen](https://github.com/tempi-marathon/ha-pollen) (Europe / CAMS)
- Localized UI (`en`, `nl`, `is`) — see [7. Localization](docs/07-localization.md)

<!-- ha-marketplace:exclude-start -->
## Install

**Home Assistant 2023.9+** recommended for live forecasts (`weather/subscribe_forecast`).

[![Open Skyline Weather Card on Home Assistant Community Store (HACS).](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=tempi-marathon&repository=vedurkort-weather-card&category=plugin)

1. Open HACS → search for **Skyline Weather Card**, or use the button above
2. Download / install the card
3. Reload the browser (or refresh Lovelace resources), then **Add card** and search for **Skyline**

On **Home Assistant 2026.11+**, install from **Settings → Marketplace**; the same button opens Marketplace after you upgrade.

<!-- ha-marketplace:exclude-end -->

Full guide (including resource paths): [1. Installation](docs/01-installation.md)

## Documentation

[1. Installation](docs/01-installation.md) ·
[2. Configuration](docs/02-configuration.md) ·
[3. Usage](docs/03-usage.md) ·
[4. Weather alerts](docs/04-alerts.md) ·
[5. Pollen](docs/05-pollen.md) ·
[6. Examples](docs/06-examples.md) ·
[7. Localization](docs/07-localization.md) ·
[8. Credits](docs/08-credits.md)

Development: [CONTRIBUTING.md](CONTRIBUTING.md)

## Donate

[![ko-fi](https://ko-fi.com/img/githubbutton_sm.svg)](https://ko-fi.com/Z6A229BZSN)

## License

MIT — see [LICENSE](LICENSE).

Meteocons icons are MIT licensed — copyright © Bas Milius. See [NOTICE](NOTICE), [meteocons.com](https://meteocons.com/), and the [Meteocons LICENSE](https://github.com/basmilius/meteocons/blob/main/LICENSE).
