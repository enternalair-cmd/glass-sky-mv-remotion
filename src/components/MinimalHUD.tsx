import React from 'react';
import { AbsoluteFill } from 'remotion';
import {
  SONG_BPM,
  formatTimecode,
  getAudioEnergy,
  getBeatPulse,
} from '../lib/audio';
import { easeOutExpo, morphTrack, seg } from '../lib/motion';

export interface HUDChapter {
  code: string;
  label: string;
  start: number;
  end: number;
}

interface MinimalHUDProps {
  frame: number;
  fps: number;
  totalDuration: number;
  theme: 'light' | 'dark' | 'sunset';
  sceneCode: string;
  sceneLabel: string;
  chapters?: HUDChapter[];
  opacity?: number;
}

const DEFAULT_CHAPTERS: HUDChapter[] = [
  { code: '00', label: 'PRELUDE', start: 0, end: 14.4 },
  { code: '01', label: 'SHATTER', start: 14.4, end: 21.92 },
  { code: '02', label: 'HORIZON', start: 21.92, end: 30.1 },
  { code: '03', label: 'MIRROR', start: 30.1, end: 36.82 },
  { code: '04', label: 'REACH', start: 36.82, end: 44.0 },
  { code: '05', label: 'CODA', start: 44.0, end: 48.0 },
];

export const MinimalHUD: React.FC<MinimalHUDProps> = ({
  frame,
  fps,
  totalDuration,
  theme,
  sceneCode,
  sceneLabel,
  chapters = DEFAULT_CHAPTERS,
  opacity = 1,
}) => {
  const t = frame / fps;
  const energy = getAudioEnergy(frame);
  const pulse = getBeatPulse(t, 0.18);
  const progress = Math.min(1, Math.max(0, t / totalDuration));

  // Crisp ease-out opening frame draw-in over first 1.1s
  const frameDraw = easeOutExpo(seg(t, 0, 1.15));

  // Continuous Glass-Sky Altitude meter across Part I or full 4m20s journey
  const altitudeM = Math.round(
    totalDuration > 100
      ? morphTrack(
          [
            [0, 820],
            [14.4, 3400],
            [44.0, 11400],
            [60.9, 420],    // Dives down from sky into sunlit summer schoolhouse!
            [91.2, 6800],   // Rises into after-rain rainbow rooftop
            [121.8, 280],   // Descends into quiet shadowed classroom
            [151.9, 9600],  // Soars into golden twilight sky
            [182.2, 18400], // Final grand zenith climax
            [216.8, 4200],  // Gentle return into alabaster epilogue
            [260.4, 1200],
          ],
          t,
        )
      : morphTrack(
          [
            [0, 820],
            [14.4, 3400],
            [21.9, 8900],
            [30.1, 10200],
            [36.8, 11400],
            [44.0, 14800],
            [48.0, 15200],
          ],
          t,
        ),
  );

  const isDark = theme === 'dark' || theme === 'sunset';
  const isSunset = theme === 'sunset';
  const ink = isSunset
    ? 'rgba(255, 245, 232, 0.92)'
    : isDark
      ? 'rgba(232, 244, 255, 0.88)'
      : 'rgba(18, 34, 58, 0.84)';
  const muted = isSunset
    ? 'rgba(255, 208, 168, 0.56)'
    : isDark
      ? 'rgba(154, 204, 255, 0.48)'
      : 'rgba(18, 34, 58, 0.44)';
  const hairline = isSunset
    ? 'rgba(255, 198, 138, 0.28)'
    : isDark
      ? 'rgba(125, 211, 252, 0.24)'
      : 'rgba(20, 98, 189, 0.22)';
  const accent = isSunset ? '#fbbf24' : isDark ? '#38bdf8' : '#1462bd';

  // 14-bar live micro-spectrum driven by real low/mid/high audio bands
  const bars = Array.from({ length: 14 }, (_, i) => {
    const band = i < 5 ? energy.low : i < 10 ? energy.mid : energy.high;
    const wave = 0.55 + 0.45 * Math.sin(t * 8.5 + i * 0.85);
    return Math.max(3, Math.min(20, 3 + band * wave * 18 + pulse * 3.5));
  });

  // Right-edge vertical altitude scale ticks scrolling smoothly upward
  const rulerOffset = (altitudeM / 120) % 24;

  return (
    <AbsoluteFill
      style={{
        pointerEvents: 'none',
        opacity,
        fontFamily: '"JetBrains Mono", monospace',
        fontVariantNumeric: 'tabular-nums',
      }}
    >
      {/* Precision Architectural Frame + Corner Crosshairs + Right Altitude Ruler */}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        {/* Outer editorial hairline frame drawn with easeOutExpo */}
        <rect
          x={44}
          y={34}
          width={1832}
          height={1012}
          fill="none"
          stroke={hairline}
          strokeWidth={1}
          strokeDasharray={5690}
          strokeDashoffset={5690 * (1 - frameDraw)}
        />
        {/* Header & footer structural hairlines */}
        <line
          x1={44}
          y1={84}
          x2={44 + 1832 * frameDraw}
          y2={84}
          stroke={hairline}
          strokeWidth={1}
        />
        <line
          x1={44}
          y1={1002}
          x2={44 + 1832 * frameDraw}
          y2={1002}
          stroke={hairline}
          strokeWidth={1}
        />

        {/* Corner precision registration crosshairs */}
        {[
          [44, 34],
          [1876, 34],
          [44, 1046],
          [1876, 1046],
        ].map(([cx, cy], idx) => (
          <g key={idx} stroke={accent} strokeWidth={1.5} opacity={0.85 * frameDraw}>
            <line x1={cx - 9} y1={cy} x2={cx + 9} y2={cy} />
            <line x1={cx} y1={cy - 9} x2={cx} y2={cy + 9} />
          </g>
        ))}

        {/* Right-edge subtle Glass-Sky altitude telemetry ruler (x=1852..1868, y=260..820) */}
        <g opacity={0.55 * frameDraw}>
          {Array.from({ length: 22 }, (_, i) => {
            const y = 264 + i * 24 - rulerOffset;
            if (y < 260 || y > 815) return null;
            const major = i % 4 === 0;
            return (
              <line
                key={i}
                x1={major ? 1852 : 1860}
                y1={y}
                x2={1868}
                y2={y}
                stroke={major ? accent : hairline}
                strokeWidth={major ? 1.4 : 1}
              />
            );
          })}
          {/* Center active elevation pointer triangle */}
          <polygon points="1844,540 1851,535 1851,545" fill={accent} />
        </g>
      </svg>

      {/* Top minimal telemetry header (praised timecode & live micro-spectrum!) */}
      <div
        style={{
          position: 'absolute',
          top: 43,
          left: 64,
          right: 64,
          height: 32,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          fontSize: 14.5,
          letterSpacing: '0.16em',
          color: ink,
          opacity: frameDraw,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span
            style={{
              display: 'inline-block',
              width: 7,
              height: 7,
              borderRadius: '50%',
              backgroundColor: accent,
              boxShadow: `0 0 ${6 + pulse * 10}px ${accent}`,
            }}
          />
          <span style={{ fontWeight: 700, color: accent }}>{sceneCode}</span>
          <span style={{ color: muted }}>/</span>
          <span style={{ fontWeight: 600 }}>{sceneLabel}</span>
          <span style={{ color: muted }}>·</span>
          <span style={{ color: muted, fontSize: 12.5 }}>ISEKAIJOUCHO · 玻璃の空</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 22 }}>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 2.5, height: 20 }}>
            {bars.map((h, i) => (
              <div
                key={i}
                style={{
                  width: 2.5,
                  height: h,
                  borderRadius: 1,
                  backgroundColor: i % 3 === 0 ? accent : ink,
                  opacity: 0.88,
                }}
              />
            ))}
          </div>
          <span style={{ color: muted, fontSize: 13 }}>BPM {SONG_BPM.toFixed(1)}</span>
          <span style={{ fontWeight: 700, minWidth: 88, textAlign: 'right' }}>
            {formatTimecode(t)}
          </span>
        </div>
      </div>

      {/* Bottom Editorial 6-Chapter Timeline Strip (strictly below y=1002) */}
      <div
        style={{
          position: 'absolute',
          bottom: 39,
          left: 64,
          right: 64,
          height: 36,
          display: 'flex',
          alignItems: 'center',
          gap: 18,
          fontSize: 11,
          letterSpacing: '0.18em',
          color: muted,
          opacity: frameDraw,
        }}
      >
        {/* Chapter pills */}
        <div style={{ display: 'flex', alignItems: 'center', gap: chapters.length > 7 ? 11 : 14 }}>
          {chapters.map((ch) => {
            const active = t >= ch.start && t < ch.end;
            return (
              <span
                key={ch.code}
                style={{
                  color: active ? accent : muted,
                  fontWeight: active ? 700 : 500,
                  borderBottom: active ? `1.5px solid ${accent}` : '1.5px solid transparent',
                  paddingBottom: 2,
                }}
              >
                {ch.code} {ch.label}
              </span>
            );
          })}
        </div>

        {/* Continuous progress track */}
        <div
          style={{
            flex: 1,
            height: 2,
            backgroundColor: hairline,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <div
            style={{
              width: `${progress * 100}%`,
              height: '100%',
              backgroundColor: accent,
              boxShadow: isDark ? `0 0 8px ${accent}` : 'none',
            }}
          />
        </div>
        <span style={{ color: accent, fontWeight: 600, minWidth: 96, textAlign: 'right' }}>
          ALT {altitudeM.toLocaleString('en-US')}m
        </span>
        <span style={{ color: muted }}>·</span>
        <span style={{ minWidth: 56, textAlign: 'right' }}>{formatTimecode(totalDuration)}</span>
      </div>
    </AbsoluteFill>
  );
};
