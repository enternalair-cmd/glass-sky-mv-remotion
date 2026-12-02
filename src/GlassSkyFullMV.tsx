import React from 'react';
import {
  AbsoluteFill,
  Audio,
  interpolate,
  Sequence,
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
import { EndingCreditsRoll } from './components/EndingCreditsRoll';
import { FilmGrain } from './components/FilmGrain';
import { AnamorphicHeartbeat } from './components/GalgameSceneFX';
import { HUDChapter, MinimalHUD } from './components/MinimalHUD';
import { MORPHO_PATHS } from './components/MorphoButterflies';
import { V2ShotRenderer } from './components/V2ShotRenderer';
import { V2_SHOT_LIST } from './data/v2ShotList';
import { seg } from './lib/motion';
import { S00CodeButterflyIntro } from './scenes/S00_CodeButterflyIntro';
import { PRE_ROLL_FRAMES, PRE_ROLL_SEC, SPreRollNotice } from './scenes/S_PreRollNotice';

export const MV_SONG_DURATION_SEC = 260.4;
export const MV_SONG_FRAMES = Math.round(MV_SONG_DURATION_SEC * 30); // 7812 frames @ 30fps
export const MV_FULL_DURATION_SEC = MV_SONG_DURATION_SEC + PRE_ROLL_SEC; // 265.4s (04:25.40 incl. 5s Pre-Roll!)
export const MV_FULL_FRAMES = MV_SONG_FRAMES + PRE_ROLL_FRAMES; // 7962 frames @ 30fps

const FULL_CHAPTERS: HUDChapter[] = [
  { code: '00', label: 'CODE.INTRO', start: 0, end: 14.37 },
  { code: '01', label: 'CHORUS I', start: 14.37, end: 43.86 },
  { code: '02', label: 'CRYSTAL/FLORA', start: 43.86, end: 52.92 },
  { code: '03', label: 'GAL/VTUBER', start: 52.92, end: 91.02 },
  { code: '04', label: 'RAINBOW', start: 91.02, end: 121.97 },
  { code: '05', label: 'BRIDGE', start: 121.97, end: 151.97 },
  { code: '06', label: 'SUNSET', start: 151.97, end: 181.97 },
  { code: '07', label: 'CLIMAX', start: 181.97, end: 214.34 },
  { code: '08', label: 'EPILOGUE', start: 214.34, end: 260.4 },
];

interface FullSceneMeta {
  code: string;
  label: string;
  theme: 'light' | 'dark' | 'sunset';
}

function getSceneMeta(t: number): FullSceneMeta {
  if (t < 14.37) {
    if (t < 7.2) return { code: 'ACT.00', label: 'CODE MORPHO DRAW', theme: 'light' };
    if (t < 10.0) return { code: 'ACT.00', label: 'CHIME AWAKENING', theme: 'light' };
    return { code: 'ACT.00', label: 'TITLE LOCKUP', theme: 'light' };
  }
  for (let i = V2_SHOT_LIST.length - 1; i >= 0; i--) {
    const sh = V2_SHOT_LIST[i];
    if (t >= sh.start - 0.034 && t < sh.end + 0.02) {
      return { code: `${sh.actCode}·${sh.id}`, label: sh.actLabel, theme: sh.theme };
    }
  }
  return { code: 'ACT.08', label: 'FULL-CIRCLE FINALE', theme: 'light' };
}

const BridgeGuideButterfly: React.FC<{ t: number }> = ({ t }) => {
  const bStart = 121.97;
  const bEnd = 151.97;
  if (t < bStart || t > bEnd) return null;
  const u = (t - bStart) / (bEnd - bStart);
  const fade = seg(t, bStart, bStart + 1.2) * (1 - seg(t, bEnd - 1.1, bEnd));

  const bx = 420 + Math.sin(u * Math.PI * 3.6) * 290 + Math.cos(u * Math.PI * 7.2) * 55;
  const by = 435 + Math.cos(u * Math.PI * 4.4) * 145 + Math.sin(t * 1.9) * 18;
  const vx = Math.cos(u * Math.PI * 3.6) * 290 * 3.6;
  const vy = -Math.sin(u * Math.PI * 4.4) * 145 * 4.4;
  const rotDeg = Math.max(-24, Math.min(24, (Math.atan2(vy, Math.abs(vx) + 120) * 180) / Math.PI));
  const flap = 0.24 + 0.76 * Math.pow(0.5 + 0.5 * Math.sin(t * 8.4), 0.72);
  const sc = 1.28 + Math.sin(u * Math.PI * 4) * 0.16;

  return (
    <svg
      width={1920}
      height={1080}
      style={{
        position: 'absolute',
        inset: 0,
        zIndex: 118,
        pointerEvents: 'none',
        opacity: fade * 0.92,
      }}
    >
      <defs>
        <linearGradient id="guideMorphoV10" x1="0.08" y1="0" x2="0.92" y2="1">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="35%" stopColor="#38bdf8" />
          <stop offset="78%" stopColor="#1462bd" />
          <stop offset="100%" stopColor="#081b3e" />
        </linearGradient>
        <filter id="guideGlowV10" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="5.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {[1, 2, 3, 4, 5].map((k) => {
        const tu = Math.max(0, u - k * 0.009);
        const tx = 420 + Math.sin(tu * Math.PI * 3.6) * 290 + Math.cos(tu * Math.PI * 7.2) * 55;
        const ty = 435 + Math.cos(tu * Math.PI * 4.4) * 145 + Math.sin((t - k * 0.27) * 1.9) * 18;
        return (
          <circle
            key={k}
            cx={tx.toFixed(1)}
            cy={ty.toFixed(1)}
            r={3.2 - k * 0.35}
            fill="#BAE6FD"
            opacity={(1 - k * 0.16) * 0.65}
          />
        );
      })}

      <g
        transform={`translate(${bx.toFixed(1)}, ${by.toFixed(1)}) rotate(${rotDeg.toFixed(1)}) scale(${sc.toFixed(3)})`}
        filter="url(#guideGlowV10)"
      >
        {([-1, 1] as const).map((dir) => (
          <g key={dir} transform={`scale(${(dir * flap).toFixed(3)}, 1)`}>
            <path d={MORPHO_PATHS.foreOuter} fill="#081632" />
            <path d={MORPHO_PATHS.foreInner} fill="url(#guideMorphoV10)" />
            <path d={MORPHO_PATHS.hindOuter} fill="#081632" />
            <path d={MORPHO_PATHS.hindInner} fill="url(#guideMorphoV10)" />
          </g>
        ))}
        <path d="M 0 -11 L 1.5 -3 L 1 11 L 0 14 L -1 11 L -1.5 -3 Z" fill="#081632" />
      </g>
    </svg>
  );
};

/**
 * Song-locked MV body (`mvFrame = 0..7811`, `mvTime = 0..260.40s`) mounted cleanly inside
 * `<Sequence from={PRE_ROLL_FRAMES}>` so every beat, lyric, audio envelope, and `<OffthreadVideo>`
 * remains 100.000% synced to `song.mp3` with ZERO drift!
 */
const GlassSkyMVBody: React.FC = () => {
  const frame = useCurrentFrame(); // Song-relative frame (0 at 00:05.00 global!)
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const meta = getSceneMeta(t);

  const rootMatte = t < 14.35 || t >= 246.5 ? '#F6F5F0' : '#0B1830';

  const inBridge = t >= 121.6 && t <= 152.2;
  const bridgeBarProg = inBridge
    ? seg(t, 121.75, 122.55) * (1 - seg(t, 150.85, 151.95))
    : 0;

  const hudAlpha =
    t >= 122.0 && t <= 151.7
      ? 0.42
      : t > 257.0
        ? interpolate(t, [257.0, 259.6], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        : 1;

  return (
    <AbsoluteFill style={{ backgroundColor: rootMatte }}>
      <Audio
        src={staticFile('assets/song.mp3')}
        startFrom={0}
        endAt={MV_SONG_FRAMES}
        volume={(f) =>
          interpolate(f, [MV_SONG_FRAMES - fps * 2.5, MV_SONG_FRAMES], [1, 0], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
          })
        }
      />

      {/* Unified Cinema Optical Grade Wrapper */}
      <AbsoluteFill style={{ filter: 'contrast(1.03) saturate(1.04)' }}>
        {t < 15.1 && <S00CodeButterflyIntro frame={frame} fps={fps} />}

        {V2_SHOT_LIST.map((shot, idx) => {
          if (t < shot.start - 0.85 || t > shot.end + 0.92) return null;
          return (
            <V2ShotRenderer
              key={shot.id}
              shot={shot}
              index={idx}
              frame={frame}
              fps={fps}
            />
          );
        })}

        {inBridge && <BridgeGuideButterfly t={t} />}
      </AbsoluteFill>

      {/* Open-Source Complete Rolling Credits, References, Tools, AI Disclosure & Legal Disclaimer (`03:48.50 – 04:06.74` -> Finale!) */}
      <EndingCreditsRoll mvTime={t} />

      {inBridge && (
        <div style={{ position: 'absolute', inset: 0, zIndex: 120, pointerEvents: 'none' }}>
          <AnamorphicHeartbeat
            t={t}
            lt={t - 121.97}
            pulse={0}
            barProgress={bridgeBarProg}
            showECG={t >= 122.55 && t <= 150.75}
          />
        </div>
      )}

      <div style={{ position: 'absolute', inset: 0, zIndex: 150, pointerEvents: 'none' }}>
        <MinimalHUD
          frame={frame}
          fps={fps}
          totalDuration={MV_SONG_DURATION_SEC}
          theme={meta.theme}
          sceneCode={meta.code}
          sceneLabel={meta.label}
          chapters={FULL_CHAPTERS}
          opacity={hudAlpha}
        />
      </div>

      <div style={{ position: 'absolute', inset: 0, zIndex: 160, pointerEvents: 'none' }}>
        <FilmGrain frame={frame} theme={meta.theme} />
      </div>
    </AbsoluteFill>
  );
};

/**
 * Full 04:25.40 《玻璃の空》 V10 Public Open-Source Release Composition (`EpiscopalChurch` / `Amiens伊甸`):
 * - Frames `0 .. 149` (`00:00.00 – 00:05.00`): Pre-Roll Viewing Notice & Open-Source Defensive Disclaimer (`SPreRollNotice`)
 * - Frames `150 .. 7961` (`00:05.00 – 04:25.40`): Full Song-Locked MV (`GlassSkyMVBody`, 7,812 frames)
 */
export const GlassSkyFullMV: React.FC = () => {
  const globalFrame = useCurrentFrame();
  const { fps } = useVideoConfig();

  return (
    <AbsoluteFill style={{ backgroundColor: '#F6F5F0' }}>
      {globalFrame < PRE_ROLL_FRAMES && <SPreRollNotice frame={globalFrame} fps={fps} />}
      <Sequence from={PRE_ROLL_FRAMES} durationInFrames={MV_SONG_FRAMES} layout="none">
        <GlassSkyMVBody />
      </Sequence>
    </AbsoluteFill>
  );
};
