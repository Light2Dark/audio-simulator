import assert from "node:assert/strict";
import { chromium } from "playwright-core";
import { createServer } from "vite";

const server = await createServer({ server: { host: "127.0.0.1", port: 0 }, logLevel: "error" });
await server.listen();
let browser;
try {
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH });
  const page = await browser.newPage();
  page.on("pageerror", (error) => console.error(error));
  await page.goto(server.resolvedUrls.local[0]);
  const levels = await page.evaluate(async () => {
    const { createGraph } = await import("/src/audio/graph.ts");
    const { loadFilters } = await import("/src/audio/filters.ts");
    const { defaults, bands, resolve } = await import("/src/simulation/config.ts");
    const filters = await loadFilters();
    async function render(path, patch, switchMode = false, frequency = 1000, fallback = false) {
      const context = new OfflineAudioContext(2, 48000, 48000);
      if (fallback) Object.defineProperty(context, "audioWorklet", { value: undefined });
      const graph = createGraph(context, filters);
      if ((await graph.outputReady) !== (fallback ? "soft-clip" : "worklet"))
        throw Error("Unexpected output protection");

      const config = {
        ...defaults,
        target: "max",
        device: "max",
        mode: "bare",
        ambient: 100,
        playbackLevel: 100,
        ...patch,
      };
      graph.apply(config);
      graph.setLevel(1);
      const tone = new OscillatorNode(context, { frequency });
      const level = new GainNode(context, { gain: path === "overload" ? 1 : 0.1 });
      tone.connect(level).connect(path === "scene" ? graph.ambience : graph.playback);
      tone.start();
      const checkpoint = switchMode ? context.suspend(0.35) : null;
      const rendering = context.startRendering();
      if (checkpoint) {
        await checkpoint;
        graph.apply({ ...config, mode: "anc" });
        await context.resume();
      }
      const samples = (await rendering).getChannelData(0);
      function peak(start, end) {
        let max = 0;
        for (const sample of samples.subarray(start, end)) max = Math.max(max, Math.abs(sample));
        return max;
      }
      return [peak(12000, 15000), peak(36000, 47000), peak(0, 48000)];
    }
    async function renderStereo(fit, channel) {
      const context = new OfflineAudioContext(2, 48000, 48000);
      const graph = createGraph(context, filters);
      await graph.outputReady;
      const config = { ...defaults, fit, ambient: 100, mode: "anc" };
      graph.apply(config);
      graph.setLevel(1);
      const tone = new OscillatorNode(context, { frequency: 125 });
      const merger = new ChannelMergerNode(context, { numberOfInputs: 2 });
      tone.connect(merger, 0, channel);
      merger.connect(graph.ambience);
      tone.start();
      const output = await context.startRendering();
      const inputKernel = filters(resolve(config).isolation).getChannelData(channel);
      let real = 0;
      let imaginary = 0;
      for (const [i, sample] of inputKernel.entries()) {
        const angle = (2 * Math.PI * 125 * i) / 48000;
        real += sample * Math.cos(angle);
        imaginary += sample * Math.sin(angle);
      }
      const rms = (index) => {
        const samples = output.getChannelData(index).subarray(36000, 45600);
        return Math.sqrt(samples.reduce((sum, sample) => sum + sample ** 2, 0) / samples.length);
      };
      return {
        expected: Math.hypot(real, imaginary) / Math.sqrt(2),
        actual: rms(channel),
        leakage: rms(1 - channel),
      };
    }
    const eq = bands.map((f) => (f === 1000 ? 6 : 0));
    const bandLevels = [];
    for (const frequency of bands) {
      const boost = bands.map((f) => (f === frequency ? 6 : 0));
      const [, peak] = await render("music", { eq: boost }, false, frequency);
      // Compare against the sampled sine at the same frequency, including 16 kHz.
      const [, baseline] = await render("music", {}, false, frequency);
      bandLevels.push(20 * Math.log10(peak / baseline));
    }
    return {
      bandLevels,
      stereo: [await renderStereo("1", 0), await renderStereo("1", 1), await renderStereo("5", 0)],
      scene: await render("scene", { eq }, true),
      music: await render("music", { eq }, true),
      solo: await render("music", { solo: true }),
      muted: await render("scene", { ambient: 0 }),
      fallback: await render("overload", { eq: bands.map(() => 12) }, false, 1000, true),
      overload: await render("overload", { eq: bands.map(() => 12), target: "xm6", device: "pro" }),
    };
  });
  for (const gain of levels.bandLevels) assert.ok(Math.abs(gain - 6) < 0.05, String(gain));
  assert.ok(Math.abs(levels.scene[0] - 0.1) < 0.001);
  assert.ok(levels.scene[1] > 0 && levels.scene[1] < 0.02);
  for (const peak of levels.music.slice(0, 2))
    assert.ok(Math.abs(peak - 0.1 * 10 ** (6 / 20)) < 0.001);
  assert.equal(levels.solo[2], 0);
  assert.equal(levels.muted[2], 0);
  assert.ok(levels.overload[2] > 0.88 && levels.overload[2] <= 10 ** (-1 / 20) + 1e-6);
  assert.ok(levels.fallback[2] > 0.85 && levels.fallback[2] < 10 ** (-1 / 20));
  for (const { expected, actual, leakage } of levels.stereo) {
    assert.ok(Math.abs(actual - expected) < 0.001, JSON.stringify({ actual, expected }));
    assert.ok(leakage < 1e-6);
  }
  assert.ok(Math.abs(levels.stereo[0].actual - levels.stereo[2].actual) > 0.005);
  console.log("Web Audio routing, stereo isolation, fits, EQ, mute and limiter passed.");

  await page.addInitScript(() => {
    window.audioContexts = [];
    window.AudioContext = class extends window.AudioContext {
      constructor(...args) {
        super(...args);
        window.audioContexts.push(this);
      }
    };
  });
  let sceneRequests = 0;
  await page.route("**/scenes/flight.mp3", (route) => {
    sceneRequests++;
    return sceneRequests === 1 ? route.abort() : route.continue();
  });
  await page.reload();
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await page.getByText("Flight unavailable.", { exact: false }).waitFor();
  await page.getByRole("button", { name: "Flight", exact: true }).click();
  await page.getByText("Environment only", { exact: true }).waitFor();
  assert.equal(sceneRequests, 2);
  await page.getByText("What’s fit?", { exact: true }).click();
  const fit = page.getByLabel("Measured fit");
  await fit.selectOption({ label: "Lab trial 1" });
  await page.getByText("35.7 dB less", { exact: true }).waitFor();
  await fit.selectOption({ label: "Lab trial 3" });
  await page.getByText("39.6 dB less", { exact: true }).waitFor();
  assert.equal(await page.getByText("35.7 dB less", { exact: true }).count(), 0);
  await page.getByRole("button", { name: "Bare ears", exact: true }).click();
  await page.getByText("Choose a headphone mode to see the lab measurements.").waitFor();
  assert.ok(await fit.isDisabled());
  await page.getByRole("button", { name: "ANC on", exact: true }).click();
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await page.waitForFunction(() => window.audioContexts[0]?.state === "suspended");
  const demos = page.getByRole("combobox", { name: "Demo music" });
  await demos.click();
  await page.getByRole("option", { name: /Rusted Maid/ }).click();
  await page.getByRole("link", { name: "Sources and methodology" }).click();
  await page.getByRole("link", { name: "Open simulator" }).click();
  assert.equal(await page.getByLabel("Measured fit").inputValue(), "3");
  assert.match(await demos.textContent(), /Rusted Maid/);
  await page.getByRole("button", { name: "Play", exact: true }).click();
  await page.waitForFunction(() => window.audioContexts[0]?.state === "running");
  assert.equal(await page.evaluate(() => window.audioContexts.length), 1);
  console.log("Scene retry, pause, resume and session retention passed.");
} finally {
  await browser?.close();
  await server.close();
}
