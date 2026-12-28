import { publicPath } from "../publicPath";
import { atAudioTime } from "./schedule";
import catalog from "../simulation/catalog.json";
import type { FilterKey } from "../simulation/config";

export async function loadFilters(signal: AbortSignal = new AbortController().signal) {
  const response = await fetch(publicPath("/filters.bin"), { signal });
  if (!response.ok) throw Error("Filter download failed");
  const bank = new Float32Array(await response.arrayBuffer());
  const { monoCount, taps, sampleRate, indices } = catalog;
  const count = Object.keys(indices).length;
  if (bank.length !== (monoCount + 2 * (count - monoCount)) * taps)
    throw Error("Invalid filter bank");
  const cache = new Map<FilterKey, AudioBuffer>();
  return (key: FilterKey) => {
    const cached = cache.get(key);
    if (cached) return cached;
    const index = indices[key];
    const channels = index < monoCount ? 1 : 2;
    const buffer = new AudioBuffer({
      length: taps,
      sampleRate,
      numberOfChannels: channels,
    });
    for (let channel = 0; channel < channels; channel++) {
      const offset = (index + channel) * taps;
      buffer.getChannelData(channel).set(bank.subarray(offset, offset + taps));
    }
    cache.set(key, buffer);
    return buffer;
  };
}
export type FilterSource = Awaited<ReturnType<typeof loadFilters>>;

export class Filter {
  readonly input: GainNode;
  readonly output: GainNode;
  private current?: { key: FilterKey; kernel: ConvolverNode; gain: GainNode };
  constructor(
    private context: BaseAudioContext,
    private source: FilterSource,
  ) {
    this.input = context.createGain();
    this.output = context.createGain();
  }
  select(key: FilterKey) {
    const old = this.current;
    if (old?.key === key) return;
    const kernel = new ConvolverNode(this.context, {
      disableNormalization: true,
      buffer: this.source(key),
    });
    const gain = new GainNode(this.context, { gain: old ? 0 : 1 });
    this.input.connect(kernel).connect(gain).connect(this.output);
    if (old) {
      // Prime the new linear-phase filter before fading to its delayed output.
      const start = this.context.currentTime + catalog.taps / (2 * this.context.sampleRate) + 0.01;
      gain.gain.setTargetAtTime(1, start, 0.012);
      old.gain.gain.setTargetAtTime(0, start, 0.012);
      atAudioTime(this.context, start + 0.15, () => {
        this.input.disconnect(old.kernel);
        old.gain.disconnect();
      });
    }
    this.current = { key, kernel, gain };
  }
}
