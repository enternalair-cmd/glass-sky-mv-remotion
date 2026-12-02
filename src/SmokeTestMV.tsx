import React from 'react';
import {
  AbsoluteFill,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import '@fontsource/noto-sans-sc/700.css';
import '@fontsource/jetbrains-mono/500.css';

export const SmokeTestMV: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const titleScale = spring({
    frame,
    fps,
    config: { damping: 14, stiffness: 120 },
  });

  const beatPulse = Math.pow(Math.abs(Math.sin((frame / fps) * Math.PI * 2)), 4);
  const lineProgress = interpolate(frame, [0, 45], [0, 1], {
    extrapolateRight: 'clamp',
  });

  const bars = Array.from({ length: 24 }, (_, i) => {
    const phase = (frame / fps) * 6 + i * 0.45;
    const h = 28 + Math.abs(Math.sin(phase)) * (110 + beatPulse * 60);
    return h;
  });

  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(circle at 50% 42%, #172554 0%, #090d1a 65%, #05070e 100%)',
        color: '#f8fafc',
        justifyContent: 'center',
        alignItems: 'center',
        fontFamily: '"Noto Sans SC", sans-serif',
      }}
    >
      {/* Decorative glowing orbit SVG */}
      <svg
        width={1920}
        height={1080}
        style={{ position: 'absolute', inset: 0, opacity: 0.7 }}
      >
        <defs>
          <filter id="glow">
            <feGaussianBlur stdDeviation="8" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <circle
          cx={960}
          cy={470}
          r={240 + beatPulse * 24}
          fill="none"
          stroke="#38bdf8"
          strokeWidth={3}
          strokeDasharray={1508}
          strokeDashoffset={1508 * (1 - lineProgress)}
          filter="url(#glow)"
        />
      </svg>

      {/* Main kinetic title */}
      <div
        style={{
          transform: `scale(${0.85 + 0.15 * titleScale})`,
          textAlign: 'center',
          zIndex: 2,
        }}
      >
        <div
          style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 28,
            letterSpacing: 8,
            color: '#7dd3fc',
            marginBottom: 18,
          }}
        >
          REMOTION 4.0 · MV PIPELINE READY
        </div>
        <div
          style={{
            fontSize: 84,
            fontWeight: 700,
            letterSpacing: 4,
            textShadow: '0 0 36px rgba(56, 189, 248, 0.55)',
          }}
        >
          代码动效 × AI 生图 MV 工作台
        </div>
      </div>

      {/* Beat-reactive visualizer bars */}
      <div
        style={{
          position: 'absolute',
          bottom: 130,
          display: 'flex',
          alignItems: 'flex-end',
          gap: 14,
          height: 200,
        }}
      >
        {bars.map((h, i) => (
          <div
            key={i}
            style={{
              width: 14,
              height: h,
              borderRadius: 7,
              background:
                'linear-gradient(180deg, #38bdf8 0%, #818cf8 100%)',
              boxShadow: '0 0 16px rgba(56, 189, 248, 0.45)',
            }}
          />
        ))}
      </div>
    </AbsoluteFill>
  );
};
