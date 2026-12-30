/** Everything the scene needs to know about the sky at one moment. */
import { Vector3 } from 'three';
import { DEG, clamp01, smoothstep } from '../core/math';
import { heavensAt, hourOf, type Horizontal } from './astronomy';

export interface SkyState {
  ms: number;
  /** Hour of the day in Madinah. */
  hour: number;
  sun: Horizontal;
  moon: Horizontal;
  sunDir: Vector3;
  moonDir: Vector3;
  /** Share of the moon's face that is lit. */
  lit: number;
  waxing: boolean;
  lst: number;
  /** 0 dark .. 1 the sun well up. */
  day: number;
  /** 0..1 how much moonlight reaches the ground. */
  moonlight: number;
  /** 0..1 lamps lit. */
  lamps: number;
}

const toDir = ({ az, alt }: Horizontal, out: Vector3): Vector3 => out.set(Math.sin(az) * Math.cos(alt), Math.sin(alt), -Math.cos(az) * Math.cos(alt));

export function createSkyState(): SkyState {
  return { ms: 0, hour: 0, sun: { az: 0, alt: 0 }, moon: { az: 0, alt: 0 }, sunDir: new Vector3(0, 1, 0), moonDir: new Vector3(0, -1, 0), lit: 0, waxing: true, lst: 0, day: 1, moonlight: 0, lamps: 0 };
}

export function skyAt(ms: number, out: SkyState): SkyState {
  const h = heavensAt(ms);
  out.ms = ms;
  out.hour = hourOf(ms);
  out.sun = h.sun;
  out.moon = h.moon;
  out.lit = h.lit;
  out.waxing = h.waxing;
  out.lst = h.lst;
  toDir(h.sun, out.sunDir);
  toDir(h.moon, out.moonDir);
  const alt = h.sun.alt / DEG;
  out.day = smoothstep(-9, 6, alt);
  const dark = 1 - smoothstep(-11, -4, alt);
  // A half moon gives far less than half the light of a full one; here the difference is gentler.
  out.moonlight = clamp01(smoothstep(-0.01, 0.24, out.moonDir.y) * Math.pow(h.lit, 0.8)) * dark;
  out.lamps = 1 - smoothstep(-6, 1.5, alt);
  return out;
}
