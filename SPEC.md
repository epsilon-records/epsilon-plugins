# Epsilon Audio plugin index and distribution specification

Baseline `epsilon-records/epsilon-plugins` • local `origin/HEAD → origin/main` • `7d35eb1b4bdb166ec11d3162e73baeb5a7066ffb`. Paths refer to that tree. This is a reconstruction of existing behaviour. It makes no release or design decision.

## What to rebuild

Deliver a machine-readable index, a pre-generated public catalogue at https://plugins.epsilonrecords.com, three suite packagers that consume external release assets, and an offline measurement and reporting pipeline. The root README presents the catalogue with linked screenshots, lineage, downloads, source builds, measurements, clean-room statement and licence. Keep the MIT notice (© 2026 Nate Houk / Epsilon Records). Each plugin repository supplies its own third-party notices, including ISC for DPF and bundled NanoVG.

The tracked tree has no plugin source, host wrappers, preset banks, binary releases or plugin unit tests. Evidence includes the repository links in `plugins.json`, separate clones in `benchmarks/build.sh`, remote ZIP inputs in `installers/fetch.py` and the ownership statement in `README.md`. The plugin descriptions and measured settings below specify the integrations this project can reproduce. Exact DSP coefficients, automation indices and complete ranges, default programs, sample-rate support, channel layouts, state chunk formats, preset paths, UI geometry and backward-compatible audio require the corresponding external sources, manuals and tests. Do not infer these from screenshots, an absent flag or a single render.

## Catalogue contract

Use UTF-8 JSON. Root fields are `brand="Epsilon Audio"`, `publisher="Epsilon Records"`, `license="MIT"`, `framework="DPF"`, `website` equal to the origin above without trailing slash, `repo="https://github.com/epsilon-records/epsilon-plugins"`, `platforms`, ordered `plugins` and ordered `tasks`. The platform object in insertion order is

```json
{"macos-universal":["VST3","AU","CLAP"],"windows-x64":["VST3","CLAP","VST2"],"linux-x64":["VST3","CLAP","VST2"]}
```

Each row expands like this example. Preserve case for filenames and display, lowercase the name for the slug in every URL and CLAP ID. Use `instrument` for category synth and `effect` otherwise. M and S mean include `accepts_midi:true` and `sidechain:true` respectively. Omit other optional keys. The final two columns belong to the presentation and asset layers.

```json
{
  "name": "Slate",
  "subtitle": "Gate and expander",
  "repo": "https://github.com/epsilon-records/slate",
  "releases": "https://github.com/epsilon-records/slate/releases/latest",
  "screenshot": "https://raw.githubusercontent.com/epsilon-records/slate/main/screenshot.png",
  "type": "effect",
  "category": "dynamics",
  "task": "mix",
  "version": "2.1.0",
  "summary": "Gate, expander and ducker with six styles, sidechain filters and MIDI triggering.",
  "factory_presets": 39,
  "accepts_midi": true,
  "sidechain": true,
  "uri": "https://plugins.epsilonrecords.com/slate",
  "clap_id": "com.epsilonrecords.slate"
}
```

| Name | Subtitle | Version | Factory presets | Category / task | Flags | Card colour | WebP px |
|---|---|---|---:|---|---|---|---|
| Monolith | Subtractive synth | 2.1.0 | 42 | synth / create | — | #e8a23a | 1060×600 |
| Caldera | Multi-filter | 3.1.0 | 57 | filter / shape | M | #d8862e | 1100×660 |
| Obsidian | Polysynth | 3.1.0 | 60 | synth / create | — | #a890f0 | 1240×780 |
| Strata | Tape delay | 3.1.0 | 60 | delay / finish | M | #c49450 | 1240×780 |
| Basalt | Live dual filter | 1.2.0 | 31 | filter / shape | — | #e8764a | 1000×640 |
| Gneiss | Compressor | 2.1.0 | 46 | dynamics / mix | S | #b65a52 | 1040×660 |
| Mica | Equalizer | 2.1.0 | 39 | eq / mix | — | #d6cf4e | 1100×680 |
| Flint | Saturating filter | 1.1.0 | 24 | filter / shape | — | #c8862e | 900×600 |
| Granite | Limiter | 2.1.0 | 40 | dynamics / finish | — | #9aa3ab | 1040×660 |
| Slate | Gate and expander | 2.1.0 | 39 | dynamics / mix | MS | #7f8ea0 | 1060×760 |
| Magma | Multiband distortion | 2.1.0 | 59 | distortion / distort | MS | #e2553a | 1200×800 |
| Talc | De-esser | 1.1.0 | 22 | dynamics / mix | — | #c9d1c0 | 1000×660 |
| Schist | Multiband dynamics | 2.1.0 | 41 | dynamics / mix | S | #9c8a6e | 1180×800 |
| Geode | Reverb | 2.0.0 | 46 | reverb / finish | — | #a58fd0 | 1100×700 |
| Malachite | Acid bass synth | 1.2.0 | 22 | synth / create | — | #3cd08c | 1060×720 |

Task objects have string fields `id`, `name` (initial capital) and `blurb`. In order, use `create` “Synths and instruments”, `shape` “Filters and movement”, `distort` “Saturation and multiband distortion”, `mix` “EQ, compression, gating and de-essing”, `finish` “Space, echo and limiting”. All is a display-only choice. The following lines supply `name` and exact `summary` in order.

- Monolith — Subtractive synthesizer, mono or 10-voice poly.
- Caldera — Stereo filter effect with up to four filters, eleven styles and drag-and-drop modulation.
- Obsidian — Polyphonic four-oscillator, four-filter synthesizer with effects and an arpeggiator, up to 64 voices.
- Strata — Stereo tape delay with extra taps, filters in the feedback loop, lo-fi, ducking and pitch effects, and freeze.
- Basalt — Stereo dual filter for live use.
- Gneiss — Stereo compressor with 14 styles, lookahead, oversampling, a sidechain EQ and loudness metering.
- Mica — 24-band stereo equalizer with dynamic and spectral EQ, EQ Match and three phase modes.
- Flint — Small saturating filter with an envelope follower.
- Granite — Stereo look-ahead brickwall limiter with true-peak limiting, oversampling, dither and loudness metering.
- Slate — Gate, expander and ducker with six styles, sidechain filters and MIDI triggering.
- Magma — Multiband distortion with 28 styles, linear-phase crossovers and drag-and-drop modulation.
- Talc — De-esser with single-vocal detection and linear-phase split-band processing.
- Schist — Multiband compressor and expander with freely placed bands and Inf:1 limiting and gating.
- Geode — Algorithmic reverb with three algorithms, a decay rate EQ, a post EQ and impulse response import.
- Malachite — Acid bass synthesizer with a sub oscillator, accent, slide and a 16-step pattern sequencer with 64 patterns and scales.

### Plugin behaviour advertised by the index

- **Monolith** — Morphing single oscillator + sub + noise, 12 dB SVF filter, mono or 10-voice poly, A/B, undo/redo, MIDI Learn, user presets, hover tips and a help window.
- **Caldera** — Up to four filters in serial, parallel or paired routings, 11 styles from Clean to Raw, bell, shelf, notch and all-pass shapes, per-filter drive, delay and pan, mid/side, 4× oversampling, 50 drag-and-drop modulation slots with XLFOs, envelopes, envelope followers and XY pads.
- **Obsidian** — Four oscillators with sync, ring modulation and noise, four filters with 4× HQ mode, reverb, delay, chorus, phaser, drive and compressor effects, an arpeggiator, up to 64 voices with unison, 100 drag-and-drop modulation slots.
- **Strata** — Stereo delay with tape or stretch mode, 15 extra taps per line, six filters in the feedback loop, lo-fi, diffuse, ducking and pitch-shift effects, freeze, mid/side, tap tempo, 50 drag-and-drop modulation slots.
- **Basalt** — Caldera stripped down for performance: big controls, large drag display, Link Filters, undo/redo, hover tips and a built-in help window.
- **Gneiss** — 14 styles from Clean to Vari-Mu plus upward compression, ratio to Inf:1, optional lookahead, up to 32× oversampling, mid/side modes, 6-band sidechain EQ, MIDI triggering and EBU R128 loudness metering.
- **Mica** — Up to 24 bands in ten shapes with slopes to 96 dB/oct or brickwall, zero-latency, natural- or linear-phase, dynamic and spectral EQ, EQ Match, mid/side and per-band channel, spectrum analyser.
- **Flint** — Monolith's 12 dB filter as a lightweight low/high pass with input drive, self-oscillation and an envelope follower (±6 octaves).
- **Granite** — Brickwall limiting with eight styles, true-peak limiting, up to 32× oversampling, look-ahead, external sidechain, dither with noise shaping and EBU R128 loudness metering.
- **Slate** — Gate, expander and ducker with six styles (including upward and ducking), up to 100:1 and 80 dB range, lookahead, mid/side, external sidechain with 48 dB/oct filters, MIDI triggering.
- **Magma** — Up to six bands with 28 tube, tape, amp, saturation and FX styles, linear-phase crossovers, up to 32× oversampling, 50 drag-and-drop modulation slots with XLFOs, envelopes, envelope followers and XY pads.
- **Talc** — Single-vocal or allround detection, wide-band or linear-phase split-band, sidechain filters set over a live spectrum, up to 15 ms look-ahead, sibilance display.
- **Schist** — Up to six freely placed bands that compress or expand, downward or upward, with ratios up to Inf:1 for limiting and gating, dynamic, linear or minimum phase, per-band sidechain and custom detection range.
- **Geode** — Modern, Vintage and Plate algorithms, a stepless space control across fourteen room models, decay rate EQ and post EQ, thickness, ducking, auto gate, freeze and impulse-response import, zero latency.
- **Malachite** — Saw or square oscillator with a sub oscillator, squelchy resonant filter, accent with build-up, slide, and a 16-step sequencer with 64 patterns and scales that follows the host tempo.

The shared design uses published PolyBLEP oscillators, topology-preserving state-variable filters and one-pole envelopes where applicable. Monolith's filter feeds the family including Flint, Caldera, Obsidian, Strata and Basalt (Fat). Strata combines Caldera filtering with Obsidian modulation. Basalt removes modulation. Factory browser in the header searches names and categories while typing and stars favourites. MIDI Learn and user presets use portable small text files. Previous-major sessions are described as rendering bit-identically for Gneiss, Mica, Granite, Magma and Geode v2 and Caldera, Obsidian and Strata v3. Those regression fixtures belong in each upstream `tests/`.

For `scripts/catalogue-display.json`, use `plugins[slug]={kind,color,hl,midi?,sidechain?}`. Kind is subtitle plus “ · ” and type, shortening Monolith to Synth, Slate to Gate and Malachite to Acid synth. Use one-line highlights as below. Route the four M effects via MIDI-controlled AU or a MIDI track. The optional card rows are distinct from catalogue flags. In particular Caldera and Strata show sidechains, while Gneiss MIDI and Granite sidechain appear in highlights only.

- **monolith** — Morphing single oscillator plus sub and noise, a 12 dB SVF filter, mono or 10-voice poly, with A/B, undo/redo and MIDI Learn.
- **caldera** — Up to four filters with eleven styles, bell, shelf and notch shapes, per-filter drive and delay, 4× oversampling and 50 drag-and-drop modulation slots. MIDI — Key tracking, triggered envelopes, MIDI Learn. Sidechain — External, with detector filters.
- **obsidian** — Four oscillators, four filters, built-in effects, an arpeggiator, up to 64 voices and 100 drag-and-drop modulation slots.
- **strata** — Stereo delay with tape or stretch mode, 15 extra taps per line, six loop filters, lo-fi, diffuse, ducking and pitch-shift effects, freeze and 50 modulation slots. MIDI — Key tracking, triggered envelopes, MIDI Learn. Sidechain — External, with detector filters.
- **basalt** — Caldera stripped down for performance: big controls, a large drag display, Link Filters, undo/redo, hover tips and built-in help.
- **gneiss** — 14 styles plus upward compression, ratio to Inf:1, optional lookahead, up to 32× oversampling, a 6-band sidechain EQ, MIDI triggering and loudness metering. Sidechain — External, with detector filters.
- **mica** — Up to 24 bands in ten shapes, slopes to 96 dB/oct, zero-latency, natural or linear phase, dynamic and spectral EQ, EQ Match and a spectrum analyser.
- **flint** — Monolith's 12 dB filter as a light low/high pass with input drive, self-oscillation and a ±6-octave envelope follower.
- **granite** — Eight styles, true-peak limiting, up to 32× oversampling, look-ahead, external sidechain, dither and EBU R128 loudness metering.
- **slate** — Gate, expander and ducker with six styles, up to 100:1 and 80 dB range, lookahead, mid/side, sidechain filters and MIDI triggering. MIDI — Held notes open the gate. Sidechain — External, with detector filters.
- **magma** — Up to six bands with 28 tube, tape, amp, saturation and FX styles, linear-phase crossovers and 50 drag-and-drop modulation slots with XLFOs, envelopes and XY pads. MIDI — Velocity, key, wheel and aftertouch as modulation sources. Sidechain — External, into the envelope followers.
- **talc** — Single-vocal or allround detection, wide-band or linear-phase split-band, sidechain filters over a live spectrum and up to 15 ms look-ahead.
- **schist** — Up to six freely placed bands that compress or expand, up or down, to Inf:1 for limiting and gating, with dynamic, linear or minimum phase. Sidechain — External, per band.
- **geode** — Modern, Vintage and Plate algorithms, a stepless space control, decay rate and post EQs, ducking, freeze and impulse response import, at zero latency.
- **malachite** — A squelchy resonant filter with accent, slide and a sub oscillator, driven by a 16-step sequencer with 64 patterns and scales that follows the host tempo.

Use the following remaining display keys. Each install row is [format, file, destination]. Substitute the case-sensitive catalogue names joined by a pipe for `{names}` in displayed text.

```json
{
  "tasks": {
    "all": "All fifteen, in release order.",
    "create": "Synths and instruments: a subtractive synth, a polysynth and an acid bass synth with its own sequencer.",
    "shape": "Filters and movement: resonant multi-filters, a live performance filter and a light saturating filter.",
    "distort": "Saturation and multiband distortion, from warm tape to broken.",
    "mix": "EQ, compression, gating, multiband dynamics and de-essing.",
    "finish": "Space, echo and loudness: a reverb, a tape delay and a limiter."
  },
  "install": {
    "mac": {
      "label": "macOS",
      "zip": "macOS 10.13+ (Apple Silicon + Intel)",
      "platform": "macos-universal",
      "rows": [
        [
          "VST3",
          ".vst3",
          "~/Library/Audio/Plug-Ins/VST3"
        ],
        [
          "AU",
          ".component",
          "~/Library/Audio/Plug-Ins/Components"
        ],
        [
          "CLAP",
          ".clap",
          "~/Library/Audio/Plug-Ins/CLAP"
        ]
      ],
      "extra": {
        "title": "Clear the quarantine flag",
        "text": "Plugins copied from a zip are quarantined by macOS until the builds are notarized. Once the collection installer is out it will avoid this step; for zips, one command clears the flag for every Epsilon plugin:",
        "command": "find -E ~/Library/Audio/Plug-Ins -maxdepth 2 -regex '.*/({names})\\.(vst3|vst|component|clap)' -exec xattr -dr com.apple.quarantine {} +"
      }
    },
    "win": {
      "label": "Windows",
      "zip": "Windows x64",
      "platform": "windows-x64",
      "rows": [
        [
          "VST3",
          ".vst3 (folder)",
          "C:\\Program Files\\Common Files\\VST3\\"
        ],
        [
          "CLAP",
          ".clap",
          "C:\\Program Files\\Common Files\\CLAP\\"
        ]
      ],
      "extra": {
        "title": "Rescan in your DAW",
        "text": "Open your DAW's plugin manager and rescan. VST2 builds go in your DAW's VST2 folder."
      }
    },
    "linux": {
      "label": "Linux",
      "zip": "Linux x64",
      "platform": "linux-x64",
      "rows": [
        [
          "VST3",
          ".vst3",
          "~/.vst3/"
        ],
        [
          "CLAP",
          ".clap",
          "~/.clap/"
        ]
      ],
      "extra": {
        "title": "Rescan in your DAW",
        "text": "Open your DAW's plugin manager and rescan. VST2 builds go in your DAW's VST2 folder."
      }
    }
  }
}
```

## Static site and generation

Create the authored HTML, assets and marker pairs before generating. No runtime catalogue fetch, application server or deploy build. From the repository root with Node 22 and Git, use the same sequence as `.github/workflows/site.yml` (pull requests and main pushes). For the first reconstruction establish the generated snapshot before testing for drift.

```sh
node scripts/generate-plugin-pages.mjs
git diff --exit-code
node scripts/check-catalogue.mjs
python3 -m http.server 8000 --directory site
```

The last line is an optional preview, using explicit .html paths locally. Production `netlify.toml` publishes `site` with empty command and status 200 rewrites from /install, /made and each /slug to matching .html files. Set `Cache-Control: public, max-age=31536000, immutable` on /img/*. Preserve the following generator behaviour.

1. Read both catalogues. Escape ampersand, angle brackets and double quotes for HTML. Escape closing tags in embedded JSON. For each plugin write `site/<slug>.html` with canonical URI, “Name: free lowercase-subtitle plugin · Epsilon Audio” title, description, website Open Graph and large-image social metadata using absolute screenshot URL, dimensions and “Name interface” alt. Read `site/img/<slug>.webp` locally. Require ASCII `VP8 ` at offset 12 and read little-endian 16-bit width and height at offsets 26 and 28 masked by 0x3fff. Missing files and other codecs fail generation.
2. Product page shows task and type, name, subtitle, summary, full version, presets, compatibility and licence, latest download, manual (`repo/blob/main/docs/MANUAL.md`) and source in new tabs with noopener. Include the full screenshot, scrollable facts table with per-platform formats and CLAP ID, install link and other products in the same task in catalogue order. Use schema.org SoftwareApplication at `uri#software`, name, url, summary as description, image, MultimediaApplication category, subtitle subcategory, operatingSystem “macOS, Windows, Linux”, full softwareVersion, isAccessibleForFree true, MIT licence URL at index repo /blob/main/LICENSE, publisher Organization Epsilon Records at https://epsilonrecords.com/, isPartOf `website/#plugins` and Offer price “0” EUR. Home has an authored @graph with ItemList at that ID, positions 1–15 pointing to those applications, plus application entries with short versions and descriptive highlights. Keep this graph in sync separately.
3. Write `site/sitemap.xml` with 18 absolute locs (root with slash, install, made, plugins in order), `site/llms.txt` with free suite overview, three page links, plugin links and summaries, index and label sources. `site/robots.txt` allows * at / and points to the sitemap. Replace only the plugin rewrite section between `# generated:plugins` and `# /generated:plugins`.
4. In `site/index.html` replace content between `<!-- generated:catalogue -->` and `<!-- /generated:catalogue -->` and the corresponding install pair. Missing or reversed markers, missing plugin display entries or missing numeric `id="preset-total"` fail. Set that total to 628. Each task needs a matching plugin. Output “wrote 15 pages”. Re-running is idempotent.
5. Without scripts, #filters contains links All → #grid, Create → #monolith, Shape → #caldera, Distort → #magma, Mix → #gneiss, Finish → #strata with counts 15/3/3/1/5/3. Explain jumps. Put [id,label,display blurb] triples including All in #task-blurb data-tasks. Render 15 article.card elements with slug ID, data-cat set to the task ID, data-kind, data-version (strip one trailing .0), data-presets and --c colour. Lazy 760×475 card image cropped top centre, two-digit sequence, task, linked name covering card, v prefix, subtitle, highlight, factory count, ordered format union VST3 · AU · CLAP · VST2, optional rows and CLAP ID. Place actions above link overlay. Download jumps to #download, Manual and Source open externally. In closed details#zips include all three labelled ordered lists #steps-mac/win/linux, download, folder table and extra step, and all 15 direct latest-release links with short versions.

### Presentation and interaction

Follow `AGENTS.md`, shared decisions 0113/0114 and epsilon-audio 0003/0005/0006. Plain HTML/CSS and small scripts. Retain the shared `site/tokens.css` mirror, `data-product="plugins"`, no extra fonts or tokens. Public copy avoids other vendors' products, keeps OS and format compatibility facts, confines host names to install guides, uses metric units, European dates and 24-hour time.

- Default light even on a dark device. Black text on white cards and 18% malachite (#5cc3a3) mixed with white ground. Dark ground #17191d, surface #2a2e36, text #f4f4f2. Accent fills take black ink. Use 2 px black outlines, 4 px hard shadows, 5 px corners, contrasting control outlines in dark, visible keyboard focus and skip link. Home uses inline styles, secondary pages share `site/pages.css`. Home wrap 1200 px, 32 px gutters (20 at ≤640, respect safe area), 7:5 hero from 1000 px, auto-fill 330 px minimum cards capped at available width with 24 px gaps. Collapse platform, build and lineage columns below 860, 900 and 980 px respectively.
- Load `site/theme.js` synchronously before paint. Read localStorage.theme, set root data-theme for dark or system (follow colour preference), otherwise remove it. On DOM ready mount Theme fieldset radios Light/Dark/System at [data-theme-switch]. Write lowercase choice only on change. Storage failures allow page-only choice.
- Self-host `site/fonts.css` and eight files `fonts/{space-grotesk,jetbrains-mono}-{500,700}-{latin,latin-ext}.woff2` from corresponding @fontsource packages 5.3.1 with unicode ranges, swap and OFL 1.1 notice. Use Space Grotesk for headings/body and JetBrains Mono for labels and figures. `scripts/selfhost-fonts.mjs` is historical. Keep the malachite E on dark rounded square favicon.svg, favicon.ico, apple-touch-icon.png and icon-192.png/icon-512.png. site.webmanifest uses Epsilon Audio, browser display and #1b1f1d theme/background. Use img/og-epsilon-audio.svg and 1200×630 PNG with headline and layers for sharing. Exact artwork, fonts and screenshot pixels require the baseline assets. Remote main screenshots may change.
- Header brand and links to Plugins, Install guides, How they're made and Download. Hero “Free plugins for producers who make their own sound.”, explore/download/source actions and four facts (counts, presets, formats, platforms), strata figure, #plugins, #download, #news, #lineage, #build, footer with source, discussions, system status, privacy, label and theme. Show family diagram and descriptions, common features and build commands. Copy controls write target textContent, report Copied or select text and report Selected on failure, reset after 1600 ms.
- Enhance filters into buttons with aria-pressed, All initially pressed, hide jump hint, hide nonmatching cards and update polite blurb. No URL or stored filter. Recompute total from all cards. Turn OS instructions into one tabpanel, hide static labels, choose mac for Mac/iPhone/iPad, else win for Win, else linux for Linux/X11, fallback mac. Mark detected “yours”. Click or wrap Left/Right with focus, selected tabIndex 0, others −1, aria-selected, aria-labelledby and only chosen list visible.
- /install retains ZIP-first notice, suite steps and paths below, #macos, #windows, #linux, host rescan guides #live (enable system folders), #logic (AU instrument/effect and MIDI-controlled slots), #fl (scan, star and use rack/mixer), #reaper (separate VST/CLAP scans), #bitwig (locations), #trouble disclosures for missing plugins, quarantine, validation, unsigned installer, blank Linux UI, MIDI routing, checksum and support. /made explains original DSP, interfaces and presets from public descriptions, open foundations and testing. Unknown pages use static noindex `site/404.html` with empty core sample, “Nothing at this depth”, catalogue and install links, theme and no analytics.

### Strata figure

In #strata-section render all 15 layers independent of filtering. Draw top down to canvas bottom at 2 px x increments, oldest at base. Cap device pixel ratio at 2. For zero-based catalogue index i, band b=h/15.6, phase t=x/w·max(3,w/140)+0.37i plus 0.04 cycles/s for odd i or minus for even i. Boundary y=b·(14.6−i)−1.2b·(1−a)+min(0.32b,16)·wave(t). Use these colours in catalogue order.

```text
#6f523a #85613f #3a3446 #8a7759 #3f3e3b #5f433f #857f60 #4d3f33
#4b4e52 #353b44 #6a3529 #6e7466 #574a3e #4a4260 #2c5e46
```

With S(k)=sin(2πkt), F fractional part, T=tanh, the ordered wave functions are

```text
2F(t)-1
.6S(1)+.3S(3)
.5(S(1)+S(1.5))
exp(-4F(t/2)) S(4)
.7 sign(S(1))
.6T(3S(1))
.35S(1)+.5S(.25)
.8T(1.8S(1))
clamp(1.4S(1),-.55,.55)
S(1) times (.8 if abs(S(1))>.5 else .15)
.75T(2.4(S(1)+.6S(3.1)))
.5S(1)+.12S(7)
.45T(1.5S(.5))+.25T(2S(2.3))
.35(S(1)+.6S(1.37)+.3S(2.11))
.35(2p-1)exp(-2.5p)+.22S(6)exp(-4p) where p=(2t)%1 (signed remainder)
```

Clip three faint quarter-band sediment lines to each fill. Label uppercase at left (#efe9dd, 13 px or 16 above 560 px), add right sequence/kind/version above 560 px. On first intersection (observer threshold 0.25), set sessionStorage strata-settled to “1”. Opacity a starts at 0 then follows 1−(1−clamp((elapsed_ms−40i)/300,0,1))³. Repeat visits or unavailable session storage use a=1. Pause animation offscreen. Reduced motion skips settle and drift. Redraw on resize, fonts ready and motion preference changes.

### External browser interfaces

- GET `https://api.github.com/repos/epsilon-records/epsilon-plugins/releases?per_page=20` once. First non-draft tag starting suite- wins in returned order, including prereleases. Show stripped version, html_url notes, optional SHA256SUMS.txt link and first asset ending .pkg, .exe, .tar.gz per platform via browser_download_url, detected first and primary then remaining mac/win/linux. Round size/1048576 to whole MB. Missing assets omit buttons. Example response on Win yields “Windows (yours) · 2 MB” and version 2026.10.26.

```json
[{"draft":false,"tag_name":"suite-2026.10.26","html_url":"https://example.org/r","assets":[{"name":"suite.exe","size":2097152,"browser_download_url":"https://example.org/suite.exe"}]}]
```

- Success changes heading to “One installer, all fifteen plugins” with OS-specific advice (macOS notarized flag false, Windows unsigned warning, Linux unpack and run). Test each response on a fresh page with mocked fetch. Set suiteChecked only after an OK response resolves JSON, **before** searching. Any caught failure opens #zips. For 200 with `[]`, `[{"tag_name":"v1"}]`, draft-only suites, `{}` or `null`, #suite-text links “The newsletter” to #news and leaves the initial intro. A later exception such as missing assets also takes that branch and keeps earlier heading/intro mutations. A matched suite with assets [] succeeds with no buttons. For network rejection, HTTP 503 or 200 with malformed JSON (body `{`), link “releases page” to https://github.com/epsilon-records/epsilon-plugins/releases and replace #download-intro with “Install each plugin from its own zip, then rescan in your DAW; the install guides show where to look.” linking install guides to install. README describes suite downloads while install guide says pending. Availability and signing are external and unverified.
- Plain required email form POST `https://epsilonrecords.com/api/records`, same tab, body e.g. `email_address=reader%40example.org`. The server accepts only the plugins.epsilonrecords.com origin, sends the branded confirmation link, and redirects to epsilonrecords.com/check-your-inbox/. No embedded form script. Link https://epsilonrecords.com/privacy/.
- Defer `site/analytics.js`. Require 32 hex public identifier (empty disables), both location and sole navigation entry clean HTTPS on production origin with exact path /, /install, /made or one of the 15 product routes. Reject credentials, ? or #. Referrer must be empty or clean HTTPS with one of those paths or /about/, /contact/, /erms/, /audiokit/, /epsilon-audio/, /nieuwe-groove-collectief/, /diverse-records/, /collective/, /partners/, /anr-guide/ (path check only). Fail closed on exceptions or duplicates. Append deferred https://static.cloudflareinsights.com/beacon.min.js with no-referrer and data-cf-beacon JSON containing configured public token and spa false. No cookies, custom events or analytics storage. Localized routes, the 404 page and local previews never qualify.

## Suite assembly

Requires Python 3 (use 3.9+ throughout), network access to public releases or equivalent fixtures, and platform-specific packaging tools. Commands below describe separate builds on their respective systems. Use disposable staging because fetch replaces the platform directory. No plugin compilation occurs here.

```sh
python3 installers/fetch.py linux-x64
python3 installers/build-linux.py 2026.10.26
python3 installers/fetch.py macos-universal
python3 installers/build-macos.py 2026.10.26
python installers/fetch.py windows-x64
python installers/build-windows.py 2026.10.26
```

### Fetch protocol

Recreate `installers/build/<platform>/{zips,stage}`. Iterate catalogue order. GET `https://api.github.com/repos/epsilon-records/<slug>/releases/latest` using repo owner/path, Accept application/vnd.github+json, User-Agent epsilon-installers and optional Bearer GH_TOKEN falling back to GITHUB_TOKEN. Use asset **url** for bytes with Accept application/octet-stream. Example response fragment follows.

```json
{"tag_name":"v2.1","assets":[{"name":"Mica-linux-x64.zip","url":"https://example.org/a"},{"name":"SHA256SUMS.txt","url":"https://example.org/b"}]}
```

Require exact `<Name>-<platform>.zip`, save under zips and compute lowercase SHA-256. For nonblank checksum lines split whitespace into digest and filename stripping leading * from filename. Missing entry or difference stops with `checksum mismatch for Mica-linux-x64.zip`. Missing ZIP stops with `Mica v2.1: no Mica-linux-x64.zip`. Missing sums file alone warns and continues. Before extraction reject Windows device names on Windows, ambiguous paths and collisions under both extraction and platform-folder flattening. Extract under stage/Name, flatten one immediate platform folder if present, restore 0755 on files under /MacOS and .so or .clap files. After all succeed write versions.json array of records like `{"name":"Mica","tag":"v2.1","sha256":"<64 lowercase hex characters>","check":"verified","notices":{"LICENSE":"<SHA-256 of LICENSE>","THIRD-PARTY-NOTICES.txt":"<SHA-256 of THIRD-PARTY-NOTICES.txt>"}}`. Alternate check is “no SHA256SUMS.txt in this release”. Latest may differ from catalogue and benchmark tags.

### Package contracts

All outputs go under `installers/build/out/Epsilon-Audio-Suite-<version>-<suffix>`. N is the exact capitalised name. Include N-Manual.html when present. Preserve each archive's LICENSE and THIRD-PARTY-NOTICES.txt. For historical ZIPs missing both, require an exact tag, filename and SHA-256 match in installers/legacy/releases.json. Verify staged notices against versions.json. Display the collected terms by plugin and release tag and install the matching notices alongside each selected plugin's documentation.

- **linux-x64.tar.gz** — copy sorted staged trees preserving symlinks under archive basename without .tar.gz, in plugins/N alongside root README.txt and executable install.sh. Remove temporary tree after archiving. POSIX sh with fail-fast, relative to script folder. Scan all arguments for exact --system and --uninstall anywhere, then discard **every** argument starting with two hyphens (including unknown flags and -- itself). Join remaining positional names with spaces and iterate with shell word splitting and globbing in plugins/. No names selects all via ls. Create all three destination folders even on uninstall or bad input. Check each directory only when reached. An unknown positional name prints `no plugin called N (have: …)` with space-separated ls output and exits 1 without rolling back earlier operations or printing the completion line. In a disposable stage create Mica and Obsidian directories each containing N.vst3/marker, N.clap and N-vst.so. Give each directory nonempty UTF-8 LICENSE and THIRD-PARTY-NOTICES.txt fixtures for that release. In installers/build/linux-x64/versions.json write one record per staged plugin with its name, tag and notices mapping as above. Compute each lowercase digest from the exact staged bytes with `sha256sum`. The archive checksum and check status apply to fetched releases only. Verify a missing notice or a stale digest stops the build, then restore the fixture. Build and unpack, run as an ordinary user with a different empty temporary HOME per case. `./install.sh --bogus` exits 0 with both plugins in all three formats. `./install.sh Mica Invalid Obsidian` exits 1 with only Mica in all three. Retry valid names to complete or run `./install.sh Mica --uninstall` to remove that copy. Replace N.vst3 recursively and copy N.clap and N-vst.so into ~/.vst3, ~/.clap and ~/.vst respectively. --system uses /usr/local/lib/{vst3,clap,vst} with appropriate rights. --uninstall removes those three paths for selected names and scope. Use a private system lock in /run/epsilon-audio-installer and the per-user documentation directory for user locking. Retry cleanup of retired records under the lock on install or uninstall. Keep each release’s notice pair and version.json in a separate release directory under ~/.local/share/doc/epsilon-audio/N (system scope /usr/local/share/doc/epsilon-audio/N). Retain prior notices through partial upgrades and failures. Remove all release notices only after successful binary removal. No format switch. Print installed/removed N then rescan and manual location. Manuals remain in extracted tree.
- **macos.pkg** — macOS 10.13+, arm64 and x86_64. Recreate macos-universal/pkg. In catalogue order create a parent choice labelled with name, tag stripped of v (fallback 0) and summary. Only existing children, using ditto for bundles. Under /Library/Audio/Plug-Ins map vst3 → VST3/N.vst3, au → Components/N.component, clap → CLAP/N.clap, vst2 → VST/N.vst. manual → /Library/Documentation/Epsilon Audio/N-Manual.html. All initially selected except optional vst2, which is outside the advertised macOS matrix. Use pkgbuild --analyze, set BundleIsRelocatable false and BundleOverwriteAction upgrade, build components at / with plugin version and identifier `com.epsilonrecords.audio.<slug>.<key>`. productbuild joins distribution.xml with nested choices, always customize, local system, welcome and collected release terms. Without MACOS_INSTALLER_IDENTITY warn and copy unsigned. Otherwise productsign with timestamp. Only then, given NOTARY_KEY_PATH, NOTARY_KEY_ID and NOTARY_ISSUER, submit via xcrun notarytool --wait and staple. External installer identity and hardened signed plugin builds are prerequisites for notarization.
- **windows-x64.exe** — generate UTF-8 windows-x64/suite.iss, compile via iscc on PATH or Inno Setup 6 ISCC.exe under Program Files (x86) or Program Files. Missing compiler leaves script only, exit 1 on Windows and 0 elsewhere. Windows 10/11 x64 admin, modern wizard, solid lzma2/max, AppId `{6E1F4C2A-5B7D-4C1E-9A3F-E95110A0D10E}`, Epsilon Audio Suite, publisher Epsilon Records, collected release terms. Fixed {commonpf64}\Epsilon Audio. Catalogue-ordered staged plugins, parent slug labelled name, stripped tag and lowercase subtitle. Include only present files with ignoreversion. Recommended and custom start with recursive N.vst3 directory in {commoncf64}\VST3 and N.clap in {commoncf64}\CLAP. Full adds N-vst.dll renamed N.dll in {commonpf64}\Steinberg\VSTPlugins. Parent includes manual under {app}\Manuals. Each selected format retains both notices under {app}\Licenses\N\<format> in a directory identified by release tag and record digest. If a binary is skipped, consult the notices for the installed version. Before rolling back to a suite that predates notice handling, uninstall the current suite first. An older installer can replace a binary without updating its notices. Add group shortcuts to manuals, /install guide and uninstall. Finish with rescan prompt. No signing step.

`.github/workflows/installers.yml` runs on main pushes touching installers/**, plugins.json or that workflow and on manual dispatch. Version defaults to UTC YYYY.MM.DD and must match `^[0-9A-Za-z._-]+$` (2026.10.26 passes, 1/2 fails). Parallel ubuntu-24.04, macos-15 and windows-2022 jobs stage independently, test and upload suite-linux, suite-macos and suite-windows. Optional temporary keychain uses MACOS_INSTALLER_P12/PASSWORD or MACOS_CERT_P12/PASSWORD and optional NOTARY_KEY. Only a manual run with publish=true and successful builds may merge artifacts, generate SHA256SUMS.txt and attach all four files to suite-<version> at workflow SHA with contents write permission. Default false. Production release, signing and deployment remain external operations.

## Measurement and reporting

### Build and file interfaces

On Linux x64 provision Git, Bash, GNU utilities, make, C++ compiler, X11/Cairo development headers, Python with pedalboard (reference 0.9.26), numpy, scipy and mido. For a single external plugin, e.g. Mica, inside its cloned repository use `git clone --recursive https://github.com/DISTRHO/DPF.git dpf` then `make -C plugins/Mica` (includes AU on macOS), or append `WINDOWS=true CC=x86_64-w64-mingw32-gcc CXX=x86_64-w64-mingw32-g++` with that cross-toolchain. For the suite use a disposable absolute build directory.

```sh
benchmarks/build.sh /tmp/epsilon-build
python3 benchmarks/bench.py /tmp/epsilon-build Mica Strata
python3 benchmarks/bench.py /tmp/epsilon-build
python3 benchmarks/report.py
```

`build.sh` defaults to root bench-build, clones shallow recursive DPF if absent, truncates versions.txt, takes highest version-sorted remote v* tag per lowercase repository, replaces its clone with a shallow tag checkout, symlinks shared dpf and runs `make -C <slug>/plugins/<Name> vst3 -j"$(nproc)"` logging to <slug>/build.log. Append whitespace lines like `Mica v2.1 7347085`. Tags and DPF float. For historical measurements use the tag and short revision below. Exact toolchain and DPF commits are unrecorded.

`benchmarks/bench.py <build-dir> [Name ...]` loads <build-dir>/<slug>/bin/Name.vst3 once per named suite or runs all if omitted. Write one indented Python JSON file per name in benchmarks/results for tags beginning v, otherwise results/unreleased (missing version and commit become “?”). Catch measurement exceptions into error traceback limited to three frames instead of results and continue. Example envelope, with abbreviated metrics, is

```json
{"plugin":"Mica","version":"v2.1","commit":"7347085","host":"pedalboard 0.9.26","sample_rate":48000,"block":512,"machine":"x86_64","results":{"latency_samples":0}}
```

### Signal and host contract

Reproduce `benchmarks/measure.py` and `benchmarks/README.md`. Stereo channel-major float32 at 48,000 Hz, blocks 512. Reset plugin then render with reset=True, except effect CPU calls use reset=False. Set attributes by host parameter name in display units via setattr. Unknown keys raise KeyError. Boolean setters retry as float then On/Off. Read trimmed string_value for settings and valid_values for enumerations. Only Geode space below uses normalized raw_value. Render 0.2 s unit impulse before reading integer reported_latency_samples for effects with latency probes. Host compensates during render. Geode measures dry onset separately, Malachite reads after CPU, and missing latency stays unknown.

- Frames floor(seconds × 48000). Impulse both channels at frame 4800, zero elsewhere. Sine both channels at sample n equals √2 × 10^(level/20) × sin(2πfn/48000). Level is RMS dBFS. Gain uses last 0.5 s of 2 s divided by reference 0.5 s RMS. RMS in float64, dB(x)=20 log10(max(abs(x),1e−12)). Thus silence gives −240 dB. Pink uses NumPy default_rng(1) standard normal (2,N), rFFT per channel divided by sqrt(max(bin Hz,20)), inverse to N, normalize joint RMS to requested level then cast. Default null compares 4 s pink −18 dBFS excluding last 4800 frames, dB of residual/input RMS, exact null emits Python `-Infinity` (non-standard JSON).
- CPU percent = 100 × best elapsed of three 10 s renders / 10 s, including host overhead. Effects use pink −18. Synths reset and hold note_on events at 0.05 s velocity 100 until render ends. Hardware-dependent CPU is descriptive. Round CPU to two decimals.
- Spectrum is squared absolute rFFT of last second channel 0 with symmetric Blackman-Harris window. Estimate fundamental at maximum bin from 90% to below 110% of guess with parabolic interpolation of log powers (add 1e−30). Sum ±4 bins around rounded multiples through Nyquist, excluding bins 0–4. THD+N = 10 log10((higher harmonics + other)/fundamental). Inharmonic = 10 log10(max(other,1e−30)/all harmonic energy including fundamental). Below 10 kHz restrict only numerator. Aliasing includes noise.
- Response is dB of channel 0 rFFT from impulse onward divided by amplitude 0.01, duration 2 s unless stated. Linear interpolation in dB. Low-pass cutoff is first crossing 3 dB below 100 Hz reference above 100 Hz, slope gain at 8 kHz minus 4 kHz. True peak uses max absolute after scipy.signal.resample_poly 4:1 along time. RT60 uses channel 0 squared from impulse, reverse cumulative sum normalized by total, 10 log10 floored in power at 1e−30. Fit dB vs seconds from first ≤−5 to before first ≤−35, return −60/slope or NaN if invalid.

### Render sequences

Use fresh plugin defaults at suite start. Explicit assignments below are probes. Unchanged settings recorded in the fixtures are observed values at measurement time. Preserve assignment order across successive tests. Unless specified, measure default CPU then default latency. Exact output keys, units, rounding examples and reference results follow.

1. Synths measure CPU then A6 (MIDI 93, 1760 Hz, 2 s) total and below-10-kHz inharmonic dB and peak dBFS. Monolith plays 48, then voice_mode Poly on 48 through 66 step 2. For A6 set voice_mode Mono, cutoff_hz 20000, resonance, filter_env_amt, drive and key_track all 0. Obsidian plays 48 then 48 through 62 step 2. For A6 disable filter_1_on and filter_2_on and set available slot_1_bypass through slot_8_bypass true. Malachite first selects sequencer “Off (MIDI)”, plays 36, reads latency then sets waveform Saw, cutoff 100, resonance and env_mod 0 for A6.
2. Caldera, Basalt and Flint use the exact Low Pass setters in their settings objects below (numeric strings as numbers). Measure impulse response then THD+N for 200 Hz at −12 dBFS, 2 s.
3. Gneiss set threshold_db −30, ratio 4, knee_db 0, attack_ms 1, release_ms 50, gain_db 0. Measure 1 kHz from −60 through 0 dBFS step 6. Output = input + gain, ratio reciprocal of fitted output slope for inputs ≥−18. Below-threshold error is gain at −60. Slate threshold_db −40, gain at 1 kHz −20 and −60. Talc defaults, gain at 500 and 7000 Hz −12.
4. Granite starts 6 s pink −20. With separate default_rng(3) draw 120 integer offsets in [0,N−2000) together. In order add 400 float32 samples exp(−n/60) × one uniform(0.3,0.5) per offset to both channels. Scale to −6 dBFS peak. Set gain_db 12, read output_level_db. For every oversampling choice ignore first 0.5 s, measure sample/true peak and recheck latency.
5. Schist and Mica run default nulls. Schist enable band_1_enabled through band_6_enabled and measure CPU. Mica set band_1_used true, band_1_shape Bell, band_1_frequency_hz 1000, band_1_gain_db 6 and band_1_q 1. Find highest response strictly between 100 and 10000 Hz. Change shape to Low Cut, frequency 100, band_1_slope “48 dB/oct”, gain 0. Measure 4 s response at 100 and difference 50 minus 25 Hz. Restore Bell +6 at 1000. Enable available bands b=2…24 via band_b_used with frequency_hz 30×1.3^b and gain_db (b mod 3)−1 under that band prefix. Measure CPU. Both iterate processing_mode latency afterwards.
6. Magma defaults, 2500 Hz at −6 dBFS for 2 s, THD+N and inharmonic dB.
7. Strata CPU then left_sync and right_sync Free, left_time_ms 250 and right_time_ms 375, left_feedback and right_feedback 0, mix 1, filter_1_on and filter_2_on false, smoothing_s 0.001. For every mode send 1.5 s impulse amplitude 0.25. Compare each channel absolute peak offset from 4800 divided by 48 to displayed ms. Requested 375 quantizes to 376.906. Echo time is separate from processing latency.
8. Geode CPU then 1 s impulse amplitude 0.5, first channel 0 absolute value above 1e−6 minus 4800 in frames. With mix 100 and predelay_ms 0, send 14 s impulses amplitude 0.5 at space raw 0, 0.5 and 1, measuring RT60 in seconds.

### Reference results

Each heading supplies plugin, version and commit. Insert the following results objects into the envelope above to restore the baseline dataset in `benchmarks/results/<Name>.json`. Use a Python-compatible decoder for infinities. Values are historical observations at the displayed precision. There is no automatic tolerance gate for new renders.

#### Monolith v2.1 · 97dcd96

```text
{
  "cpu_1_voice_pct": 1.67,
  "cpu_10_voices_pct": 6.5,
  "aliasing_A6": {
    "total_db": -31.2,
    "below_10khz_db": -38.2,
    "peak_dbfs": -12.6
  },
  "settings": {
    "osc_shape": "0.660000",
    "cutoff_hz": "20000.000000",
    "resonance": "0.000000",
    "drive": "0.000000"
  }
}
```

#### Caldera v3.1 · a76e3a8

```text
{
  "cpu_default_pct": 1.93,
  "latency_samples": 0,
  "lowpass_1khz": {
    "set_cutoff_hz": 1000,
    "gain_at_cutoff_db": -4.68,
    "measured_3db_hz": 1005.7,
    "passband_db": -1.78,
    "slope_db_per_oct": -26.7
  },
  "thd_n_200hz_-12dbfs_db": -36.9,
  "settings": {
    "filter_1_type": "Low Pass",
    "filter_1_freq_hz": "1000.000000",
    "filter_1_peak": "0.000000"
  }
}
```

#### Obsidian v3.1 · b961961

```text
{
  "cpu_1_voice_pct": 1.75,
  "cpu_8_voices_pct": 7.27,
  "aliasing_A6": {
    "total_db": -28.9,
    "below_10khz_db": -52.3,
    "peak_dbfs": -17.9
  },
  "settings": {
    "osc_1_wave": "Saw",
    "voices": "8",
    "filter_1_on": "0"
  }
}
```

#### Strata v3.1 · dee353b

```text
{
  "cpu_default_pct": 1.55,
  "echo_tape": {
    "left": {
      "displayed_ms": 250.0,
      "measured_ms": 250.0,
      "error_ms": 0.0
    },
    "right": {
      "displayed_ms": 376.906,
      "measured_ms": 376.896,
      "error_ms": -0.01
    }
  },
  "echo_stretch": {
    "left": {
      "displayed_ms": 250.0,
      "measured_ms": 250.0,
      "error_ms": 0.0
    },
    "right": {
      "displayed_ms": 376.906,
      "measured_ms": 376.896,
      "error_ms": -0.01
    }
  }
}
```

#### Basalt v1.2 · 949ee2c

```text
{
  "cpu_default_pct": 2.37,
  "latency_samples": 0,
  "lowpass_1khz": {
    "set_cutoff_hz": 1000,
    "gain_at_cutoff_db": -2.99,
    "measured_3db_hz": 1000.5,
    "passband_db": -0.0,
    "slope_db_per_oct": -26.7
  },
  "thd_n_200hz_-12dbfs_db": -35.5,
  "settings": {
    "filter_1_type": "Low Pass",
    "filter_1_freq_hz": "1000.000000",
    "filter_1_resonance": "0.000000"
  }
}
```

#### Gneiss v2.1 · 6d38e4b

```text
{
  "cpu_default_pct": 1.39,
  "latency_samples": 0,
  "static_curve": {
    "-60": -60.0,
    "-54": -54.0,
    "-48": -48.0,
    "-42": -42.0,
    "-36": -36.0,
    "-30": -32.02,
    "-24": -30.38,
    "-18": -28.82,
    "-12": -27.29,
    "-6": -25.77,
    "0": -24.25
  },
  "measured_ratio": 3.95,
  "gain_error_below_threshold_db": 0.0,
  "settings": {
    "style": "Clean",
    "threshold_db": "-30.000000",
    "ratio": "4.000000",
    "knee_db": "0.000000",
    "attack_ms": "1.009960",
    "release_ms": "50.000004"
  }
}
```

#### Mica v2.1 · 7347085

```text
{
  "cpu_default_pct": 0.72,
  "latency_samples": 0,
  "null_default_db": -Infinity,
  "bell_1khz_+6db": {
    "peak_hz": 1000.0,
    "peak_db": 5.99
  },
  "low_cut_100hz_48db": {
    "at_100hz_db": -0.0,
    "slope_db_per_oct": 48.1
  },
  "cpu_24_bands_pct": 3.62,
  "latency_zero_latency_samples": 0,
  "latency_linear_phase_samples": 6144,
  "latency_natural_phase_samples": 192
}
```

#### Flint v1.1 · 52ad9e3

```text
{
  "cpu_default_pct": 0.54,
  "latency_samples": 0,
  "lowpass_1khz": {
    "set_cutoff_hz": 1000,
    "gain_at_cutoff_db": -6.01,
    "measured_3db_hz": 654.7,
    "passband_db": -0.09,
    "slope_db_per_oct": -12.9
  },
  "thd_n_200hz_-12dbfs_db": -42.2,
  "settings": {
    "response": "Low Pass",
    "frequency_hz": "1000.000000",
    "peak": "0.000000"
  }
}
```

#### Granite v2.1 · dc29fef

```text
{
  "cpu_default_pct": 1.39,
  "latency_samples": 96,
  "oversampling_Off": {
    "sample_peak_dbfs": -0.1,
    "true_peak_dbfs": 1.0,
    "latency_samples": 96
  },
  "oversampling_2x": {
    "sample_peak_dbfs": -0.1,
    "true_peak_dbfs": 0.11,
    "latency_samples": 128
  },
  "oversampling_4x": {
    "sample_peak_dbfs": -0.1,
    "true_peak_dbfs": -0.02,
    "latency_samples": 144
  },
  "oversampling_8x": {
    "sample_peak_dbfs": -0.1,
    "true_peak_dbfs": -0.02,
    "latency_samples": 152
  },
  "oversampling_16x": {
    "sample_peak_dbfs": -0.1,
    "true_peak_dbfs": -0.02,
    "latency_samples": 156
  },
  "oversampling_32x": {
    "sample_peak_dbfs": -0.1,
    "true_peak_dbfs": -0.02,
    "latency_samples": 158
  },
  "ceiling": "-0.100000",
  "settings": {
    "style": "Clear",
    "gain_db": "12.000000",
    "lookahead_ms": "2.000000",
    "attack_ms": "2.000000",
    "release_ms": "80.000000"
  }
}
```

#### Slate v2.1 · 89209be

```text
{
  "cpu_default_pct": 0.7,
  "latency_samples": 0,
  "gain_open_-20dbfs_db": -0.0,
  "gain_closed_-60dbfs_db": -40.0,
  "settings": {
    "style": "Classic",
    "threshold_db": "-40.000000",
    "range_db": "40.000000",
    "ratio": "10.000000"
  }
}
```

#### Magma v2.1 · b456677

```text
{
  "cpu_default_pct": 1.5,
  "latency_samples": 32,
  "default_2_5khz_-6dbfs": {
    "thd_n_db": -11.9,
    "inharmonic_db": -63.6
  },
  "settings": {
    "band_1_style": "Warm Tube",
    "band_1_drive": "0.300000",
    "band_1_mix": "1.000000"
  }
}
```

#### Talc v1.1 · 1b6c368

```text
{
  "cpu_default_pct": 0.94,
  "latency_samples": 0,
  "gain_500hz_-12dbfs_db": 0.0,
  "gain_7khz_-12dbfs_db": -8.0,
  "settings": {
    "mode": "Single Vocal",
    "threshold_db": "-23.999998",
    "range_db": "8.000000",
    "processing": "Wide Band"
  }
}
```

#### Schist v2.1 · 97f95a2

```text
{
  "cpu_default_pct": 0.28,
  "latency_samples": 0,
  "null_default_db": -Infinity,
  "cpu_6_bands_pct": 6.84,
  "settings": {
    "processing_mode": "Dynamic Phase",
    "band_1_threshold_db": "-24.000000",
    "band_1_ratio": "3.000000"
  },
  "latency_dynamic_phase_samples": 0,
  "latency_linear_phase_samples": 4096,
  "latency_minimum_phase_samples": 0
}
```

#### Geode v2.0 · 795c2f3

```text
{
  "cpu_default_pct": 3.46,
  "dry_latency_samples": 0,
  "rt60_space_0.000000_s": 0.43,
  "rt60_space_0.500000_s": 1.4,
  "rt60_space_1.000000_s": 8.2,
  "settings": {
    "decay_rate": "100.000000",
    "character": "25.000000",
    "mix": "100.000000"
  }
}
```

#### Malachite v1.2.0 · 4f433b9

```text
{
  "cpu_1_voice_pct": 1.9,
  "latency_samples": 16,
  "aliasing_A6": {
    "total_db": -53.1,
    "below_10khz_db": -53.1,
    "peak_dbfs": -2.7
  },
  "settings": {
    "waveform": "Saw",
    "sequencer": "Off (MIDI)",
    "cutoff": "100.000000",
    "resonance": "0.000000"
  }
}
```


### Report contract

`benchmarks/report.py` reads all named release files in catalogue order. Replace the inclusive `<!-- benchmarks:start -->` through `<!-- benchmarks:end -->` section of README.md, preserving markers. Seed markers in the new README because the legacy insertion fallback searches for “## Lineage and clean-room note”. Print the generated section. Table columns Plugin, Version, CPU, Latency, Key measurements. Prefer default CPU then one voice, one decimal percent. Latency uses reported then dry, zero as 0, unknown as —, otherwise e.g. “96 smp (2.0 ms)”. Strings/NaN as — in numeric formatting, −Infinity as bit-exact, suppress negative zero, use typographic minus. Errors show dashes and “not measured (suite error)”.

### Exact report templates

The following is the expected UTF-8 section from the 15 reference records, including constant prose and blank lines. Use LF between lines, no LF inside the section after the end marker. Compare these bytes independently of a second generation. Standard output adds one LF. Replace every non-overlapping start through nearest end across lines. With no start, insert section plus two LFs before each literal legacy heading above. No matching pair or fallback location leaves the file unchanged.

```text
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
```

For changed inputs substitute the following templates. Read fields relative to results. Braces mark substitutions, dotted paths descend into objects. Fixed decimals follow Python binary64 fixed-point formatting (nearest, ties to even), default one decimal, :0/:2/:3 specify places and + forces a sign even on normalized zero. Apply string, NaN and infinity rules above to ordinary formatted metrics before appending units. Missing required fields fail. CPU uses cpu_default_pct if the key exists, else cpu_1_voice_pct. L uses first present latency_samples or dry_latency_samples. L and phase substitutions use literal sample count and samples / 48000 × 1000 to one decimal with the zero shortcut above. Preserve input order for repeated groups.

```text
| {Name} | {version} | {CPU}% | {L} | {key} |
| {Name} | {version} | — | — | not measured (suite error) |

alias = aliasing at A6 {aliasing_A6.total_db} dB ({aliasing_A6.below_10khz_db} dB below 10 kHz)
Monolith = 10 voices {cpu_10_voices_pct}% CPU; {alias}
Obsidian = 8 voices {cpu_8_voices_pct}% CPU; {alias}
Malachite = {alias}
Caldera/Basalt/Flint = 1 kHz low-pass, minimum resonance: −3 dB at {lp.measured_3db_hz:0} Hz{pass}, {-lp.slope_db_per_oct} dB/oct roll-off; THD+N {thd_n_200hz_-12dbfs_db} dB (200 Hz, −12 dBFS)
Gneiss = 4:1 above −30 dB measures {measured_ratio:2}:1; {gain_error_below_threshold_db:2} dB gain change below threshold
Mica = flat: {null_default_db}; +6 dB bell at 1 kHz measures {bell_1khz_+6db.peak_db:+2} dB at {bell_1khz_+6db.peak_hz:0} Hz; 48 dB/oct cut measures {low_cut_100hz_48db.slope_db_per_oct} dB/oct; 24 bands {cpu_24_bands_pct}% CPU; linear phase {linear}{natural}
Granite = +12 dB into a {ceiling} dB ceiling: sample peak {maxSample:2} dBFS; true peak by oversampling: {peaks} dBTP
Slate = −40 dB threshold, 40 dB range: {gain_open_-20dbfs_db:+1} dB at −20 dBFS, {gain_closed_-60dbfs_db} dB at −60 dBFS
Talc = default (8 dB range): 500 Hz tone {gain_500hz_-12dbfs_db:+1} dB, 7 kHz tone {gain_7khz_-12dbfs_db} dB
Schist = flat: {null_default_db}; 6 bands {cpu_6_bands_pct}% CPU; linear phase {linear}
Magma = default (Warm Tube, drive 0.3), 2.5 kHz at −6 dBFS: THD+N {default_2_5khz_-6dbfs.thd_n_db} dB, non-harmonic {default_2_5khz_-6dbfs.inharmonic_db} dB
Geode = RT60 at Space {times}
Strata = echoes land within {maxError:3} ms of the displayed delay time (Tape and Stretch)
```

- lp is lowpass_1khz. Negate slope before formatting. For absolute passband_db ≥ 0.25 insert ` (passband {lp.passband_db} dB)`, otherwise empty. Linear uses latency_linear_phase_samples. Only if latency_natural_phase_samples exists insert `, natural phase {phase}`.
- Parse ceiling as float. Over oversampling_* take maximum sample_peak_dbfs and join `{suffix} {true_peak_dbfs:+2}` with comma-space, using everything after the first underscore. For rt60_* join `{percent:0}% {value:2} s` the same way, percent is numeric third underscore-delimited component × 100. For echo_* take maximum absolute error_ms across every side. Unknown plugin key text is empty.
- Presence of top-level error selects the error row regardless of value. Independently visit results/unreleased/Name.json in catalogue order, skipping missing and error files. For any successes add the heading below, blank line and one bullet per record substituting Name, lowercase slug, commit, key, CPU and L. Remove these inputs when released and remeasured.
- Independently check every release row whose measured version starts with lowercase v, including error rows. Strip leading v characters from both versions, split on dots, pad with zeroes and compare first three integers lexicographically. If measured is lower, list Name and catalogue version (strip final .0 only for exactly two dots), joined by comma-space, in catalogue order. Use the exact stale sentence below. Separate nonempty blocks (table, unreleased, stale, end marker) by one blank line.

```text
Merged changes awaiting a release, measured the same way:

- **{Name}** (`main` at [`{commit}`](https://github.com/epsilon-records/{slug}/commit/{commit}), not yet in a release): {key}; CPU {CPU}%, latency {L}.

Not yet re-measured since their latest release (the rows above are the previous release): {list}.
```

Combined mutation fixture. Set Monolith version to v2.0, add error "fixture" to Caldera and copy the Malachite record to unreleased with version main and commit abc1234. Expect only Monolith’s version cell to change on its row, this replacement Caldera row and these two blocks immediately before the end marker. Add error to the copy to suppress the whole unreleased block.

```text
| Caldera | v3.1 | — | — | not measured (suite error) |

Merged changes awaiting a release, measured the same way:

- **Malachite** (`main` at [`abc1234`](https://github.com/epsilon-records/malachite/commit/abc1234), not yet in a release): aliasing at A6 −53.1 dB (−53.1 dB below 10 kHz); CPU 1.9%, latency 16 smp (0.3 ms).

Not yet re-measured since their latest release (the rows above are the previous release): Monolith 2.1.
```

### Generator boundaries and page fixtures

Use the first literal start and first literal end substring independently, preserving both delimiters and all surrounding bytes. Insert LF then the replacement body immediately before the end delimiter, including six final indentation spaces for catalogue and eight for install after their final LF. Redirect body concatenates one `LF[[redirects]]LF  from = "/slug"LF  to = "/slug.html"LF  status = 200LF` per plugin (LF denotes one newline). Write in order: whole product documents, sitemap, llms, redirects, then validate display entries and update catalogue, install and finally the first match of `(id="preset-total">)\d+(<)` (digits only). Fail if unchanged unless the exact correct snippet is present. Writes before failure remain. In a scratch copy surround each pair with unique comments, replace interiors with junk and set count to 1. Expect restored interiors and count, intact comments and untouched graph, guides, 404, robots and assets. Reverse or remove one delimiter at a time and expect nonzero exit. Restore clean inputs before retry.

For llms.txt use this LF-terminated template. Repeat the plugin line in catalogue order, removing one terminal period from summary before interpolation.

```text
# Epsilon Audio

> Epsilon Audio is a free, open-source series of fifteen audio plugins (3 instruments and 12 effects) from Epsilon Records, Amsterdam. They come in VST3, AU and CLAP formats for macOS (universal), Windows (x64) and Linux (x64), with VST2 on Windows and Linux. Every plugin is free, MIT-licensed and ships with factory presets and a manual.

## Pages

- [Epsilon Audio](https://plugins.epsilonrecords.com/): the full catalogue, download links and what each plugin does
- [Install guides](https://plugins.epsilonrecords.com/install): where the plugin files go on macOS, Windows and Linux, and troubleshooting
- [How they're made](https://plugins.epsilonrecords.com/made): clean-room designs written from scratch, open source under the MIT licence

## Plugins

- [{Name}]({website}/{slug}): {summary}.

## Source

- [epsilon-plugins on GitHub](https://github.com/epsilon-records/epsilon-plugins): the plugin index and machine-readable catalogue (plugins.json)
- [Epsilon Records](https://epsilonrecords.com): the label behind Epsilon Audio
```

For each of 19 documents compare decoded head fields, ordered raw anchor hrefs (keep duplicates), fragment destinations and parsed JSON-LD without executing scripts. Resolve internal links against extensionless production URLs. Reject a missing target or a remote PNG substituted for a product share image even if the static catalogue check passes.

- All pages use en, UTF-8, viewport `width=device-width, initial-scale=1, viewport-fit=cover`, color-scheme `light dark`, icon /favicon.ico (32x32) and /favicon.svg (image/svg+xml), apple-touch-icon /apple-touch-icon.png and manifest /site.webmanifest. 404 has title “Not found · Epsilon Audio”, robots noindex and no description, social fields, canonical or graph.
- Else canonical and og:url are the absolute page URL. Set og:type website, og:site_name Epsilon Audio, twitter:card summary_large_image. Both og and twitter take title, description, image and image:alt. Only og takes image:width and image:height. Social title equals document title except home omits the final “ · Epsilon Records”. Both descriptions equal meta description.
- Home, install and made use `https://plugins.epsilonrecords.com/img/og-epsilon-audio.png`, 1200 × 630, alt “Epsilon Audio: free plugins for producers who make their own sound, above fifteen rock layers whose boundaries are waveforms”. Their respective title and description pairs follow.

```text
Epsilon Audio — free, open-source audio plugins · Epsilon Records
Fifteen free, open-source instruments and effects from Epsilon Records: synths, filters, delay, reverb, distortion, EQ and dynamics. VST3, AU and CLAP for macOS, Windows and Linux.
Install guides · Epsilon Audio
Install the free Epsilon Audio plugins on macOS, Windows or Linux, and find them in Ableton Live, Logic Pro, FL Studio, Reaper and Bitwig Studio. Troubleshooting for plugins that don't show up.
How they're made · Epsilon Audio
How the Epsilon Audio plugins are made: clean-room designs written from scratch from public descriptions, with original interfaces, open source under the MIT licence.
```

- Product description template below uses lowercase subtitle, kind instrument only for type instrument (else effect), summary with one terminal period stripped and first three unique formats in platform order. Use `https://plugins.epsilonrecords.com/img/{slug}.webp` for social and schema image, `img/{slug}.webp` for body and card. Monolith must yield 1060 × 600. Use the existing title and alt patterns above.

```text
{Name} is a free, open-source {subtitle} {kind} plugin from Epsilon Audio. {summary}. VST3, AU, CLAP for macOS, Windows and Linux.
Monolith is a free, open-source subtractive synth instrument plugin from Epsilon Audio. Subtractive synthesizer, mono or 10-voice poly. VST3, AU, CLAP for macOS, Windows and Linux.
```

- Product links in order: `#main / /#plugins install made /#download`, latest release, manual, repository, `install /#plugins`, bare peer slugs (none for Magma), `made / install https://epsilon.fail https://epsilonrecords.com/privacy/`, index repository /discussions, index repository, `https://epsilonrecords.com/`. Main heading “Name: lowercase-subtitle”. Facts row labels What it is, Price, Version, Factory presets, macOS (Apple Silicon and Intel), Windows (x64), Linux (x64), CLAP ID.
- Only product and home have JSON-LD. Use `@context` https://schema.org. Product is the single application specified above with `isPartOf` an object containing only @id, and `offers` one Offer object. Home @graph starts with ItemList named “Epsilon Audio plugins”, numberOfItems 15 and itemListElement in catalogue order, each `{"@type":"ListItem","position":1,"item":{"@id":"https://plugins.epsilonrecords.com/monolith#software"}}` with corresponding position and slug. Follow with those 15 product objects omitting @context and isPartOf, replacing softwareVersion by the card version and description by exact subtitle + ". " + display hl. Compare full objects ignoring key order. This recipe describes authored data outside generated regions.
- In the home catalogue expect six task destinations above then for each card /slug, #download, manual and source. In the install region expect the 15 latest release URLs. Insert these regions after the task section introduction and inside #zips after the platform controls respectively.

### Authored body manifest

Outside the two generated regions, each block lists element IDs with element types, hrefs, explicit aria-labels with element types, then body text in document order (including SVG text, excluding scripts and comments). Treat text chunk boundaries and ordinary whitespace as spaces, preserve preformatted commands. Check both #damaged links from the ZIP and macOS instructions reach a closed details with its summary, and #zips-today identifies the initial ZIP notice. Keep the host-specific wording confined to the install guide.

#### index.html

```text
IDs  main#top strong#preset-total canvas#strata-section section#plugins section#download p#download-intro div#suite h3#suite-heading p#suite-text div#suite-buttons p#suite-meta details#zips div#tabs button#tab-mac button#tab-win button#tab-linux div#panel section#news form#signup-form input#signup-email section#lineage title#lin-t marker#ah section#build pre#build-code
Links  #top #top #plugins install made #download #plugins #download https://github.com/epsilon-records/epsilon-plugins install https://github.com/DISTRHO/DPF https://github.com/epsilon-records/epsilon-plugins/blob/main/plugins.json install made https://epsilon.fail https://epsilonrecords.com/privacy/ https://github.com/epsilon-records/epsilon-plugins/discussions https://github.com/epsilon-records/epsilon-plugins https://github.com/epsilon-records/epsilon-plugins/blob/main/LICENSE https://github.com/DISTRHO/DPF https://epsilonrecords.com/
Labels  nav=Sections | canvas=Cross-section of fifteen rock layers, one per plugin, from Monolith at the base to Malachite at the top. Each layer boundary is drawn as a waveform. | div=Platform | div=Plugin lineage, a diagram that scrolls sideways | pre=DPF build commands | nav=Footer
Skip to content
Epsilon Audio
by Epsilon Records
Plugins
Install guides
How they're made
Download
Free · Open source · From Epsilon Records, Amsterdam
Free plugins for producers who make their
own sound.
Fifteen instruments and effects for sound design, mixing and electronic music: synths, filters, a tape delay, a reverb, distortion, an EQ and dynamics. Three operating systems, and the source for every line.
Explore the plugins
Download the plugins
Developer?
Read the source
: MIT-licensed, built on DPF.
15
plugins, 3 instruments and 12 effects
628
factory presets in total
VST3 · AU
plus CLAP everywhere, VST2 on Windows and Linux
3
platforms: macOS universal, Windows x64, Linux x64
Section A–A′ · release order, oldest at the base
Boundaries drawn as each plugin's signal
The catalogue
Pick a specimen
Start from what you want to do. Every plugin is free and comes with factory presets and a manual.
Download & install
Get them running
Each plugin installs from its own zip today, and one installer for all fifteen is on its way. Then rescan in your DAW; the
install guides
show where to look.
The collection
Install the plugins
Each plugin has its own zip for macOS, Windows and Linux, below.
Install from the individual zips instead
macOS
Windows
Linux
Newsletter
New releases, free plugins, and how they were made
About once a month: new records from the label, plugin releases, presets and track breakdowns from Epsilon Records artists. Unsubscribe in one click.
Email address
Subscribe
We’ll email you a link to confirm. Your address goes to Epsilon Records and the newsletter and email delivery services we use, and joins the list only after you confirm.
How they fit together
Shared bedrock
Monolith's filter runs through most of the series. Later plugins borrow whole systems from earlier ones, so a sound you learn in one carries into the next.
Lineage: Monolith's filter feeds Caldera, Obsidian and Flint. Caldera's filters feed Strata and, simplified, Basalt. Obsidian's modulation feeds Strata. Gneiss, Mica, Granite, Slate, Magma, Talc, Schist, Geode and Malachite stand on their own.
filter
filter
filter
simplified
filters
modulation
Monolith
SUBTRACTIVE SYNTH
Caldera
DUAL FILTER
Obsidian
POLYSYNTH
Flint
SATURATING FILTER
Basalt
LIVE DUAL FILTER
Strata
TAPE DELAY
NEW GROUND
Gneiss
COMPRESSOR
Mica
EQUALIZER
Granite
LIMITER
Slate
GATE
Magma
DISTORTION
Talc
DE-ESSER
Schist
MB COMPRESSOR
Geode
REVERB
CLASSIC HARDWARE
Malachite
ACID SYNTH · SEQUENCER
Monolith
Its 12 dB filter is a style in Caldera, Obsidian, Strata and Basalt (where it's called
Fat
). Flint is built on it.
Strata
Caldera's filters in the delay's feedback loop, driven by Obsidian's modulation system.
Basalt
Caldera with the modulation removed and the controls enlarged for live use.
Gneiss
The first dynamics plugin: a stereo compressor with sidechain.
Mica
The first mixing EQ.
Flint
A small, CPU-light filter with an envelope follower.
Granite
A look-ahead brickwall limiter with oversampling, dither and true-peak metering.
Slate
A gate and expander with six styles, sidechain filters and MIDI triggering.
Magma
Multiband distortion with 28 styles and a drag-and-drop modulation system.
Talc
A de-esser with single-vocal detection, linear-phase split-band processing and a sibilance display.
Schist
A multiband compressor and expander with freely placed bands and three phase modes.
Geode
An algorithmic reverb with a stepless space control, a decay rate EQ and a post EQ.
Malachite
An acid bass synth with accent, slide and its own 16-step pattern sequencer.
Common to every plugin
Same tools, same habits
Factory presets
In a browser in each plugin's header that searches as you type, with a star to keep favourites.
MIDI Learn and user presets
Saved as small text files that load the same on every OS.
Published DSP techniques
PolyBLEP oscillators, Zavalishin topology-preserving state-variable filters, one-pole envelopes.
Tests
In each repository's
tests/
folder.
MIDI on effects
Caldera, Strata, Magma and Slate take MIDI for key tracking, triggered envelopes, gate triggering and modulation. Where your host offers MIDI-controlled effects, insert them that way; elsewhere, route a MIDI track to the plugin.
Build from source
Compile with DPF
All fifteen are built on
DPF
. Clone a plugin's repo, add DPF, then run make. On macOS this also builds the AU.
git clone --recursive https://github.com/DISTRHO/DPF.git dpf
make -C plugins/<Name>

# Windows cross-build
make -C plugins/<Name> WINDOWS=true \
  CC=x86_64-w64-mingw32-gcc CXX=x86_64-w64-mingw32-g++
Copy
Need the catalogue in a script?
plugins.json
lists every plugin with its repo, type, version, formats and CLAP ID.
Epsilon Audio
© 2026 Nate Houk / Epsilon Records · MIT License
Install guides
How they're made
System status
Privacy
Discussions
Source
License
DPF
Epsilon Records
```

#### install.html

```text
IDs  main#main p#zips-today h2#macos h2#windows h2#linux h2#live h2#logic h2#fl h2#reaper h2#bitwig h2#trouble details#damaged
Links  #main / /#plugins install made /#download /#download #damaged #macos #windows #linux #live #logic #fl #reaper #bitwig #trouble /#download #damaged /#download https://github.com/epsilon-records/epsilon-plugins/discussions https://github.com/epsilon-records/epsilon-plugins/issues/new / made https://epsilon.fail https://epsilonrecords.com/privacy/ https://github.com/epsilon-records/epsilon-plugins/discussions https://github.com/epsilon-records/epsilon-plugins https://epsilonrecords.com/
Labels  nav=Pages | pre=Terminal command to clear the quarantine flag | pre=Checksum commands per operating system | nav=Footer
Skip to content
Epsilon Audio
by Epsilon Records
Plugins
Install guides
How they're made
Download
Install guides
Install, then find them in your DAW
Three steps: install the plugins for your system, rescan plugins in your DAW, then look for
Epsilon Audio
in its plugin list. Every plugin also comes as VST3 and CLAP, and as an Audio Unit on macOS.
Today: install from the zips.
The collection installer described below isn't released yet. Until it is, download each plugin's zip for your system from the
download section
, unpack it, and copy the plugin files into these folders:
macOS:
.vst3
into
~/Library/Audio/Plug-Ins/VST3
,
.component
into
~/Library/Audio/Plug-Ins/Components
,
.clap
into
~/Library/Audio/Plug-Ins/CLAP
. Then clear the quarantine flag once, as shown under
"is damaged and can't be opened"
.
Windows:
.vst3
into
C:\Program Files\Common Files\VST3
,
.clap
into
C:\Program Files\Common Files\CLAP
.
Linux:
.vst3
into
~/.vst3
,
.clap
into
~/.clap
.
Then rescan in your DAW, using the host steps further down. The installer steps per system apply once the collection installer is out.
macOS
Windows
Linux
Ableton Live
Logic Pro
FL Studio
Reaper
Bitwig Studio
Troubleshooting
macOS
Download the macOS installer (
.pkg
) from the
download section
. It runs on macOS 10.13 and later, on Apple Silicon and Intel.
Open it. If macOS says it can't check the installer for malicious software, click
Done
, open
System Settings › Privacy & Security
, scroll down and click
Open Anyway
, then confirm. This is needed only until the installer is notarized by Apple.
On
Installation Type
, click
Customize
to choose plugins and formats. VST3, Audio Unit and CLAP are selected; VST2 is there for older hosts.
Install. Plugins go to
/Library/Audio/Plug-Ins/
(VST3, Components, CLAP, VST) and the manuals to
/Library/Documentation/Epsilon Audio
.
Plugins installed this way need no Terminal commands. If you copied plugins from the individual zips instead, see
"is damaged and can't be opened"
below.
Windows
Download the Windows installer (
.exe
) from the
download section
. It needs 64-bit Windows 10 or 11.
Run it. If
Windows protected your PC
appears, click
More info
, then
Run anyway
. SmartScreen shows this for installers without a code-signing certificate.
Pick
VST3 and CLAP
(recommended),
Everything
(adds VST2), or
Custom
to choose plugins one by one.
Install. VST3 goes to
C:\Program Files\Common Files\VST3
, CLAP to
C:\Program Files\Common Files\CLAP
, VST2 to
C:\Program Files\Steinberg\VSTPlugins
.
To remove them, use
Settings › Apps › Installed apps › Epsilon Audio Suite › Uninstall
.
Linux
Download the Linux archive (
.tar.gz
, x86_64) and unpack it.
Run
./install.sh
to install every plugin for your user (
~/.vst3
,
~/.clap
,
~/.vst
), or name the ones you want:
./install.sh Obsidian Mica
.
For all users, run
sudo ./install.sh --system
(installs to
/usr/local/lib/vst3
,
clap
and
vst
).
./install.sh --uninstall
removes them.
Ableton Live
Open
Settings › Plug-Ins
(
Preferences
in older versions).
Turn on
Use VST3 Plug-In System Folders
. On macOS you can use the Audio Units instead: turn on
Use Audio Units
.
Click
Rescan
. The plugins appear in the browser under
Plug-Ins
, in the
Epsilon Audio
folder.
Logic Pro
Logic uses the Audio Unit versions and checks new ones when it starts, so quit and reopen Logic after installing.
Synths (Monolith, Obsidian, Malachite) are in an instrument slot under
AU Instruments › Epsilon Audio
; effects are in an audio effect slot under
Audio Units › Epsilon Audio
.
Caldera, Strata, Magma and Slate can follow MIDI: load them on an instrument track as
AU MIDI-controlled Effects
to play them from the keyboard.
If a plugin is missing, open
Logic Pro › Settings › Plug-in Manager
, select it and click
Reset & Rescan Selection
.
FL Studio
Open
Options › Manage plugins
and click
Find installed plugins
. The standard VST3 folder is searched by default.
Tick the star next to the Epsilon Audio plugins you want so they show in the plugin picker and browser.
Add a synth from the Channel rack (
+
), or an effect from a Mixer insert slot.
Reaper
Open
Options › Preferences › Plug-ins › VST
. The default paths include the system VST3 folder; click
Re-scan
.
For CLAP, use
Plug-ins › CLAP
in the same window and re-scan there.
Add the plugins from the FX browser; type
Epsilon
in its search box to list them all.
Bitwig Studio
Open
Settings › Locations
and check that
Plug-in Locations
uses the system folders (on by default).
Bitwig scans on start and when folders change; use
Rescan
if a new plugin is missing.
Use the CLAP versions where you can: Bitwig supports CLAP natively. Search the browser for
Epsilon
.
Troubleshooting
A plugin doesn't appear in my DAW
Check that the format your DAW uses is installed (Logic needs the Audio Unit; Ableton Live needs VST3 or AU; Bitwig and Reaper can use CLAP), that the DAW scans the standard folders listed above, and rescan. 32-bit hosts can't load the plugins; they are 64-bit only.
macOS: "is damaged and can't be opened" or "can't be verified"
macOS quarantines plugins copied from a downloaded zip until the builds are notarized. Clear the flag for every Epsilon Audio plugin in Terminal (once the collection installer is out, it avoids this step):
find -E ~/Library/Audio/Plug-Ins -maxdepth 2 -regex '.*/(Monolith|Caldera|Obsidian|Strata|Basalt|Gneiss|Mica|Flint|Granite|Slate|Magma|Talc|Schist|Geode|Malachite)\.(vst3|vst|component|clap)' -exec xattr -dr com.apple.quarantine {} +
Logic Pro: "failed validation" or the plugin is greyed out
Open
Logic Pro › Settings › Plug-in Manager
, select the plugin and click
Reset & Rescan Selection
. If it still fails, copy the plugin again from its zip, clear the quarantine flag, and restart Logic.
Windows: SmartScreen blocks the installer
Click
More info
, then
Run anyway
. It appears because the installer isn't signed with a paid code-signing certificate yet. You can check the download against the published SHA-256 checksums (below).
Linux: the plugin loads but its window stays blank
The interfaces draw with OpenGL. Install your distribution's Mesa or GPU driver packages (for example
libgl1
and
libx11-6
on Debian and Ubuntu) and restart the DAW.
Effects that follow MIDI don't respond
Caldera, Strata, Magma and Slate react to MIDI for key tracking, triggered envelopes and gating. Route a MIDI track to the plugin (in Logic, load it as an AU MIDI-controlled Effect), and check that its
MIDI
button is on.
Checking a download
Every release lists
SHA256SUMS.txt
. In a terminal, in the folder with your download:
shasum -a 256 -c SHA256SUMS.txt --ignore-missing     # macOS
sha256sum -c SHA256SUMS.txt --ignore-missing         # Linux
Get-FileHash .\Epsilon-Audio-Suite-*.exe              # Windows PowerShell; compare with the file
Still stuck
Ask in
Discussions
with your system, DAW and its version, and which plugin and format you installed. Found a bug?
Open an issue
.
Epsilon Audio
© 2026 Nate Houk / Epsilon Records · MIT License
Plugins
How they're made
System status
Privacy
Discussions
Source
Epsilon Records
```

#### made.html

```text
IDs  main#main
Links  #main / /#plugins install made /#download https://github.com/DISTRHO/DPF https://github.com/epsilon-records/epsilon-common / install https://epsilon.fail https://epsilonrecords.com/privacy/ https://github.com/epsilon-records/epsilon-plugins/discussions https://github.com/epsilon-records/epsilon-plugins https://epsilonrecords.com/
Labels  nav=Pages | nav=Footer
Skip to content
Epsilon Audio
by Epsilon Records
Plugins
Install guides
How they're made
Download
How they're made
Written from scratch, in the open
Every Epsilon Audio plugin is an original program with an original interface. The source code, tests and build scripts for each one are public under the MIT licence.
Clean-room designs
Every plugin in the series is a clean-room design. Fourteen of the fifteen are original effects and instruments; the fifteenth, Malachite, starts a second line built around classic hardware instruments.
Each plugin was written from scratch, working only from public press releases, product descriptions, manuals and contemporary reviews. The DSP, interface and presets are original work, and no code, binaries, firmware, presets, artwork or trademarks from other products were used. Third-party components, such as the DPF framework, are listed under License in each plugin's README. Each plugin's repository keeps the notes on what it was built from.
Built on open foundations
All fifteen are built on
DPF
, which produces VST3, Audio Unit, CLAP and VST2 versions from one code base, and share code through
epsilon-common
. They use published DSP techniques: PolyBLEP oscillators, topology-preserving state-variable filters, half-band oversampling and EBU R128 loudness measurement. Every repository has a test suite, and new versions are checked to play older sessions the same way.
Epsilon Audio
© 2026 Nate Houk / Epsilon Records · MIT License
Plugins
Install guides
System status
Privacy
Discussions
Source
Epsilon Records
```

#### 404.html

```text
IDs  main#main
Links  #main / /#plugins /install /made /#download /#plugins /install / /install https://epsilon.fail https://epsilonrecords.com/privacy/ https://github.com/epsilon-records/epsilon-plugins/discussions https://github.com/epsilon-records/epsilon-plugins https://epsilonrecords.com/
Labels  nav=Pages | nav=Footer
Skip to content
Epsilon Audio
by Epsilon Records
Plugins
Install guides
How they're made
Download
Core sample · 404 m · empty
404
Nothing at this depth
The page you were digging for isn't here. It may have moved, or the address has a typo.
Back to the plugins
Install guides
Epsilon Audio
© 2026 Nate Houk / Epsilon Records · MIT License
Plugins
Install guides
System status
Privacy
Discussions
Source
Epsilon Records
```

### Retained inputs and recovery

Use a separately retained asset set versioned by the baseline SHA. Verify SHA-256 over raw files relative to site/ before generation. Recover missing files from an approved asset backup or matching licensed package, checking each digest. The shared canon supplies tokens. A digest cannot recreate pixels or prove a mutable upstream download matches. If originals are unavailable, record substitutions and leave visual parity unverified. For functional fixtures only, use valid lossy WebPs of matching dimensions. Dimensions below are width × height in catalogue order.

monolith 1060×600, caldera 1100×660, obsidian 1240×780, strata 1240×780, basalt 1000×640, gneiss 1040×660, mica 1100×680, flint 900×600, granite 1040×660, slate 1060×760, magma 1200×800, talc 1000×660, schist 1180×800, geode 1100×700, malachite 1060×720.

```text
eb956c5f38558f2ed991d2f035ad419ae045329a15440c731b7dad8b4e9e6e6a  apple-touch-icon.png
3c33395e3a57a6a0f253d079e2652f7a5ea1a9e283f0c7b56ddde93cf38f8505  favicon.ico
d9b5a6f5d985e3b130447e199e4e361de3fcff69fae060100fd8f0262ad7a2f3  favicon.svg
c2a107adfb0ef71ff947f2e1a56b18e56c565517f41672f3edef8fd99ada844d  fonts/LICENSE.txt
879df9319f1cbf633bee1dd489e376a9e1e8c458f4abddcfe381cb83b5e6b027  fonts/jetbrains-mono-500-latin-ext.woff2
cb182feeed4d798ff6961d3c79f7026279448fca0676438aaecb21f3fc39553a  fonts/jetbrains-mono-500-latin.woff2
45a606d88f72bc0afae4d1a6988e3dba3a5e77ee51aa3b550e37c31c728f4d2d  fonts/jetbrains-mono-700-latin-ext.woff2
d0d4e818808f2a0ba39b2b09d1989366f63494e295f003c7ef436697378507e8  fonts/jetbrains-mono-700-latin.woff2
ed7e064eda944f88ce2f40101ec20e214004decdf5c0b9ad9219ae21be2dbf13  fonts/space-grotesk-500-latin-ext.woff2
1b1a8131d9edf975d9decee81e2f2bf504812f7a4f498e5500f28a613e22e64c  fonts/space-grotesk-500-latin.woff2
7ce350b706d79c955ebf91314295f39fa82999f980b7e9beee743c2f3580a15e  fonts/space-grotesk-700-latin-ext.woff2
35f8aec56cfd5cbfdb03cc68733a54a0b05bb3617ffcd5fd332badc0b045ca55  fonts/space-grotesk-700-latin.woff2
0271186f5167c1be7e01ee1c1ea831c5657372f1e6dc622023e080dcf01e5f3e  fonts.css
dffa92882d2130a28ad0ff1f5782112560b1dc7dd114d689e0bbbf68c37d87fd  icon-192.png
95d2bb7cdb8c2913897337f61b731cd9b2c2934be32b6b7e6291b9984d3a1140  icon-512.png
015e3e59f3d814c18771e3a24867cf80ec5fb4eec3fe12fc9c17f8983843504a  img/basalt.webp
e2816c9a44356639331aeb9170269ef3cc1554dbaf2279a0c5200ac6fa481478  img/caldera.webp
85a5fbffb5c3bff3489e5db4a8b9506bb90ce2e5ec19d00dbfc55b7ae4921eb4  img/flint.webp
b4d8d1534dfb9f17f0507b24d89d7405d18dcf5ee5539ff62a3096631f778b27  img/geode.webp
a54ad5a5ef6416f1371c57b3b87b21efdb0308517e8cb1733b5feb4c5758e22d  img/gneiss.webp
21bae490e425d7ce7607719fdb31e26574933304746af484bf971e52f818bf4e  img/granite.webp
02562cde84c76af7b16c660655940fe7aaec9aa903f30851c10df9ff763ace58  img/magma.webp
35e717cd262aa4c78d4bb4dbdc58f66ff7aff1cafaf29bb3644957b696844e9f  img/malachite.webp
c6ff5f4589c5948e98833795031163e1618de3592147ca83e0977126f41421da  img/mica.webp
aedf2665ae31d6a94ce2899edf34731c7e57d5f2a263995792e3e68141171a35  img/monolith.webp
c57e784f2ee3696fc808ef7d7ddad4eb66279aaf28afa4c5efce56e36a50c2e3  img/obsidian.webp
186c758ce1e6f25f024b03e430078d3f76ab3e0b009bda4117b1e6c44704d571  img/og-epsilon-audio.png
88c859b7f5590d67bf2f1d906d24e73fb1f83bcebba8187d3f53515d9b2b3b0d  img/og-epsilon-audio.svg
97739f788daed6f5c989b7495144c345657d01392fbbdf40338675b485b9c444  img/schist.webp
2af22032efef6e3199701e0c3b4081d6b053d1ab7674126aee4e4c7e16eefb57  img/slate.webp
5f01228ef15f49f4938124f2e6e6adedee0771e68caab252bbb00bcb831c840e  img/strata.webp
6dea9b68ca61c339aa39d31ed25b7cb9de7e147147b00356f877af74e7b5c0d7  img/talc.webp
8eb205895fa0c25c5ac30c7abaaaf5a34c8ef7a1c46cd483c0892560ecd21e6b  site.webmanifest
7db4d911c8c012a3e0a5164831559019cd7b3937084435265b1f59ffe4c4d9be  tokens.css
```

For reproducible external runs retain exact upstream ZIPs with release IDs and verified sums, plugin and framework revisions including submodules, native toolchain versions and host dependencies separately. On unavailable or mismatched inputs isolate the staging tree, restore verified copies and repeat in a fresh directory. Without these, use synthetic packages and the embedded measurement records, marking native, DSP and timing parity unverified. Never infer signing state or live service availability from fixtures. Keep credentials outside the snapshot.

## Parity checklist

- [ ] Regenerate twice with zero tracked drift. Run check-catalogue after stripping scripts logically as the checker does. Expect “15 static cards/release links, 6 task links and three OS install guides verified without script execution.” Verify 18 sitemap entries, 17 rewrites, 628 presets and 15 application IDs shared with home. Remove the entire `plugins.monolith` entry from `scripts/catalogue-display.json` or substitute lossless WebP in a fixture and expect generation failure.
- [ ] No JS still reaches every download and guide. With JS Mix shows Gneiss, Mica, Slate, Talc and Schist. All restores 15. Distort shows Magma with no peer. Linux Right wraps to macOS. Dark survives reload, fresh storage gives light, reduced motion leaves a still figure, later session visits skip settling. Mock successful, empty and failed suite responses. Keep form and beacon offline in tests.
- [ ] Mock latest ZIP with platform wrapper and matching checksum. Expect flattened executable payload, verified record and ordered versions. Test absent sums and mismatched digest separately. Avoid depending on live latest for repeatability.
- [ ] On disposable native runners only, match workflow smoke tests. Linux temporary HOME default gives exactly 15 VST3 folders. Selecting Obsidian Mica yields two of each format in a fresh HOME, uninstalling Mica leaves Obsidian. macOS expand package and default install, expect 15 each VST3, AU and CLAP, manuals, no Obsidian.vst or quarantine on Obsidian.vst3. AU enumeration is diagnostic. Windows /VERYSILENT /SUPPRESSMSGBOXES /NORESTART /TYPE=recommended returns 0, ≥15 each VST3 and CLAP, no Obsidian.dll, silent uninstall removes Obsidian.vst3.
- [ ] Rebuild README from fixtures with zero drift. Check Mica and Schist bit-exact nulls, Granite latency 96→158 samples, Strata maximum timing error 0.010 ms and Geode middle RT60 1.40 s. Test missing parameter and a non-release version separately. Actual render equivalence needs external builds. Site CI alone exercises neither packaging nor audio.

The baseline implements these workflows. Future release availability, Windows signing, macOS credential provisioning, new products and remeasurement of later tags are outside this snapshot. No live service state is implied.
