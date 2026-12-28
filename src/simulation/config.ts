import { publicPath } from "../publicPath";
import catalog from "./catalog.json";
export function hasKey<T extends object>(
  object: T,
  value: string,
): value is Extract<keyof T, string> {
  return Object.hasOwn(object, value);
}
export const models = catalog.models;
export type Model = keyof typeof models;
export const playbackDevices = catalog.playbackDevices;
export type Device = keyof typeof playbackDevices | "unknown";
export const modes = { bare: "Bare ears", off: "ANC off", anc: "ANC on", aware: "Transparency" };
export type Mode = keyof typeof modes;
export const scenes = {
  Flight: publicPath("/scenes/flight.mp3"),
  Rain: publicPath("/scenes/rain.mp3"),
  Office: publicPath("/scenes/office.mp3"),
  Café: publicPath("/scenes/cafe.mp3"),
  Train: publicPath("/scenes/train.mp3"),
  Street: publicPath("/scenes/street.mp3"),
};
export type Scene = keyof typeof scenes;
export const fits = ["median", "1", "2", "3", "4", "5"] as const;
export const bands = [32, 64, 125, 250, 500, 1000, 2000, 4000, 8000, 16000] as const;
export type Config = {
  target: Model;
  device: Device;
  mode: Mode;
  scene: Scene;
  fit: (typeof fits)[number];
  enabled: boolean;
  solo: boolean;
  testNoise: boolean;
  ambient: number;
  playbackLevel: number;
  eq: readonly number[];
};
export const defaults: Config = {
  target: "max",
  device: "unknown",
  mode: "anc",
  scene: "Flight",
  fit: "median",
  enabled: true,
  solo: false,
  testNoise: false,
  ambient: 55,
  playbackLevel: 45,
  eq: bands.map(() => 0),
};
export type Controls = { config: Config; change: (patch: Partial<Config>) => void };
export function configure(current: Config, patch: Partial<Config>): Config {
  const next = { ...current, ...patch };
  if (patch.enabled === false) next.solo = false;
  else if (next.solo) next.enabled = true;
  return next;
}
export function supports(id: Model, mode: Mode) {
  const available: readonly string[] = models[id].modes;
  return mode === "bare" || available.includes(mode);
}
export type FilterKey = keyof typeof catalog.indices;
function key(value: string): FilterKey {
  if (!hasKey(catalog.indices, value)) throw Error("Missing filter " + value);
  return value;
}
export function resolve(config: Config) {
  const id = config.target;
  const mode = supports(id, config.mode) ? config.mode : supports(id, "off") ? "off" : "bare";
  const referenceMode: "off" | "bare" =
    (mode === "anc" || mode === "aware") && supports(id, "off") ? "off" : "bare";
  const suffix = config.fit === "median" ? "" : "-" + config.fit;
  const isolationKey = (selectedMode: Mode) =>
    selectedMode === "bare" ? key("flat") : key(id + "-" + selectedMode + suffix);
  return {
    id,
    mode,
    tuning: hasKey(playbackDevices, id) ? key(id + "-" + config.device) : key("flat"),
    isolation: isolationKey(mode),
    reference: isolationKey(referenceMode),
    referenceMode,
  };
}
