import { bands, resolve, type Config } from "../simulation/config";
import { Filter, type FilterSource } from "./filters";
import { gainFromPercent, parameterFade } from "./levels";
import { connectOutput } from "./output";

export function createGraph(
  context: BaseAudioContext,
  source: FilterSource,
  onLimiting: (limiting: boolean) => void = () => {},
) {
  const master = new GainNode(context, { gain: 0 });
  const referenceLevel = new GainNode(context, { gain: 0 });
  const alignment = new DelayNode(context);
  const tuning = new Filter(context, source);
  const isolation = new Filter(context, source);
  const reference = new Filter(context, source);
  const waveform = {
    reference: new AnalyserNode(context, { fftSize: 2048 }),
    result: new AnalyserNode(context, { fftSize: 2048 }),
  };
  const outputReady = connectOutput(context, master, waveform.result, alignment, onLimiting);
  referenceLevel.connect(alignment).connect(waveform.reference);
  const ambience = new GainNode(context, { gain: 0 });
  ambience.connect(isolation.input);
  ambience.connect(reference.input);
  reference.output.connect(referenceLevel);
  const eq = bands.map(
    (frequency) => new BiquadFilterNode(context, { type: "peaking", frequency, Q: 1.4 }),
  );
  const equalized = eq.reduce<AudioNode>((node, filter) => node.connect(filter), tuning.output);
  tuning.output.connect(referenceLevel);
  equalized.connect(master);
  isolation.output.connect(master);
  const targets = new WeakMap<AudioParam, number>([
    [master.gain, 0],
    [referenceLevel.gain, 0],
  ]);
  function glide(param: AudioParam, value: number) {
    if (targets.get(param) === value) return;
    if (targets.has(param)) param.setTargetAtTime(value, context.currentTime, parameterFade);
    else param.value = value;
    targets.set(param, value);
  }
  function apply(config: Config) {
    const filters = resolve(config);
    tuning.select(filters.tuning);
    isolation.select(filters.isolation);
    reference.select(filters.reference);
    glide(ambience.gain, config.enabled ? gainFromPercent(config.ambient) : 0);
    glide(tuning.input.gain, config.solo ? 0 : gainFromPercent(config.playbackLevel));
    eq.forEach((filter, i) => glide(filter.gain, config.eq[i] ?? 0));
  }
  function setLevel(value: number) {
    glide(master.gain, value);
    glide(referenceLevel.gain, value);
  }
  return { apply, ambience, playback: tuning.input, setLevel, outputReady, waveform, glide };
}
