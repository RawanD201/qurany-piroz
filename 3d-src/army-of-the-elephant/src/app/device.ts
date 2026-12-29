/**
 * What the device in hand can draw, and how many pixels it should be asked for.
 * The same file serves every simulation.
 */
export type Level = 'low' | 'medium' | 'high';

export interface Machine {
  /** A phone: a small screen with very fine pixels. */
  phone: boolean;
  /** Phones and tablets. */
  touch: boolean;
  /** Its graphics chip is known to be too slow for shadows and light effects. */
  weak: boolean;
  cores: number;
  /** In GB; browsers other than Chrome do not tell. */
  memory: number | null;
}

/** Drawn without a graphics chip, or by one of the slow ones of their time. */
const WEAK_GPU = /swiftshader|llvmpipe|software|basic render|mali-(4|t)|mali-g(31|51|52|57)\b|adreno \(tm\) ([1-5]\d\d|6[01]\d)\b|powervr|apple a([7-9]|10)\b|intel(\(r\))? hd graphics( [2-5]\d{2,3})?\b(?! 6)/i;

/** The chip's name is only given with a context; it is kept for when there is none. */
let chip = '';

/** Asks a canvas of its own, used once and given back. */
function probe(): WebGL2RenderingContext | null {
  return document.createElement('canvas').getContext('webgl2');
}

export function readMachine(gl?: WebGLRenderingContext | WebGL2RenderingContext | null): Machine {
  const nav = navigator as Navigator & { deviceMemory?: number };
  try {
    const own = !gl && !chip ? probe() : null;
    const from = gl ?? own;
    if (from) {
      const ext = from.getExtension('WEBGL_debug_renderer_info');
      chip = String(from.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : from.RENDERER) || '');
    }
    own?.getExtension('WEBGL_lose_context')?.loseContext();
  } catch {
    /* The name stays unknown. */
  }
  let touch: boolean;
  try {
    touch = window.matchMedia('(pointer: coarse)').matches || (nav.maxTouchPoints > 1 && /Android|iPhone|iPad|iPod|Mobile|Macintosh/i.test(nav.userAgent));
  } catch {
    touch = nav.maxTouchPoints > 1;
  }
  const [a, b] = [window.screen?.width ?? 1024, window.screen?.height ?? 768];
  const phone = touch && Math.min(a, b) < 600;
  // iPhones all call their chip "Apple GPU". Those with a home button that never got past iOS 16 are the slow ones.
  const ios = /iPhone OS (\d+)_/.exec(nav.userAgent);
  const oldPhone = !!ios && Number(ios[1]) < 17 && Math.max(a, b) <= 736;
  return { phone, touch, weak: oldPhone || WEAK_GPU.test(chip), cores: nav.hardwareConcurrency || 4, memory: typeof nav.deviceMemory === 'number' ? nav.deviceMemory : null };
}

export function chooseLevel(m: Machine): Level {
  if (m.weak || m.cores <= 2 || (m.memory !== null && m.memory <= 2)) return 'low';
  if (m.touch) return hasFallen() ? 'low' : 'medium';
  return m.cores >= 6 && (m.memory === null || m.memory >= 8) ? 'high' : 'medium';
}

/**
 * Fits a profile to the screen. A phone shows three device pixels where a desktop shows one or two:
 * with fewer than two of them drawn, everything looks soft and its edges crawl.
 */
export function fitToScreen<P extends { level: Level; minPixelRatio: number; maxPixelRatio: number }>(profile: P, m: Machine = readMachine()): P {
  if (!m.phone) return profile;
  const [min, max] = profile.level === 'low' ? [0.85, 1.5] : profile.level === 'medium' ? [1.1, 2] : [1.25, 2.5];
  return { ...profile, minPixelRatio: min, maxPixelRatio: max };
}

const MARK = `simulation-drawing:${typeof location === 'undefined' ? '' : location.pathname}`;
let fallen: boolean | null = null;

/**
 * True when the page went down while it was drawing (phones close pages that take too much memory)
 * and was opened again: then it had better ask for less. A page that is left in the usual way says so.
 */
function hasFallen(): boolean {
  if (fallen !== null) return fallen;
  fallen = false;
  try {
    const mark = sessionStorage.getItem(MARK);
    fallen = mark === 'drawing' || mark === 'fallen';
    sessionStorage.setItem(MARK, fallen ? 'fallen' : 'drawing');
    if (!fallen) {
      window.addEventListener('pagehide', () => sessionStorage.removeItem(MARK));
      window.addEventListener('pageshow', (e) => {
        if (e.persisted) sessionStorage.setItem(MARK, 'drawing');
      });
    }
  } catch {
    /* No storage: nothing to go by. */
  }
  return fallen;
}

/**
 * Adaptive resolution: goes straight to about the pixel ratio at which the frames run smoothly,
 * and up again when there is room. Where fewer pixels do not help, the picture stays sharp.
 */
export class AdaptiveResolution {
  private avg = 1 / 60;
  private cooldown = 1.5;
  private ceiling = 1;
  /** Seconds for which the ceiling still holds. */
  private held = 0;
  /** Seconds in which going lower is known to be of no use. */
  private useless = 0;
  private before: { scale: number; fps: number } | null = null;
  /** Long frames one after another. */
  private long = 0;
  /** Seconds of a halting picture although nothing more can be saved on pixels. */
  private halting = 0;
  scale = 1;
  /** Fewer pixels are not enough on this device: the light effects have to go too. */
  exhausted = false;

  constructor(private minScale = 0.6) {}

  reset(): void {
    this.scale = 1;
    this.exhausted = false;
    this.halting = 0;
    this.settle(1.5);
    this.held = this.useless = 0;
    this.before = null;
  }

  setMin(minScale: number): void {
    this.minScale = Math.min(1, minScale);
    this.scale = Math.max(this.scale, this.minScale);
  }

  private settle(seconds: number): void {
    this.avg = 1 / 60;
    this.cooldown = seconds;
  }

  /** Takes the seconds since the last frame. Returns true when the scale changed. */
  update(realDt: number): boolean {
    if (realDt <= 0 || realDt > 0.5) return false;
    // A single long frame, in which something is being made ready, does not count; a run of them does.
    this.long = realDt > 0.12 ? this.long + 1 : 0;
    if (this.long > 0 && this.long < 5) return false;
    this.avg += (realDt - this.avg) * 0.05;
    this.cooldown -= realDt;
    this.held -= realDt;
    this.useless -= realDt;
    if (this.cooldown > 0) return false;
    const fps = 1 / this.avg;
    const spent = this.scale <= this.minScale + 0.001 || this.useless > 0;
    this.halting = fps < 26 && spent ? this.halting + realDt : 0;
    if (this.halting > 5) this.exhausted = true;
    const { before } = this;
    if (before) {
      this.before = null;
      if (fps < 52 && fps < before.fps * 1.03) {
        this.scale = before.scale;
        this.useless = 25;
        this.settle(1.5);
        return true;
      }
    }
    if (fps < 52 && this.scale > this.minScale && this.useless <= 0) {
      this.before = { scale: this.scale, fps };
      // The work grows with the square of the scale.
      this.scale = Math.max(this.minScale, Math.min(this.scale - 0.08, this.scale * Math.sqrt(fps / 66)));
      this.ceiling = this.scale;
      this.held = 14;
      this.settle(1.2);
      return true;
    }
    // Not up again at once to where it was too slow a moment ago.
    const top = this.held > 0 ? this.ceiling : 1;
    if (fps > 57 && this.scale < top - 0.01) {
      this.scale = Math.min(top, this.scale + 0.05);
      this.settle(2);
      return true;
    }
    return false;
  }
}
