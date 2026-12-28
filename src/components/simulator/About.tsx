import { publicPath } from "../../publicPath";
import { useRef } from "react";
import { CircleHelp, X } from "lucide-react";
export function About() {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        id="info"
        aria-label="About the simulation"
        onClick={() => dialog.current?.showModal()}
      >
        <CircleHelp />
      </button>
      <dialog ref={dialog}>
        <button id="close" aria-label="Close" onClick={() => dialog.current?.close()}>
          <X />
        </button>
        <h2>About Audition</h2>
        <p>
          Choose the headphones you’re wearing, then select a model to simulate. You can switch
          models while listening. Select Test noise or load a local audio file to mix in playback.
          Files stay on your device. The <a href={publicPath("/music/credits.txt")}>demo music</a>{" "}
          is sourced from CC0 recordings.
        </p>
        <p>
          The live traces compare the environment across modes and playback before and after EQ. For
          ANC and Transparency, the environment reference uses the same headset with ANC off. The
          dashed trace shows the output minus the reference.
        </p>
        <p>
          Playback uses smoothed AutoEq measurements from RTINGS. XM6 tuning uses the Super Review
          XM5-to-XM6 difference. Unknown headphones use the catalog median as a reference. These are
          approximate tonal comparisons.
        </p>
        <p>
          The six scenes use <a href={publicPath("/scenes/credits.txt")}>CC0 stereo recordings</a>{" "}
          from Freesound. Headphones with measured isolation use filters estimated from the median
          of five fits, with separate left and right filters averaged over 72 directions against
          four open-ear references. Bare ears bypasses isolation. Modes affect the scene only.
          Models marked Isolation only pass playback through without headphone tuning.
        </p>
        <p>
          Adapted from
          <a href="https://doi.org/10.25835/8g7nos9w">Schlieper, Preihs &amp; Peissig (2022)</a>.
          Isolation filters shared under
          <a href="https://creativecommons.org/licenses/by-sa/3.0/">CC BY-SA 3.0</a>.
        </p>
      </dialog>
    </>
  );
}
