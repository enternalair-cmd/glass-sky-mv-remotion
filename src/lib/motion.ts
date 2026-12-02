import { clamp01, lerp } from './audio';

/**
 * Professional Motion-Design Easing & Morph Continuity Library.
 * Eliminates linear PPT-slide feel: crisp fast departure + silky long deceleration.
 */

export function easeOutCubic(x: number): number {
  const t = clamp01(x);
  return 1 - Math.pow(1 - t, 3);
}

export function easeOutQuart(x: number): number {
  const t = clamp01(x);
  return 1 - Math.pow(1 - t, 4);
}

export function easeOutQuint(x: number): number {
  const t = clamp01(x);
  return 1 - Math.pow(1 - t, 5);
}

export function easeOutExpo(x: number): number {
  const t = clamp01(x);
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

export function easeInOutQuart(x: number): number {
  const t = clamp01(x);
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

export function easeInOutExpo(x: number): number {
  const t = clamp01(x);
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  return t < 0.5
    ? Math.pow(2, 20 * t - 10) / 2
    : (2 - Math.pow(2, -20 * t + 10)) / 2;
}

export function easeOutBack(x: number, overshoot = 1.25): number {
  const t = clamp01(x);
  const c3 = overshoot + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + overshoot * Math.pow(t - 1, 2);
}

/** Normalized segment progress in [0, 1] over [t0, t1] */
export function seg(t: number, t0: number, t1: number): number {
  return clamp01((t - t0) / Math.max(1e-6, t1 - t0));
}

/** True logarithmic camera zoom (never feels linear or mechanical!) */
export function logScale(s0: number, s1: number, k: number): number {
  return Math.exp(lerp(Math.log(s0), Math.log(s1), clamp01(k)));
}

/**
 * PPT-style "Morph / 平滑" piecewise keyframe interpolator with weighted easeInOutQuart!
 * Accepts sorted [[timeSec, value], ...] pairs and smoothly glides between states.
 */
export function morphTrack(
  keys: Array<[number, number]>,
  t: number,
  easeFn: (x: number) => number = easeInOutQuart,
): number {
  if (keys.length === 0) return 0;
  if (t <= keys[0][0]) return keys[0][1];
  if (t >= keys[keys.length - 1][0]) return keys[keys.length - 1][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i];
    const [t1, v1] = keys[i + 1];
    if (t >= t0 && t <= t1) {
      const k = seg(t, t0, t1);
      return lerp(v0, v1, easeFn(k));
    }
  }
  return keys[keys.length - 1][1];
}
