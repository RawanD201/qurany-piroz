/**
 * Shared contracts.
 *
 * Coordinates: metres, +Y up, north = -Z, east = +X, origin = the drying floor of dates
 * where the Prophet's Mosque was later built.
 */
import type { Object3D, PerspectiveCamera } from 'three';
import type { SkyState } from '../sky/SkyState';

export type QualityLevel = 'low' | 'medium' | 'high';

export interface QualityProfile {
  level: QualityLevel;
  /** Device-pixel-ratio range used by dynamic resolution. */
  minPixelRatio: number;
  maxPixelRatio: number;
  antialias: boolean;
  shadows: boolean;
  shadowMapSize: number;
  /** Grid spacing (m) of the ground around the visitor. */
  patchCell: number;
  /** Grid spacing (m) of the rest of the oasis; it widens toward the horizon. */
  corridorCell: number;
  /** 0..1 multiplier for houses' detail, trees and props. */
  density: number;
  /** How many people and animals are about. */
  people: number;
  animals: number;
  birds: number;
  /** Render through the HDR pipeline (bloom, contact shadows, grading). */
  post: boolean;
  /** Camera far plane in metres. */
  drawDistance: number;
}

export interface FrameContext {
  /** Seconds since the previous frame, clamped to <= 0.1. */
  dt: number;
  /** Accumulated animation time in seconds (stops while paused). */
  time: number;
  /** Where the sun and the moon stand, and how light it is. */
  sky: Readonly<SkyState>;
  camera: PerspectiveCamera;
  quality: Readonly<QualityProfile>;
  reducedMotion: boolean;
}

export interface SceneModule {
  /** Root object added to the scene by the app. */
  readonly object: Object3D;
  update(ctx: FrameContext): void;
  /** Release all GPU resources and listeners. Must be idempotent. */
  dispose(): void;
}

export type Obstacle = (
  | { kind: 'circle'; x: number; z: number; r: number }
  | {
      kind: 'box';
      /** Centre. */
      x: number;
      z: number;
      halfX: number;
      halfZ: number;
      /** Rotation about +Y in radians (same convention as Object3D.rotation.y). */
      yaw: number;
    }
) & {
  /** Something that moves, such as a door: whether it stands in the way now. */
  when?: () => boolean;
  /** Height of its lower and its upper edge in the world; without them it reaches from the ground to well over a head. */
  from?: number;
  top?: number;
  /** Something flat that a visitor may step over, but nobody of the town treads on: dates spread to dry, a grave. */
  flat?: true;
};

/** Where a visitor is set down. */
export interface SpawnPoint {
  x: number;
  z: number;
  /** View heading in radians: 0 looks north, +PI/2 west, -PI/2 east. */
  yaw: number;
  pitch?: number;
}

/** Everything the movement system needs to know about the world. */
export interface WalkWorld {
  /** Height of the walkable floor at (x, z). */
  groundHeight(x: number, z: number): number;
  /** Height of a roof one can walk under at (x, z), if there is one. */
  roof(x: number, z: number): number | null;
  /** True if a body of radius `r` at (x, z) would overlap a building, wall or other obstacle. */
  blocked(x: number, z: number, r: number): boolean;
  /** The same for a body in the air whose middle is at height `y`. */
  blockedAt(x: number, y: number, z: number, r: number): boolean;
  /** Height of whatever stands highest within `r` of (x, z); -Infinity where nothing does. */
  top(x: number, z: number, r: number): number;
  /** True if (x, z) lies inside the explorable area. */
  inBounds(x: number, z: number): boolean;
  /** True if one may fly over (x, z). */
  inAir(x: number, z: number): boolean;
}
