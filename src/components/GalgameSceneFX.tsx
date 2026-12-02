import React from 'react';
import { hash01 } from '../lib/audio';
import { easeOutCubic, easeOutExpo, seg } from '../lib/motion';

/**
 * Galgame / Anime 2.5D Procedural Scene Props & Architectural Vector Symbols:
 * - CurtainBreeze     : Sunlit sheer white school window curtain fluttering gently in summer wind
 * - KomorebiLeaves    : Dappled sunlit tree foliage silhouette & floating dust motes on foreground plane
 * - GlassWindChime    : Minimalist vector line-art glass wind chime (風鈴) with swaying tanzaku ribbon
 * - RainGlassCurtain  : Diagonal summer rain streaks & glass bokeh parting cleanly as rain stops
 * - WireframePrism    : Projected rotating 3D-style wireframe octahedron crystal + spectral rainbow rays
 * - AnamorphicHeartbeat: Cinema 2.39:1 letterbox bars + razor-thin live ECG heartbeat line-art
 * - SunsetRailing     : Foreground coastal rooftop silhouette railing for dramatic golden-hour parallax
 */

export const CurtainBreeze: React.FC<{ t: number; camX?: number; opacity?: number }> = ({
  t,
  camX = 0,
  opacity = 0.72,
}) => {
  // Smooth organic wind ripple (continuous traveling phase along vertical cloth)
  const w1 = Math.sin(t * 1.45) * 38;
  const w2 = Math.sin(t * 1.45 - 1.2) * 62;
  const w3 = Math.sin(t * 1.45 - 2.4) * 86;

  const d1 = `M -40 0 L 290 0 Q ${265 + w1} 310, ${320 + w2} 640 T ${355 + w3} 1100 L -40 1100 Z`;
  const d2 = `M -40 0 L 210 0 Q ${195 + w1 * 0.75} 340, ${235 + w2 * 0.85} 680 T ${275 + w3 * 0.9} 1100 L -40 1100 Z`;

  return (
    <svg
      width={1920}
      height={1080}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        opacity,
        transform: `translateX(${(camX * 1.35).toFixed(1)}px)`,
      }}
    >
      <defs>
        <linearGradient id="sheerCurtainGrad" x1="0" y1="0" x2="1" y2="0.2">
          <stop offset="0%" stopColor="rgba(255, 255, 255, 0.86)" />
          <stop offset="55%" stopColor="rgba(240, 248, 255, 0.54)" />
          <stop offset="100%" stopColor="rgba(220, 238, 255, 0.14)" />
        </linearGradient>
        <linearGradient id="sunShaftGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="rgba(255, 250, 230, 0.34)" />
          <stop offset="55%" stopColor="rgba(255, 248, 220, 0.1)" />
          <stop offset="100%" stopColor="rgba(255, 255, 255, 0)" />
        </linearGradient>
      </defs>
      {/* Slanted warm afternoon window light shafts */}
      <polygon points="180,0 560,0 1180,1080 680,1080" fill="url(#sunShaftGrad)" />
      <polygon points="620,0 840,0 1480,1080 1220,1080" fill="url(#sunShaftGrad)" opacity={0.65} />

      {/* Two layered translucent billowing sheer white curtains */}
      <path d={d1} fill="url(#sheerCurtainGrad)" />
      <path d={d2} fill="rgba(255, 255, 255, 0.42)" />
      <path
        d={`M 290 0 Q ${265 + w1} 310, ${320 + w2} 640 T ${355 + w3} 1100`}
        fill="none"
        stroke="rgba(255, 255, 255, 0.85)"
        strokeWidth={2}
      />
    </svg>
  );
};

export const GlassWindChime: React.FC<{
  t: number;
  x?: number;
  y?: number;
  opacity?: number;
}> = ({ t, x = 445, y = 84, opacity = 0.9 }) => {
  const sway = Math.sin(t * 1.9) * 5.5;
  const ribbonSway = Math.sin(t * 1.9 - 0.9) * 11;

  return (
    <svg
      width={1920}
      height={1080}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity }}
    >
      <defs>
        <radialGradient id="furinGlass" cx="38%" cy="32%" r="65%">
          <stop offset="0%" stopColor="rgba(255, 255, 255, 0.88)" />
          <stop offset="45%" stopColor="rgba(125, 211, 252, 0.36)" />
          <stop offset="100%" stopColor="rgba(4, 71, 155, 0.44)" />
        </radialGradient>
      </defs>
      <g transform={`translate(${x}, ${y}) rotate(${sway.toFixed(2)})`}>
        {/* Hanging thread */}
        <line x1={0} y1={0} x2={0} y2={68} stroke="rgba(255,255,255,0.8)" strokeWidth={1.2} />
        {/* Delicate blown-glass bell dome */}
        <path
          d="M -28 108 C -30 78, -16 64, 0 64 C 16 64, 30 78, 28 108 C 20 114, -20 114, -28 108 Z"
          fill="url(#furinGlass)"
          stroke="rgba(255, 255, 255, 0.9)"
          strokeWidth={1.4}
        />
        {/* Specular highlight curve */}
        <path
          d="M -16 78 C -14 72, -6 70, 0 70"
          fill="none"
          stroke="#ffffff"
          strokeWidth={2}
          strokeLinecap="round"
        />
        {/* Clapper & tanzaku paper strip */}
        <line x1={0} y1={108} x2={ribbonSway * 0.4} y2={152} stroke="rgba(255,255,255,0.85)" strokeWidth={1} />
        <g transform={`translate(${(ribbonSway * 0.4).toFixed(1)}, 152) rotate(${(ribbonSway * 0.9).toFixed(2)})`}>
          <rect
            x={-13}
            y={0}
            width={26}
            height={118}
            fill="rgba(255, 255, 255, 0.88)"
            stroke="#04479B"
            strokeWidth={1}
          />
          <rect x={-13} y={0} width={26} height={14} fill="#04479B" />
          <text
            x={0}
            y={34}
            textAnchor="middle"
            fill="#04479B"
            fontSize={12}
            fontFamily='"Yu Mincho", "Noto Serif SC", serif'
            fontWeight={700}
          >
            <tspan x={0} dy={0}>玻</tspan>
            <tspan x={0} dy={19}>璃</tspan>
            <tspan x={0} dy={19}>の</tspan>
            <tspan x={0} dy={19}>空</tspan>
          </text>
        </g>
      </g>
    </svg>
  );
};

export const KomorebiLeaves: React.FC<{ t: number; camX?: number; opacity?: number }> = ({
  t,
  camX = 0,
  opacity = 0.72,
}) => {
  const dust = Array.from({ length: 28 }, (_, i) => {
    const x = ((hash01(i * 13 + 5) * 1920 + t * (14 + hash01(i * 3) * 18)) % 1920);
    const y = ((hash01(i * 19 + 2) * 1080 - t * (6 + hash01(i * 7) * 10)) % 1080 + 1080) % 1080;
    const r = 1.6 + hash01(i * 11) * 3.4;
    const a = 0.25 + 0.55 * Math.abs(Math.sin(t * 1.4 + i));
    return { i, x, y, r, a };
  });

  return (
    <svg
      width={1920}
      height={1080}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        opacity,
        transform: `translateX(${(camX * 1.42).toFixed(1)}px)`,
      }}
    >
      {/* Floating golden sunlit dust motes */}
      {dust.map(({ i, x, y, r, a }) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#fff7d6" opacity={a} />
      ))}
    </svg>
  );
};

export const RainGlassCurtain: React.FC<{
  t: number;
  /** 0 = active gentle summer rain, 1 = parted cleanly into crystal after-rain sunshine */
  clearProgress: number;
  opacity?: number;
}> = ({ t, clearProgress, opacity = 0.85 }) => {
  const activeAlpha = (1 - easeOutCubic(clearProgress)) * opacity;
  if (activeAlpha < 0.01) return null;

  const streaks = Array.from({ length: 42 }, (_, i) => {
    const baseX = hash01(i * 7.3) * 2200 - 140;
    const speed = 780 + hash01(i * 3.9) * 560;
    const y = ((hash01(i * 11.7) * 1400 + t * speed) % 1400) - 200;
    const x = baseX - y * 0.22;
    const len = 54 + hash01(i * 5.1) * 76;
    return { i, x, y, len, w: 0.9 + hash01(i * 2.3) * 1.1 };
  });

  return (
    <svg
      width={1920}
      height={1080}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: activeAlpha }}
    >
      {streaks.map(({ i, x, y, len, w }) => (
        <line
          key={i}
          x1={x}
          y1={y}
          x2={x - len * 0.22}
          y2={y + len}
          stroke="rgba(224, 246, 255, 0.72)"
          strokeWidth={w}
          strokeLinecap="round"
        />
      ))}
    </svg>
  );
};

/**
 * Procedural 2.5D projected rotating wireframe crystal octahedron + rainbow spectral dispersion rays.
 */
export const WireframePrism: React.FC<{
  t: number;
  cx: number;
  cy: number;
  radius?: number;
  opacity?: number;
  showRainbowRays?: boolean;
}> = ({ t, cx, cy, radius = 148, opacity = 0.78, showRainbowRays = true }) => {
  const ay = t * 0.55;
  const ax = 0.34;
  const verts3D: [number, number, number][] = [
    [0, -1.25, 0], // Top apex
    [0, 1.25, 0],  // Bottom apex
    [1, 0, 0],
    [0, 0, 1],
    [-1, 0, 0],
    [0, 0, -1],
  ];
  const edges: [number, number][] = [
    [0, 2], [0, 3], [0, 4], [0, 5],
    [1, 2], [1, 3], [1, 4], [1, 5],
    [2, 3], [3, 4], [4, 5], [5, 2],
  ];

  const proj = verts3D.map(([x, y, z]) => {
    const x1 = x * Math.cos(ay) - z * Math.sin(ay);
    const z1 = x * Math.sin(ay) + z * Math.cos(ay);
    const y2 = y * Math.cos(ax) - z1 * Math.sin(ax);
    const z2 = y * Math.sin(ax) + z1 * Math.cos(ax);
    const persp = 3.6 / (3.6 - z2 * 0.5);
    return [cx + x1 * radius * persp, cy + y2 * radius * persp] as [number, number];
  });

  const rainbow = ['#f472b6', '#fb923c', '#facc15', '#4ade80', '#38bdf8', '#818cf8'];

  return (
    <svg
      width={1920}
      height={1080}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity }}
    >
      {showRainbowRays &&
        rainbow.map((col, idx) => {
          const ang = -18 + idx * 5.2;
          return (
            <line
              key={col}
              x1={cx}
              y1={cy}
              x2={cx + Math.cos((ang * Math.PI) / 180) * 1450}
              y2={cy + Math.sin((ang * Math.PI) / 180) * 1450}
              stroke={col}
              strokeWidth={14}
              opacity={0.14}
            />
          );
        })}

      {/* Outer geometric calibration ring */}
      <circle
        cx={cx}
        cy={cy}
        r={radius * 1.48}
        fill="none"
        stroke="rgba(255, 255, 255, 0.32)"
        strokeWidth={1}
        strokeDasharray="6 10"
      />
      {edges.map(([a, b], idx) => (
        <line
          key={idx}
          x1={proj[a][0]}
          y1={proj[a][1]}
          x2={proj[b][0]}
          y2={proj[b][1]}
          stroke="rgba(235, 248, 255, 0.85)"
          strokeWidth={1.35}
        />
      ))}
      {proj.map(([x, y], idx) => (
        <circle key={idx} cx={x} cy={y} r={3.2} fill="#ffffff" />
      ))}
    </svg>
  );
};

/**
 * Cinema 2.39:1 Letterbox bars + whisper-delicate ECG heartbeat line for Quiet Bridge (Act 05).
 */
export const AnamorphicHeartbeat: React.FC<{
  t: number;
  lt: number;
  pulse: number;
  /** 0 = open 16:9, 1 = full 2.39:1 letterbox (138px bars top & bottom) */
  barProgress: number;
  showECG?: boolean;
}> = ({ t, lt, pulse, barProgress, showECG = true }) => {
  const barH = easeOutExpo(barProgress) * 124;

  // Build crisp horizontal ECG trace across center-bottom of the frame
  const pts: string[] = [];
  const yBase = 860;
  for (let x = 140; x <= 1780; x += 8) {
    const phase = ((x * 0.015 - t * 2.2) % 3.2 + 3.2) % 3.2;
    let dy = 0;
    if (phase > 1.35 && phase < 1.52) dy = -12;
    else if (phase >= 1.52 && phase < 1.62) dy = 14;
    else if (phase >= 1.62 && phase < 1.72) dy = -44 * (0.75 + pulse * 0.45);
    else if (phase >= 1.72 && phase < 1.84) dy = 22;
    else if (phase >= 1.95 && phase < 2.2) dy = -9 * Math.sin(((phase - 1.95) / 0.25) * Math.PI);
    pts.push(`${x},${(yBase + dy).toFixed(1)}`);
  }

  return (
    <>
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          height: barH,
          backgroundColor: '#040914',
          borderBottom: barH > 2 ? '1px solid rgba(186, 230, 253, 0.24)' : 'none',
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: barH,
          backgroundColor: '#040914',
          borderTop: barH > 2 ? '1px solid rgba(186, 230, 253, 0.24)' : 'none',
          pointerEvents: 'none',
        }}
      />
      {showECG && (
        <svg
          width={1920}
          height={1080}
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            opacity: easeOutExpo(seg(lt, 0.6, 2.2)) * 0.55,
          }}
        >
          <polyline
            points={pts.join(' ')}
            fill="none"
            stroke="#bae6fd"
            strokeWidth={1.35}
          />
        </svg>
      )}
    </>
  );
};

/**
 * Foreground rooftop / coastal silhouette railing moving at 1.48x foreground parallax
 * to anchor golden-hour Act 06 with unmistakable cinema depth!
 */
export const SunsetRailing: React.FC<{ camX?: number; camY?: number; opacity?: number }> = ({
  camX = 0,
  camY = 0,
  opacity = 0.88,
}) => {
  return (
    <svg
      width={2200}
      height={1080}
      style={{
        position: 'absolute',
        left: -140,
        top: 0,
        pointerEvents: 'none',
        opacity,
        transform: `translate3d(${(camX * 1.48).toFixed(1)}px, ${(camY * 1.38).toFixed(1)}px, 0)`,
      }}
    >
      {/* Top handrail catching golden sunset rim-light */}
      <rect x={0} y={886} width={2200} height={10} fill="#181224" />
      <rect x={0} y={886} width={2200} height={2.5} fill="rgba(255, 212, 130, 0.72)" />
      {/* Secondary horizontal tension wire */}
      <rect x={0} y={960} width={2200} height={4} fill="#181224" />
      {/* Vertical posts */}
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i}>
          <rect x={90 + i * 190} y={886} width={11} height={210} fill="#181224" />
          <rect x={90 + i * 190} y={886} width={2} height={210} fill="rgba(255, 186, 112, 0.32)" />
        </g>
      ))}
    </svg>
  );
};
