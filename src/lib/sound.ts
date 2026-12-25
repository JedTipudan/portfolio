/** A quiet generated drone. No audio file, and nothing starts until the visitor asks. */
let ctx: AudioContext | null = null;
let out: GainNode;

export function setSound(on: boolean) {
  if (!ctx) {
    if (!on) return;
    ctx = new AudioContext();
    out = ctx.createGain();
    out.gain.value = 0;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass'; filter.frequency.value = 520; filter.Q.value = 4;
    filter.connect(out).connect(ctx.destination);
    const lfo = ctx.createOscillator(), depth = ctx.createGain();
    lfo.frequency.value = 0.06; depth.gain.value = 260;
    lfo.connect(depth).connect(filter.frequency); lfo.start();
    [55, 82.5, 110.3, 164.6, 220.8].forEach((f, i) => {
      const o = ctx!.createOscillator(), g = ctx!.createGain();
      o.type = i % 2 ? 'triangle' : 'sawtooth'; o.frequency.value = f; g.gain.value = 0.16 / (i + 1);
      o.connect(g).connect(filter); o.start();
    });
  }
  if (on) ctx.resume();
  out.gain.cancelScheduledValues(ctx.currentTime);
  out.gain.setTargetAtTime(on ? 0.22 : 0, ctx.currentTime, 0.5);
  if (!on) setTimeout(() => out.gain.value < 0.01 && ctx?.suspend(), 3000);
}
