import workletUrl from "./limiter.worklet.ts?worker&url";
import { renderBlock } from "./levels";
import { ceiling } from "./limiter";

const softClipKnee = 0.75;

function monitorSoftClip(
  context: BaseAudioContext,
  master: GainNode,
  report: (active: boolean) => void,
) {
  const splitter = new ChannelSplitterNode(context, { numberOfOutputs: 2 });
  master.connect(splitter);
  const analysers = Array.from({ length: 2 }, (_, channel) => {
    const analyser = new AnalyserNode(context, { fftSize: 2048 });
    splitter.connect(analyser, channel);
    return analyser;
  });
  const samples = new Float32Array(2048);
  let timer: ReturnType<typeof setInterval> | undefined;
  let active = false;
  function update(value: boolean) {
    if (value !== active) report(value);
    active = value;
  }
  function sync() {
    clearInterval(timer);
    if (context.state === "running") {
      timer = setInterval(() => {
        update(
          analysers.some((analyser) => {
            analyser.getFloatTimeDomainData(samples);
            return samples.some((sample) => Math.abs(sample) > softClipKnee);
          }),
        );
      }, 40);
    } else update(false);
  }
  context.addEventListener("statechange", sync);
  sync();
}

export async function connectOutput(
  context: BaseAudioContext,
  master: GainNode,
  result: AnalyserNode,
  alignment: DelayNode,
  onLimiting: (limiting: boolean) => void,
) {
  if (context.audioWorklet) {
    try {
      await context.audioWorklet.addModule(workletUrl);
      const limiter = new AudioWorkletNode(context, "output-limiter", {
        channelCount: 2,
        channelCountMode: "explicit",
        outputChannelCount: [2],
      });
      limiter.port.addEventListener("message", (event: MessageEvent<unknown>) => {
        if (typeof event.data === "boolean") onLimiting(event.data);
      });
      limiter.port.start();
      alignment.delayTime.value = renderBlock / context.sampleRate;
      master.connect(limiter).connect(result).connect(context.destination);
      return "worklet";
    } catch {
      // Plain HTTP and restricted browsers may not support worklets.
    }
  }
  const curve = Float32Array.from({ length: 4097 }, (_, i) => {
    const sample = i / 2048 - 1;
    const knee = softClipKnee;
    const range = ceiling - knee;
    if (Math.abs(sample) <= knee) return sample;
    return Math.sign(sample) * (knee + range * Math.tanh((Math.abs(sample) - knee) / range));
  });
  master
    .connect(new WaveShaperNode(context, { curve }))
    .connect(result)
    .connect(context.destination);
  monitorSoftClip(context, master, onLimiting);
  return "soft-clip";
}
