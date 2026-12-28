import { Pause, Play, Upload, Volume2, X } from "lucide-react";
import { demoTracks, type PlaybackTrack } from "../../audio/demoTracks";
import type { usePlayback } from "../../hooks/usePlayback";
import type { Controls } from "../../simulation/config";
import { SelectMenu, type SelectGroup } from "../ui/SelectMenu";

const demoGroups: readonly SelectGroup<string>[] = [
  {
    id: "demos",
    label: "Demo tracks",
    options: demoTracks.map(({ id, title, genre }) => ({
      id,
      label: `${genre} · ${title}`,
    })),
  },
];

export function Transport({
  config,
  change,
  playback,
}: Controls & { playback: ReturnType<typeof usePlayback> }) {
  const { playing, track, toggle, ready, message } = playback;
  const playbackActive = track ? !config.solo : config.testNoise;
  function load(selection: PlaybackTrack | null) {
    change({
      solo: false,
      testNoise: false,
      ...(selection instanceof File ? { enabled: true } : {}),
    });
    playback.load(selection);
  }
  return (
    <div className="transport">
      <button id="play" disabled={!ready} aria-label={playing ? "Pause" : "Play"} onClick={toggle}>
        {playing ? <Pause /> : <Play />}
      </button>
      <div className="track min-w-0 flex-1">
        <b className="block truncate text-base">
          {track instanceof File
            ? track.name
            : (track?.title ?? (config.testNoise ? "Test noise" : config.scene))}
        </b>
        <small aria-live="polite">{message}</small>
        {playback.limiting && <output className="limiting">Output limiter active</output>}
      </div>
      <button
        id="solo"
        aria-pressed={track ? config.solo : config.testNoise}
        onClick={() => change(track ? { solo: !config.solo } : { testNoise: !config.testNoise })}
      >
        {track ? "Scene only" : "Test noise"}
      </button>
      <SelectMenu
        label="Demo music"
        className="demo-picker"
        value={track && !(track instanceof File) ? track.id : ""}
        placeholder={track instanceof File ? "Choose demo" : "Demo music"}
        groups={demoGroups}
        onChange={(id) => load(demoTracks.find((demo) => demo.id === id) ?? null)}
      />
      <label className="upload">
        <Upload />
        <span>Load audio</span>
        <input
          type="file"
          aria-label="Load audio"
          accept="audio/*"
          onChange={(e) => {
            const selection = e.target.files?.[0];
            if (selection) load(selection);
            e.target.value = "";
          }}
        />
      </label>
      {track && (
        <button aria-label="Remove audio" onClick={() => load(null)}>
          <X />
        </button>
      )}
      <div className="level">
        <Volume2 aria-hidden="true" />
        <span className="text-xs">Playback</span>
        <input
          type="range"
          disabled={!playbackActive}
          value={config.playbackLevel}
          aria-label="Playback volume"
          title="Playback volume"
          onChange={(e) => change({ playbackLevel: e.target.valueAsNumber })}
        />
      </div>
    </div>
  );
}
