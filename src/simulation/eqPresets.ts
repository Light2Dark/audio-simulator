import type { bands } from "./config";

type GainCurve<Frequencies extends readonly number[]> = {
  readonly [Index in keyof Frequencies]: number;
};

export const eqPresets = {
  Flat: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  "Bass boost": [4, 4, 3, 1, 0, 0, 0, 0, 0, 0],
  "Vocal clarity": [-2, -2, -1, 0, 1, 2, 3, 2, 0, 0],
  "Warm tilt": [2, 2, 2, 1, 0, 0, -1, -2, -2, -2],
  "Treble lift": [0, 0, 0, 0, 0, 0, 1, 2, 3, 3],
  "V-shape": [3, 3, 2, 0, -1, -2, -1, 1, 2, 3],
} as const satisfies Record<string, GainCurve<typeof bands>>;
