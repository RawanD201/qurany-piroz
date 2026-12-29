import type { QualityLevel, QualityProfile } from '../core/types';
import { chooseLevel, fitToScreen, readMachine } from './device';

export { AdaptiveResolution } from './device';

export const QUALITY_PROFILES: Readonly<Record<QualityLevel, QualityProfile>> = {
  low: {
    level: 'low',
    maxPixelRatio: 1.25,
    minPixelRatio: 0.6,
    shadows: false,
    shadowMapSize: 1024,
    particleScale: 0.4,
    soldiersPerUnit: 36,
    birdCount: 420,
    stoneCount: 90,
    peopleCount: 50,
    vegetationScale: 0.4,
    armyShadows: false,
    detail: false,
  },
  medium: {
    level: 'medium',
    maxPixelRatio: 1.6,
    minPixelRatio: 0.75,
    shadows: true,
    shadowMapSize: 2048,
    particleScale: 0.7,
    soldiersPerUnit: 64,
    birdCount: 900,
    stoneCount: 180,
    peopleCount: 90,
    vegetationScale: 0.7,
    armyShadows: false,
    detail: false,
  },
  high: {
    level: 'high',
    maxPixelRatio: 2,
    minPixelRatio: 0.85,
    shadows: true,
    shadowMapSize: 2048,
    particleScale: 1,
    soldiersPerUnit: 100,
    birdCount: 1500,
    stoneCount: 300,
    peopleCount: 140,
    vegetationScale: 1,
    armyShadows: true,
    detail: true,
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

/** The level that suits this device (see device.ts). */
export function autoQuality(gl?: WebGLRenderingContext | WebGL2RenderingContext | null): QualityLevel {
  return chooseLevel(readMachine(gl));
}

/** A level's settings, fitted to the screen. */
export function qualityProfile(level: QualityLevel): QualityProfile {
  return fitToScreen(QUALITY_PROFILES[level]);
}
