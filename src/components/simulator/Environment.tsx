import { Wind, Coffee, TrainFront, Car, Plane, CloudRain, Building2 } from "lucide-react";
import { hasKey, scenes, type Scene, type Controls } from "../../simulation/config";
const icons = {
  Flight: Plane,
  Rain: CloudRain,
  Office: Building2,
  Café: Coffee,
  Train: TrainFront,
  Street: Car,
};
export function Environment({ config, change, retry }: Controls & { retry: () => void }) {
  return (
    <section className="min-w-0">
      <div className="flex items-center justify-between gap-2.5">
        <h2>
          <Wind />
          Environment
        </h2>
        <button
          className="switch"
          role="switch"
          aria-label="Environment"
          aria-checked={config.enabled}
          onClick={() => change({ enabled: !config.enabled })}
        />
      </div>
      <div id="scenes" className="grid grid-cols-3 gap-2">
        {Object.keys(scenes)
          .filter((k): k is Scene => hasKey(scenes, k))
          .map((scene) => {
            const Icon = icons[scene];
            return (
              <button
                key={scene}
                aria-pressed={config.scene === scene}
                onClick={() => {
                  if (scene === config.scene && config.enabled) retry();
                  else change({ scene, enabled: true });
                }}
              >
                <Icon />
                {scene}
              </button>
            );
          })}
      </div>
      <div className="flex items-center justify-between gap-2.5 caption">
        <label htmlFor="amount">Environment volume</label>
        <output>{config.ambient}%</output>
      </div>
      <input
        type="range"
        id="amount"
        value={config.ambient}
        onChange={(e) => change({ ambient: e.target.valueAsNumber })}
      />
    </section>
  );
}
