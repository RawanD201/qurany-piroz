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
    terrainSegments: 120,
    density: 0.45,
    creatureCell: 0.07,
    particles: 160,
    drawDistance: 1600,
  },
  medium: {
    level: 'medium',
    minPixelRatio: 0.75,
    maxPixelRatio: 1.5,
    antialias: true,
    shadows: true,
    shadowMapSize: 1024,
    terrainSegments: 180,
    density: 0.75,
    creatureCell: 0.055,
    particles: 360,
    drawDistance: 2400,
  },
  high: {
    level: 'high',
    minPixelRatio: 1,
    maxPixelRatio: 2,
    antialias: true,
    shadows: true,
    shadowMapSize: 2048,
    terrainSegments: 240,
    density: 1,
    creatureCell: 0.045,
    particles: 700,
    drawDistance: 3200,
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
