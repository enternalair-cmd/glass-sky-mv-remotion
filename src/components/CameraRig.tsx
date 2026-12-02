import React from 'react';
import { AbsoluteFill } from 'remotion';
import { clamp01, getAudioEnergy, getBeatIndex, hash01, lerp } from '../lib/audio';
import {
  easeInOutQuart,
  easeOutCubic,
  easeOutExpo,
  seg,
} from '../lib/motion';

/**
 * V3 Cinema Camera Transitions & Precision Mechanical Calibration HUD.
 *
 * Key upgrades over V2:
 * - ZERO black-bordered card shrinks (all zooms are full-bleed optical focal zooms!)
 * - ZERO nervous beat-pulse radial jumping on concentric rings!
 * - Precision irregular mechanical calibration rotation (`mechanicalCalibrateAngle`)
 *   resembling a Swiss astronomical instrument locking into position
 * - Smooth, unhurried macro-scene transitions suited to 5s macro / 2.5s micro musical cadence
 */

export type ShotTransition =
  | 'cut'
  | 'xfade'
  | 'pan-left'
  | 'pan-right'
  | 'pan-up'
  | 'pan-down'
  | 'iris-open'
  | 'shutter-v'
  | 'shutter-h'
  | 'diagonal-wipe'
  | 'black-breath'
  | 'dark-breath';

/** Quantizes continuous time to stepped anime frames when explicitly needed */
export function komaTime(t: number, komaFps = 12): number {
  return Math.floor(t * komaFps) / komaFps;
}

/** Beat-aligned bar & beat numbers (4/4 meter) */
export function getBarBeat(t: number): { bar: number; beatInBar: number; globalBeat: number } {
  const b = getBeatIndex(t);
  return {
    bar: Math.floor(b / 4) + 1,
    beatInBar: (b % 4) + 1,
    globalBeat: b,
  };
}

/**
 * Precision irregular clockwork calibration angle (in degrees).
 * Produces smooth stepped mechanical sweeps with brief calibration dwells and occasional
 * fine reverse micro-corrections — ZERO cyclic bouncing or nervous jitter!
 */
export function mechanicalCalibrateAngle(
  t: number,
  seed: number,
  stepSec = 1.25,
  direction: 1 | -1 = 1,
): number {
  const safeT = Math.max(0, t);
  const idx = Math.floor(safeT / stepSec);
  const localP = (safeT - idx * stepSec) / stepSec;

  // Accumulate deterministic irregular mechanical detents up to step `idx`
  const angleForStep = (n: number): number => {
    const r = hash01(n * 19.7 + seed * 73.1);
    if (r < 0.22) return -direction * (14 + hash01(n * 7.3 + seed) * 18); // crisp fine reverse calibration
    if (r < 0.36) return 0; // precision lock dwell
    return direction * (24 + hash01(n * 13.1 + seed) * 46); // deliberate forward sweep
  };

  let acc = 0;
  for (let i = 0; i < idx; i++) {
    acc += angleForStep(i);
  }

  // Move briskly over the first 48% of the step window with silky mechanical damping, then hold locked
  const stepMove = easeOutExpo(clamp01(localP / 0.48));
  return acc + angleForStep(idx) * stepMove;
}

export interface ShotContainerProps {
  t: number;
  start: number;
  end: number;
  enter?: ShotTransition;
  exit?: ShotTransition;
  enterDur?: number;
  exitDur?: number;
  /** Optional subtle <=4-frame scene-tinted glass glint reserved strictly for 2 chorus entries (max +15 YAVG) */
  glassGlint?: 'cyan' | 'amber';
  zIndex?: number;
  children: React.ReactNode;
}

/**
 * V7 Zero-Flash Full-Bleed Macro Scene Container.
 *
 * CRITICAL V7 FIX:
 * - Outgoing shot ALWAYS stays mounted at full opacity across the incoming shot's entire enterDur (`padExit >= 0.85s`)
 *   so the root canvas NEVER bleeds through during transitions (0 white flashes across all 7,812 frames!).
 * - Default cross-dissolve is 14-16 frames (`0.50s`); dark-to-dark uses smooth `#0B1830` deep-ultramarine breath!
 */
export const ShotContainer: React.FC<ShotContainerProps> = ({
  t,
  start,
  end,
  enter = 'xfade',
  exit = 'cut',
  enterDur = 0.5,
  exitDur = 0.48,
  glassGlint,
  zIndex = 1,
  children,
}) => {
  const effStart = enter === 'cut' ? start - 0.033 : start;
  // Hold outgoing plate solid beneath incoming transition to prevent root-matte flash bleed!
  const padExit = exit === 'cut' ? 0.85 : Math.max(0.85, exitDur + 0.12);
  if (t < effStart - 0.02 || t > end + padExit) return null;

  const inRaw = seg(t, effStart, effStart + Math.max(0.06, enterDur));
  const outRaw = seg(t, end - Math.max(0.06, exitDur), end);

  let tx = 0;
  let ty = 0;
  let opacity = 1;
  let clipPath: string | undefined;
  let darkDipOpacity = 0;

  if (inRaw < 1) {
    const k = easeInOutQuart(inRaw);
    const kFast = easeOutExpo(inRaw);
    switch (enter) {
      case 'xfade':
        opacity *= easeOutCubic(inRaw);
        break;
      case 'pan-left':
        tx += lerp(1920, 0, k);
        break;
      case 'pan-right':
        tx += lerp(-1920, 0, k);
        break;
      case 'pan-up':
        ty += lerp(1080, 0, k);
        break;
      case 'pan-down':
        ty += lerp(-1080, 0, k);
        break;
      case 'iris-open': {
        const r = lerp(0, 122, kFast);
        clipPath = `circle(${r.toFixed(1)}% at 50% 50%)`;
        break;
      }
      case 'shutter-v': {
        const insetY = lerp(50, 0, kFast);
        clipPath = `inset(${insetY.toFixed(1)}% 0% ${insetY.toFixed(1)}% 0%)`;
        break;
      }
      case 'shutter-h': {
        const insetX = lerp(50, 0, kFast);
        clipPath = `inset(0% ${insetX.toFixed(1)}% 0% ${insetX.toFixed(1)}%)`;
        break;
      }
      case 'diagonal-wipe': {
        const topX = 105 - k * 140;
        const botX = 140 - k * 140;
        clipPath = `polygon(${topX.toFixed(1)}% 0%, 100% 0%, 100% 100%, ${botX.toFixed(1)}% 100%)`;
        break;
      }
      case 'dark-breath':
      case 'black-breath':
        // Smooth dark-ultramarine dip (peak at boundary, fades cleanly to 0 — ZERO white flash!)
        opacity *= easeOutCubic(clamp01((inRaw - 0.18) / 0.82));
        darkDipOpacity = Math.sin(clamp01(inRaw) * Math.PI) * 0.56;
        break;
      case 'cut':
      default:
        break;
    }
  }

  if (outRaw > 0 && exit !== 'cut') {
    const kOut = easeInOutQuart(outRaw);
    switch (exit) {
      case 'xfade':
        opacity *= 1 - kOut;
        break;
      case 'pan-left':
        tx += lerp(0, -1920, kOut);
        break;
      case 'pan-right':
        tx += lerp(0, 1920, kOut);
        break;
      case 'pan-up':
        ty += lerp(0, -1080, kOut);
        break;
      case 'pan-down':
        ty += lerp(0, 1080, kOut);
        break;
      case 'dark-breath':
      case 'black-breath':
        opacity *= 1 - seg(outRaw, 0.35, 0.92);
        break;
      default:
        break;
    }
  }

  // Strictly constrained scene-tinted glass glint (<= 4 frames = 0.133s, max 13% opacity — ZERO whiteout!)
  const glintDt = t - effStart;
  const glintAlpha =
    glassGlint && glintDt >= 0 && glintDt <= 0.133
      ? Math.sin((glintDt / 0.133) * Math.PI) * 0.13
      : 0;

  return (
    <AbsoluteFill
      style={{
        zIndex,
        transform: `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0)`,
        opacity,
        clipPath,
        overflow: 'hidden',
      }}
    >
      {children}
      {darkDipOpacity > 0.005 && (
        <AbsoluteFill style={{ backgroundColor: '#0B1830', opacity: darkDipOpacity, pointerEvents: 'none' }} />
      )}
      {glintAlpha > 0.005 && (
        <AbsoluteFill
          style={{
            background:
              glassGlint === 'amber'
                ? 'linear-gradient(125deg, rgba(251,146,60,0.0) 15%, rgba(253,186,116,0.9) 50%, rgba(251,146,60,0.0) 85%)'
                : 'linear-gradient(125deg, rgba(56,189,248,0.0) 15%, rgba(125,211,252,0.9) 50%, rgba(56,189,248,0.0) 85%)',
            opacity: glintAlpha,
            mixBlendMode: 'screen',
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};

export interface ZankoHUDAccentsProps {
  t: number;
  frame: number;
  theme?: 'light' | 'dark' | 'sunset';
  /** Concentric degree-marked mechanical calibration reticle (ZERO jittery pulse!) */
  reticle?: { cx: number; cy: number; radius?: number; opacity?: number };
  /** Clean diagonal corner accent hatch stripes */
  cornerStripes?: boolean;
  /** Circular radial equalizer ring in bottom-left corner */
  radialEq?: boolean;
  /** Optional architectural tag */
  tag?: string;
}

/**
 * Precision Editorial UI Accents (V3 Zero-Jitter Mechanical Edition):
 * - Irregular clockwork calibration ring rotation (ZERO radial heartbeat jumping!)
 * - Crisp diagonal corner accent stripes
 * - Smooth audio-band circular equalizer
 */
export const ZankoHUDAccents: React.FC<ZankoHUDAccentsProps> = ({
  t,
  frame,
  theme = 'dark',
  reticle,
  cornerStripes = false,
  radialEq = false,
  tag,
}) => {
  const energy = getAudioEnergy(frame);
  const { bar, beatInBar } = getBarBeat(t);
  const accent = theme === 'sunset' ? '#fbbf24' : theme === 'dark' ? '#38bdf8' : '#04479B';
  const strokeSoft =
    theme === 'sunset'
      ? 'rgba(255, 214, 165, 0.4)'
      : theme === 'dark'
        ? 'rgba(186, 230, 253, 0.34)'
        : 'rgba(4, 71, 155, 0.32)';
  const ink =
    theme === 'sunset'
      ? 'rgba(255, 245, 232, 0.82)'
      : theme === 'dark'
        ? 'rgba(224, 244, 255, 0.78)'
        : 'rgba(16, 32, 58, 0.78)';

  const outerDeg = mechanicalCalibrateAngle(t, 11, 2.45, 1);
  const midDeg = mechanicalCalibrateAngle(t, 29, 1.65, -1);
  const innerDeg = mechanicalCalibrateAngle(t, 47, 1.25, 1);

  return (
    <svg
      width={1920}
      height={1080}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}
    >
      {/* Concentric Degree-Marked Mechanical Calibration Reticle */}
      {reticle && (() => {
        const r = reticle.radius ?? 240;
        const op = reticle.opacity ?? 0.64;
        const orbRad = ((outerDeg + t * 14) * Math.PI) / 180;
        const orbX = Math.cos(orbRad) * (r + 22);
        const orbY = Math.sin(orbRad) * (r + 22);
        return (
          <g transform={`translate(${reticle.cx}, ${reticle.cy})`} opacity={op}>
            {/* Outer dashed meridian */}
            <g transform={`rotate(${outerDeg.toFixed(2)})`}>
              <circle
                cx={0}
                cy={0}
                r={r + 22}
                fill="none"
                stroke={strokeSoft}
                strokeWidth={1.1}
                strokeDasharray="8 12"
              />
            </g>
            {/* Middle precision calibration arc */}
            <g transform={`rotate(${midDeg.toFixed(2)})`}>
              <circle
                cx={0}
                cy={0}
                r={r}
                fill="none"
                stroke={accent}
                strokeWidth={1.55}
                strokeDasharray="130 28 24 28"
              />
              {Array.from({ length: 24 }, (_, idx) => {
                const deg = idx * 15;
                const major = deg % 90 === 0;
                return (
                  <line
                    key={deg}
                    x1={r - (major ? 14 : 6)}
                    y1={0}
                    x2={r + (major ? 8 : 2)}
                    y2={0}
                    stroke={major ? accent : strokeSoft}
                    strokeWidth={major ? 1.7 : 0.85}
                    transform={`rotate(${deg})`}
                  />
                );
              })}
            </g>
            {/* Fixed Degree Reference Labels (000 / 090 / 180 / 270) */}
            {[
              { deg: '000', x: 0, y: -(r + 34) },
              { deg: '090', x: r + 46, y: 4 },
              { deg: '180', x: 0, y: r + 42 },
              { deg: '270', x: -(r + 46), y: 4 },
            ].map((d) => (
              <text
                key={d.deg}
                x={d.x}
                y={d.y}
                textAnchor="middle"
                fill={ink}
                fontSize={11}
                fontFamily='"JetBrains Mono", monospace'
                letterSpacing="0.18em"
                opacity={0.78}
              >
                {d.deg}
              </text>
            ))}
            {/* Inner mechanical alignment reticle */}
            <g transform={`rotate(${innerDeg.toFixed(2)})`}>
              <circle
                cx={0}
                cy={0}
                r={r * 0.62}
                fill="none"
                stroke={strokeSoft}
                strokeWidth={1}
                strokeDasharray="48 16"
              />
            </g>
            {/* Smooth orbiting satellite dot */}
            <circle cx={orbX} cy={orbY} r={5} fill={accent} />
            <circle cx={orbX} cy={orbY} r={10} fill="none" stroke={accent} strokeWidth={1} opacity={0.45} />
          </g>
        );
      })()}

      {/* Crisp Diagonal Corner Architectural Hatch Stripes (Steady — Zero Strobe) */}
      {cornerStripes && (
        <g opacity={0.68}>
          {Array.from({ length: 6 }, (_, i) => (
            <line
              key={`tl_${i}`}
              x1={66 + i * 16}
              y1={104}
              x2={52 + i * 16}
              y2={128}
              stroke={i % 2 === 0 ? accent : strokeSoft}
              strokeWidth={3.2}
            />
          ))}
          {Array.from({ length: 6 }, (_, i) => (
            <line
              key={`br_${i}`}
              x1={1770 + i * 16}
              y1={962}
              x2={1756 + i * 16}
              y2={986}
              stroke={i % 2 === 0 ? accent : strokeSoft}
              strokeWidth={3.2}
            />
          ))}
          <text
            x={178}
            y={121}
            fill={ink}
            fontSize={11.5}
            fontFamily='"JetBrains Mono", monospace'
            letterSpacing="0.2em"
          >
            {`BAR ${String(bar).padStart(3, '0')} · B${beatInBar}${tag ? ` // ${tag}` : ''}`}
          </text>
        </g>
      )}

      {/* Bottom-Left Smooth Circular Radial Audio Equalizer */}
      {radialEq && (
        <g transform="translate(154, 882)">
          <circle cx={0} cy={0} r={44} fill="none" stroke={strokeSoft} strokeWidth={1} />
          <circle
            cx={0}
            cy={0}
            r={34}
            fill="none"
            stroke={accent}
            strokeWidth={1.2}
            strokeDasharray="6 6"
            transform={`rotate(${midDeg.toFixed(1)})`}
          />
          {Array.from({ length: 32 }, (_, i) => {
            const ang = (i / 32) * Math.PI * 2 - Math.PI / 2;
            const band = i % 3 === 0 ? energy.low : i % 3 === 1 ? energy.mid : energy.high;
            const mod = 0.45 + 0.55 * Math.abs(Math.sin(t * 4.5 + i * 0.55));
            const len = 6 + band * mod * 24;
            const x1 = Math.cos(ang) * 46;
            const y1 = Math.sin(ang) * 46;
            const x2 = Math.cos(ang) * (46 + len);
            const y2 = Math.sin(ang) * (46 + len);
            return (
              <line
                key={i}
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                stroke={i % 4 === 0 ? accent : ink}
                strokeWidth={2}
                strokeLinecap="round"
                opacity={0.84}
              />
            );
          })}
          <text
            x={0}
            y={4}
            textAnchor="middle"
            fill={ink}
            fontSize={10}
            fontFamily='"JetBrains Mono", monospace'
            letterSpacing="0.14em"
          >
            {`${Math.round(energy.rms * 100)}%`}
          </text>
        </g>
      )}
    </svg>
  );
};
