import { readFileSync } from "node:fs";
import { expect, it } from "vite-plus/test";
import {
  configure,
  defaults,
  fits,
  hasKey,
  models,
  modes,
  playbackDevices,
  resolve,
} from "./config";
import { headphoneGroups } from "./capabilities";
import catalog from "./catalog.json";

it("resolves every target, playback device and mode against the shipped bank", () => {
  const indices = new Set<number>();
  for (const target in models) {
    if (!hasKey(models, target)) continue;
    for (const device of [...Object.keys(playbackDevices), "unknown"]) {
      if (device !== "unknown" && !hasKey(playbackDevices, device)) continue;
      for (const mode in modes) {
        if (!hasKey(modes, mode)) continue;
        for (const fit of fits) {
          const result = resolve({ ...defaults, target, device, mode, fit });
          indices.add(catalog.indices[result.tuning]);
          indices.add(catalog.indices[result.isolation]);
        }
      }
    }
  }
  const bank = readFileSync("public/filters.bin");
  expect([...indices].toSorted((a, b) => a - b)).toEqual(
    Array.from({ length: Object.keys(catalog.indices).length }, (_, i) =>
      i < catalog.monoCount ? i : 2 * i - catalog.monoCount,
    ),
  );
  expect(bank.length).toBe(
    (2 * indices.size - catalog.monoCount) * catalog.taps * Float32Array.BYTES_PER_ELEMENT,
  );
});
it("restores the preferred mode when returning from an unsupported profile", () => {
  const preferred = configure(defaults, { mode: "aware" });
  const bose = configure(preferred, { target: "bose" });
  expect(resolve(bose).mode).toBe("off");
  expect(resolve(configure(bose, { target: "max" })).mode).toBe("aware");
});
it("prevents scene-only playback with a disabled scene", () => {
  const solo = configure({ ...defaults, enabled: false }, { solo: true });
  expect(solo.enabled).toBe(true);
  expect(configure(solo, { enabled: false }).solo).toBe(false);
});
it("groups every headphone by its measured capabilities", () => {
  const seen: string[] = [];
  for (const group of headphoneGroups) {
    expect(group.options.length).toBeGreaterThan(0);
    for (const option of group.options) {
      seen.push(option.id);
      const tuned = hasKey(playbackDevices, option.id);
      const isolated = models[option.id].modes.length > 0;
      expect(tuned || isolated).toBe(true);
      expect(group.id === "complete").toBe(tuned && isolated);
      expect(group.id === "isolation").toBe(!tuned && isolated);
      expect(group.id === "tuning").toBe(tuned && !isolated);
      expect(Boolean(option.tag)).toBe(
        isolated || models[option.id].tuningConfidence === "estimated",
      );
    }
  }
  expect(seen.toSorted()).toEqual(Object.keys(models).toSorted());
  const complete = headphoneGroups.find((group) => group.id === "complete");
  expect(complete?.options.find((option) => option.id === "max")?.tag).toBe("ANC + Transparency");
  expect(complete?.options.find((option) => option.id === "bose")?.tag).toBe("ANC");
});
