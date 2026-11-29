# 2. Configuration

All options can be set in the visual editor. YAML details are below.

Enable any combination of `show_current`, `daily.display` (not `off`), and `hourly.enabled`. When both forecasts are on, daily is shown above hourly (or as tabs, see [Forecast tabs](#forecast-tabs)). If all three are off, the card shows a short configuration hint.

See also: [3. Usage](03-usage.md) · [4. Weather alerts](04-alerts.md) · [5. Pollen](05-pollen.md) · [6. Examples](06-examples.md)

## Card options

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `type` | string | **Required** | Must be `custom:skyline-weather-card` (the legacy `custom:vedurkort-weather-card` is still accepted). |
| `entity` | string | **Required** | A `weather.*` entity. |
| `name` | string | none | Override the location/title. Falls back to the entity friendly name. |
| `show_name` | boolean | `true` | Show the location/title header at the top of the card. |
| `layout` | string | `default` | Visual density: `default`, `compact` (smaller hero), or `minimal` (smaller temp + icon; denser detail chips). |
| `icon_style` | string | `fill` | Meteocons style: `fill`, `flat`, `line`, or `monochrome`. |
| `animated_icons` | boolean | `true` | Use animated Meteocons (`true`) or static SVGs (`false`). Independent of the card background. |
| `background` | string | `off` | Condition CSS scene: `off` (none), `static` (full scene frozen, including rain/hail/wind), or `animated` (full motion). Cloud layer opacity is lightly scaled from `cloud_coverage` when available. Animated scenes pause when the card is off-screen, the tab is hidden, or the user prefers reduced motion (dialog scenes included). |
| `seasonal_theme` | string | `off` | Opt-in seasonal decorations: `off`, `auto`, `christmas`, or `new_year`. See [Seasonal theme](#seasonal-theme). Independent of `background` and `animated_icons`. |
| `seasonal_effects` | boolean | `true` | Enables the motion effects of the active seasonal theme (New Year fireworks, Santa's sleigh at Christmas). Does nothing when `seasonal_theme` is `off`. Independent of `background` and `animated_icons`: `background: static` does not stop it, so use `seasonal_effects: false` for a card without any seasonal motion. An empty value (`seasonal_effects:`) counts as `true`. |
| `animated_background` | boolean | — | **Deprecated.** Prefer `background`. `true` migrates to `animated`, `false`/absent to `off`. |
| `show_current` | boolean | `true` | Show the current weather section (condition, temperature, icon). Detail chips only appear when this is on. |
| `smart_chips` | boolean | `false` | Keep the chip row focused on what matters right now. Everything else you enabled stays one tap away under **More**. Spare room on the row is filled with your other chips; sun and moon show on the row only near a change and otherwise wait under **More** (see [Smart chips](#smart-chips)). |
| `chip_order` | list | omitted (built-in order) | Order of the detail chips. Allowed ids: `sun`, `moon`, `humidity`, `wind`, `uv_index`, `pressure`, `cloud_coverage`, `dew_point`, `visibility`, `precipitation`, `precipitation_probability`, `pollen`. Unknown ids are ignored, duplicates count once, and ids you leave out follow in the built-in order. With `smart_chips: false` chips show in this order; with `smart_chips: true` it orders **More** and breaks ties between equally important chips. It does not turn chips on — the `show_*` options still do. Set it by dragging or with the ▲/▼ buttons in the editor; **Reset order** removes it. |
| `show_sun` | boolean | `false` | Show the next sunrise or sunset (sunset while the sun is up, sunrise while down). With `smart_chips`, it leads the row in the 60 minutes before sunrise/sunset; otherwise it stays under **More**. |
| `show_moon` | boolean | `false` | Show the moon phase chip (computed on-device; no moon entity required). Tap opens phase, illumination, and lunation progress. With `smart_chips`, it is noteworthy within 24 hours of a new moon, first quarter, full moon, or last quarter; otherwise it stays under **More**. |
| `show_humidity` | boolean | `false` | Show humidity. |
| `show_wind` | boolean | `false` | Show a single current-wind chip (speed + direction, optional gust) with Beaufort icon. |
| `wind_speed_unit` | string | `native` | Display unit for the current wind chip and wind detail sheet/chart: `native` (Home Assistant), `km/h`, `beaufort`, `m/s`, or `mph`. |
| `show_uv_index` | boolean | `false` | Show UV index. |
| `show_pressure` | boolean | `false` | Show pressure. |
| `show_cloud_coverage` | boolean | `false` | Show cloud coverage (%). |
| `show_feels_like` | boolean | `false` | Show feels-like / apparent temperature beside the main temperature. |
| `show_dew_point` | boolean | `false` | Show dew point. |
| `show_visibility` | boolean | `false` | Show visibility. |
| `show_precipitation` | boolean | `false` | Show current precipitation amount. |
| `show_precipitation_probability` | boolean | `false` | Show current precipitation probability (%). |
| `daily` | object | see below | Daily forecast section options. |
| `hourly` | object | see below | Hourly forecast section options. |
| `forecast_tabs` | boolean | `false` | Show daily and hourly as **Daily / Hourly tabs** in one forecast area instead of stacked. Only takes effect when `daily.display` is `inline` and `hourly.enabled` is `true`; otherwise it is ignored. See [Forecast tabs](#forecast-tabs). |
| `forecast_tabs_order` | string | `daily_first` | Tab order: `daily_first` (Daily \| Hourly) or `hourly_first` (Hourly \| Daily). |
| `forecast_tabs_default` | string | `first` | Tab open on load: `first` (the leftmost tab), `daily`, or `hourly`. |
| `show_alerts` | boolean | `false` | Show a weather-alert summary when an alert source is configured and at least one **active** warning exists. Hidden when idle. Requires `show_current: true` for strip placement on the current-weather section. |
| `alerts_device` | string | none | [CAP Alerts](https://github.com/seevee/cap_alerts) **device id** — discovers all per-alert sensors under that device. Recommended for CAP Alerts usage. Auto-detected when you have exactly one CAP device. |
| `alerts_entities` | list | none | One or more alert entities (e.g. `binary_sensor.meteoalarm`). Active warnings from all entities are merged. |
| `show_pollen` | boolean | `false` | Show a pollen chip when a [Pollen](https://github.com/tempi-marathon/ha-pollen) device is available. Tap opens a detail sheet with species and the full hourly forecast. Europe (CAMS) only. |
| `pollen_device` | string | none | [Pollen](https://github.com/tempi-marathon/ha-pollen) **device id**. Auto-detected when exactly one Pollen device exists. |
| `tap_action` | object | detail | Lovelace action on tap of the current-weather block. Default opens the current-conditions detail sheet. Use `{ action: more-info }` for Home Assistant’s entity dialog. |
| `hold_action` | object | none | Lovelace action on hold. |
| `double_tap_action` | object | none | Lovelace action on double-tap. |
| `condition_entity` | string | none | Optional override for the **current** condition (background scene, main icon, condition label). Forecast sections still use `entity`. Handy for testing scenes via an `input_select` of HA condition strings. |
| `temperature_entity` | string | none | Optional sensor override for current temperature. |
| `humidity_entity` | string | none | Optional sensor override for humidity. |
| `wind_speed_entity` | string | none | Optional sensor override for wind speed. |
| `wind_bearing_entity` | string | none | Optional sensor override for wind bearing (degrees). |
| `wind_gust_entity` | string | none | Optional sensor override for wind gust. |
| `uv_index_entity` | string | none | Optional sensor override for UV index. |
| `pressure_entity` | string | none | Optional sensor override for pressure. |
| `cloud_coverage_entity` | string | none | Optional sensor override for cloud coverage. |
| `feels_like_entity` | string | none | Optional sensor override for feels-like temperature. |
| `dew_point_entity` | string | none | Optional sensor override for dew point. |
| `visibility_entity` | string | none | Optional sensor override for visibility. |
| `precipitation_entity` | string | none | Optional sensor override for precipitation amount. |
| `precipitation_probability_entity` | string | none | Optional sensor override for precipitation probability. |
| `sun_entity` | string | `sun.sun` | Entity used for sunrise/sunset times and hourly day/night icon picking. |

## Seasonal theme

An opt-in layer of small decorations, off by default. A card without `seasonal_theme` looks exactly as before.

```yaml
type: custom:skyline-weather-card
entity: weather.home
seasonal_theme: auto
seasonal_effects: true
```

| `seasonal_theme` | What you get |
| --- | --- |
| `off` | Nothing (default). |
| `auto` | Follows the calendar using the **local date of the device showing the card**: Christmas from 1 December to 26 December, New Year from 27 December to 2 January (both end dates included), nothing otherwise. `auto` means "every theme the card knows about": later releases may add themes and date windows, and `auto` will then include them. Choose a fixed theme or `off` if you do not want that. |
| `christmas` | A traditional string of coloured bulbs along the top edge (red, amber, green and blue, taken from your theme colours), glowing and twinkling slowly. A small snow drift settles along the bottom edge **only while it is snowing**. A red-and-white beanie sits on the main sun (clear day), moon (clear night; placed on the lit side) and on the front cloud of the partly cloudy, cloudy, rain and snow icons, moving with the icon. With `seasonal_effects: true`, Santa's sleigh occasionally flies across the sky on calm nights. |
| `new_year` | A thin gold line along the top edge with a few small hanging stars, and four gold, black and silver number-shaped balloons in the centre spelling the coming year (for example 2027; the year comes from the same device date as `auto`). With `seasonal_effects: true`, an occasional volley of fireworks every 12 to 22 seconds or so: three to five bursts at once, each with its own random size, colour and position. |

A forced theme (`christmas` or `new_year`) applies on any date.

| Christmas, day | Christmas, night with Santa | Christmas, snow | New Year, fireworks |
| --- | --- | --- | --- |
| ![Christmas lights and a beanie on the sun](https://raw.githubusercontent.com/tempi-marathon/vedurkort-weather-card/main/images/vedurkort-christmas-day.png) | ![Christmas lights, a beanie on the moon and Santa's sleigh](https://raw.githubusercontent.com/tempi-marathon/vedurkort-weather-card/main/images/vedurkort-christmas-night.png) | ![Christmas lights, snow drift and a beanie on the snow cloud](https://raw.githubusercontent.com/tempi-marathon/vedurkort-weather-card/main/images/vedurkort-christmas-snow.png) | ![New Year gold line, balloons and fireworks](https://raw.githubusercontent.com/tempi-marathon/vedurkort-weather-card/main/images/vedurkort-new-year.png) |

**Fireworks and Santa's sleigh** only run on calm nights: a clear, partly cloudy or cloudy condition **and** night. They never run in rain, snow, fog, thunderstorms, wind, hail, for unrecognised conditions, or during the day. They pause when the card is off-screen or the tab is hidden.

**Motion and accessibility.** The decorations sit above the weather scene and below the text, ignore taps and are hidden from screen readers. They work even when `background` is `off` and `animated_icons` is `false`. When the system asks for reduced motion, the decorations stay as still images: the lights stop blinking and there are no fireworks, sleigh or twinkles.

Decorations only appear on the main current-conditions icon, never on forecast icons.

## Smart chips

With `smart_chips: true` the row is one line: chips that matter right now come first, the rest of your enabled chips fill any spare room in `chip_order`, and whatever doesn't fit sits under **More**.

- **Sun**: noteworthy during the 60 minutes before the next sunrise or sunset, and then ranked first. Otherwise it stays under **More** and never fills spare room on the row.
- **Moon**: noteworthy within 24 hours of a new moon, first quarter, full moon, or last quarter, ranked last among noteworthy chips. Otherwise it stays under **More** and never fills spare room on the row.
- **Quiet chips** (other than sun and moon) fill spare room on the row, but never push out a noteworthy chip. Turning off the noteworthy chips lets the next chips in your order move up from **More**.
- **Weather chips** (wind, UV, precipitation, fog, pollen, …) join the row when their value is noteworthy and are ranked by severity; `chip_order` breaks ties.
- **Humidity, dew point and pressure** are noteworthy only at extremes: humidity ≤ 25% or ≥ 80%, dew point below 5 °C or at 18 °C and above, pressure below 990 hPa or above 1030 hPa. Between those values they are quiet chips that only use spare room.
- If the last chip and **More** don't both fit on one line, the least important chip moves into **More** so **More** stays on the first line. The row then holds that layout until the card width or the data changes.

<img src="https://raw.githubusercontent.com/tempi-marathon/vedurkort-weather-card/main/images/vedurkort-more-menu.png" alt="The More menu open, listing the chips that are not on the row" width="320">

## Chip order

Without smart chips, the detail chips show in `chip_order`. In the visual editor, the chip list sets both which chips appear and their order (drag the handle or use ▲/▼). **Reset order** goes back to the built-in order.

<img src="https://raw.githubusercontent.com/tempi-marathon/vedurkort-weather-card/main/images/vedurkort-editor-chips.png" alt="Editor: reorderable detail chip list" width="420">

```yaml
type: custom:skyline-weather-card
entity: weather.home
show_sun: true
show_wind: true
show_humidity: true
chip_order:
  - wind
  - humidity
  - sun
```

With `smart_chips: true` the row is ordered automatically (see [Smart chips](#smart-chips)); `chip_order` then only orders **More** and breaks ties between equally important chips.

## Daily options (`daily`)

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `display` | string | `off` | How daily appears: `off`, `inline` (section on the card), or `modal` (text link under current chips opens a dialog with the same chart). |
| `enabled` | boolean | `false` | Legacy. If `display` is omitted, `true` maps to `inline` and `false` to `off`. After normalize, `enabled` is `true` whenever `display !== "off"`. |
| `days` | number | `5` | Number of daily forecast points to show (2–7). |
| `show_condition_icons` | boolean | `true` | Show Meteocons condition icons under the chart. |
| `show_wind_speed` | boolean | `true` | Show Beaufort icon + speed under the chart. |
| `show_wind_direction` | boolean | `true` | Show compass label + wind-direction icon under the chart. |
| `precip_type` | string | `rainfall` | Precipitation series: `rainfall` or `probability`. |

The daily modal uses the same viewport dialog shell as alerts and detail sheets (weather background/scene when `background` is `static` or `animated`, title, Close, backdrop dismiss).

## Forecast tabs

Set `forecast_tabs: true` to show the daily and hourly forecasts as two tabs in one forecast area. It needs `daily.display: inline` ("On the card") and `hourly.enabled: true`; with daily in a dialog or off, or hourly off, the option is ignored and the card renders as before.

```yaml
daily:
  display: inline
hourly:
  enabled: true
forecast_tabs: true
forecast_tabs_order: hourly_first   # Hourly | Daily
forecast_tabs_default: daily        # open on Daily
```

- The forecast area stays as tall as the taller forecast, so switching tabs never resizes the card.
- The viewer's choice lasts for the session only and resets to `forecast_tabs_default` when the card configuration changes.
- Tabs apply to the card only; the daily dialog is unchanged.
- In the visual editor the options appear under **Forecast tabs** once daily is "On the card" and hourly is on.

## Hourly options (`hourly`)

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `enabled` | boolean | `false` | Show the hourly forecast chart and icons. |
| `hours` | number | `12` | Number of hourly forecast points to show (2–48). |
| `show_condition_icons` | boolean | `true` | Show Meteocons condition icons under the chart. |
| `show_wind_speed` | boolean | `true` | Show Beaufort icon + speed under the chart. |
| `show_wind_direction` | boolean | `true` | Show compass label + wind-direction icon under the chart. |
| `precip_type` | string | `rainfall` | Precipitation series: `rainfall` or `probability`. |
