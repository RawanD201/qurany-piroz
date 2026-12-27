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
    pursuerCount: 90,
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
    pursuerCount: 160,
    vegetationScale: 0.7,
    heightTexSize: 448,
  },
  high: {
    level: 'high',
    maxPixelRatio: 2,
    minPixelRatio: 0.85,
    shadows: true,
    shadowMapSize: 2048,
    terrainSpacing: 1,
    waterSpacing: 1,
    wallSpacing: 1,
    particleScale: 1,
    crowdCount: 520,
    pursuerCount: 240,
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
 * Adaptive resolution: lowers the pixel ratio when frames are slow and raises
 * it again when there is headroom. Uses a smoothed frame time and hysteresis
 * so it does not oscillate.
 */
export class AdaptiveResolution {
  private avg = 1 / 60;
  private cooldown = 2;
  scale = 1;

  constructor(private minScale = 0.6) {}

  reset(): void {
    this.scale = 1;
    this.avg = 1 / 60;
    this.cooldown = 2;
  }

  setMin(minScale: number): void {
    this.minScale = minScale;
    this.scale = Math.max(this.scale, minScale);
  }

  /** Returns true when the scale changed. */
  update(realDt: number): boolean {
    if (realDt <= 0 || realDt > 0.5) return false; // ignore hitches (tab switches, loading)
    this.avg += (realDt - this.avg) * 0.05;
    this.cooldown -= realDt;
    if (this.cooldown > 0) return false;
    const fps = 1 / this.avg;
    if (fps < 42 && this.scale > this.minScale) {
      this.scale = Math.max(this.minScale, this.scale - 0.1);
      this.cooldown = 1.5;
      return true;
    }
    if (fps > 57 && this.scale < 1) {
      this.scale = Math.min(1, this.scale + 0.05);
      this.cooldown = 3;
      return true;
    }
    return false;
  }
}
