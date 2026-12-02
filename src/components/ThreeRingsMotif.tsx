import React from 'react';

interface ThreeRingsMotifProps {
  cx: number;
  cy: number;
  scale?: number;
  t: number;
  pulse?: number;
  /** 'vertical' = echoes her 3 linked pendant rings, 'concentric' = orbital reticle */
  mode?: 'vertical' | 'concentric';
  color?: string;
  accent?: string;
  opacity?: number;
}

/**
 * Recurring visual motif distilled directly from Isekaijoucho's signature
 * three linked circular chest rings + tassel.
 */
export const ThreeRingsMotif: React.FC<ThreeRingsMotifProps> = ({
  cx,
  cy,
  scale = 1,
  t,
  pulse = 0,
  mode = 'concentric',
  color = '#1a75d2',
  accent = '#38bdf8',
  opacity = 0.85,
}) => {
  if (mode === 'vertical') {
    const sway = Math.sin(t * 2.1) * 4;
    return (
      <g
        transform={`translate(${cx}, ${cy}) scale(${scale}) rotate(${sway})`}
        opacity={opacity}
      >
        <line x1={0} y1={-120} x2={0} y2={-62} stroke={color} strokeWidth={1.6} />
        {[
          { y: -36, r: 26, rot: t * 22 },
          { y: 12, r: 24, rot: -t * 28 },
          { y: 58, r: 22, rot: t * 34 },
        ].map((ring, i) => (
          <g key={i} transform={`translate(0, ${ring.y}) rotate(${ring.rot})`}>
            <circle
              cx={0}
              cy={0}
              r={ring.r + pulse * (2 + i)}
              fill="none"
              stroke={i === 1 ? accent : color}
              strokeWidth={i === 0 ? 2.6 : 2}
            />
            <circle
              cx={0}
              cy={0}
              r={ring.r - 5}
              fill="none"
              stroke={accent}
              strokeWidth={0.8}
              strokeDasharray="6 8"
              opacity={0.7}
            />
          </g>
        ))}
        {/* Minimal geometric tassel */}
        <line x1={0} y1={80} x2={-6} y2={114} stroke={color} strokeWidth={1.5} />
        <line x1={0} y1={80} x2={0} y2={122} stroke={accent} strokeWidth={1.8} />
        <line x1={0} y1={80} x2={6} y2={114} stroke={color} strokeWidth={1.5} />
      </g>
    );
  }

  // Concentric orbital glass reticle
  return (
    <g transform={`translate(${cx}, ${cy}) scale(${scale})`} opacity={opacity}>
      <g transform={`rotate(${t * 14})`}>
        <circle
          cx={0}
          cy={0}
          r={190 + pulse * 14}
          fill="none"
          stroke={color}
          strokeWidth={1.2}
          strokeDasharray="10 14"
        />
        <circle cx={190 + pulse * 14} cy={0} r={4} fill={accent} />
        <circle cx={-(190 + pulse * 14)} cy={0} r={3} fill={color} />
      </g>
      <g transform={`rotate(${-t * 22})`}>
        <circle
          cx={0}
          cy={0}
          r={138 + pulse * 9}
          fill="none"
          stroke={accent}
          strokeWidth={1.8}
          strokeDasharray="90 24 18 24"
        />
      </g>
      <g transform={`rotate(${t * 32})`}>
        <circle
          cx={0}
          cy={0}
          r={88 + pulse * 6}
          fill="none"
          stroke={color}
          strokeWidth={1}
          opacity={0.8}
        />
        {/* 4 minimal compass ticks */}
        {[0, 90, 180, 270].map((deg) => (
          <line
            key={deg}
            x1={80}
            y1={0}
            x2={96}
            y2={0}
            stroke={accent}
            strokeWidth={1.6}
            transform={`rotate(${deg})`}
          />
        ))}
      </g>
    </g>
  );
};
