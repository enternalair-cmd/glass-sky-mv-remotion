import beatsRaw from '../data/beats.json';
import envRaw from '../data/env.json';

export const SONG_BPM = beatsRaw.bpm;
export const SONG_FPS = beatsRaw.fps;
export const SONG_BEATS: number[] = beatsRaw.beats;
export const SONG_ONSETS: number[] = beatsRaw.onsets;

const RMS: number[] = envRaw.rms;
const LOW: number[] = envRaw.low;
const MID: number[] = envRaw.mid;
const HIGH: number[] = envRaw.high;

export function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

export function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp01((x - edge0) / Math.max(1e-6, edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

/** Deterministic hash in [0, 1) — never use Math.random()! */
export function hash01(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

export interface AudioEnergy {
  rms: number;
  low: number;
  mid: number;
  high: number;
}

export function getAudioEnergy(frame: number): AudioEnergy {
  const idx = Math.max(0, Math.min(RMS.length - 1, Math.round(frame)));
  return {
    rms: RMS[idx] ?? 0,
    low: LOW[idx] ?? 0,
    mid: MID[idx] ?? 0,
    high: HIGH[idx] ?? 0,
  };
}

/** Sharp beat pulse in [0, 1] decaying quickly after each detected beat timestamp */
export function getBeatPulse(t: number, decay = 0.22): number {
  let best = 0;
  for (let i = 0; i < SONG_BEATS.length; i++) {
    const dt = t - SONG_BEATS[i];
    if (dt < 0) break;
    if (dt < decay * 3) {
      const p = Math.exp(-dt / decay);
      if (p > best) best = p;
    }
  }
  return best;
}

/** Returns index of the most recent beat before time t */
export function getBeatIndex(t: number): number {
  let idx = 0;
  for (let i = 0; i < SONG_BEATS.length; i++) {
    if (SONG_BEATS[i] <= t) idx = i;
    else break;
  }
  return idx;
}

export function formatTimecode(t: number): string {
  const clamped = Math.max(0, t);
  const mins = Math.floor(clamped / 60);
  const secs = Math.floor(clamped % 60);
  const cs = Math.floor((clamped % 1) * 100);
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}.${String(cs).padStart(2, '0')}`;
}
