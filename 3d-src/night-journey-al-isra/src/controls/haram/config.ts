// How the controls feel. The same numbers as in the Masjid al-Haram explorer (haram-src/src/config.ts),
// so that walking, looking and zooming are the same in every simulation. Change them there and here.

export const MOVEMENT = {
  /** Normal walking speed, metres per second (before the visitor's speed setting). */
  walkSpeed: 3.2,
  /** Speed while Shift or "Walk faster" is on. */
  fastSpeed: 7,
  /** How quickly the visitor reaches the target speed (per second, exponential). */
  acceleration: 9,
  /** How quickly the visitor slows to a stop. */
  deceleration: 11,
  /** The largest distance moved per collision sub-step, metres. */
  maxSubstep: 0.2,
  /** Frame times longer than this are clamped (seconds). */
  maxFrameTime: 0.1,
} as const;

export const CAMERA = {
  /** Vertical field of view on landscape screens, degrees. */
  fov: 68,
  /** Minimum horizontal field of view on portrait screens, degrees. */
  minHorizontalFov: 62,
  /** Upper limit for the vertical field of view on very tall screens. */
  maxFov: 92,
  /** How far up or down the visitor can look, radians from level. */
  maxPitch: (80 * Math.PI) / 180,
  /** Radians of turn per CSS pixel of drag (before the visitor's sensitivity setting). */
  mouseDragSensitivity: 0.0042,
  pointerLockSensitivity: 0.0022,
  touchSensitivity: 0.0068,
  /** Largest zoom factor. */
  maxZoom: 4,
  /** Each zoom button press or key press multiplies or divides the zoom by this. */
  zoomStep: 1.4,
} as const;

export const INTERACTION = {
  /** A press that moves less than this (CSS px) and is shorter than tapMaxMs counts as a tap. */
  tapMaxMove: 8,
  tapMaxMs: 450,
  /** Joystick dead zone, as a fraction of its radius. */
  joystickDeadZone: 0.12,
} as const;

/** Ranges offered by the settings sliders. */
export const SETTINGS_RANGES = {
  speed: { min: 0.5, max: 1.6, step: 0.1 },
  sensitivity: { min: 0.4, max: 2.2, step: 0.1 },
} as const;

/** The vertical field of view for a screen of this shape (an upright one sees more above and below). */
export function fieldOfView(aspect: number): number {
  const rad = Math.PI / 180;
  const horizontal = (2 * Math.atan(Math.tan((CAMERA.fov * rad) / 2) * aspect)) / rad;
  if (horizontal >= CAMERA.minHorizontalFov) return CAMERA.fov;
  return Math.min(CAMERA.maxFov, (2 * Math.atan(Math.tan((CAMERA.minHorizontalFov * rad) / 2) / aspect)) / rad);
}

export function clampPitch(pitch: number): number {
  return Math.max(-CAMERA.maxPitch, Math.min(CAMERA.maxPitch, pitch));
}

export function wrapAngle(angle: number): number {
  const turn = Math.PI * 2;
  let a = (angle + Math.PI) % turn;
  if (a < 0) a += turn;
  return a - Math.PI;
}
