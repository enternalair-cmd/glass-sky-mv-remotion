import React from 'react';
import { AbsoluteFill } from 'remotion';

interface FilmGrainProps {
  frame: number;
  theme: 'light' | 'dark' | 'sunset';
}

/**
 * V7 Unified Theatrical Post-Grade Overlay (Bridging Omni / Blender 3D / SVG into ONE cohesive anime film!):
 * - Consistent 2.5–3% fine 35mm cinema film grain across ALL scenes
 * - Unified Makoto Shinkai warm-sky / cool-indigo split-tone atmospheric glaze
 * - Subtle optical highlight mist bloom along upper sky rim + gentle corner vignette
 */
export const FilmGrain: React.FC<FilmGrainProps> = ({ frame, theme }) => {
  const isDark = theme === 'dark';
  const isSunset = theme === 'sunset';
  const seed = Math.floor(frame / 2) % 36;

  return (
    <AbsoluteFill style={{ pointerEvents: 'none' }}>
      {/* Unified Anime Film Split-Tone Color Glaze (harmonizes Omni, Blender 3D, and SVG palettes) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: isSunset
            ? 'linear-gradient(165deg, rgba(255,194,132,0.06) 0%, rgba(36,24,62,0.05) 100%)'
            : isDark
              ? 'linear-gradient(165deg, rgba(112,196,255,0.055) 0%, rgba(10,24,56,0.075) 100%)'
              : 'linear-gradient(165deg, rgba(255,248,236,0.045) 0%, rgba(28,88,176,0.045) 100%)',
          mixBlendMode: 'soft-light',
        }}
      />

      {/* Consistent 2.5–3% 35mm Cinema Film Grain */}
      <svg
        width={1920}
        height={1080}
        style={{
          position: 'absolute',
          inset: 0,
          opacity: isDark ? 0.054 : isSunset ? 0.048 : 0.038,
          mixBlendMode: isDark ? 'screen' : 'multiply',
        }}
      >
        <filter id={`cinema-grain-${seed}`}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.95"
            numOctaves={3}
            stitchTiles="stitch"
            seed={seed + 7}
          />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncA type="linear" slope="0.82" />
          </feComponentTransfer>
        </filter>
        <rect width={1920} height={1080} filter={`url(#cinema-grain-${seed})`} />
      </svg>

      {/* Subtle Upper-Left Optical Highlight Bloom Wrap (ties sunlit anime clouds & cel highlights together) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: isSunset
            ? 'radial-gradient(ellipse 64% 48% at 24% 16%, rgba(255,212,148,0.09) 0%, rgba(255,180,108,0) 70%)'
            : isDark
              ? 'radial-gradient(ellipse 62% 46% at 24% 16%, rgba(140,214,255,0.07) 0%, rgba(56,189,248,0) 70%)'
              : 'radial-gradient(ellipse 64% 46% at 24% 16%, rgba(255,252,240,0.08) 0%, rgba(255,255,255,0) 70%)',
          mixBlendMode: 'screen',
        }}
      />

      {/* Refined optical lens vignette — gentle feathered darkening toward corners */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: isDark
            ? 'radial-gradient(ellipse 78% 74% at 50% 48%, rgba(0,0,0,0) 50%, rgba(4,12,28,0.36) 84%, rgba(2,8,20,0.62) 100%)'
            : isSunset
              ? 'radial-gradient(ellipse 78% 74% at 50% 48%, rgba(0,0,0,0) 52%, rgba(28,12,24,0.28) 84%, rgba(16,6,16,0.48) 100%)'
              : 'radial-gradient(ellipse 80% 76% at 50% 48%, rgba(255,255,255,0) 58%, rgba(18,44,86,0.08) 86%, rgba(12,30,64,0.18) 100%)',
        }}
      />

      {/* Subtle cinema rim sheen along top/bottom */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: isDark
            ? 'linear-gradient(180deg, rgba(14,42,88,0.12) 0%, rgba(0,0,0,0) 14%, rgba(0,0,0,0) 86%, rgba(2,8,22,0.26) 100%)'
            : isSunset
              ? 'linear-gradient(180deg, rgba(251,146,60,0.06) 0%, rgba(0,0,0,0) 14%, rgba(0,0,0,0) 86%, rgba(24,8,16,0.22) 100%)'
              : 'linear-gradient(180deg, rgba(26,117,210,0.04) 0%, rgba(255,255,255,0) 14%, rgba(255,255,255,0) 86%, rgba(16,38,76,0.07) 100%)',
        }}
      />
    </AbsoluteFill>
  );
};
