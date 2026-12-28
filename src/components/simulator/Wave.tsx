import { useEffect, useRef } from "react";
import type { Engine } from "../../audio/engine";
import catalog from "../../simulation/catalog.json";
import { modes, type Mode } from "../../simulation/config";

function trace(
  context: CanvasRenderingContext2D,
  samples: Float32Array,
  width: number,
  height: number,
  scale: number,
  color: string | CanvasGradient,
  dashed = false,
) {
  context.beginPath();
  for (const [index, sample] of samples.entries()) {
    const x = (index / (samples.length - 1)) * width;
    const y = height / 2 - (sample / scale) * height * 0.42;
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  }
  context.strokeStyle = color;
  context.lineWidth = 1.35;
  context.setLineDash(dashed ? [4, 3] : []);
  context.stroke();
}

export function Wave({
  waveform,
  playing,
  limiting,
  environmentAudible,
  playbackAudible,
  mode,
  referenceMode,
}: {
  waveform: Engine["waveform"] | null;
  playing: boolean;
  limiting: boolean;
  environmentAudible: boolean;
  playbackAudible: boolean;
  mode: Mode;
  referenceMode: "off" | "bare";
}) {
  const plot = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const element = plot.current;
    const drawing = element?.getContext("2d");
    if (!element || !drawing) return undefined;
    const surface = { canvas: element, context: drawing };
    const size = waveform?.reference.fftSize ?? 2048;
    const reference = new Float32Array(size);
    const result = new Float32Array(size);
    const difference = new Float32Array(size);
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let scale = 0.015;

    function draw() {
      if (playing && waveform) {
        waveform.reference.getFloatTimeDomainData(reference);
        waveform.result.getFloatTimeDomainData(result);
      } else {
        reference.fill(0);
        result.fill(0);
      }
      let peak = 0.015;
      for (const [index, sample] of reference.entries()) {
        const output = result[index] ?? 0;
        const delta = output - sample;
        difference[index] = delta;
        peak = Math.max(peak, Math.abs(sample), Math.abs(output), Math.abs(delta));
      }
      scale = Math.max(peak, scale * 0.97);

      const { canvas, context } = surface;
      const width = canvas.clientWidth;
      const height = canvas.clientHeight;
      if (!width || !height) return;
      const ratio = window.devicePixelRatio || 1;
      const pixelWidth = Math.round(width * ratio);
      const pixelHeight = Math.round(height * ratio);
      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      context.clearRect(0, 0, width, height);
      context.fillStyle = "#ffffff32";
      context.fillRect(0, height / 2, width, 1);

      function fadeAtCenter(color: string, onRight: boolean) {
        const gradient = context.createLinearGradient(0, 0, width, 0);
        const transparent = color + "00";
        gradient.addColorStop(0.45, onRight ? transparent : color);
        gradient.addColorStop(0.55, onRight ? color : transparent);
        return gradient;
      }
      trace(context, reference, width, height, scale, fadeAtCenter("#c9bbff", false));
      trace(context, difference, width, height, scale, fadeAtCenter("#ffadd1", false), true);
      trace(context, result, width, height, scale, fadeAtCenter("#a3e8d4", true));
    }

    draw();
    const resize = new ResizeObserver(draw);
    resize.observe(element);
    const timer = window.setInterval(() => {
      if (playing && !document.hidden && !motion.matches) draw();
    }, 65);
    return () => {
      resize.disconnect();
      window.clearInterval(timer);
    };
  }, [waveform, playing]);

  const mixed = environmentAudible && playbackAudible;
  const environmentChange = mode === "anc" ? "ANC" : "Mode";
  const referenceLabel = playbackAudible
    ? mixed
      ? `${modes[referenceMode]} + pre-EQ`
      : "Before EQ"
    : `${modes[referenceMode]} reference`;
  const changeLabel = mixed
    ? `${environmentChange} + EQ change`
    : playbackAudible
      ? "EQ change"
      : mode === "anc"
        ? "Simulated ANC change"
        : "Mode difference";
  const outputLabel = mixed
    ? "Combined output"
    : playbackAudible
      ? "After EQ"
      : `${modes[mode]} output`;
  const duration = (((waveform?.reference.fftSize ?? 2048) - 1) * 1000) / catalog.sampleRate;
  return (
    <figure className="waveform" aria-label="Audio waveform with shared time and amplitude scales">
      <div className="waveform-chart">
        <div
          className="waveform-legend"
          style={{ visibility: environmentAudible || playbackAudible ? "visible" : "hidden" }}
        >
          <span className="waveform-reference">{referenceLabel}</span>
          <span className="waveform-difference">{changeLabel}</span>
          <span className="waveform-output">{limiting ? "Limited output" : outputLabel}</span>
        </div>
        <canvas ref={plot} aria-hidden="true" />
        <div className="waveform-axis" aria-hidden="true">
          <span>0 ms</span>
          <span>{(duration / 4).toFixed(1)}</span>
          <span>{(duration / 2).toFixed(1)}</span>
          <span>{((3 * duration) / 4).toFixed(1)}</span>
          <span>{duration.toFixed(1)} ms</span>
        </div>
      </div>
    </figure>
  );
}
