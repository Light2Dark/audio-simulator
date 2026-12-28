<img src="public/apple-touch-icon.png" alt="" width="64" height="64">

# Audition

**Compare headphone tuning and noise control in your browser.**

[Open Audition](https://light2dark.github.io/audio-simulator/)

Hear how cabin rumble, rain, or café noise changes when you switch headphone models or ANC modes. Play a demo track or open your own audio, then try an EQ preset or adjust all ten bands. Audio processing runs on your device, and local files stay in your browser.

![Audition showing AirPods Max with ANC on, a live waveform, environment controls, and the ten-band equalizer](docs/assets/simulator.png)

## What you can compare

| Feature | What you hear |
| --- | --- |
| Playback tuning | How a target headphone’s measured response differs from the headphones you’re wearing |
| Noise control | How much of a recorded scene gets through in Bare ears, ANC off, ANC on, and Transparency, where measurements are available |
| Fit | How isolation changed across five lab trials. Audition defaults to the median and shows the difference for each ear. |
| Equalizer | How presets or changes to individual frequency bands affect playback |

The simulation estimates differences from lab measurements. Your own fit and listening setup affect what you hear.

## Run locally

Use Node.js 22.18+, 24.11+, or 26+ with npm.

```sh
npm ci
npm run dev
```

Open the URL printed in the terminal. Choose the headphones you’re wearing, select a model to simulate, and press **Play**.

## Build and test

| Command | Purpose |
| --- | --- |
| `npm run check` | Check formatting, lint rules, types, and unit tests |
| `npm run build` | Build the static site into `dist/` |
| `npm run test:audio` | Verify the Web Audio graph and playback controls in Chromium |

For the Chromium tests, run `npx playwright-core install chromium` once or set `CHROMIUM_PATH` to an installed Chromium executable.

React and TypeScript manage the controls, Web Audio processes the signals, and Vite+ builds the site. The build has no server-side runtime. The [Pages workflow](.github/workflows/pages.yml) publishes each push to `main`. The build prerenders the simulator and Sources routes with per-page metadata, then writes `robots.txt`, `sitemap.xml`, `llms.txt`, and `llms-full.txt`. It uses the site’s base path for assets.

Python 3.15 and uv are only needed for the measurement pipeline. Run `uv sync --locked` to install its dependencies, `npm run filters` to regenerate the filter bank and catalog, and `npm run check:python` to verify them.

## Sources and credits

- **Noise control.** Roman Schlieper, Stephan Preihs, and Jürgen Peissig’s [Hannover headphone measurements](https://doi.org/10.25835/8g7nos9w) are licensed under [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Audition’s isolation filters and fit spectra are adaptations under the same license.
- **Playback tuning.** The [source manifest](public/downloads/sources.csv) lists the measurements from RTINGS, Super Review, and Kuulokenurkka. AutoEq licenses its code under MIT. Redistribution rights for the underlying measurements remain unverified.
- **Audio.** See the credits for the [environment recordings](public/scenes/credits.txt) and [demo music](public/music/credits.txt).

The app’s **Sources & method** page links to the datasets, downloads, and credits. The [audio engine and measurement notes](docs/measurements.md) explain the filter design, dataset coverage, and limitations.
