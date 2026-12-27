/**
 * The two great sounds of the story, each computed once: the sea drawing apart, and the
 * sea falling back. Both are built from low noise and falling notes, full and dull, with
 * nothing hissing above them.
 */
export type WaterStory = 'open' | 'close';

export const WATER_SECONDS: Record<WaterStory, number> = { open: 21, close: 33 };

/** Masses of water coming down: seconds from the start, strength, side (0 left .. 1 right). */
const FALLS: Record<WaterStory, readonly (readonly [number, number, number])[]> = {
  open: [[0.15, 0.5, 0.5], [3.1, 0.3, 0.3], [5.4, 0.36, 0.7], [7.6, 0.42, 0.35], [9.7, 0.4, 0.65], [12.4, 0.28, 0.5]],
  close: [
    [1.6, 0.75, 0.6], [2.7, 0.6, 0.4], [4.1, 0.42, 0.55], [6.4, 0.4, 0.4], [8.8, 0.5, 0.45], [10.9, 0.72, 0.4], [12.1, 0.95, 0.5],
    [13.4, 0.7, 0.6], [15.2, 0.45, 0.6], [17.6, 0.5, 0.45], [20.1, 0.8, 0.4], [21.4, 1, 0.55], [22.7, 0.75, 0.5], [24.6, 0.45, 0.6], [27, 0.25, 0.4],
  ],
};

/** Loudness and brightness (Hz) of the steady roar at a time. */
function roarAt(kind: WaterStory, t: number): [number, number] {
  if (kind === 'open') {
    const up = Math.min(1, t / 9);
    const down = Math.max(0, Math.min(1, (21 - t) / 9));
    return [0.95 * up * up * down, 130 + 430 * up * down];
  }
  const up = Math.min(1, t / 2.5);
  const down = Math.max(0, 1 - Math.max(0, t - 22) / 11);
  return [(0.4 + 0.45 * Math.exp(-(((t - 12.4) / 3.4) ** 2)) + 0.5 * Math.exp(-(((t - 21.5) / 2.8) ** 2))) * up * down * down, 200 + 330 * up * down];
}

export function renderWaters(kind: WaterStory, rate: number): [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>] {
  const n = Math.floor(rate * WATER_SECONDS[kind]);
  const out: [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>] = [new Float32Array(n), new Float32Array(n)];
  let seed = kind === 'open' ? 4801 : 7207;
  const rand = (): number => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const pole = (hz: number): number => 1 - Math.exp((-2 * Math.PI * hz) / rate);

  // The roar: noise through a double low-pass, breathing slowly, each ear on its own.
  for (const ch of out) {
    let a = 0;
    let b = 0;
    let c = 0;
    let swell = 0.8;
    let aim = 0.8;
    let level = 0;
    let k = 0.1;
    for (let i = 0; i < n; i++) {
      if (i % 256 === 0) {
        const [l, hz] = roarAt(kind, i / rate);
        level = l;
        k = pole(hz * (0.8 + 0.4 * swell));
        if (i % 8192 === 0) aim = 0.5 + rand() * 0.8;
      }
      swell += (aim - swell) * (2.4 / rate);
      a += (rand() * 2 - 1 - a) * k;
      b += (a - b) * k;
      c += (b - c) * pole(26);
      ch[i] += ((b - c) * level * swell * 1.25) / Math.sqrt(k);
    }
  }

  // Water striking water: a dull burst that opens and closes again, over a note that sinks.
  for (const [at, strength, pan] of FALLS[kind]) {
    const s0 = Math.floor(at * rate);
    const m = Math.min(n - s0, Math.floor(5.5 * rate));
    const gain = [Math.cos((pan * Math.PI) / 2) * 1.35, Math.sin((pan * Math.PI) / 2) * 1.35];
    const [a, b] = [[0, 0], [0, 0]];
    let phase = 0;
    for (let i = 0; i < m; i++) {
      const t = i / rate;
      const body = Math.min(1, t / 0.09) * (0.8 * Math.exp(-t / 0.55) + 0.5 * Math.exp(-t / 1.7));
      const k = pole(120 + 620 * Math.exp(-t / 0.5));
      phase += (2 * Math.PI * (27 + 26 * Math.exp(-t / 0.5))) / rate;
      const low = (Math.sin(phase) + 0.4 * Math.sin(2 * phase) + 0.16 * Math.sin(3 * phase)) * Math.min(1, t / 0.05) * Math.exp(-t / 0.95) * 0.5;
      const norm = 1.15 / Math.sqrt(k);
      for (let e = 0; e < 2; e++) {
        a[e] += (rand() * 2 - 1 - a[e]) * k;
        b[e] += (a[e] - b[e]) * k;
        out[e][s0 + i] += (b[e] * norm * body + low) * strength * gain[e];
      }
    }
  }

  let peak = 0;
  for (const ch of out) for (const v of ch) peak = Math.max(peak, Math.abs(v));
  const drive = 1.5 / peak;
  const top = Math.tanh(1.5);
  for (const ch of out) for (let i = 0; i < n; i++) ch[i] = (Math.tanh(ch[i] * drive) / top) * 0.95 * Math.min(1, (n - i) / (rate * 3));
  return out;
}
