import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { RainGlassCurtain, WireframePrism } from '../components/GalgameSceneFX';
import { GlassPrisms } from '../components/GlassPrisms';
import { KineticLyrics } from '../components/KineticLyrics';
import { MorphEmblemSVG } from '../components/MorphEmblemLayer';
import { MorphoButterflies } from '../components/MorphoButterflies';
import { ParallaxCloudField } from '../components/ParallaxCloudField';
import { SpatialKanjiLayer } from '../components/SpatialKanjiLayer';
import { MV_ASSETS } from '../data/assets';
import { MV_LYRICS_FULL } from '../data/fullMvLyrics';
import { getBeatPulse } from '../lib/audio';
import {
  easeInOutQuart,
  easeOutCubic,
  easeOutExpo,
  easeOutQuint,
  logScale,
  seg,
} from '../lib/motion';

interface S08AfterRainRainbowProps {
  frame: number;
  fps: number;
}

/**
 * ACT 04 — S08 Chorus 2: After-Rain Cerulean, Wireframe Prism & Double Rainbow (91.15s – 121.80s)
 * - 91.15–98.75s : Summer rain streaks parting cleanly as "雨がやんだら" clears the sky
 * - 98.75–105.6s : Procedural 2.5D rotating WireframePrism + rainbow spectral rays + `光 / PRISM` kanji burst
 * - 105.6–121.8s : Bold 1.32x focal push-in onto wet rooftop rainbow sky + crisp rainbow calibration arc!
 */
export const S08AfterRainRainbow: React.FC<S08AfterRainRainbowProps> = ({ frame, fps }) => {
  const t = frame / fps;
  const lt = t - 91.2;
  const pulse = getBeatPulse(t, 0.22);

  const fadeIn = easeOutExpo(seg(t, 91.0, 91.75));
  const fadeOut = 1 - easeInOutQuart(seg(t, 120.75, 121.85));

  // Rain clears dramatically between 95.2s and 98.4s ("雨がやんだら")
  const rainClear = seg(t, 95.2, 98.5);
  const prismReveal = easeOutExpo(seg(t, 98.5, 100.2));
  const rainbowDraw = easeOutExpo(seg(t, 113.2, 119.4));

  // Bold sweeping diagonal crane + deep focal zoom (1.06 -> 1.34x safely within sharp 16:9 canvas!)
  const camK = easeOutCubic(seg(lt, 0, 30.5));
  const bgScale = logScale(1.06, 1.32, camK);
  const bgX = 36 - 92 * camK;
  const bgY = 26 - 68 * camK;

  const charEnter = easeOutQuint(seg(t, 98.6, 100.2));
  const charZoom = easeOutCubic(seg(t, 105.5, 121.2));
  const charScale = logScale(0.98, 1.18, charZoom);
  const charX = (1 - charEnter) * 90 + 24 * charZoom;

  const activeLine =
    t < 98.65
      ? MV_LYRICS_FULL[9]  // L10 きれいな空 みずいろ 雨がやんだら
      : t < 105.58
        ? MV_LYRICS_FULL[10] // L11 ひかりが、ほらはじけて 変わるプリズム
        : t < 113.36
          ? MV_LYRICS_FULL[11] // L12 くるりくるり跳ねる 君の笑顔
          : MV_LYRICS_FULL[12]; // L13 心にも、ほら 虹がかかるよ

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#0A4B9E',
        overflow: 'hidden',
        opacity: fadeIn * fadeOut,
      }}
    >
      {/* Plane 0: Painted After-Rain Aqua-Cerulean Sky, Double Rainbow & Wet Rooftop Reflection */}
      <Img
        src={staticFile(MV_ASSETS.afterRainRainbow)}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `translate3d(${bgX.toFixed(1)}px, ${bgY.toFixed(1)}px, 0) scale(${bgScale.toFixed(4)})`,
          filter: `brightness(${(0.84 + rainClear * 0.2).toFixed(3)}) saturate(${(0.9 + rainClear * 0.16).toFixed(3)})`,
        }}
      />

      {/* Top/bottom subtle contrast scrim so HUD & lyrics stay razor-legible */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(4,34,82,0.44) 0%, rgba(4,34,82,0) 20%, rgba(4,34,82,0) 64%, rgba(4,24,62,0.72) 100%)',
        }}
      />

      {/* Plane 1: Freshly Washed 2.5D Drifting Cumulus Clouds */}
      <ParallaxCloudField
        t={lt}
        mood="after-rain"
        camX={-70 * camK}
        camY={-44 * camK}
        clouds={[
          { asset: 'cloudA', x: 240, y: 420, scale: 0.88, depth: 0.65, opacity: 0.78 },
          { asset: 'cloudC', x: 1680, y: 760, scale: 0.96, depth: 1.05, opacity: 0.76, flipX: true },
        ]}
      />

      {/* Plane 1.5 (Z-Behind Hero): Procedural Wireframe Crystal Octahedron & Spectral Rainbow Rays */}
      {prismReveal > 0.01 && (
        <WireframePrism
          t={t}
          cx={540 - 24 * camK}
          cy={410 - 16 * camK}
          radius={142 + pulse * 10}
          opacity={prismReveal * 0.78}
          showRainbowRays={true}
        />
      )}

      {/* Procedural Double Rainbow Precision Calibration Arc drawing smoothly during 113.2–119.4s */}
      {rainbowDraw > 0.01 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          <path
            d="M 280 920 A 780 780 0 0 1 1740 720"
            fill="none"
            stroke="rgba(255,255,255,0.68)"
            strokeWidth={1.6}
            strokeDasharray={2200}
            strokeDashoffset={2200 * (1 - rainbowDraw)}
          />
          <path
            d="M 330 920 A 725 725 0 0 1 1690 735"
            fill="none"
            stroke="#7dd3fc"
            strokeWidth={1.2}
            strokeDasharray="10 14"
            opacity={rainbowDraw * 0.8}
          />
        </svg>
      )}

      {/* Plane 2 (Z-Behind Hero): Continuous PPT-Morph Emblem + Spatial Kanji (`水 / 色 / 光 / 虹`) */}
      <MorphEmblemSVG
        frame={frame}
        fps={fps}
        idSuffix="s08"
        tone="dark"
        opacityScale={0.42}
        offsetX={-20 * camK}
        fullMode={true}
      />
      <SpatialKanjiLayer
        lt={lt}
        camX={-55 * camK}
        camY={-32 * camK}
        glyphs={[
          { char: '水', x: 260, y: 270, size: 210, depth: 0.65, delay: 0.2, variant: 'hollow', strokeColor: 'rgba(224,246,255,0.52)', opacity: 0.52 },
          { char: '色', x: 430, y: 375, size: 165, depth: 0.85, delay: 0.45, variant: 'solid', color: 'rgba(255,255,255,0.24)', opacity: 0.26 },
          { char: '光', x: 740, y: 290, size: 225, depth: 0.9, delay: 7.4, variant: 'solid', color: 'rgba(255,255,255,0.28)', opacity: 0.3 },
          { char: 'PRISM', x: 740, y: 455, size: 20, depth: 1.15, delay: 7.8, variant: 'mono', color: '#e0f2fe', opacity: 0.84 },
          { char: '虹', x: 960, y: 260, size: 235, depth: 0.72, delay: 22.0, variant: 'hollow', strokeColor: 'rgba(255,255,255,0.62)', opacity: 0.62 },
        ]}
      />

      {/* GlassPrisms & MorphoButterflies strictly Z-BEHIND protagonist cutout! */}
      <GlassPrisms
        t={t}
        count={14}
        burstProgress={prismReveal}
        theme="dark"
        parallaxX={-44 * camK}
        parallaxY={-26 * camK}
        opacity={0.72 * prismReveal}
      />
      <MorphoButterflies
        t={t}
        count={12}
        seedOffset={18}
        pulse={pulse}
        theme="dark"
        parallaxX={-52 * camK}
        parallaxY={-30 * camK}
        opacity={0.92}
      />

      {/* Plane 3 (HERO): Protagonist arriving as sunlight bursts through the rain, zooming boldly! */}
      {charEnter > 0.01 && (
        <div
          style={{
            position: 'absolute',
            right: 110,
            bottom: -36,
            height: 980,
            transform: `translate3d(${charX.toFixed(1)}px, ${(-22 * charZoom).toFixed(1)}px, 0) scale(${charScale.toFixed(4)})`,
            transformOrigin: 'center bottom',
            opacity: charEnter,
            filter: 'brightness(1.04) drop-shadow(-18px 18px 28px rgba(4, 34, 88, 0.32))',
          }}
        >
          <Img
            src={staticFile(MV_ASSETS.charRunningTurn)}
            style={{ height: '100%', width: 'auto', objectFit: 'contain' }}
          />
        </div>
      )}

      {/* Plane 4: Falling Summer Rain Curtain parting cleanly at 95.2–98.5s */}
      <RainGlassCurtain t={t} clearProgress={rainClear} opacity={0.86} />

      {/* Bright prismatic flash right when sunlight bursts open at 98.7s */}
      {t >= 98.55 && t <= 99.65 && (
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(circle at 40% 38%, rgba(255,255,255,0.92) 0%, rgba(186,230,253,0.45) 45%, rgba(56,189,248,0) 80%)',
            opacity: 1 - easeOutExpo(seg(t, 98.55, 99.65)),
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Bilingual Kinetic Lyrics */}
      <KineticLyrics line={activeLine} t={t} theme="dark" layout="bottom-left" />
    </AbsoluteFill>
  );
};
