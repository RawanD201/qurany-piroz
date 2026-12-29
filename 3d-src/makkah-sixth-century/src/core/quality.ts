/**
 * Graphics quality presets, automatic selection and dynamic resolution.
 */
import type { WebGLRenderer } from 'three';
import { AdaptiveResolution, chooseLevel, fitToScreen, readMachine } from './device';
import type { QualityLevel, QualityProfile } from './types';

export const QUALITY_PRESETS: Readonly<Record<QualityLevel, QualityProfile>> = {
  low: {
    level: 'low',
    minPixelRatio: 0.6,
    maxPixelRatio: 1.25,
    antialias: true,
    shadows: false,
    shadowMapSize: 512,
    patchCell: 6.5,
    corridorCell: 120,
    density: 0.5,
    people: 70,
    animals: 36,
    birds: 14,
    post: false,
    drawDistance: 17000,
  },
  medium: {
    level: 'medium',
    minPixelRatio: 0.75,
    maxPixelRatio: 1.5,
    antialias: true,
    shadows: true,
    shadowMapSize: 1024,
    patchCell: 4.2,
    corridorCell: 80,
    density: 0.8,
    people: 170,
    animals: 66,
    birds: 30,
    post: true,
    drawDistance: 19000,
  },
  high: {
    level: 'high',
    minPixelRatio: 1,
    maxPixelRatio: 2,
    antialias: true,
    shadows: true,
    shadowMapSize: 2048,
    patchCell: 3.0,
    corridorCell: 58,
    density: 1,
    people: 300,
    animals: 96,
    birds: 46,
    post: true,
    drawDistance: 20000,
  },
};

export function isTouchDevice(): boolean {
  try {
    return window.matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 1;
  } catch {
    return false;
  }
}

/** The level that suits this device (see device.ts). */
export function detectAutoQuality(gl?: WebGL2RenderingContext | null): QualityLevel {
  return chooseLevel(readMachine(gl));
}

/** A level's settings, fitted to the screen. */
export function qualityProfile(level: QualityLevel): QualityProfile {
  return fitToScreen(QUALITY_PRESETS[level]);
}

/** Keeps the renderer's pixel ratio between the profile's bounds, as high as the frames allow. */
export class DynamicResolution {
  private readonly adaptive = new AdaptiveResolution();
  private top = 1;

  constructor(private readonly renderer: WebGLRenderer, profile: QualityProfile) {
    this.setProfile(profile);
  }

  get pixelRatio(): number {
    return this.top * this.adaptive.scale;
  }

  /** Not even the fewest pixels run smoothly here. */
  get exhausted(): boolean {
    return this.adaptive.exhausted;
  }

  setProfile(profile: QualityProfile): void {
    this.top = Math.min(window.devicePixelRatio || 1, profile.maxPixelRatio);
    this.adaptive.reset();
    this.adaptive.setMin(profile.minPixelRatio / this.top);
    this.renderer.setPixelRatio(this.pixelRatio);
  }

  /** Call once per rendered frame with the real elapsed time in milliseconds. */
  update(frameMs: number): void {
    if (this.adaptive.update(frameMs / 1000)) this.renderer.setPixelRatio(this.pixelRatio);
  }
}
