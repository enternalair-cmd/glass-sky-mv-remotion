import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { GlassPrisms } from '../components/GlassPrisms';
import { KineticLyrics } from '../components/KineticLyrics';
import { MorphEmblemSVG } from '../components/MorphEmblemLayer';
import { MorphoButterflies } from '../components/MorphoButterflies';
import { MV_LYRICS_PART1 } from '../data/mvLyrics';
import { getAudioEnergy, getBeatPulse, hash01 } from '../lib/audio';
import {
  easeInOutQuart,
  easeOutCubic,
  easeOutQuint,
  logScale,
  seg,
} from '../lib/motion';

interface S04ReachingMemoriesProps {
  frame: number;
  fps: number;
  fullMode?: boolean;
}

export const S04ReachingMemories: React.FC<S04ReachingMemoriesProps> = ({
  frame,
  fps,
  fullMode = false,
}) => {
  const t = frame / fps;
  const lt = t - 36.82;
  const energy = getAudioEnergy(frame);
  const pulse = getBeatPulse(t, 0.2);

  // Purposeful easeOutQuint entrance settle -> serene upward crane rise (ZERO oscillating bob!)
  const enter = easeOutQuint(seg(lt, 0, 1.3));
  const rise = easeOutCubic(seg(lt, 0, 7.2));
  const charScale = logScale(0.96, 1.072, rise);
  const charX = -16 * rise;
  const charY = (1 - enter) * 42 - 12 * rise;
  const beatGlow = 0.6 + pulse * 0.4 + energy.high * 0.2;

  // Background starfield & beams move in opposing depth parallax as camera rises
  const bgParallaxX = -26 * rise;
  const bgParallaxY = 24 * rise;

  // Dynamic fingertip star coordinates magnetically following her scale & crane rise
  const scaleDelta = charScale - 1.02;
  const starX = 1038 + charX + (1038 - 1390) * scaleDelta;
  const starY = 196 + charY * 0.85 + (196 - 1104) * scaleDelta;

  const stars = Array.from({ length: 75 }, (_, i) => {
    const x = hash01(i * 11 + 3) * 1980 - 30;
    const y = hash01(i * 17 + 7) * 1140 - 30;
    const r = 0.9 + hash01(i * 23 + 1) * 2.1;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * (1.5 + hash01(i * 5) * 2.5) + i));
    return { i, x, y, r, tw };
  });

  const entrySwarm = seg(t, 36.7, 37.35);
  const outFade = 1 - easeInOutQuart(seg(t, 43.5, 44.08));

  return (
    <AbsoluteFill
      style={{
        background:
          'radial-gradient(circle at 66% 32%, #133c7a 0%, #091d42 46%, #040b1a 100%)',
        overflow: 'hidden',
        opacity: outFade,
      }}
    >
      {/* Plane 0: Deep Starfield + Diagonal Prismatic God-Rays + Wind Ribbons (slow opposing crane drift) */}
      <svg
        width={1920}
        height={1080}
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate3d(${bgParallaxX.toFixed(1)}px, ${bgParallaxY.toFixed(1)}px, 0) scale(1.04)`,
        }}
      >
        <defs>
          <linearGradient id="windRibbonV2" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(56,189,248,0)" />
            <stop offset="50%" stopColor="rgba(186,230,253,0.46)" />
            <stop offset="100%" stopColor="rgba(56,189,248,0)" />
          </linearGradient>
        </defs>

        {stars.map(({ i, x, y, r, tw }) => (
          <circle key={i} cx={x} cy={y} r={r} fill="#e0f2fe" opacity={tw * 0.78} />
        ))}

        <g opacity={0.22 + pulse * 0.14}>
          <polygon points="1020,0 1320,0 820,1080 560,1080" fill="rgba(125, 211, 252, 0.32)" />
          <polygon points="1380,0 1580,0 1160,1080 960,1080" fill="rgba(56, 189, 248, 0.24)" />
          <polygon points="860,0 960,0 340,1080 220,1080" fill="rgba(165, 180, 252, 0.2)" />
        </g>

        {[260, 410, 620, 790].map((yBase, idx) => {
          const drift = ((t * (220 + idx * 45)) % 2400) - 400;
          return (
            <path
              key={idx}
              d={`M ${drift - 360} ${yBase} Q ${drift} ${yBase - 42}, ${drift + 360} ${yBase + 12}`}
              fill="none"
              stroke="url(#windRibbonV2)"
              strokeWidth={1.6}
              opacity={0.58}
            />
          );
        })}
      </svg>

      {/* Plane 1 (TRUE Z-BEHIND HERO): Celestial PPT-Morph Emblem + Prisms + Butterflies
          All render strictly BEHIND her transparent PNG silhouette — ZERO lines or wings cluttering her face/body! */}
      <MorphEmblemSVG
        frame={frame}
        fps={fps}
        idSuffix="s04"
        tone="dark"
        opacityScale={0.34}
        offsetX={-12 * rise}
        offsetY={10 * rise}
        fullMode={fullMode}
      />
      <GlassPrisms
        t={t}
        count={14}
        theme="dark"
        avoidZones={[{ cx: 460, cy: 480, rx: 350, ry: 170, minOpacity: 0.18 }]}
        parallaxX={-32 * rise}
        parallaxY={24 * rise}
        opacity={0.72}
      />
      <MorphoButterflies
        t={t}
        count={12}
        seedOffset={6}
        pulse={pulse}
        theme="dark"
        avoidZones={[{ cx: 460, cy: 480, rx: 340, ry: 160, minOpacity: 0.14 }]}
        parallaxX={-36 * rise}
        parallaxY={26 * rise}
        opacity={0.9}
      />

      {/* Plane 2 (HERO): ImageMagick-Refined Cutout Sprite cleanly IN FRONT of all celestial geometry */}
      <div
        style={{
          position: 'absolute',
          right: 110,
          bottom: -24,
          height: 980,
          transform: `translate3d(${charX.toFixed(1)}px, ${charY.toFixed(1)}px, 0) scale(${charScale.toFixed(4)})`,
          transformOrigin: 'center bottom',
          opacity: enter,
          filter: `drop-shadow(0 0 ${16 + pulse * 14}px rgba(56, 189, 248, 0.36))`,
        }}
      >
        <Img
          src={staticFile('assets/gen/char_reaching_wind_im.png')}
          style={{ height: '100%', width: 'auto', objectFit: 'contain' }}
        />
      </div>

      {/* Dynamic Radiant Fingertip Prism Star-Flare magnetically locked onto her fingertips */}
      <svg
        width={1920}
        height={1080}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        <defs>
          <radialGradient id="fingerStarV3" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.98)" />
            <stop offset="28%" stopColor="rgba(125,211,252,0.78)" />
            <stop offset="65%" stopColor="rgba(56,189,248,0.2)" />
            <stop offset="100%" stopColor="rgba(56,189,248,0)" />
          </radialGradient>
        </defs>
        <g
          transform={`translate(${starX.toFixed(1)}, ${starY.toFixed(1)})`}
          opacity={enter * beatGlow}
        >
          <circle cx={0} cy={0} r={118 + pulse * 24} fill="url(#fingerStarV3)" />
          <path
            d="M 0 -66 L 6 -6 L 66 0 L 6 6 L 0 66 L -6 6 L -66 0 L -6 -6 Z"
            fill="#ffffff"
            transform={`rotate(${(t * 22).toFixed(1)}) scale(${(0.88 + pulse * 0.28).toFixed(3)})`}
          />
        </g>
      </svg>

      {/* Plane 3 (FRONT): Hero Left-Side Masked Kinetic Lyrics with subtle foreground drift */}
      <div style={{ position: 'absolute', inset: 0, transform: `translateX(${(12 * rise).toFixed(1)}px)` }}>
        <KineticLyrics line={MV_LYRICS_PART1[3]} t={t} theme="dark" layout="hero-left" />
      </div>

      {/* Residual ascending sharp butterflies clearing out from S03 transition */}
      {entrySwarm < 0.99 && (
        <MorphoButterflies
          t={t}
          count={26}
          seedOffset={9}
          pulse={pulse}
          theme="dark"
          mode="swarm"
          swarmProgress={0.78 + entrySwarm * 0.65}
          opacity={1 - entrySwarm}
        />
      )}
    </AbsoluteFill>
  );
};
