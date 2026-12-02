import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { SunsetRailing } from '../components/GalgameSceneFX';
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

interface S10SunsetGoldenChorusProps {
  frame: number;
  fps: number;
}

/**
 * ACT 06 — S10 Chorus 3: Two-Part Golden-Hour Vermilion Sunset Cinema Sequence (151.85s – 182.25s)
 * - Part A (151.9–166.6s): "きれいな空 夕暮れ 黄金の光が / 世界に、ほらあふれて 朱に染めてく"
 *   Full-bleed dedicated Banana 2.1 hero illustration (`scene_sunset_vermilion_hero.jpg`) with
 *   sweeping golden crane push-in, radial subject-clearance masked emblem/butterflies, & sculptural `夕/暮/黄/金/朱` kanji!
 * - Part B (166.6–182.2s): "頬がどんな色をしてるなんて / 今の二人には見えない"
 *   Smooth diagonal golden-light morph into pure blazing sea-horizon (`bg_sunset_golden_sky.jpg`)
 *   + warm-graded hand-near-cheek cutout (`char_window_gaze_im.png`) + sunset 2.5D clouds
 *   + fast 1.48x foreground coastal railing silhouette (`SunsetRailing`)!
 */
export const S10SunsetGoldenChorus: React.FC<S10SunsetGoldenChorusProps> = ({ frame, fps }) => {
  const t = frame / fps;
  const lt = t - 151.9;
  const pulse = getBeatPulse(t, 0.22);

  const impactGlow = 1 - easeOutExpo(seg(lt, 0, 0.85));
  const partBBlend = easeInOutQuart(seg(t, 166.15, 167.2));
  const outShatter = easeInOutQuart(seg(t, 181.45, 182.3));

  // Part A: Sweeping golden-hour crane push on full hero illustration (ZERO overlapping cutout!)
  const pushA = easeOutCubic(seg(t, 151.9, 166.8));
  const heroScale = logScale(1.05, 1.18, pushA);
  const heroX = -26 * pushA;
  const heroY = 14 - 38 * pushA;

  // Part B: Bold upward sky crane tilt on pure sunset sky + hand-near-cheek cutout + foreground railing!
  const ltB = Math.max(0, t - 166.6);
  const craneB = easeOutCubic(seg(t, 166.6, 182.0));
  const skyBScale = logScale(1.24, 1.14, craneB);
  const skyBX = -64 * craneB;
  const skyBY = -76 + 150 * craneB;

  const charBEnter = easeOutQuint(seg(t, 166.5, 167.9));
  const charBScale = logScale(0.98, 1.1, craneB);
  const charBX = (1 - charBEnter) * 84 - 22 * craneB;
  const charBY = 12 - 28 * craneB;

  const activeLine =
    t < 159.04
      ? MV_LYRICS_FULL[17] // L18 きれいな空 夕暮れ 黄金の光が
      : t < 166.6
        ? MV_LYRICS_FULL[18] // L19 世界に、ほらあふれて 朱に染めてく
        : t < 174.24
          ? MV_LYRICS_FULL[19] // L20 頬がどんな色をしてるなんて
          : MV_LYRICS_FULL[20]; // L21 今の二人には見えない

  // Hero silhouette protection zone for Part A full illustration (`scene_sunset_vermilion_hero.jpg`)
  const heroZoneA = { cx: 1380 + heroX, cy: 440 + heroY, rx: 320, ry: 410 };

  return (
    <AbsoluteFill style={{ backgroundColor: '#1E152E', overflow: 'hidden' }}>
      {/* ==================== PART A: DEDICATED GOLDEN SUNSET HERO ILLUSTRATION (151.9–166.6s) ==================== */}
      {partBBlend < 0.999 && (
        <AbsoluteFill style={{ opacity: 1 - partBBlend }}>
          <Img
            src={staticFile(MV_ASSETS.sunsetHeroArt)}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: `translate3d(${heroX.toFixed(1)}px, ${heroY.toFixed(1)}px, 0) scale(${heroScale.toFixed(4)})`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(180deg, rgba(24,18,52,0.42) 0%, rgba(232,96,56,0.04) 28%, rgba(24,12,24,0.14) 72%, rgba(16,8,18,0.74) 100%)',
            }}
          />

          {/* Soft sunset-graded passing cloud on far-left negative sky */}
          <ParallaxCloudField
            t={lt}
            mood="sunset"
            camX={-72 * pushA}
            camY={-24 * pushA}
            clouds={[
              { asset: 'cloudB', x: 185, y: 315, scale: 0.78, depth: 0.6, opacity: 0.62 },
            ]}
          />

          {/* Sculptural Gold/Vermilion Single-Character Kanji cleanly framed on the open left twilight sky */}
          <SpatialKanjiLayer
            lt={lt}
            camX={-44 * pushA}
            camY={-20 * pushA}
            glyphs={[
              { char: '夕', x: 240, y: 270, size: 220, depth: 0.68, delay: 0.15, variant: 'hollow', strokeColor: 'rgba(255,232,188,0.56)', opacity: 0.58 },
              { char: '暮', x: 425, y: 390, size: 175, depth: 0.88, delay: 0.4, variant: 'solid', color: 'rgba(255,224,170,0.28)', opacity: 0.3 },
              { char: '黄', x: 700, y: 260, size: 210, depth: 0.75, delay: 3.9, variant: 'solid', color: 'rgba(253,224,138,0.32)', opacity: 0.34 },
              { char: '金', x: 845, y: 380, size: 170, depth: 0.96, delay: 4.2, variant: 'hollow', strokeColor: 'rgba(254,215,170,0.62)', opacity: 0.62 },
              { char: '朱', x: 560, y: 550, size: 225, depth: 0.82, delay: 10.6, variant: 'solid', color: 'rgba(249,115,22,0.3)', opacity: 0.32 },
            ]}
          />

          {/* Radial subject-clearance masked MorphEmblemSVG & Butterflies — ZERO clutter over hero face! */}
          <MorphEmblemSVG
            frame={frame}
            fps={fps}
            idSuffix="s10a"
            tone="dark"
            opacityScale={0.44}
            offsetX={heroX * 0.5}
            maskZones={[{ ...heroZoneA, coreVisibility: 0.04 }]}
            fullMode={true}
          />
          <MorphoButterflies
            t={t}
            count={10}
            seedOffset={21}
            pulse={pulse}
            theme="dark"
            avoidZones={[{ ...heroZoneA, minOpacity: 0.04 }]}
            parallaxX={-42 * pushA}
            opacity={0.86}
          />
        </AbsoluteFill>
      )}

      {/* ==================== PART B: PURE GOLDEN SEA HORIZON + HAND-NEAR-CHEEK CUTOUT + RAILING ==================== */}
      {partBBlend > 0.001 && (
        <AbsoluteFill style={{ opacity: partBBlend }}>
          <Img
            src={staticFile(MV_ASSETS.sunsetGoldenSky)}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: `translate3d(${skyBX.toFixed(1)}px, ${skyBY.toFixed(1)}px, 0) scale(${skyBScale.toFixed(4)})`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(180deg, rgba(24,18,52,0.44) 0%, rgba(232,96,56,0.06) 34%, rgba(24,12,24,0.16) 72%, rgba(16,8,18,0.74) 100%)',
            }}
          />

          {/* Sunset-Graded 2.5D Cumulus Clouds */}
          <ParallaxCloudField
            t={ltB}
            mood="sunset"
            camX={-86 * craneB}
            camY={104 * craneB}
            clouds={[
              { asset: 'cloudB', x: 290, y: 310, scale: 0.94, depth: 0.65, opacity: 0.86 },
              { asset: 'cloudC', x: 1610, y: 270, scale: 0.78, depth: 0.55, opacity: 0.78, flipX: true },
            ]}
          />

          {/* Z-Behind MorphEmblemSVG + Blushing Twilight Kanji (`頬 / 色 / 茜`) + Butterflies */}
          <MorphEmblemSVG
            frame={frame}
            fps={fps}
            idSuffix="s10b"
            tone="dark"
            opacityScale={0.36}
            offsetX={-18 * craneB}
            offsetY={22 * craneB}
            fullMode={true}
          />
          <SpatialKanjiLayer
            lt={ltB}
            camX={-58 * craneB}
            camY={68 * craneB}
            glyphs={[
              { char: '頬', x: 260, y: 280, size: 215, depth: 0.68, delay: 0.12, variant: 'hollow', strokeColor: 'rgba(255,232,188,0.54)', opacity: 0.56 },
              { char: '色', x: 465, y: 405, size: 175, depth: 0.88, delay: 0.45, variant: 'solid', color: 'rgba(253,224,138,0.26)', opacity: 0.28 },
              { char: 'TWILIGHT', x: 350, y: 545, size: 17, depth: 1.08, delay: 0.8, variant: 'mono', color: '#fde68a', opacity: 0.78 },
            ]}
          />
          <MorphoButterflies
            t={t}
            count={11}
            seedOffset={22}
            pulse={pulse}
            theme="dark"
            parallaxX={-52 * craneB}
            parallaxY={62 * craneB}
            opacity={0.88}
          />

          {/* HERO: Hand-Near-Cheek Side-Gaze Cutout (`char_window_gaze_im.png`) matching "頬がどんな色をしてるなんて"! */}
          <div
            style={{
              position: 'absolute',
              right: 120,
              bottom: -24,
              height: 980,
              transform: `translate3d(${charBX.toFixed(1)}px, ${charBY.toFixed(1)}px, 0) scale(${charBScale.toFixed(4)})`,
              transformOrigin: 'bottom center',
              opacity: charBEnter,
              filter:
                'sepia(0.24) saturate(1.26) brightness(0.96) contrast(1.04) drop-shadow(-18px 0 32px rgba(255, 186, 98, 0.56))',
            }}
          >
            <Img
              src={staticFile(MV_ASSETS.charWindowGaze)}
              style={{ height: '100%', width: 'auto', objectFit: 'contain' }}
            />
          </div>

          {/* FAST 1.48x FOREGROUND PARALLAX: Coastal Rooftop Railing Silhouette */}
          <SunsetRailing camX={-75 * craneB} camY={62 * craneB} opacity={0.9} />
        </AbsoluteFill>
      )}

      {/* Warm Sunset-Themed Bilingual Kinetic Lyrics */}
      <KineticLyrics line={activeLine} t={t} theme="sunset" layout="bottom-left" />

      {/* Opening molten-gold sunrise flare decaying smoothly */}
      {impactGlow > 0.001 && (
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(circle at 50% 45%, #ffffff 0%, #fde68a 52%, rgba(249,115,22,0) 100%)',
            opacity: impactGlow,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Clean Luminous Sky Flash back into Final Grand Blue-Sky Chorus (182.2s) */}
      {outShatter > 0.001 && (
        <AbsoluteFill
          style={{
            background: 'radial-gradient(circle at 50% 50%, #ffffff 0%, #bae6fd 58%, #04479B 100%)',
            opacity: outShatter,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
