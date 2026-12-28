import type { PlaybackTrack } from "./demoTracks";
import { atAudioTime } from "./schedule";

export function createMediaPlayer(context: AudioContext, output: AudioNode) {
  type Media = { player: HTMLAudioElement; gain: GainNode };
  const retiring = new Set<Media>();
  let media: Media | undefined;
  function release({ player, gain }: Media) {
    gain.disconnect();
    player.pause();
    if (player.src.startsWith("blob:")) URL.revokeObjectURL(player.src);
    player.removeAttribute("src");
    player.load();
  }
  function track(selection: PlaybackTrack | null) {
    const old = media;
    media = undefined;
    if (old && context.state !== "running") release(old);
    else if (old) {
      retiring.add(old);
      old.gain.gain.setTargetAtTime(0, context.currentTime, 0.008);
      atAudioTime(context, context.currentTime + 0.06, () => {
        if (retiring.delete(old)) release(old);
      });
    }
    if (selection) {
      const player = new Audio();
      player.loop = true;
      player.src = selection instanceof File ? URL.createObjectURL(selection) : selection.url;
      const gain = new GainNode(context, { gain: 0 });
      context.createMediaElementSource(player).connect(gain).connect(output);
      media = { player, gain };
    }
  }
  async function play() {
    const current = media;
    if (!current) return;
    await current.player.play();
    if (current === media) current.gain.gain.setTargetAtTime(1, context.currentTime, 0.012);
  }
  function dispose() {
    if (media) release(media);
    retiring.forEach(release);
    retiring.clear();
  }
  return {
    track,
    play,
    dispose,
    pause: () => media?.player.pause(),
    hasTrack: () => Boolean(media),
  };
}
