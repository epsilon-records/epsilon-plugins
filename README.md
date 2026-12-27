# Epsilon Audio Plugins

[![Netlify Status](https://api.netlify.com/api/v1/badges/76f0bee9-26a0-44e5-9a5f-674e98164417/deploy-status)](https://app.netlify.com/projects/epsilon-audio/deploys) [![Static site](https://github.com/epsilon-records/epsilon-plugins/actions/workflows/site.yml/badge.svg?branch=main)](https://github.com/epsilon-records/epsilon-plugins/actions/workflows/site.yml) [![License: MITNC-1.0](https://img.shields.io/badge/license-MITNC--1.0-blue)](LICENSE)

**Free, open-source audio plugins from Epsilon Records, for macOS, Windows and Linux (VST3 · AU · CLAP · VST2).**

Every plugin is MIT-licensed, built on [DPF](https://github.com/DISTRHO/DPF), and ships as universal macOS, Windows x64 and Linux x64 builds from GitHub Actions. This repository is the index; each plugin lives in its own repo.

## The plugins

| | Plugin | Type | Version | Highlights |
|---|---|---|---|---|
| <img src="https://raw.githubusercontent.com/epsilon-records/monolith/main/screenshot.png" width="160"> | [**Monolith**](https://github.com/epsilon-records/monolith) | Synth (instrument) | 2.1 | Morphing single oscillator + sub + noise, 12 dB SVF filter, mono or 10-voice poly; A/B, undo/redo, MIDI Learn, user presets, hover tips and a help window. 42 factory presets. |
| <img src="https://raw.githubusercontent.com/epsilon-records/caldera/main/screenshot.png" width="160"> | [**Caldera**](https://github.com/epsilon-records/caldera) | Multi-filter (effect) | 3.1 | Up to four filters in serial, parallel or paired routings, 11 styles from Clean to Raw, bell, shelf, notch and all-pass shapes, per-filter drive, delay and pan, mid/side, 4× oversampling, 50 drag-and-drop modulation slots with XLFOs, envelopes, envelope followers and XY pads. 57 factory presets. |
| <img src="https://raw.githubusercontent.com/epsilon-records/obsidian/main/screenshot.png" width="160"> | [**Obsidian**](https://github.com/epsilon-records/obsidian) | Polysynth (instrument) | 3.1 | Four oscillators with sync, ring modulation and noise, four filters with 4× HQ mode, reverb, delay, chorus, phaser, drive and compressor effects, an arpeggiator, up to 64 voices with unison, 100 drag-and-drop modulation slots. 60 factory presets. |
| <img src="https://raw.githubusercontent.com/epsilon-records/strata/main/screenshot.png" width="160"> | [**Strata**](https://github.com/epsilon-records/strata) | Tape delay (effect) | 3.1 | Stereo delay with tape or stretch mode, 15 extra taps per line, six filters in the feedback loop, lo-fi, diffuse, ducking and pitch-shift effects, freeze, mid/side, tap tempo, 50 drag-and-drop modulation slots. 60 factory presets. |
| <img src="https://raw.githubusercontent.com/epsilon-records/basalt/main/screenshot.png" width="160"> | [**Basalt**](https://github.com/epsilon-records/basalt) | Dual filter, live (effect) | 1.2 | Caldera stripped down for performance: big controls, large drag display, Link Filters, undo/redo, hover tips and a built-in help window. 31 factory presets. |
| <img src="https://raw.githubusercontent.com/epsilon-records/gneiss/main/screenshot.png" width="160"> | [**Gneiss**](https://github.com/epsilon-records/gneiss) | Compressor (effect) | 2.1 | 14 styles from Clean to Vari-Mu plus upward compression, ratio to Inf:1, optional lookahead, up to 32× oversampling, mid/side modes, 6-band sidechain EQ, MIDI triggering and EBU R128 loudness metering. 46 factory presets. |
| <img src="https://raw.githubusercontent.com/epsilon-records/mica/main/screenshot.png" width="160"> | [**Mica**](https://github.com/epsilon-records/mica) | Equalizer (effect) | 2.1 | Up to 24 bands in ten shapes with slopes to 96 dB/oct or brickwall, zero-latency, natural- or linear-phase, dynamic and spectral EQ, EQ Match, mid/side and per-band channel, spectrum analyser. 39 factory presets. |
| <img src="https://raw.githubusercontent.com/epsilon-records/flint/main/screenshot.png" width="160"> | [**Flint**](https://github.com/epsilon-records/flint) | Saturating filter (effect) | 1.1 | Monolith's 12 dB filter as a lightweight low/high pass with input drive, self-oscillation and an envelope follower (±6 octaves). 24 factory presets. |
| <img src="https://raw.githubusercontent.com/epsilon-records/granite/main/screenshot.png" width="160"> | [**Granite**](https://github.com/epsilon-records/granite) | Limiter (effect) | 2.1 | Brickwall limiting with eight styles, true-peak limiting, up to 32× oversampling, look-ahead, external sidechain, dither with noise shaping and EBU R128 loudness metering. 40 factory presets. |
| <img src="https://raw.githubusercontent.com/epsilon-records/slate/main/screenshot.png" width="160"> | [**Slate**](https://github.com/epsilon-records/slate) | Gate (effect) | 2.1 | Gate, expander and ducker with six styles (including upward and ducking), up to 100:1 and 80 dB range, lookahead, mid/side, external sidechain with 48 dB/oct filters, MIDI triggering. 39 factory presets. |
| <img src="https://raw.githubusercontent.com/epsilon-records/magma/main/screenshot.png" width="160"> | [**Magma**](https://github.com/epsilon-records/magma) | Multiband distortion (effect) | 2.1 | Up to six bands with 28 tube, tape, amp, saturation and FX styles, linear-phase crossovers, up to 32× oversampling, 50 drag-and-drop modulation slots with XLFOs, envelopes, envelope followers and XY pads. 59 factory presets. |
| <img src="https://raw.githubusercontent.com/epsilon-records/talc/main/screenshot.png" width="160"> | [**Talc**](https://github.com/epsilon-records/talc) | De-esser (effect) | 1.1 | Single-vocal or allround detection, wide-band or linear-phase split-band, sidechain filters set over a live spectrum, up to 15 ms look-ahead, sibilance display. 22 factory presets. |
| <img src="https://raw.githubusercontent.com/epsilon-records/schist/main/screenshot.png" width="160"> | [**Schist**](https://github.com/epsilon-records/schist) | Multiband compressor (effect) | 2.1 | Up to six freely placed bands that compress or expand, downward or upward, with ratios up to Inf:1 for limiting and gating; dynamic, linear or minimum phase; per-band sidechain and custom detection range. 41 factory presets. |
| <img src="https://raw.githubusercontent.com/epsilon-records/geode/main/screenshot.png" width="160"> | [**Geode**](https://github.com/epsilon-records/geode) | Reverb (effect) | 2.0 | Modern, Vintage and Plate algorithms, a stepless space control across fourteen room models, decay rate EQ and post EQ, thickness, ducking, auto gate, freeze and impulse-response import, zero latency. 46 factory presets. |
| <img src="https://raw.githubusercontent.com/epsilon-records/malachite/main/screenshot.png" width="160"> | [**Malachite**](https://github.com/epsilon-records/malachite) | Acid bass synth (instrument) | 1.2 | Saw or square oscillator with a sub oscillator, squelchy resonant filter, accent with build-up, slide, and a 16-step sequencer with 64 patterns and scales that follows the host tempo. 22 factory sound presets. |

## How they fit together

```
Monolith ──filter──► Caldera ──filters──► Strata (filters in the feedback loop)
    │                   │
    │                   └──simplified──► Basalt (live version)
    ├──filter──► Obsidian ──modulation system──► Strata
    └──filter──► Flint (single filter + envelope follower)
```

- **Monolith's filter** is a style in Caldera, Obsidian, Strata and Basalt (where it's called *Fat*), and Flint is built on it.
- **Strata** combines Caldera's filters with Obsidian's modulation system.
- **Basalt** is Caldera with the modulation removed and the controls enlarged for live use.
- **Gneiss** is the first dynamics plugin, a stereo compressor with sidechain.
- **Mica** is the first mixing EQ.
- **Flint** is a small, CPU-light filter with an envelope follower.
- **Granite** is a look-ahead brickwall limiter for mastering.
- **Slate** is a gate and expander that can also be played from MIDI.
- **Magma** is a multiband distortion with its own drag-and-drop modulation system.
- **Talc** is a de-esser with single-vocal detection and linear-phase split-band processing.
- **Schist** is a multiband compressor and expander with freely placed bands.
- **Geode** is the first reverb, an algorithmic design with a decay rate EQ.
- **Malachite** is an acid bass synth with its own step sequencer, the first plugin based on classic hardware.

## Download

**The collection installer** puts any or all fifteen plugins in the right folders: a `.pkg` for macOS, an `.exe` for Windows and a `.tar.gz` with `install.sh` for Linux, each with a choice of plugins and formats. Get it from this repository's [Releases](../../releases) (tagged `suite-<date>`), and see the [install guides](https://plugins.epsilonrecords.com/install) for finding the plugins in Ableton Live, Logic Pro, FL Studio, Reaper and Bitwig.

The installers are built by the [`installers`](.github/workflows/installers.yml) workflow from each plugin's latest release ([`installers/`](installers)): every push builds them as workflow artifacts, and running the workflow by hand with **publish** ticked releases them. Release zips are checked against each plugin's `SHA256SUMS.txt`. The macOS package is signed and notarized when the `MACOS_INSTALLER_P12` (a Developer ID Installer certificate) and `NOTARY_*` secrets are set; until then it is unsigned, and the Windows installer is unsigned until a code-signing certificate is added.

Each plugin's **Releases** page also has three zips, plus `SHA256SUMS.txt`:

| Platform | Contains |
|---|---|
| macOS 10.13+ (Apple Silicon + Intel) | VST3, AU, CLAP |
| Windows x64 | VST3, CLAP, VST2 |
| Linux x64 | VST3, CLAP, VST2 |

| Plugin | Latest release |
|---|---|
| Monolith | [epsilon-records/monolith/releases](https://github.com/epsilon-records/monolith/releases/latest) |
| Caldera | [epsilon-records/caldera/releases](https://github.com/epsilon-records/caldera/releases/latest) |
| Obsidian | [epsilon-records/obsidian/releases](https://github.com/epsilon-records/obsidian/releases/latest) |
| Strata | [epsilon-records/strata/releases](https://github.com/epsilon-records/strata/releases/latest) |
| Basalt | [epsilon-records/basalt/releases](https://github.com/epsilon-records/basalt/releases/latest) |
| Gneiss | [epsilon-records/gneiss/releases](https://github.com/epsilon-records/gneiss/releases/latest) |
| Mica | [epsilon-records/mica/releases](https://github.com/epsilon-records/mica/releases/latest) |
| Flint | [epsilon-records/flint/releases](https://github.com/epsilon-records/flint/releases/latest) |
| Granite | [epsilon-records/granite/releases](https://github.com/epsilon-records/granite/releases/latest) |
| Slate | [epsilon-records/slate/releases](https://github.com/epsilon-records/slate/releases/latest) |
| Magma | [epsilon-records/magma/releases](https://github.com/epsilon-records/magma/releases/latest) |
| Talc | [epsilon-records/talc/releases](https://github.com/epsilon-records/talc/releases/latest) |
| Schist | [epsilon-records/schist/releases](https://github.com/epsilon-records/schist/releases/latest) |
| Geode | [epsilon-records/geode/releases](https://github.com/epsilon-records/geode/releases/latest) |
| Malachite | [epsilon-records/malachite/releases](https://github.com/epsilon-records/malachite/releases/latest) |

### Install

For a fresh ZIP install, keep the license and third-party notices for that exact release. If the suite already manages the same files on Windows or in your Linux user folders, use the suite to upgrade. To switch to ZIPs, uninstall the suite-managed copies first. Copying binaries over them leaves the old notices behind.

| Platform | Copy | To |
|---|---|---|
| macOS | `.vst3` / `.component` / `.clap` | `~/Library/Audio/Plug-Ins/VST3` / `Components` / `CLAP` |
| Windows | `.vst3` (folder) / `.clap` | `C:\Program Files\Common Files\VST3\` / `CLAP\` |
| Linux | `.vst3` / `.clap` | `~/.vst3/` / `~/.clap/` |

**macOS:** builds are ad-hoc signed, not notarized. After copying, clear the quarantine flag for all Epsilon plugins at once:

```
xattr -dr com.apple.quarantine ~/Library/Audio/Plug-Ins/*/{Monolith,Caldera,Obsidian,Strata,Basalt,Gneiss,Mica,Flint,Granite,Slate,Magma,Talc,Schist,Geode,Malachite}*
```

**MIDI on effects:** Caldera, Strata, Magma and Slate accept MIDI (key tracking, MIDI-triggered envelopes, LFO retrigger, MIDI modulation sources, gate triggering). In Logic Pro, insert them as **AU MIDI-controlled effects**; in other DAWs, route a MIDI track to the plugin.

## Common to every plugin

- **Factory presets** in a browser in the plugin header that searches names and categories as you type, with a star to keep presets in **Favourites**.
- **MIDI Learn and user presets** saved as small text files that load the same on every OS.
- **Built from published DSP techniques**: PolyBLEP oscillators, Zavalishin topology-preserving state-variable filters, one-pole envelopes.
- **Tests** in each repo's `tests/` folder.
- **Build from source** with DPF:

  ```
  git clone --recursive https://github.com/DISTRHO/DPF.git dpf
  make -C plugins/<Name>                    # Linux / macOS (macOS also builds the AU)
  make -C plugins/<Name> WINDOWS=true CC=x86_64-w64-mingw32-gcc CXX=x86_64-w64-mingw32-g++
  ```

<!-- benchmarks:start -->
## Benchmarks

Measured from each plugin's Linux x64 VST3 at its release tag, rendered offline at 48 kHz in 512-sample blocks. CPU is the share of one core, including host overhead, on a 2-vCPU cloud Linux machine; instruments are measured holding one note. Latency is what the plugin reports to the host. Method, scripts and the full per-plugin results are in [`benchmarks/`](benchmarks).

| Plugin | Version | CPU | Latency | Key measurements |
|---|---|---|---|---|
| Monolith | v2.1 | 1.7% | — | 10 voices 6.5% CPU; aliasing at A6 −31.2 dB (−38.2 dB below 10 kHz) |
| Caldera | v3.1 | 1.9% | 0 | 1 kHz low-pass, minimum resonance: −3 dB at 1006 Hz (passband −1.8 dB), 26.7 dB/oct roll-off; THD+N −36.9 dB (200 Hz, −12 dBFS) |
| Obsidian | v3.1 | 1.8% | — | 8 voices 7.3% CPU; aliasing at A6 −28.9 dB (−52.3 dB below 10 kHz) |
| Strata | v3.1 | 1.6% | — | echoes land within 0.010 ms of the displayed delay time (Tape and Stretch) |
| Basalt | v1.2 | 2.4% | 0 | 1 kHz low-pass, minimum resonance: −3 dB at 1000 Hz, 26.7 dB/oct roll-off; THD+N −35.5 dB (200 Hz, −12 dBFS) |
| Gneiss | v2.1 | 1.4% | 0 | 4:1 above −30 dB measures 3.95:1; 0.00 dB gain change below threshold |
| Mica | v2.1 | 0.7% | 0 | flat: bit-exact; +6 dB bell at 1 kHz measures +5.99 dB at 1000 Hz; 48 dB/oct cut measures 48.1 dB/oct; 24 bands 3.6% CPU; linear phase 6144 smp (128.0 ms), natural phase 192 smp (4.0 ms) |
| Flint | v1.1 | 0.5% | 0 | 1 kHz low-pass, minimum resonance: −3 dB at 655 Hz, 12.9 dB/oct roll-off; THD+N −42.2 dB (200 Hz, −12 dBFS) |
| Granite | v2.1 | 1.4% | 96 smp (2.0 ms) | +12 dB into a −0.1 dB ceiling: sample peak −0.10 dBFS; true peak by oversampling: Off +1.00, 2x +0.11, 4x −0.02, 8x −0.02, 16x −0.02, 32x −0.02 dBTP |
| Slate | v2.1 | 0.7% | 0 | −40 dB threshold, 40 dB range: +0.0 dB at −20 dBFS, −40.0 dB at −60 dBFS |
| Magma | v2.1 | 1.5% | 32 smp (0.7 ms) | default (Warm Tube, drive 0.3), 2.5 kHz at −6 dBFS: THD+N −11.9 dB, non-harmonic −63.6 dB |
| Talc | v1.1 | 0.9% | 0 | default (8 dB range): 500 Hz tone +0.0 dB, 7 kHz tone −8.0 dB |
| Schist | v2.1 | 0.3% | 0 | flat: bit-exact; 6 bands 6.8% CPU; linear phase 4096 smp (85.3 ms) |
| Geode | v2.0 | 3.5% | 0 | RT60 at Space 0% 0.43 s, 50% 1.40 s, 100% 8.20 s |
| Malachite | v1.2.0 | 1.9% | 16 smp (0.3 ms) | aliasing at A6 −53.1 dB (−53.1 dB below 10 kHz) |

<!-- benchmarks:end -->

## Clean-room note

Each plugin was written from scratch, working only from public press releases, product descriptions, manuals and contemporary reviews. The DSP, interface and presets are original work, and no code, binaries, firmware, presets, artwork or trademarks from other products were used. Third-party components, such as the DPF framework, are listed under License in each plugin's README.

Several plugins have had a major version that widened their feature set: version 2.0 for Gneiss, Mica, Granite, Magma and Geode, and version 3.0 for Caldera, Obsidian and Strata. Each is tested to render sessions from the previous major version bit-identically. The other 2.0 releases add A/B, undo/redo, hover tips and help to the earlier plugins, a Ducking style to Slate and an Inf:1 ratio to Schist.

Malachite starts a second line: classic hardware instruments, recreated the same way.

## Website

The [`site/`](site) folder is a static website for the series (no build step): the home page, [`install.html`](site/install.html) (install guides and troubleshooting, served at `/install`) and [`made.html`](site/made.html) (how the plugins are made, served at `/made`). It uses [Cloudflare Web Analytics](https://www.cloudflare.com/web-analytics/) for cookie-free page counts (the loader is [`site/analytics.js`](site/analytics.js)), and a newsletter form that posts to Epsilon Records' `/api/records` with a plain HTML form (no script); the server accepts only the plugins site origin, emails a branded confirmation link, and redirects to `epsilonrecords.com/check-your-inbox/`. The privacy notice is at [epsilonrecords.com/privacy](https://epsilonrecords.com/privacy/). Netlify serves it via [`netlify.toml`](netlify.toml); to preview locally, open `site/index.html` or run `npx serve site`. The site also serves [`site/humans.txt`](site/humans.txt) at `/humans.txt` as plain text, following the [humanstxt.org](https://humanstxt.org/) convention, and every page links it with `<link rel="author">`.

## API surface

This repository is a static index: it defines no serverless functions, no OpenAPI document and no public API routes. The home page posts its newsletter form to Epsilon Records' own `/api/records` route, which lives in another repository; nothing in this repository exposes an API. The API try-it key-entry work therefore does not apply here.

## Checks

One command runs every check from the repository root:

```
npm ci
npm run check
```

`npm run check` regenerates the plugin pages and fails if the committed files drift, checks Prettier formatting for CSS and JavaScript (HTML is excluded because `scripts/check-site.py` and the i18n build match its exact markup), lints JavaScript with type-aware ESLint, CSS with Stylelint, the workflows with actionlint and the shell script with shellcheck, type-checks the scripts, and runs the catalogue and site checks. CI runs the same command on every pull request and push to `main`.

## Machine-readable index

[`plugins.json`](plugins.json) lists every plugin with its repo, latest-release link, screenshot, subtitle, task (create, shape, distort, mix or finish), type, version, formats and plugin IDs, plus the website URL, for websites or scripts that need the catalogue.

## License

The plugins and this index are released under the [MIT License](LICENSE). © 2026 Nate Houk / Epsilon Records. Each plugin is built with [DPF](https://github.com/DISTRHO/DPF) and its bundled NanoVG, which are under the ISC license; the License section of each plugin's README lists its third-party components.

## Localization

The site ships in English, Dutch and German. English keeps every existing path
(`/`, `/install`, `/made`, `/<plugin>`); Dutch and German mirror them under
`/nl/...` and `/de/...`. Message catalogs live in [`site/i18n/`](site/i18n), the
browser helpers in [`site/i18n.js`](site/i18n.js), and `scripts/i18n-build.mjs`
generates the localized pages. The language selector stores `eps_lang` in a
cookie and localStorage and syncs to the signed-in EpsilonKit preference. See
[`I18N.md`](I18N.md).
