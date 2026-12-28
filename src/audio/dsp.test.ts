import { expect, it } from "vite-plus/test";
import { ceiling, PeakLimiter } from "./limiter";
import { crossfade } from "./environment";

it("maintains equal power through a scene transition", () => {
  for (let i = 0; i <= 32; i++) {
    const t = i / 32;
    expect(crossfade(t) ** 2 + crossfade(1 - t) ** 2).toBeCloseTo(1, 10);
  }
});

it("preserves stereo balance and catches peaks at both edges of a block", () => {
  const limiter = new PeakLimiter(48000);
  const left = new Float32Array(128);
  const right = new Float32Array(128);
  const output = [left, right];
  const quiet = new Float32Array(128).fill(0.25);
  limiter.process([quiet, quiet], output);
  limiter.process([quiet, quiet], output);
  expect(left).toEqual(quiet);
  const loud = quiet.slice();
  loud[0] = 8;
  loud[127] = -8;
  limiter.process([loud, loud.map((x) => x / 2)], output);
  limiter.process([], output);
  expect(left[0]).toBeCloseTo(ceiling, 6);
  expect(left[127]).toBeCloseTo(-ceiling, 6);
  expect(right).toEqual(left.map((x) => x / 2));
});
