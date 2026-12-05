import type { SoundName } from "@/types/ui";

const MASTER_GAIN = 0.05;

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let lastTick = 0;

function context(): { ctx: AudioContext; master: GainNode } | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    // Never build the context before a user gesture: browsers block it and log a warning.
    if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return null;
    const Ctor = window.AudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = MASTER_GAIN;
    master.connect(ctx.destination);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return master ? { ctx, master } : null;
}

/** Call from a user gesture (the audio toggle) so browsers allow playback. */
export function unlockAudio(): void {
  context();
}

interface Blip {
  type: OscillatorType;
  from: number;
  to?: number;
  at?: number;
  decay: number;
  level?: number;
}

function blip(audio: { ctx: AudioContext; master: GainNode }, b: Blip): void {
  const { ctx: ac, master: out } = audio;
  const t0 = ac.currentTime + (b.at ?? 0);
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = b.type;
  osc.frequency.setValueAtTime(b.from, t0);
  if (b.to) osc.frequency.exponentialRampToValueAtTime(b.to, t0 + b.decay * 0.8);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(b.level ?? 1, t0 + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + b.decay);
  osc.connect(gain).connect(out);
  osc.start(t0);
  osc.stop(t0 + b.decay + 0.02);
}

export function playSound(name: SoundName): void {
  if (name === "tick") {
    const now = performance.now();
    if (now - lastTick < 60) return;
    lastTick = now;
  }
  const audio = context();
  if (!audio) return;

  switch (name) {
    case "tick":
      blip(audio, { type: "sine", from: 2400, decay: 0.03, level: 0.6 });
      break;
    case "select":
      blip(audio, { type: "sine", from: 880, to: 1320, decay: 0.09 });
      break;
    case "success":
      blip(audio, { type: "triangle", from: 660, decay: 0.12 });
      blip(audio, { type: "triangle", from: 880, at: 0.07, decay: 0.12 });
      blip(audio, { type: "triangle", from: 1320, at: 0.14, decay: 0.22 });
      break;
    case "error":
      blip(audio, { type: "square", from: 180, to: 140, decay: 0.16, level: 0.35 });
      break;
  }
}
