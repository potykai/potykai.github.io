import { snd } from '../../core/sound.js';
/** Мяу: пила через два формантных фильтра с плавающей высотой. kind: ask, short, happy, mad, kit */
export function meow(kind = 'ask') {
  if (!snd.c || !snd.on) return;
  const c = snd.c,
    t = c.currentTime,
    K = {
      ask: [430, 640, 380, 0.62],
      short: [520, 700, 560, 0.24],
      happy: [480, 760, 620, 0.34],
      mad: [300, 250, 190, 0.9],
      kit: [820, 1150, 900, 0.28],
    }[kind],
    d = K[3] * (0.9 + Math.random() * 0.25),
    j = 0.94 + Math.random() * 0.12;
  const o = c.createOscillator(),
    v = c.createOscillator(),
    vg = c.createGain(),
    f1 = c.createBiquadFilter(),
    f2 = c.createBiquadFilter(),
    g = snd.out(0);
  o.type = 'sawtooth';
  o.frequency.setValueAtTime(K[0] * j, t);
  o.frequency.linearRampToValueAtTime(K[1] * j, t + d * 0.35);
  o.frequency.linearRampToValueAtTime(K[2] * j, t + d);
  v.frequency.value = kind === 'mad' ? 26 : 7;
  vg.gain.value = kind === 'mad' ? 34 : 9;
  v.connect(vg).connect(o.frequency);
  f1.type = 'bandpass';
  f1.Q.value = 3;
  f1.frequency.setValueAtTime(700, t);
  f1.frequency.linearRampToValueAtTime(1500, t + d * 0.4);
  f1.frequency.linearRampToValueAtTime(800, t + d);
  f2.type = 'lowpass';
  f2.frequency.value = 3200;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(kind === 'kit' ? 0.13 : 0.2, t + d * 0.18);
  g.gain.linearRampToValueAtTime(0.0001, t + d);
  o.connect(f1).connect(f2).connect(g);
  o.start(t);
  v.start(t);
  o.stop(t + d + 0.05);
  v.stop(t + d + 0.05);
}
let purrN = null;
export function purr(on, v = 0.16) {
  if (!snd.c || !snd.on) return;
  if (on && !purrN) {
    const c = snd.c,
      o = c.createOscillator(),
      l = c.createOscillator(),
      lg = c.createGain(),
      g = snd.out(0),
      f = c.createBiquadFilter();
    o.type = 'sawtooth';
    o.frequency.value = 27;
    f.type = 'lowpass';
    f.frequency.value = 210;
    l.frequency.value = 0.9;
    lg.gain.value = v * 0.35;
    l.connect(lg).connect(g.gain);
    o.connect(f).connect(g);
    g.gain.linearRampToValueAtTime(v, c.currentTime + 0.3);
    o.start();
    l.start();
    purrN = { o, l, g };
  }
  if (!on && purrN) {
    const { o, l, g } = purrN,
      t = snd.c.currentTime;
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(g.gain.value, t);
    g.gain.linearRampToValueAtTime(0.0001, t + 0.35);
    o.stop(t + 0.4);
    l.stop(t + 0.4);
    purrN = null;
  }
}
let sea = null;
export function ambience(on) {
  if (!snd.c) return;
  if (on && !sea) {
    const c = snd.c,
      n = c.sampleRate * 4,
      b = c.createBuffer(1, n, c.sampleRate),
      a = b.getChannelData(0);
    let q = 0;
    for (let i = 0; i < n; i++) {
      q = q * 0.985 + (Math.random() * 2 - 1) * 0.015;
      a[i] = q * 6 * (0.6 + 0.4 * Math.sin((i / n) * Math.PI * 2));
    }
    const s = c.createBufferSource();
    s.buffer = b;
    s.loop = true;
    const g = snd.out(0.05);
    s.connect(g);
    s.start();
    sea = s;
  }
  if (!on && sea) {
    sea.stop();
    sea = null;
  }
}
export const sfx = {
  step: () => snd.noise(0.03, { f: 500, v: 0.03 }),
  jump: () => snd.noise(0.12, { ft: 'bandpass', f: 700, v: 0.08 }),
  land: () => snd.noise(0.06, { f: 260, v: 0.18 }),
  eat: () => {
    for (let i = 0; i < 6; i++) snd.noise(0.05, { at: i * 0.21, ft: 'bandpass', f: 1300 + (i % 2) * 500, v: 0.12 });
  },
  crash: () => {
    snd.noise(0.5, { ft: 'highpass', f: 3000, v: 0.3 });
    snd.tone(2300, 0.2, { v: 0.06 });
    snd.tone(3100, 0.3, { at: 0.05, v: 0.05 });
  },
  tap: () => snd.tone(1500, 0.08, { v: 0.05 }),
  gull: () => {
    for (let i = 0; i < 3; i++) snd.tone(1250, 0.2, { at: i * 0.24, to: 820, type: 'sawtooth', v: 0.035 });
  },
  flap: () => {
    for (let i = 0; i < 7; i++) snd.noise(0.05, { at: i * 0.08, f: 700, v: 0.12 });
  },
  bell: () => {
    snd.tone(1900, 0.5, { v: 0.08 });
    snd.tone(1900, 0.5, { at: 0.22, v: 0.08 });
  },
  horn: () => {
    snd.tone(130, 1.5, { type: 'sawtooth', v: 0.1 });
    snd.tone(98, 1.5, { type: 'sawtooth', v: 0.1 });
  },
  shot: () => {
    snd.noise(0.05, { ft: 'highpass', f: 2500, v: 0.18 });
    snd.noise(0.05, { at: 0.09, ft: 'highpass', f: 1800, v: 0.14 });
  },
  chime: () => [523, 659, 784].forEach((f, i) => snd.tone(f, 0.5, { at: i * 0.12, v: 0.07 })),
  saz: () => {
    const s = [294, 330, 349, 392, 440, 392, 349, 330];
    for (let i = 0; i < 12; i++) {
      const f = s[(i * 3 + ((Math.random() * 2) | 0)) % 8];
      snd.tone(f, 0.32, { at: i * 0.2, type: 'triangle', v: 0.09 });
      snd.tone(f * 2, 0.18, { at: i * 0.2, type: 'triangle', v: 0.03 });
    }
  },
  brawl: () => {
    for (let i = 0; i < 9; i++) snd.noise(0.12, { at: i * 0.17, ft: 'bandpass', f: 600 + Math.random() * 1600, v: 0.22 });
  },
  scratch: () => {
    for (let i = 0; i < 6; i++) snd.noise(0.09, { at: i * 0.16, ft: 'bandpass', f: 2200, v: 0.13 });
  },
};
