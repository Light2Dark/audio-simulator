import { PeakLimiter } from "./limiter";

declare class AudioWorkletProcessor {
  readonly port: MessagePort;
}
declare function registerProcessor(name: string, processor: typeof AudioWorkletProcessor): void;

declare const sampleRate: number;

class OutputProcessor extends AudioWorkletProcessor {
  private limiter = new PeakLimiter(sampleRate);
  private limiting = false;

  process(inputs: Float32Array[][], outputs: Float32Array[][]) {
    const gain = this.limiter.process(inputs[0] ?? [], outputs[0] ?? []);
    const limiting = gain < 0.995;
    if (limiting !== this.limiting) {
      this.limiting = limiting;
      // oxlint-disable-next-line unicorn/require-post-message-target-origin -- MessagePort has a fixed peer.
      this.port.postMessage(limiting);
    }
    return true;
  }
}
registerProcessor("output-limiter", OutputProcessor);
