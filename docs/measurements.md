# Audio engine and measurements

[Back to the project README](../README.md)

## Architecture

React controls dispatch configuration changes to the reducer in `src/simulation/config.ts`. The resolver selects available modes and filter keys. The playback hook owns the Web Audio graph for the lifetime of the mounted app. Changing config updates the existing graph, keeping the local track in sync. The engine accepts a filter lookup function so other sources can supply kernels through the same interface. The app has two routes: the simulator at `/` and the Sources & methodology page at `/sources`. The build prerenders both with `scripts/prerender.mjs` and `src/seo.ts`, then the client hydrates the app. Headphone, demo music and EQ controls share the custom `SelectMenu` component.

Measurement files, credits and audio live under `public/downloads`, `public/music` and `public/scenes` so the Sources page can link to them directly in development and production builds.

Add a model in `measurements/catalog.py` with its tuning source and available isolation files. Run `npm run filters` and include both `src/simulation/catalog.json` and `public/filters.bin` together. The frontend derives model types and capabilities from the catalog. Python is only required to regenerate or verify those assets.

## Processing

Each filter is an 8193-tap linear-phase FIR at 48 kHz. Playback curves are smoothed and centered over 300–1500 Hz. The XM6 is estimated by transferring the Super Review XM6 minus XM5 difference onto the RTINGS XM5. Unknown playback uses the catalog median. The tonal correction is clipped to ±10 dB and tapered between 8 and 15 kHz before applying a constant gain to match pink-noise power over 20 Hz–20 kHz. This does not guarantee equal perceived loudness.

Scene filters use the ratio of mean power across 72 horizontal angles to the average of four open-ear sessions, independently for each ear. This assumes comparable calibration across sessions. The default takes median power across five placements at each frequency. The Fit control can select any of the individual placement filters. Placement numbers are repeats within each mode and do not guarantee identical seating across modes. Two error-correction passes reduce FIR window smoothing. The build checks realized isolation to within 0.5 dB on the design grid from 50 Hz to 20 kHz. The resulting filters approximate spectral differences and discard directional cues. The six [CC0 stereo scenes](../public/scenes/credits.txt) load on demand and crossfade before the isolation filter. Only the test signal uses synthesized noise. Scene levels are relative and the filters have not been validated against physical headphones.

Decoded scenes receive fixed gain offsets to reach −24 LUFS before isolation and the volume slider. Playback and scene filters share 85.3 ms of group delay. The waveform compares an aligned reference with the protected output. Both traces show a mono mix of the stereo signal. A stereo-linked limiter looks ahead one render block and caps sample peaks at −1 dBFS. Browsers without AudioWorklet support use soft clipping. Neither path guarantees an intersample peak ceiling.

## Headphone simulator measurement collection

AirPods Max and Bose 700 have tuning and isolation. AirPods Pro (1st gen), Sony WH-1000XM3, Huawei FreeBuds Pro and Dolby Dimension have measured isolation with uncolored playback. An isolation-only target is selectable for simulation, while the listening-device dropdown requires playback tuning data.

## Playback tuning

The 12 original AutoEq CSVs in `public/downloads/tuning/` cover eight models. `public/downloads/sources.csv` gives pinned URLs, SHA-256 checksums, row counts and frequency limits. Each file has 695 frequency/raw pairs. The source audit checked Git blob IDs, numeric values, and increasing frequencies. The raw column represents playback response in dB. Match levels before comparing. Keep comparisons within one source and fixture where possible. A playback curve measured with ANC enabled does not measure isolation.

- RTINGS B&K 5128 covers AirPods Max, AirPods Pro2, Bose NC700, QC45, QC Ultra Headphones, Momentum 4 and WH-1000XM5.
- Super Review covers WH-1000XM5 and XM6.
- Kuulokenurkka covers XM6, Momentum 4 and QC Ultra with ANC on.

[AutoEq](https://github.com/jaakkopasanen/AutoEq/tree/7ae0f56d53074872b028649617a22bbb4232feb7) publishes an MIT license, copied alongside the files. Separate redistribution rights for the underlying third-party measurements remain unverified. Treat these as research inputs pending clearance.

## External sound reaching the ear

Roman Schlieper, Stephan Preihs and Jürgen Peissig (2022), [An open dataset of measured HRTFs perturbed by headphones](https://data.uni-hannover.de/dataset/an-open-dataset-of-measured-hrtfs-perturbed-by-headphones), Leibniz Universität Hannover. [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Credit the authors, identify modifications and share adaptations under compatible terms. The selected MAT files are unmodified extracts. Source filenames and links appear in `public/downloads/isolation/archive-contents.json` and `public/downloads/isolation/catalog.json`. The catalog covers all 75 resources, including documentation, repeated units and the bare-head reference.

Use matWin.Left and matWin.Right for the binaural impulse responses, matWin.Fs for the sample rate. The horizontal measurements are spaced 5 degrees apart. KEMAR_HRTF_no_headphone.zip contains four open-ear reference sessions. Confirm the appropriate session before deriving absolute attenuation. For the incremental effect of ANC, compare on and off at matched angles and ears. For total attenuation compare each mode to the open ear. Avoid applying the same head response twice to binaural ambience.

The local MAT files contain placement 1. The derived `stereo-placements.npz` stores the four additional pairs of per-ear mean-power spectra per mode under the first placement’s filename, shared under CC BY-SA 3.0. To rebuild it, put the six original model ZIPs (including Bose unit 1) in a directory, run `uv run python -m measurements.placements DIRECTORY`, then `npm run filters`. AirPods Max, AirPods Pro (1st gen), Huawei FreeBuds Pro and Dolby Dimension have ANC off, ANC on and transparency measurements. Bose 700 unit 1 and Sony WH-1000XM3 have ANC off and on. The archive labeled QC45 lists AirPods Pro filenames internally, so its model identity is unverified.

These are static lab measurements. They do not establish adaptive response, wind behavior or accuracy on an individual listener. File integrity checks are separate from perceptual validation.

## Additional transparency sources

The app labels Huawei's Awareness mode as Transparency, alongside other headphones with measured hear-through.

For AirPods Pro 2, Bose QuietComfort Earbuds II and Sony LinkBuds S, [Harrison et al.](https://eprints.whiterose.ac.uk/id/eprint/224178/8/aacus240141.pdf) report measurements and offer data by request. The [public supplement](https://zenodo.org/records/14938030) is a PDF. No open binaural transparency files were located for AirPods Pro 2. A playback EQ curve recorded while transparency is enabled cannot establish how outside sound reaches the ears.

For studying fit variability, [Aalto's passive headphone measurements](https://zenodo.org/records/16055513) include human participants and repeated placements. See also the [Hearpiece database](https://zenodo.org/records/4280526) for research earpiece measurements and [AutoEq's licensing discussion](https://github.com/jaakkopasanen/AutoEq/issues/1107) for upstream data rights.

## ANC source review

Hannover provides raw impulse responses. To estimate the extra reduction from enabling ANC, subtract the ANC-on level from the ANC-off level in dB at each frequency, keeping the direction and ear matched. Positive values indicate extra attenuation. Preserve separate open-ear comparisons for passive and total isolation. FreeBuds Pro and Dolby Dimension retain their measured labels but are flagged as unverified due to unusual responses.

- [NIOSH report 360-13a](https://stacks.cdc.gov/view/cdc/175018), appendix 7.4, gives Bose A20 aviation headset on/off measurements in seven octave bands from 125 Hz to 8 kHz. These apply only to the A20.
- [Harrison et al. supplement](https://doi.org/10.5281/zenodo.14938030) reports summary metrics under device labels A–C. Avoid assigning those tables to named products without a verified mapping.
- [RWTH PANDAR](https://www.iks.rwth-aachen.de/en/research/tools-downloads/databases/paths-for-active-noise-cancellation-development-and-research) describes Bose QC20 acoustic paths with electronics bypassed. It cannot establish the finished device's ANC performance. Download availability and reuse terms remain unconfirmed.

## Playback data alternatives

The search found no single explicitly open raw playback-response collection covering all six original target models. Hannover measures the path from external sound to the ear, so it cannot replace playback tuning measurements.

- [Spinorama AirPods Max](https://measurements.spinorama.org/headphones/Apple%20AirPods%20Max/ASR/index_asr.html) is a noncommercial lead. Check the [measurement license](https://measurements.spinorama.org/docs/05_faq.html#measurement-data-license).
- [Audio Discourse Momentum 4](https://github.com/antdroidx/HeadphonesGraphTool/blob/main/data/Momentum%204%20L.txt) provides a left-channel measurement. Whether the repository license covers data remains unclear.
- [Super Review](https://squig.link/headphones/) and [Kuulokenurkka](https://kuulokenurkka.squig.link/) supply overlapping measurements for Sony, Bose and Sennheiser. Check permissions with individual measurers. [DHRME](https://www.dhrme.nl/terms/) is another lead for the five over-ear models.
- [OPRA](https://github.com/opra-project/OPRA) offers EQ presets under CC BY-SA 4.0. Use them for optional EQ controls. They do not supply raw response curves.
- Review [RTINGS terms](https://www.rtings.com/company/terms-of-use) and [SoundGuys terms](https://www.soundguys.com/terms-of-use/) before considering either as a distribution source.
