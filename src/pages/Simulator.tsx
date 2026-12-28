import { Environment } from "../components/simulator/Environment";
import { Equalizer } from "../components/simulator/Equalizer";
import { HeadphoneControls } from "../components/simulator/HeadphoneControls";
import { SiteHeader } from "../components/SiteHeader";
import { Transport } from "../components/simulator/Transport";
import { Wave } from "../components/simulator/Wave";
import type { usePlayback } from "../hooks/usePlayback";
import { resolve, type Controls } from "../simulation/config";
import type { Route } from "../router";

export function Simulator({
  onNavigate,
  controls,
  playback,
}: {
  onNavigate: (route: Route) => void;
  controls: Controls;
  playback: ReturnType<typeof usePlayback>;
}) {
  const { config } = controls;
  const { mode, referenceMode } = resolve(config);
  const environmentAudible = config.enabled && config.ambient > 0 && playback.sceneReady;
  const playbackAudible =
    (playback.track !== null || config.testNoise) && !config.solo && config.playbackLevel > 0;
  return (
    <>
      <SiteHeader route="simulator" onNavigate={onNavigate} controls={controls} />
      <main>
        <section className="hero">
          <div className="hero-intro">
            <h1>Headphone simulator</h1>
            <p>
              Compare headphone tuning, noise cancellation, and fit with lab measurements — right in
              your browser.
            </p>
          </div>
          <HeadphoneControls {...controls} />
          <Wave
            waveform={playback.waveform}
            playing={playback.playing && (environmentAudible || playbackAudible)}
            limiting={playback.limiting}
            environmentAudible={environmentAudible}
            playbackAudible={playbackAudible}
            mode={mode}
            referenceMode={referenceMode}
          />
          <Transport {...controls} playback={playback} />
        </section>
        <div className="panels grid grid-cols-1 min-[851px]:grid-cols-[2fr_3fr] gap-5 mt-5 mb-10">
          <Environment {...controls} retry={playback.retryScene} />
          <Equalizer {...controls} />
        </div>
      </main>
    </>
  );
}
