import { ChevronDown } from "lucide-react";
import {
  fits,
  hasKey,
  models,
  modes,
  playbackDevices,
  resolve,
  supports,
  type Controls,
  type Mode,
} from "../../simulation/config";
import { profileConfidence } from "../../simulation/capabilities";
import { FitExplainer } from "./FitExplainer";
import { HeadphonePicker } from "./HeadphonePicker";
export function HeadphoneControls({ config, change }: Controls) {
  const { id, mode, isolation } = resolve(config);
  let note = "";
  if (!models[id].modes.length) note = "Tuning only · Isolation data unavailable";
  else if (mode !== config.mode) note = modes[config.mode] + " unavailable · Using " + modes[mode];
  if (!config.enabled) note = "Environment muted";
  if (!hasKey(playbackDevices, id)) {
    note = ["Isolation only · Playback tuning unavailable", note].filter(Boolean).join(" · ");
  }
  note = [profileConfidence(id), note].filter(Boolean).join(" · ");
  return (
    <div className="controls">
      <HeadphonePicker value={id} onChange={(target) => change({ target })} />
      <div id="modes" className="tabs">
        {Object.keys(modes)
          .filter((k): k is Mode => hasKey(modes, k))
          .map((value) => (
            <button
              key={value}
              disabled={!supports(id, value)}
              aria-pressed={mode === value}
              onClick={() => change({ mode: value })}
            >
              {modes[value]}
            </button>
          ))}
      </div>
      {models[id].modes.length > 0 && (
        <label className="fit-control">
          Fit
          <span className="fit-select">
            <select
              aria-label="Measured fit"
              value={config.fit}
              disabled={mode === "bare"}
              onChange={(event) => {
                const fit = fits.find((value) => value === event.target.value);
                if (fit) change({ fit });
              }}
            >
              {fits.map((fit) => (
                <option key={fit} value={fit}>
                  {fit === "median" ? "Typical" : "Lab trial " + fit}
                </option>
              ))}
            </select>
            <ChevronDown aria-hidden="true" />
          </span>
        </label>
      )}
      {models[id].modes.length > 0 && <FitExplainer isolation={isolation} />}
      <small id="note" aria-live="polite">
        {note}
      </small>
    </div>
  );
}
