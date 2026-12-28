import { faq } from "./faq";

export type SiteLinks = {
  root: string;
  simulator: string;
  sources: string;
};

export function llmsTxt(links: SiteLinks) {
  const questions = faq.map((item) => `### ${item.question}\n\n${item.answer}`).join("\n\n");
  return `# Audition

> Audition is a browser-based headphone simulator that compares measured headphone tuning, noise cancellation, transparency, fit, and equalization using lab measurements.

Audition runs entirely on the device with the Web Audio API. It estimates how a selected headphone profile changes playback and recorded environment audio compared with the headphones the listener is wearing. Six stereo environment scenes (flight cabin, rain, office, café, train, and city street) and four level-matched demo tracks are included. Users can also open local audio files, which stay in the browser.

## Pages

- [Headphone simulator](${links.simulator}): interactive comparison of tuning, noise control, fit, and the ten-band equalizer.
- [Sources and methodology](${links.sources}): measurement sources, filter design, dataset coverage, licensing, and limitations.

## Data and downloads

- [Measurement notes](${links.root}docs/measurements.md): audio engine architecture, filter design, calibration, and limitations.
- [Source manifest (CSV)](${links.root}downloads/sources.csv): pinned tuning measurement URLs, row counts, frequency limits, and SHA-256 checksums.
- [Filter bank](${links.root}filters.bin): compiled playback and isolation filters loaded by the simulator.
- [Hannover dataset catalog (JSON)](${links.root}downloads/isolation/catalog.json): noise-control measurement resources.
- [Isolation archive contents (JSON)](${links.root}downloads/isolation/archive-contents.json): source filenames and links for the Hannover dataset extracts.
- [Environment credits](${links.root}scenes/credits.txt) and [demo music credits](${links.root}music/credits.txt): CC0 recording attributions.

## FAQ

${questions}

## Limitations

- Playback tuning curves are smoothed, level-matched AutoEq measurements from RTINGS, Super Review, and Kuulokenurkka. They are approximate tonal comparisons, not calibrated playback of a physical headphone.
- Noise-control filters are static lab estimates averaged across horizontal directions and placements. They do not model adaptive ANC, wind noise, individual fit, comfort, or perceived loudness.
- Huawei FreeBuds Pro and Dolby Dimension isolation data remain unverified. The archive labelled Bose QC45 is excluded because its filenames identify AirPods Pro.
- Redistribution rights for third-party tuning measurements remain unverified. Hannover measurement adaptations are shared under CC BY-SA 3.0.
`;
}

export function llmsFullTxt(links: SiteLinks, measurements: string) {
  return `${llmsTxt(links)}\n\n---\n\n${measurements}`;
}
