/**
 * Graphics quality presets, automatic selection and dynamic resolution.
 */
import type { WebGLRenderer } from 'three';
import type { QualityLevel, QualityProfile } from './types';

export const QUALITY_PRESETS: Readonly<Record<QualityLevel, QualityProfile>> = {
  low: {
    level: 'low',
    minPixelRatio: 0.6,
    maxPixelRatio: 1,
    antialias: false,
    shadows: false,
    shadowMapSize: 512,
    terrainSegments: 220,
    vegetationDensity: 0.45,
    crowdDensity: 0.55,
    dustCount: 160,
    rainCount: 900,
    detailOctaves: 2,
    drawDistance: 5000,
  },
  medium: {
    level: 'medium',
    minPixelRatio: 0.75,
    maxPixelRatio: 1.5,
    antialias: true,
    shadows: true,
    shadowMapSize: 1024,
    terrainSegments: 300,
    vegetationDensity: 0.75,
    crowdDensity: 0.8,
    dustCount: 320,
    rainCount: 2000,
    detailOctaves: 3,
    drawDistance: 7000,
  },
  high: {
    level: 'high',
    minPixelRatio: 1,
    maxPixelRatio: 2,
    antialias: true,
    shadows: true,
    shadowMapSize: 2048,
    terrainSegments: 380,
    vegetationDensity: 1,
    crowdDensity: 1,
    dustCount: 520,
    rainCount: 3600,
    detailOctaves: 4,
    drawDistance: 9000,
  },
};

export function isTouchDevice(): boolean {
  try {
    return window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 1;
  } catch {
    return false;
  }
}

/**
 * Heuristic quality selection. Errs toward lower settings on phones and tablets;
 * dynamic resolution then refines the pixel ratio at run time.
 */
export function detectAutoQuality(gl?: WebGL2RenderingContext | null): QualityLevel {
  const nav = navigator as Navigator & { deviceMemory?: number };
  const cores = nav.hardwareConcurrency || 4;
  const memory = nav.deviceMemory ?? 4;
  const touch = isTouchDevice();
  const smallScreen = Math.min(window.screen.width, window.screen.height) < 600;

  let renderer = '';
  try {
    if (gl) {
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      renderer = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '').toLowerCase();
    }
  } catch {
    renderer = '';
  }
  const weakGpu = /(swiftshader|llvmpipe|software|mali-4|mali-t|adreno \(tm\) [3-5]\d\d|powervr|intel\(r\) hd graphics [2-5]\d{2,3})/.test(renderer);

  if (weakGpu || memory <= 2 || cores <= 2) return 'low';
  if (touch && smallScreen) return 'low';
  if (touch) return 'medium';
  if (cores >= 8 && memory >= 8) return 'high';
  return 'medium';
}

/**
 * Adjusts the renderer pixel ratio between the profile's bounds based on a
 * rolling average of frame times. Changes are gradual to avoid oscillation.
 */
export class DynamicResolution {
  private avg = 16.7;
  private timer = 0;
  private current: number;

  constructor(private readonly renderer: WebGLRenderer, private profile: QualityProfile) {
    this.current = Math.min(window.devicePixelRatio || 1, profile.maxPixelRatio);
    this.renderer.setPixelRatio(this.current);
  }

  get pixelRatio(): number {
    return this.current;
  }

  setProfile(profile: QualityProfile): void {
    this.profile = profile;
    this.current = Math.min(window.devicePixelRatio || 1, profile.maxPixelRatio);
    this.renderer.setPixelRatio(this.current);
    this.timer = 0;
  }

  /** Call once per rendered frame with the real elapsed time in milliseconds. */
  update(frameMs: number): void {
    if (frameMs <= 0 || frameMs > 250) return; // ignore stalls (tab switches, GC)
    this.avg += (frameMs - this.avg) * 0.05;
    this.timer += frameMs;
    if (this.timer < 1500) return;
    this.timer = 0;
    const deviceMax = Math.min(window.devicePixelRatio || 1, this.profile.maxPixelRatio);
    let next = this.current;
    if (this.avg > 24) next = Math.max(this.profile.minPixelRatio, this.current - 0.1);
    else if (this.avg < 14 && this.current < deviceMax) next = Math.min(deviceMax, this.current + 0.05);
    if (Math.abs(next - this.current) > 0.001) {
      this.current = next;
      this.renderer.setPixelRatio(next);
    }
  }
}
