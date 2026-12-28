import { useCallback, useEffect, useRef, useState } from "react";
import type { PlaybackTrack } from "../audio/demoTracks";
import { createEngine, type Engine } from "../audio/engine";
import { loadFilters, type FilterSource } from "../audio/filters";
import type { Config } from "../simulation/config";

export function usePlayback(config: Config, simulatorOpen: boolean) {
  const engine = useRef<Engine | null>(null);
  const source = useRef<FilterSource | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [transport, setTransport] = useState<"paused" | "starting" | "playing" | "failed">(
    "paused",
  );
  const playing = transport === "playing" || transport === "starting";
  const request = useRef({ revision: 0 });
  const [waveform, setWaveform] = useState<Engine["waveform"] | null>(null);
  const [track, setTrack] = useState<PlaybackTrack | null>(null);
  const [limiting, setLimiting] = useState(false);
  const [scene, setScene] = useState({ message: "", audible: false });
  useEffect(() => {
    if (!simulatorOpen || source.current) return undefined;
    const download = new AbortController();
    void loadFilters(download.signal).then(
      (filters) => {
        if (!download.signal.aborted) {
          source.current = filters;
          setStatus("ready");
        }
      },
      () => {
        if (!download.signal.aborted) setStatus("failed");
      },
    );
    return () => download.abort();
  }, [simulatorOpen]);
  useEffect(() => {
    const pending = request.current;
    return () => {
      pending.revision++;
      engine.current?.dispose();
      engine.current = null;
    };
  }, []);
  useEffect(() => engine.current?.apply(config), [config]);
  function start(selection: PlaybackTrack | null) {
    if (!source.current) return;
    try {
      if (!engine.current) {
        engine.current = createEngine(source.current, setScene, setLimiting);
        engine.current.apply(config);
        engine.current.track(selection);
        setWaveform(engine.current.waveform);
      }
      const attempt = ++request.current.revision;
      setTransport("starting");
      void engine.current.play().then(
        () => {
          if (attempt === request.current.revision) setTransport("playing");
        },
        () => {
          if (attempt === request.current.revision) setTransport("failed");
        },
      );
    } catch {
      setTransport("failed");
    }
  }
  const pause = useCallback(() => {
    request.current.revision++;
    engine.current?.pause();
    setTransport("paused");
  }, []);
  function toggle() {
    if (!playing) {
      start(track);
      return;
    }
    pause();
  }
  function load(selection: PlaybackTrack | null) {
    if (transport === "failed") setTransport("paused");
    setTrack(selection);
    engine.current?.track(selection);
    if (playing) start(selection);
  }
  let message = config.enabled ? "Environment only" : "Environment muted";
  if (track)
    message = config.solo
      ? "Environment only"
      : track instanceof File
        ? "Local audio · Loop"
        : track.genre + " · Loop";
  else if (config.testNoise) message = "Broadband signal";
  if (scene.message) message = scene.message;
  if (transport === "failed") message = "Audio unavailable. Try another track.";
  if (status === "loading") message = "Loading filters…";
  if (status === "failed") message = "Filter download failed. Reload to retry.";
  return {
    pause,
    retryScene: () => {
      if (config.enabled) engine.current?.retryScene(config.scene);
    },
    limiting: playing && limiting,
    sceneReady: scene.audible,
    playing,
    toggle,
    load,
    track,
    message,
    waveform,
    ready: status === "ready",
  };
}
