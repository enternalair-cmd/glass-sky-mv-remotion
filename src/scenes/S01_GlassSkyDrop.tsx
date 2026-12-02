import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { GlassPrisms } from '../components/GlassPrisms';
import { KineticLyrics } from '../components/KineticLyrics';
import { MorphEmblemSVG } from '../components/MorphEmblemLayer';
import { MorphoButterflies } from '../components/MorphoButterflies';
import { MV_LYRICS_PART1 } from '../data/mvLyrics';
import { clamp01, getBeatPulse } from '../lib/audio';
import {
  easeInOutQuart,
  easeOutCubic,
  easeOutExpo,
  logScale,
  seg,
} from '../lib/motion';

interface S01GlassSkyDropProps {
  frame: number;
  fps: number;
}

/**
 * S01 Glass Sky Drop (14.4s – 21.92s):
 * "きれいな空 青空 雲の彼方に"
 * Impact dutch-angle release (-1.7deg -> 0deg) + wide arrival settle into weighty unidirectional crane push,
 * multi-plane depth parallax on shards/butterflies, and soft radial subject clearance over protagonist's face/body!
 */
export const S01GlassSkyDrop: React.FC<S01GlassSkyDropProps> = ({ frame, fps }) => {
  const t = frame / fps;
  const lt = t - 14.4;
  const pulse = getBeatPulse(t, 0.22);

  // Impact white-cyan flash decaying smoothly with easeOutExpo
  const impactFlash = 1 - easeOutExpo(seg(lt, 0, 0.65));

  // Decisive impact whip-settle + subtle dutch-roll recovery (-1.7deg -> 0deg) -> calm unidirectional crane push
  const settle = easeOutExpo(seg(lt, 0, 1.05));
  const slowDrift = easeOutCubic(seg(lt, 0.4, 7.6));
  const camScale =
    logScale(1.15, 1.03, settle) * logScale(1.0, 1.058, slowDrift);
  const camX = slowDrift * -16;
  const camY = (1 - settle) * -18 + slowDrift * -16;
  const camRot = (1 - settle) * -1.7;

  const burstProgress = easeOutExpo(seg(lt, 0, 1.85));

  // Smooth Morph diagonal prism wipe into S02
  const outWipe = easeInOutQuart(seg(t, 21.45, 22.02));

  // Protected hero silhouette zone (face, eyes, raised arm, chest) so NO ring/shard/butterfly clutters her!
  const heroZone = { cx: 1085 + camX, cy: 385 + camY, rx: 285, ry: 335 };

  return (
    <AbsoluteFill style={{ backgroundColor: '#061226', overflow: 'hidden' }}>
      {/* Key visual: Deep Cobalt Shatter Night — cinematic impact settle + unidirectional push */}
      <Img
        src={staticFile('assets/gen/scene02_cobalt_shatter.jpg')}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `translate3d(${camX.toFixed(1)}px, ${camY.toFixed(1)}px, 0) scale(${camScale.toFixed(4)}) rotate(${camRot.toFixed(3)}deg)`,
          filter: `brightness(${(1 + impactFlash * 0.28).toFixed(3)})`,
        }}
      />

      {/* Subtle volumetric top light ray glow pulsing gently on beats */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'radial-gradient(circle at 50% 6%, rgba(125,211,252,0.22) 0%, rgba(56,189,248,0.05) 38%, rgba(0,0,0,0) 68%)',
          opacity: 0.45 + pulse * 0.35,
        }}
      />

      {/* Bottom dark gradient scrim for razor-sharp lyric contrast */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(6,18,38,0.24) 0%, rgba(6,18,38,0) 35%, rgba(6,18,38,0.16) 65%, rgba(4,12,28,0.88) 100%)',
        }}
      />

      {/* Continuous PPT-Morph Emblem crowning upper god-rays with soft radial clearance over protagonist */}
      <MorphEmblemSVG
        frame={frame}
        fps={fps}
        idSuffix="s01"
        tone="dark"
        opacityScale={0.58}
        offsetX={camX * 0.55}
        offsetY={camY * 0.55}
        maskZones={[{ ...heroZone, coreVisibility: 0.04 }]}
      />

      {/* Refracting glass shards moving at 1.4x foreground depth parallax, clearing protagonist face */}
      <GlassPrisms
        t={t}
        count={16}
        burstProgress={burstProgress}
        theme="dark"
        avoidZones={[{ ...heroZone, minOpacity: 0.05 }]}
        parallaxX={-30 * slowDrift}
        parallaxY={-22 * slowDrift}
        opacity={0.78}
      />

      {/* Sharp anime Morpho butterflies gliding purposefully in outer depth planes */}
      <MorphoButterflies
        t={t}
        count={12}
        seedOffset={2}
        pulse={pulse}
        theme="dark"
        avoidZones={[{ ...heroZone, minOpacity: 0.04 }]}
        parallaxX={-34 * slowDrift}
        parallaxY={-24 * slowDrift}
        opacity={0.9}
      />

      {/* Hero bottom-left bilingual kinetic lyrics */}
      <KineticLyrics line={MV_LYRICS_PART1[0]} t={t} theme="dark" layout="bottom-left" />

      {/* Opening drop shockwave flash */}
      {impactFlash > 0.001 && (
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(circle at 50% 40%, #ffffff 0%, #7dd3fc 60%, rgba(14,47,102,0.45) 100%)',
            opacity: clamp01(impactFlash),
          }}
        />
      )}

      {/* Smooth Morph glass wipe into S02 */}
      {outWipe > 0.001 && (
        <AbsoluteFill
          style={{
            background: 'linear-gradient(135deg, #e8f4fc 0%, #f6f5f0 100%)',
            clipPath: `polygon(${(122 - outWipe * 155).toFixed(1)}% 0%, 100% 0%, 100% 100%, ${(155 - outWipe * 155).toFixed(1)}% 100%)`,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
