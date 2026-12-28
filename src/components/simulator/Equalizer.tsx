import { SlidersVertical, RotateCcw } from "lucide-react";
import { hasKey, bands, defaults, type Controls } from "../../simulation/config";
import { eqPresets } from "../../simulation/eqPresets";
import { SelectMenu, type SelectGroup } from "../ui/SelectMenu";
const presetGroups: readonly SelectGroup<string>[] = [
  {
    id: "presets",
    label: "EQ presets",
    options: Object.keys(eqPresets).map((name) => ({ id: name, label: name })),
  },
];
export function Equalizer({ config, change }: Controls) {
  const preset =
    Object.entries(eqPresets).find(([, gains]) =>
      gains.every((gain, index) => gain === config.eq[index]),
    )?.[0] ?? "";
  return (
    <section className="min-w-0">
      <div className="flex items-center justify-between gap-2.5">
        <h2>
          <SlidersVertical />
          Equalizer
        </h2>
        <div className="eq-actions">
          <SelectMenu
            label="Equalizer preset"
            className="eq-picker"
            tone="light"
            value={preset}
            placeholder="Custom"
            groups={presetGroups}
            onChange={(name) => {
              if (hasKey(eqPresets, name)) change({ eq: eqPresets[name] });
            }}
          />
          <button id="flat" onClick={() => change({ eq: defaults.eq })}>
            <RotateCcw />
            Reset
          </button>
        </div>
      </div>
      <div id="bands" className="flex justify-between mt-[25px]">
        {bands.map((frequency, index) => {
          const db = config.eq[index] ?? 0;
          return (
            <label className="grid w-[9%] justify-items-center gap-[9px]" key={frequency}>
              <span>
                {db > 0 ? "+" : ""}
                {db}
              </span>
              <input
                type="range"
                aria-label={frequency + " Hz"}
                min={-12}
                max={12}
                value={db}
                onChange={(e) => {
                  const eq = [...config.eq];
                  eq[index] = e.target.valueAsNumber;
                  change({ eq });
                }}
              />
              {frequency >= 1000 ? frequency / 1000 + "k" : frequency}
            </label>
          );
        })}
      </div>
    </section>
  );
}
