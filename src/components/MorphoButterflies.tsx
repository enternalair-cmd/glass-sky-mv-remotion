import React from 'react';
import { hash01, smoothstep } from '../lib/audio';
import { easeOutCubic, easeOutExpo, seg } from '../lib/motion';

export interface SubjectAvoidZone {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  /** Minimum opacity multiplier when inside the character core (default 0.04) */
  minOpacity?: number;
}

interface MorphoButterfliesProps {
  t: number;
  count?: number;
  seedOffset?: number;
  pulse?: number;
  theme?: 'light' | 'dark';
  /** 'ambient' = purposeful directional glide, 'swarm' = cinematic upward curtain sweep */
  mode?: 'ambient' | 'swarm';
  swarmProgress?: number;
  /** Keep central title corridor clean when true */
  avoidCenterTitle?: boolean;
  /** Smoothly attenuate butterflies entering character hero zones so faces & bodies stay spotless */
  avoidZones?: SubjectAvoidZone[];
  /** Optional multi-plane camera parallax shift (scaled by each butterfly's depth!) */
  parallaxX?: number;
  parallaxY?: number;
  opacity?: number;
}

/**
 * Shared Artisan Morpho Butterfly Half-Wing SVG Paths (V3 Refined Anatomy):
 * - Smooth organic convex curve along the inner wing margin
 * - Swept, razor-sharp pointed upper-left / upper-right outer wingtip apex
 * - Graceful rounded hindwing inner lobe with delicate swallowtail notch
 */
export const MORPHO_PATHS = {
  foreOuter:
    'M 0 -4 C 7 -15, 22 -24, 52 -32 C 47 -13, 37 -1, 24 3 C 14 5.5, 5 4, 0 2 Z',
  foreInner:
    'M 1.5 -3 C 8.5 -12.5, 21 -20.5, 44.5 -27 C 40 -12.5, 31.5 -2.5, 21 1.5 C 12.5 4.2, 4.8 3, 1.5 1 Z',
  foreVeins:
    'M 2 -1 Q 20 -13, 41 -24.5 M 2 0 Q 21 -6, 36 -11 M 2 1 Q 15 1, 25 -1',
  foreRim: 'M 14 -16.5 C 24 -22, 36 -25.5, 44.5 -27',
  hindOuter:
    'M 0 2 C 11 2.5, 25 5, 30 14 C 31 20, 25 25, 19 29 L 14.5 23.5 C 9.5 26.5, 3.8 22, 0 11.5 Z',
  hindInner:
    'M 1.5 3.5 C 10 4, 21 6.5, 25 13.8 C 25.5 18.8, 20.5 22.8, 16 24.2 C 10 22.8, 4.5 18, 1.5 10.8 Z',
  hindVeins: 'M 2 5.2 Q 13 9, 21 15 M 2 8 Q 9 14, 14 21',
} as const;

export const MorphoButterflies: React.FC<MorphoButterfliesProps> = ({
  t,
  count = 10,
  seedOffset = 0,
  theme = 'dark',
  mode = 'ambient',
  swarmProgress = 0,
  avoidCenterTitle = false,
  avoidZones = [],
  parallaxX = 0,
  parallaxY = 0,
  opacity = 1,
}) => {
  const isDark = theme === 'dark';
  const gradDarkId = `v3MorphoDark_${seedOffset}`;
  const gradLightId = `v3MorphoLight_${seedOffset}`;
  const glowId = `v3BfGlow_${seedOffset}`;

  const items = Array.from({ length: count }, (_, i) => {
    const s = i + 1 + seedOffset * 100;
    const depth = 0.52 + hash01(s * 5.7) * 1.05;
    const phase = hash01(s * 7.9) * Math.PI * 2;
    const flapFreq = (4.2 + hash01(s * 6.3) * 2.8) / Math.pow(depth, 0.25);

    let x: number;
    let y: number;
    let headingDeg: number;

    if (mode === 'swarm') {
      const stagger = hash01(s * 8.3) * 0.34;
      const p = easeOutCubic(seg(swarmProgress, stagger, stagger + 0.68));
      const startX = -140 + hash01(s * 1.7) * 2180;
      const driftX = (hash01(s * 2.9) - 0.35) * 320;
      x = startX + driftX * p + Math.sin(p * 4.5 + phase) * 52;
      y = 1240 - p * 1480;
      headingDeg = -18 + (driftX > 0 ? 16 : -14) + Math.cos(p * 4.5 + phase) * 9;
    } else {
      const laneX = hash01(s * 1.3) * 2160 - 120;
      const laneY = hash01(s * 2.7) * 1240 - 80;
      const vx = (24 + hash01(s * 3.1) * 44) * (i % 5 === 0 ? -0.65 : 1) * depth;
      const vy = (-14 - hash01(s * 4.9) * 30) * depth;

      const rawX = laneX + vx * t + Math.sin(t * 0.72 + phase) * 28 + parallaxX * depth;
      const rawY = laneY + vy * t + Math.cos(t * 0.62 + phase) * 20 + parallaxY * depth;
      x = ((rawX % 2160) + 2160) % 2160 - 120;
      y = ((rawY % 1240) + 1240) % 1240 - 80;

      if (avoidCenterTitle && x > 540 && x < 1380 && y > 350 && y < 690) {
        y = y < 520 ? y - 240 : y + 240;
      }

      const angleRad = Math.atan2(vy, vx);
      headingDeg = (angleRad * 180) / Math.PI + 90 + Math.sin(t * 0.95 + phase) * 7;
    }

    let zoneFactor = 1;
    if (mode !== 'swarm' && avoidZones.length > 0) {
      for (const z of avoidZones) {
        const dx = (x - z.cx) / z.rx;
        const dy = (y - z.cy) / z.ry;
        const dist = Math.hypot(dx, dy);
        const minOp = z.minOpacity ?? 0.04;
        const k = minOp + (1 - minOp) * smoothstep(0.68, 1.32, dist);
        if (k < zoneFactor) zoneFactor = k;
      }
    }

    const beatRaw = Math.sin(t * flapFreq + phase);
    const wingFold = 0.24 + 0.76 * Math.pow(0.5 + 0.5 * beatRaw, 0.75);
    const entryFade = mode === 'swarm' ? 1 : easeOutExpo(seg(t, 0, 0.9));
    const size = (24 + hash01(s * 9.1) * 28) * depth;
    const alpha = Math.min(1, (0.56 + depth * 0.32) * opacity * entryFade * zoneFactor);
    const blur = depth > 1.42 ? 2.0 : depth < 0.62 ? 0.8 : 0;

    return { i, x, y, wingFold, headingDeg, size, alpha, blur };
  });

  return (
    <svg
      width={1920}
      height={1080}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'visible',
      }}
    >
      <defs>
        <linearGradient id={gradDarkId} x1="0.08" y1="0" x2="0.92" y2="1">
          <stop offset="0%" stopColor="#a5f3fc" />
          <stop offset="32%" stopColor="#38bdf8" />
          <stop offset="72%" stopColor="#1463c6" />
          <stop offset="100%" stopColor="#071633" />
        </linearGradient>
        <linearGradient id={gradLightId} x1="0.08" y1="0" x2="0.92" y2="1">
          <stop offset="0%" stopColor="#67e8f9" />
          <stop offset="36%" stopColor="#1d8cf8" />
          <stop offset="76%" stopColor="#10499c" />
          <stop offset="100%" stopColor="#08142b" />
        </linearGradient>
        <filter id={glowId} x="-45%" y="-45%" width="190%" height="190%">
          <feGaussianBlur stdDeviation="3.0" result="g" />
          <feMerge>
            <feMergeNode in="g" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {items.map(({ i, x, y, wingFold, headingDeg, size, alpha, blur }) => {
        if (alpha < 0.015) return null;
        const innerFill = isDark ? `url(#${gradDarkId})` : `url(#${gradLightId})`;
        const marginStroke = isDark ? '#07142b' : '#0b1933';
        const rimHighlight = isDark ? '#bae6fd' : '#38bdf8';
        const sc = size / 48;

        const renderHalfWing = (dir: 1 | -1) => (
          <g transform={`scale(${(dir * wingFold).toFixed(3)}, 1)`}>
            <path d={MORPHO_PATHS.foreOuter} fill={marginStroke} />
            <path d={MORPHO_PATHS.foreInner} fill={innerFill} />
            <path
              d={MORPHO_PATHS.foreVeins}
              stroke={marginStroke}
              strokeWidth={0.72}
              opacity={0.68}
              fill="none"
            />
            <circle cx={45.5} cy={-27.5} r={1.05} fill="#ffffff" opacity={0.92} />
            <circle cx={42.2} cy={-21.5} r={0.85} fill="#e0f2fe" opacity={0.82} />

            <path d={MORPHO_PATHS.hindOuter} fill={marginStroke} />
            <path d={MORPHO_PATHS.hindInner} fill={innerFill} opacity={0.94} />
            <path
              d={MORPHO_PATHS.hindVeins}
              stroke={marginStroke}
              strokeWidth={0.68}
              opacity={0.64}
              fill="none"
            />
            <path
              d={MORPHO_PATHS.foreRim}
              stroke={rimHighlight}
              strokeWidth={0.9}
              opacity={0.58}
              fill="none"
            />
          </g>
        );

        return (
          <g
            key={i}
            transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${headingDeg.toFixed(1)}) scale(${sc.toFixed(3)})`}
            opacity={alpha}
            filter={isDark ? `url(#${glowId})` : undefined}
            style={blur ? { filter: `blur(${blur}px)` } : undefined}
          >
            {renderHalfWing(-1)}
            {renderHalfWing(1)}
            <path
              d="M 0 -11 L 1.5 -3 L 1 11 L 0 14 L -1 11 L -1.5 -3 Z"
              fill={isDark ? '#e0f2fe' : '#0c1a33'}
            />
            <path
              d="M -0.8 -10 Q -5 -19, -8 -21 M 0.8 -10 Q 5 -19, 8 -21"
              stroke={isDark ? '#bae6fd' : '#0c1a33'}
              strokeWidth={0.85}
              fill="none"
              strokeLinecap="round"
            />
          </g>
        );
      })}
    </svg>
  );
};
