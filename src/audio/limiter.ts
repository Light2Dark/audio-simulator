import { gainFromDb, renderBlock } from "./levels";

export const ceiling = gainFromDb(-1);

export class PeakLimiter {
  private delayed = [new Float32Array(renderBlock), new Float32Array(renderBlock)];
  private gain = 1;
  private previousLimit = 1;

  constructor(private sampleRate: number) {}

  process(input: Float32Array[], output: Float32Array[]) {
    const size = output[0]?.length ?? 0;
    let peak = ceiling;
    for (const channel of input) {
      for (let i = 0; i < channel.length; i++) peak = Math.max(peak, Math.abs(channel[i] ?? 0));
    }
    // Look ahead one block. Both ends of the gain ramp must protect the delayed block.
    const limit = ceiling / peak;
    const release = 1 - Math.exp(-size / (this.sampleRate * 0.08));
    const end = Math.min(this.previousLimit, limit, this.gain + (1 - this.gain) * release);
    for (const [index, channel] of output.entries()) {
      let buffer = this.delayed[index];
      if (!buffer || buffer.length !== size) {
        buffer = new Float32Array(size);
        this.delayed[index] = buffer;
      }
      const incoming = input[index];
      for (let i = 0; i < size; i++) {
        channel[i] = (buffer[i] ?? 0) * (this.gain + (end - this.gain) * (i / size));
        buffer[i] = incoming?.[i] ?? 0;
      }
    }
    this.gain = end;
    this.previousLimit = limit;
    return end;
  }
}
