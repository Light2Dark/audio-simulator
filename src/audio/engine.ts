import { type Config } from "../simulation/config";
import catalog from "../simulation/catalog.json";
import type { PlaybackTrack } from "./demoTracks";
import { type FilterSource } from "./filters";
import { createGraph } from "./graph";
import { createMediaPlayer } from "./playback";
import { atAudioTime } from "./schedule";
import { noise, createScenePlayer, type SceneStatus } from "./environment";

export function createEngine(
  source: FilterSource,
  reportScene: (status: SceneStatus) => void,
  reportLimiting: (limiting: boolean) => void,
) {
  const context = new AudioContext({ sampleRate: catalog.sampleRate });
  const graph = createGraph(context, source, reportLimiting);
  const { setLevel, outputReady, waveform, glide } = graph;
  const media = createMediaPlayer(context, graph.playback);
  const test = new GainNode(context, { gain: 0 });
  test.connect(graph.playback);
  let signal: AudioBufferSourceNode | undefined;
  let pendingSuspend: Promise<void> | undefined;
  const background = createScenePlayer(context, graph.ambience, reportScene);

  let generation = 0;

  function apply(config: Config) {
    graph.apply(config);
    background.select(config.enabled ? config.scene : null);
    const testing = config.testNoise && !media.hasTrack();
    if (testing && !signal) {
      signal = noise(context);
      signal.connect(test);
      signal.start();
    }
    glide(test.gain, testing ? 0.48 : 0);
  }
  function pause() {
    const request = ++generation;
    setLevel(0);
    atAudioTime(context, context.currentTime + 0.12, () => {
      if (request !== generation) return;
      media.pause();
      reportLimiting(false);
      pendingSuspend = context.suspend().catch(() => {});
    });
  }
  function track(selection: PlaybackTrack | null) {
    media.track(selection);
  }
  async function play() {
    const request = ++generation;
    try {
      if (pendingSuspend) await pendingSuspend;
      if (request !== generation) return;
      await Promise.all([context.resume(), outputReady]);
      if (request !== generation) return;
      await media.play();
      if (request !== generation) return;

      setLevel(1);
    } catch (error) {
      if (request === generation) {
        pause();
        throw error;
      }
    }
  }
  function dispose() {
    generation++;
    media.dispose();
    background.dispose();
    void context.close();
  }
  return { retryScene: background.select, apply, play, pause, track, dispose, waveform };
}
export type Engine = ReturnType<typeof createEngine>;
