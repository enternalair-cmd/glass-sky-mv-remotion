import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';
import '@fontsource/jetbrains-mono/500.css';
import '@fontsource/noto-sans-sc/400.css';
import '@fontsource/noto-sans-sc/500.css';
import '@fontsource/noto-sans-sc/700.css';
import '@fontsource/noto-serif-sc/500.css';
import '@fontsource/noto-serif-sc/700.css';
import { FilmGrain } from './components/FilmGrain';
import { MinimalHUD } from './components/MinimalHUD';
import { S00Intro } from './scenes/S00_Intro';
import { S01GlassSkyDrop } from './scenes/S01_GlassSkyDrop';
import { S02CallingHorizon } from './scenes/S02_CallingHorizon';
import { S03WaterRipples } from './scenes/S03_WaterRipples';
import { S04ReachingMemories } from './scenes/S04_ReachingMemories';
import { S05ChorusCoda } from './scenes/S05_ChorusCoda';

export const MV_PART1_DURATION_SEC = 48;

interface SceneMeta {
  code: string;
  label: string;
  theme: 'light' | 'dark';
}

function getSceneMeta(t: number): SceneMeta {
  if (t < 14.4) return { code: 'SC.00', label: 'ALABASTER PRELUDE', theme: 'light' };
  if (t < 21.92) return { code: 'SC.01', label: 'GLASS SKY DROP', theme: 'dark' };
  if (t < 30.1) return { code: 'SC.02', label: 'CALLING HORIZON', theme: 'light' };
  if (t < 36.82) return { code: 'SC.03', label: 'WATER MIRROR', theme: 'dark' };
  if (t < 44.0) return { code: 'SC.04', label: 'REACHING MEMORIES', theme: 'dark' };
  return { code: 'SC.05', label: 'DUAL-WORLD CODA', theme: 'dark' };
}

export const GlassSkyMV: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  const t = frame / fps;
  const meta = getSceneMeta(t);

  return (
    <AbsoluteFill style={{ backgroundColor: '#061124' }}>
      {/* Real audio track with smooth 2s fade-out */}
      <Audio
        src={staticFile('assets/song.mp3')}
        startFrom={0}
        endAt={durationInFrames}
        volume={(f) =>
          interpolate(f, [durationInFrames - fps * 2, durationInFrames], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        }
      />

      {/* Active Scene Router (each scene mounts MorphEmblemSVG at its own true Z-depth!) */}
      {t < 14.55 && <S00Intro frame={frame} fps={fps} />}
      {t >= 14.35 && t < 22.05 && <S01GlassSkyDrop frame={frame} fps={fps} />}
      {t >= 21.9 && t < 30.25 && <S02CallingHorizon frame={frame} fps={fps} />}
      {t >= 30.05 && t < 36.95 && <S03WaterRipples frame={frame} fps={fps} />}
      {t >= 36.75 && t < 44.1 && <S04ReachingMemories frame={frame} fps={fps} />}
      {t >= 43.8 && <S05ChorusCoda frame={frame} fps={fps} />}

      {/* Enriched Editorial Minimalist HUD (with altitude readout & 6-chapter strip) */}
      <MinimalHUD
        frame={frame}
        fps={fps}
        totalDuration={MV_PART1_DURATION_SEC}
        theme={meta.theme}
        sceneCode={meta.code}
        sceneLabel={meta.label}
        opacity={
          t > 47.0
            ? interpolate(t, [47.0, 48.0], [1, 0], {
                extrapolateLeft: 'clamp',
                extrapolateRight: 'clamp',
              })
            : 1
        }
      />

      {/* Upgraded Cinema 35mm Fine Film Grain & Optical Vignette */}
      <FilmGrain frame={frame} theme={meta.theme} />
    </AbsoluteFill>
  );
};
