import React from 'react';
import { hash01, smoothstep } from '../lib/audio';
import { SubjectAvoidZone } from './MorphoButterflies';

interface GlassPrismsProps {
  t: number;
  count?: number;
  burstProgress?: number; // 0 = gentle float, >0 = radial shatter burst
  theme?: 'light' | 'dark';
  avoidZones?: SubjectAvoidZone[];
  parallaxX?: number;
  parallaxY?: number;
  opacity?: number;
}

/** Translucent refracting glass shards + spectral edges with depth parallax & subject clearance */
export const GlassPrisms: React.FC<GlassPrismsProps> = ({
  t,
  count = 18,
  burstProgress = 0,
  theme = 'dark',
  avoidZones = [],
  parallaxX = 0,
  parallaxY = 0,
  opacity = 0.85,
}) => {
  const isDark = theme === 'dark';

  const shards = Array.from({ length: count }, (_, i) => {
    const s = i * 17 + 9;
    const depth = 0.65 + hash01(s * 6.7) * 0.9;
    const ang = hash01(s * 1.1) * Math.PI * 2;
    const dist = 260 + hash01(s * 2.3) * 680;
    const radialScale = burstProgress > 0 ? 0.25 + burstProgress * 1.05 : 1;
    const x = 960 + Math.cos(ang + t * 0.08) * dist * radialScale + parallaxX * depth;
    const y =
      540 +
      Math.sin(ang + t * 0.08) * dist * 0.62 * radialScale +
      Math.sin(t * 1.2 + i) * 14 +
      parallaxY * depth;
    const rot = hash01(s * 3.7) * 360 + t * (12 + hash01(s * 4.1) * 26) * (i % 2 === 0 ? 1 : -1);
    const sz = (15 + hash01(s * 5.3) * 34) * (0.8 + depth * 0.25);

    let zoneFactor = 1;
    for (const z of avoidZones) {
      const distNorm = Math.hypot((x - z.cx) / z.rx, (y - z.cy) / z.ry);
      const minOp = z.minOpacity ?? 0.05;
      const k = minOp + (1 - minOp) * smoothstep(0.68, 1.32, distNorm);
      if (k < zoneFactor) zoneFactor = k;
    }

    const p1 = `${-sz},${-sz * 0.35}`;
    const p2 = `${sz * 0.45},${-sz * 0.85}`;
    const p3 = `${sz * 0.9},${sz * 0.45}`;
    const p4 = `${-sz * 0.25},${sz * 0.7}`;
    const alpha = opacity * zoneFactor * (0.48 + 0.48 * Math.abs(Math.sin(t * 1.6 + i)));
    return { i, x, y, rot, pts: `${p1} ${p2} ${p3} ${p4}`, alpha };
  });

  return (
    <svg
      width={1920}
      height={1080}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      <defs>
        <linearGradient id="glassFacetDark" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="rgba(186,230,253,0.42)" />
          <stop offset="50%" stopColor="rgba(56,189,248,0.14)" />
          <stop offset="100%" stopColor="rgba(165,180,252,0.32)" />
        </linearGradient>
        <linearGradient id="glassFacetLight" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="rgba(56,189,248,0.24)" />
          <stop offset="55%" stopColor="rgba(255,255,255,0.48)" />
          <stop offset="100%" stopColor="rgba(26,117,210,0.22)" />
        </linearGradient>
      </defs>
      {shards.map(({ i, x, y, rot, pts, alpha }) =>
        alpha < 0.015 ? null : (
          <polygon
            key={i}
            points={pts}
            transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rot.toFixed(1)})`}
            fill={isDark ? 'url(#glassFacetDark)' : 'url(#glassFacetLight)'}
            stroke={isDark ? 'rgba(224,242,254,0.68)' : 'rgba(26,117,210,0.42)'}
            strokeWidth={1.1}
            opacity={alpha}
          />
        ),
      )}
    </svg>
  );
};
