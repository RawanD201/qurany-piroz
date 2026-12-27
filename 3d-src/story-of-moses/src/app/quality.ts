import type { QualityLevel, QualityProfile } from '../core/types';

export const QUALITY_PROFILES: Readonly<Record<QualityLevel, QualityProfile>> = {
  low: {
    level: 'low',
    maxPixelRatio: 1.25,
    minPixelRatio: 0.6,
    shadows: false,
    shadowMapSize: 1024,
    terrainSpacing: 2.2,
    waterSpacing: 2.0,
    wallSpacing: 2.0,
    particleScale: 0.35,
    crowdCount: 160,
    pursuerCount: 110,
    vegetationScale: 0.4,
    heightTexSize: 320,
  },
  medium: {
    level: 'medium',
    maxPixelRatio: 1.6,
    minPixelRatio: 0.75,
    shadows: true,
    shadowMapSize: 1024,
    terrainSpacing: 1.5,
    waterSpacing: 1.4,
    wallSpacing: 1.4,
    particleScale: 0.65,
    crowdCount: 320,
    pursuerCount: 210,
    vegetationScale: 0.7,
    heightTexSize: 448,
  },
  high: {
    level: 'high',
    maxPixelRatio: 2,
    minPixelRatio: 0.7,
    shadows: true,
    shadowMapSize: 2048,
    terrainSpacing: 1.15,
    waterSpacing: 1.25,
    wallSpacing: 1.1,
    particleScale: 1,
    crowdCount: 520,
    pursuerCount: 340,
    vegetationScale: 1,
    heightTexSize: 512,
  },
};

export interface DeviceInfo {
  touch: boolean;
  smallScreen: boolean;
  mobileUA: boolean;
  lowMemory: boolean;
  cores: number;
  dpr: number;
  maxTextureSize: number;
}

export function detectDevice(gl?: WebGL2RenderingContext | null): DeviceInfo {
  const nav = navigator as Navigator & { deviceMemory?: number };
  let touch: boolean;
  try {
    touch = window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0;
  } catch {
    touch = navigator.maxTouchPoints > 0;
  }
  const ua = navigator.userAgent || '';
  // iPadOS reports a desktop UA; maxTouchPoints identifies it.
  const mobileUA = /Android|iPhone|iPad|iPod|Mobile/i.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const smallScreen = Math.min(window.screen?.width ?? 1024, window.screen?.height ?? 768) < 600;
  return {
    touch,
    smallScreen,
    mobileUA,
    lowMemory: typeof nav.deviceMemory === 'number' && nav.deviceMemory <= 4,
    cores: navigator.hardwareConcurrency || 4,
    dpr: window.devicePixelRatio || 1,
    maxTextureSize: gl ? (gl.getParameter(gl.MAX_TEXTURE_SIZE) as number) : 4096,
  };
}

/** Picks an initial quality level for "auto". Conservative on phones; users can raise it in Settings. */
export function autoQuality(d: DeviceInfo): QualityLevel {
  if (d.smallScreen || (d.mobileUA && d.lowMemory)) return 'low';
  if (d.mobileUA || d.touch || d.cores <= 4) return 'medium';
  return 'high';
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
  scale = 1;

  constructor(private minScale = 0.6) {}

  reset(): void {
    this.scale = 1;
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

  /** Returns true when the scale changed. */
  update(realDt: number): boolean {
    // Not the single long frames in which something is being made ready.
    if (realDt <= 0 || realDt > 0.12) return false;
    this.avg += (realDt - this.avg) * 0.05;
    this.cooldown -= realDt;
    this.held -= realDt;
    this.useless -= realDt;
    if (this.cooldown > 0) return false;
    const fps = 1 / this.avg;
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
