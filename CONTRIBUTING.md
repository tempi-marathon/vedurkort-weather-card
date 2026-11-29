# Contributing

## Pull requests

Open a pull request for changes to `main`. Do not push feature work directly to `main`.

## Rebuild `dist/` with source changes

HACS installs the prebuilt bundle at `dist/vedurkort-weather-card.js`. That file is committed in this repository and must stay in sync with `src/`.

**Any PR that changes `src/` must also include the rebuilt bundle:**

```bash
npm install
npm run build
git add dist/vedurkort-weather-card.js
```

CI runs `npm run build` and fails if `dist/vedurkort-weather-card.js` does not match the build output.

Docs-only or workflow-only changes that do not touch `src/` do not require a `dist/` update.

## Preview without Home Assistant

`npm run preview` starts a local page that renders the real card with fake data (dev-only, not part of the bundle). It shows every moon phase at once and lets you change the seasonal theme, weather, light or dark appearance, card width and date. It can also turn on the weather background (animated or static), animated icons and a set of fake detail chips, which makes it a good place to take screenshots, and it can start the fireworks and Santa's sleigh right away. Browsers do not run the card's effects in a hidden tab, so keep the preview tab in the foreground.

## Naming

The card is called Skyline Weather Card (formerly Veðurkort). The bundle filename `dist/vedurkort-weather-card.js` and the repository name are intentionally unchanged, because existing Lovelace resources and HACS installs depend on them. Do not rename them. The legacy card type `custom:vedurkort-weather-card` must stay registered as a silent alias of `custom:skyline-weather-card`.

## Releases

Tag releases from `main` only after the merged commit includes an up-to-date `dist/`. If a release was tagged without a rebuilt bundle, publish a new patch version rather than moving an existing tag.
