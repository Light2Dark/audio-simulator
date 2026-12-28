export function atAudioTime(context: BaseAudioContext, time: number, callback: () => void) {
  const timer = new ConstantSourceNode(context, { offset: 0 });
  timer.addEventListener("ended", callback, { once: true });
  timer.start();
  timer.stop(time);
}
