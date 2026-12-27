// What the device can do, found by feature detection (as in the Haram explorer, boot/support.ts).

export interface ControlDevice {
  /** The screen can be touched: joystick and "Walk faster". */
  isTouch: boolean;
  /** A precise pointer (mouse or trackpad) is available: the hint and mouse look. */
  hasFinePointer: boolean;
  pointerLock: boolean;
}

function media(query: string): boolean {
  try {
    return typeof window.matchMedia === 'function' && window.matchMedia(query).matches;
  } catch {
    return false;
  }
}

export function controlDevice(): ControlDevice {
  const isTouch = navigator.maxTouchPoints > 0 || 'ontouchstart' in window;
  return {
    isTouch,
    hasFinePointer: media('(any-pointer: fine)') || (!isTouch && !media('(pointer: coarse)')),
    pointerLock: 'requestPointerLock' in Element.prototype,
  };
}
