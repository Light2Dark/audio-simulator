import { gainFromDb } from "./levels";
import { scenes, type Scene } from "../simulation/config";

export function noise(context: AudioContext) {
  const buffer = context.createBuffer(2, context.sampleRate * 8, context.sampleRate);
  for (let channel = 0; channel < 2; channel++) {
    const samples = buffer.getChannelData(channel);
    for (let i = 0; i < samples.length; i++) {
      samples[i] = (Math.random() - 0.5) * 0.32;
    }
  }
  return new AudioBufferSourceNode(context, { buffer, loop: true });
}

// Integrated LUFS measured after MP3 decoding, before simulated isolation.
const loudness: Record<Scene, number> = {
  Flight: -24.4,
  Rain: -26.8,
  Office: -24.4,
  Café: -25.5,
  Train: -24.5,
  Street: -24.4,
};

export function sceneGain(scene: Scene) {
  return gainFromDb(-24 - loudness[scene]);
}

export function crossfade(position: number) {
  return Math.sin((position * Math.PI) / 2);
}

function fade(param: AudioParam, start: number, incoming: boolean) {
  const initial = param.value;
  param.cancelScheduledValues(start);
  param.setValueAtTime(initial, start);
  for (let i = 1; i <= 32; i++) {
    const t = i / 32;
    const value = incoming ? crossfade(t) : initial * crossfade(1 - t);
    param.linearRampToValueAtTime(value, start + t * 0.25);
  }
}

function smoothLoop(buffer: AudioBuffer) {
  // MP3 encoding can introduce a small step at the original crossfade seam.
  const span = Math.min(Math.round(buffer.sampleRate * 0.005), Math.floor(buffer.length / 2));
  for (let channel = 0; channel < buffer.numberOfChannels; channel++) {
    const samples = buffer.getChannelData(channel);
    const last = samples.length - 1;
    const difference = (samples[last] ?? 0) - (samples[0] ?? 0);
    for (let i = 0; i < span; i++) {
      const offset = (difference * (1 + Math.cos((Math.PI * i) / span))) / 4;
      samples[i] = (samples[i] ?? 0) + offset;
      samples[last - i] = (samples[last - i] ?? 0) - offset;
    }
  }
}

export type SceneStatus = { message: string; audible: boolean };

export function createScenePlayer(
  context: AudioContext,
  output: AudioNode,
  report: (status: SceneStatus) => void,
) {
  let selected: Scene | null = null;
  let request: AbortController | undefined;
  let active: { source: AudioBufferSourceNode; gain: GainNode; scene: Scene } | undefined;

  function fadeOut() {
    if (!active) return;
    const { source, gain } = active;
    fade(gain.gain, context.currentTime, false);
    source.stop(context.currentTime + 0.26);
    active = undefined;
  }

  async function load(scene: Scene, signal: AbortSignal) {
    try {
      const response = await fetch(scenes[scene], { signal });
      if (!response.ok) throw Error("Scene unavailable");
      const bytes = await response.arrayBuffer();
      if (signal.aborted) return;
      const buffer = await context.decodeAudioData(bytes);
      if (signal.aborted) return;
      smoothLoop(buffer);
      const source = new AudioBufferSourceNode(context, { buffer, loop: true });
      const gain = new GainNode(context, { gain: 0 });
      const level = new GainNode(context, { gain: sceneGain(scene) });
      source.connect(level).connect(gain).connect(output);
      source.addEventListener("ended", () => {
        source.disconnect();
        gain.disconnect();
      });
      source.start();
      fadeOut();
      fade(gain.gain, context.currentTime, true);
      active = { source, gain, scene };
      report({ message: "", audible: Boolean(active) });
    } catch {
      if (signal.aborted) return;
      selected = null;
      fadeOut();
      report({
        message: scene + " unavailable. Select the scene again to retry.",
        audible: false,
      });
    }
  }
  function select(scene: Scene | null) {
    if (scene === selected) return;
    selected = scene;
    request?.abort();
    if (!scene || scene === active?.scene) {
      report({ message: "", audible: Boolean(active) });
      return;
    }
    report({ message: "Loading " + scene + "…", audible: Boolean(active) });
    request = new AbortController();
    void load(scene, request.signal);
  }
  function dispose() {
    request?.abort();
    active?.source.stop();
  }
  return { select, dispose };
}
