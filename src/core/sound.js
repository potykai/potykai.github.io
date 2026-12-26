// Весь звук синтезируется на лету, аудиофайлов нет
export const snd = {
  c: null,
  on: true,
  init() {
    try {
      this.c ??= new (window.AudioContext || window.webkitAudioContext)();
      this.c.resume();
    } catch {
      /* звука не будет */
    }
  },
  out(v, pan = 0) {
    const g = this.c.createGain();
    g.gain.value = v;
    if (this.c.createStereoPanner) {
      const p = this.c.createStereoPanner();
      p.pan.value = pan;
      g.connect(p).connect(this.c.destination);
    } else g.connect(this.c.destination);
    return g;
  },
  tone(f, d = 0.15, o = {}) {
    if (!this.c || !this.on) return;
    const t = this.c.currentTime + (o.at || 0),
      s = this.c.createOscillator(),
      g = this.out(0, o.pan);
    s.type = o.type || 'sine';
    s.frequency.setValueAtTime(f, t);
    if (o.to) s.frequency.exponentialRampToValueAtTime(o.to, t + d);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(o.v || 0.12, t + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    s.connect(g);
    s.start(t);
    s.stop(t + d + 0.02);
  },
  noise(d = 0.2, o = {}) {
    if (!this.c || !this.on) return;
    const n = (this.c.sampleRate * d) | 0,
      b = this.c.createBuffer(1, n, this.c.sampleRate),
      a = b.getChannelData(0);
    for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n);
    const s = this.c.createBufferSource();
    s.buffer = b;
    const f = this.c.createBiquadFilter();
    f.type = o.ft || 'lowpass';
    f.frequency.value = o.f || 900;
    s.connect(f).connect(this.out(o.v || 0.2, o.pan));
    s.start(this.c.currentTime + (o.at || 0));
  },
};
