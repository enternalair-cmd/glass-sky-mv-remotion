import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { GlassPrisms } from '../components/GlassPrisms';
import { KineticLyrics } from '../components/KineticLyrics';
import { MorphEmblemSVG } from '../components/MorphEmblemLayer';
import { MorphoButterflies } from '../components/MorphoButterflies';
import { ParallaxCloudField } from '../components/ParallaxCloudField';
import { SpatialKanjiLayer } from '../components/SpatialKanjiLayer';
import { MV_ASSETS } from '../data/assets';
import { MV_LYRICS_FULL } from '../data/fullMvLyrics';
import { getBeatPulse, hash01 } from '../lib/audio';
import {
  easeInOutQuart,
  easeOutCubic,
  easeOutExpo,
  easeOutQuint,
  logScale,
  seg,
} from '../lib/motion';

interface S11FinalGrandChorusProps {
  frame: number;
  fps: number;
}

/**
 * ACT 07 — S11 Final Grand Chorus: Return to Pure Blue Sky, Memory Montage & Ascent Peak (182.15s – 214.00s)
 * - Part A (182.2–197.04s): Sunset bursts back into pure deep cobalt sky + 4 Swiss Memory Prism Panels
 *   recalling Pavilion, School Window, Water Mirror & Golden Sunset sliding cleanly across depth planes!
 * - Part B (197.04–214.0s): "今もそこに 君はいてるのかな / 思い出す瞬間 胸が熱いよ" — High-altitude
 *   ascending starlight-to-cobalt climax with reaching protagonist, grand Z-behind astrolabe & butterfly tide!
 */
export const S11FinalGrandChorus: React.FC<S11FinalGrandChorusProps> = ({ frame, fps }) => {
  const t = frame / fps;
  const lt = t - 182.2;
  const pulse = getBeatPulse(t, 0.22);

  const entryFlash = 1 - easeOutExpo(seg(lt, 0, 0.8));
  const partBBlend = easeInOutQuart(seg(t, 196.45, 197.55));
  const fadeOut = 1 - easeInOutQuart(seg(t, 212.6, 214.0));

  // Part A: Sweeping horizontal panorama across blue sky & 4 framed memory windows
  const sweepA = easeOutCubic(seg(t, 182.2, 197.0));
  const skyAScale = logScale(1.12, 1.24, sweepA);

  // Part B: Grand upward ascent into celestial climax
  const ltB = Math.max(0, t - 197.0);
  const ascentB = easeOutCubic(seg(t, 197.0, 213.8));
  const charBEnter = easeOutQuint(seg(t, 196.9, 198.3));
  const charBScale = logScale(0.96, 1.12, ascentB);
  const charBX = -22 * ascentB;
  const charBY = (1 - charBEnter) * 46 - 24 * ascentB;

  const scaleDelta = charBScale - 1.02;
  const starX = 1038 + charBX + (1038 - 1390) * scaleDelta;
  const starY = 196 + charBY * 0.85 + (196 - 1104) * scaleDelta;

  const activeLine =
    t < 189.64
      ? MV_LYRICS_FULL[21] // L22 きれいな空 青空 雲の彼方に
      : t < 197.04
        ? MV_LYRICS_FULL[22] // L23 素敵ね、ほらあの虹 澄んで響いて
        : t < 205.2
          ? MV_LYRICS_FULL[23] // L24 今もそこに 君はいてるのかな
          : MV_LYRICS_FULL[24]; // L25 思い出す瞬間 胸が熱いよ

  const memoryPanels = [
    { src: MV_ASSETS.pavilionAlabaster, label: '01 · PAVILION', delay: 0.15, x: 112, y: 158, w: 365, h: 460, pos: '68% center' },
    { src: MV_ASSETS.quietClassroomBg, label: '02 · CLASSROOM', delay: 0.35, x: 504, y: 198, w: 365, h: 460, pos: 'center center' },
    { src: MV_ASSETS.waterMirrorHorizon, label: '03 · MIRROR', delay: 0.55, x: 896, y: 158, w: 365, h: 460, pos: 'center center' },
    { src: MV_ASSETS.sunsetHeroArt, label: '04 · TWILIGHT', delay: 0.75, x: 1288, y: 198, w: 365, h: 460, pos: '72% center' },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: '#051533', overflow: 'hidden', opacity: fadeOut }}>
      {/* ==================== PART A: RETURN TO PURE COBALT SKY & MEMORY PRISM GALLERY ==================== */}
      {partBBlend < 0.999 && (
        <AbsoluteFill style={{ opacity: 1 - partBBlend }}>
          <Img
            src={staticFile(t < 189.6 ? MV_ASSETS.skyCoverWide : MV_ASSETS.afterRainRainbow)}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: `scale(${skyAScale.toFixed(4)}) translateX(${(-54 * sweepA).toFixed(1)}px)`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(180deg, rgba(2,28,74,0.48) 0%, rgba(2,44,108,0.12) 45%, rgba(3,18,48,0.78) 100%)',
            }}
          />

          <ParallaxCloudField
            t={lt}
            camX={-75 * sweepA}
            clouds={[
              { asset: 'cloudA', x: 240, y: 780, scale: 0.98, depth: 0.7, opacity: 0.78 },
              { asset: 'cloudB', x: 1710, y: 310, scale: 0.92, depth: 0.6, opacity: 0.74 },
            ]}
          />

          <MorphEmblemSVG
            frame={frame}
            fps={fps}
            idSuffix="s11a"
            tone="dark"
            opacityScale={0.44}
            fullMode={true}
          />

          {/* 4 Glass-Framed Vertical Memory Gallery Panels gliding smoothly across the upper panorama! */}
          {memoryPanels.map((p, idx) => {
            const pIn = easeOutExpo(seg(lt, p.delay, p.delay + 1.15));
            const driftX = (idx - 1.5) * 26 * sweepA - 18 * sweepA;
            return (
              <div
                key={p.label}
                style={{
                  position: 'absolute',
                  left: p.x + driftX,
                  top: p.y + (1 - pIn) * 65,
                  width: p.w,
                  height: p.h,
                  padding: 8,
                  backgroundColor: 'rgba(255, 255, 255, 0.14)',
                  border: '1px solid rgba(224, 244, 255, 0.52)',
                  boxShadow: '0 22px 54px rgba(2, 18, 52, 0.36)',
                  opacity: pIn,
                }}
              >
                <div style={{ width: '100%', height: 'calc(100% - 28px)', overflow: 'hidden' }}>
                  <Img
                    src={staticFile(p.src)}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      objectPosition: p.pos,
                      transform: `scale(${logScale(1.16, 1.04, sweepA).toFixed(4)})`,
                    }}
                  />
                </div>
                <div
                  style={{
                    marginTop: 7,
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontFamily: '"JetBrains Mono", monospace',
                    fontSize: 10.5,
                    letterSpacing: '0.2em',
                    color: 'rgba(240, 248, 255, 0.88)',
                  }}
                >
                  <span>{p.label}</span>
                  <span>ARCHIVE</span>
                </div>
              </div>
            );
          })}

          <SpatialKanjiLayer
            lt={lt}
            camX={-45 * sweepA}
            glyphs={[
              { char: '青', x: 1745, y: 310, size: 175, depth: 0.72, delay: 0.25, variant: 'hollow', strokeColor: 'rgba(224,244,255,0.48)', opacity: 0.48 },
              { char: '虹', x: 1745, y: 520, size: 175, depth: 0.9, delay: 7.4, variant: 'solid', color: 'rgba(255,255,255,0.28)', opacity: 0.3 },
            ]}
          />
        </AbsoluteFill>
      )}

      {/* ==================== PART B: GRAND HIGH-ALTITUDE CELESTIAL CLIMAX (197.0–214.0s) ==================== */}
      {partBBlend > 0.001 && (
        <AbsoluteFill
          style={{
            opacity: partBBlend,
            background:
              'radial-gradient(circle at 64% 26%, #1651A8 0%, #0A2558 42%, #040E24 100%)',
          }}
        >
          {/* Pure Deep Cosmic Starfield + Volumetric Aurora God-Rays (ZERO overlapping background girl!) */}
          <svg
            width={1920}
            height={1080}
            style={{
              position: 'absolute',
              inset: 0,
              transform: `translate3d(${(-30 * ascentB).toFixed(1)}px, ${(32 * ascentB).toFixed(1)}px, 0) scale(1.06)`,
            }}
          >
            {Array.from({ length: 95 }, (_, i) => {
              const x = hash01(i * 13 + 7) * 1920;
              const y = hash01(i * 19 + 3) * 1080;
              const r = 0.8 + hash01(i * 29 + 1) * 2.3;
              const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * (1.8 + hash01(i * 5) * 2.5) + i));
              return <circle key={i} cx={x} cy={y} r={r} fill="#e0f2fe" opacity={tw * 0.84} />;
            })}
            <g opacity={0.28 + pulse * 0.16}>
              <polygon points="940,0 1320,0 760,1080 420,1080" fill="rgba(125, 211, 252, 0.34)" />
              <polygon points="1340,0 1620,0 1180,1080 940,1080" fill="rgba(56, 189, 248, 0.24)" />
              <polygon points="740,0 880,0 240,1080 80,1080" fill="rgba(165, 180, 252, 0.18)" />
            </g>
          </svg>

          {/* Nocturnal Twilight Cumulus Clouds glowing softly far below in high-altitude ascent */}
          <ParallaxCloudField
            t={ltB}
            mood="twilight"
            camX={-64 * ascentB}
            camY={95 * ascentB}
            clouds={[
              { asset: 'cloudA', x: 340, y: 940, scale: 1.12, depth: 0.65, opacity: 0.42 },
              { asset: 'cloudC', x: 1180, y: 980, scale: 1.05, depth: 0.8, opacity: 0.36, flipX: true },
            ]}
          />

          {/* Z-Behind Grand MorphEmblem Astrolabe + Spatial Kanji (`記 / 憶 / 熱`) + GlassPrisms + Butterflies */}
          <MorphEmblemSVG
            frame={frame}
            fps={fps}
            idSuffix="s11b"
            tone="dark"
            opacityScale={0.4}
            offsetX={-16 * ascentB}
            offsetY={16 * ascentB}
            fullMode={true}
          />
          <SpatialKanjiLayer
            lt={ltB}
            camX={-48 * ascentB}
            camY={36 * ascentB}
            glyphs={[
              { char: '記', x: 260, y: 245, size: 220, depth: 0.65, delay: 0.15, variant: 'hollow', strokeColor: 'rgba(186,230,253,0.34)', opacity: 0.36 },
              { char: '憶', x: 470, y: 270, size: 185, depth: 0.85, delay: 0.4, variant: 'solid', color: 'rgba(186,230,253,0.16)', opacity: 0.18 },
              { char: '熱', x: 760, y: 760, size: 225, depth: 0.9, delay: 8.4, variant: 'hollow', strokeColor: 'rgba(125,211,252,0.42)', opacity: 0.44 },
            ]}
          />
          <GlassPrisms
            t={t}
            count={18}
            theme="dark"
            avoidZones={[{ cx: 460, cy: 480, rx: 350, ry: 170, minOpacity: 0.16 }]}
            parallaxX={-42 * ascentB}
            parallaxY={34 * ascentB}
            opacity={0.76}
          />
          <MorphoButterflies
            t={t}
            count={16}
            seedOffset={26}
            pulse={pulse}
            theme="dark"
            avoidZones={[{ cx: 460, cy: 480, rx: 340, ry: 165, minOpacity: 0.14 }]}
            parallaxX={-52 * ascentB}
            parallaxY={42 * ascentB}
            opacity={0.94}
          />

          {/* HERO: Reaching Protagonist soaring upward cleanly IN FRONT of all celestial orbits */}
          <div
            style={{
              position: 'absolute',
              right: 110,
              bottom: -24,
              height: 980,
              transform: `translate3d(${charBX.toFixed(1)}px, ${charBY.toFixed(1)}px, 0) scale(${charBScale.toFixed(4)})`,
              transformOrigin: 'center bottom',
              opacity: charBEnter,
              filter: `drop-shadow(0 0 ${18 + pulse * 14}px rgba(125, 211, 252, 0.45))`,
            }}
          >
            <Img
              src={staticFile(MV_ASSETS.charReaching)}
              style={{ height: '100%', width: 'auto', objectFit: 'contain' }}
            />
          </div>

          {/* Fingertip Prism Star-Flare magnetically locked onto her extended hand */}
          <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            <defs>
              <radialGradient id="fingerStarS11" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(255,255,255,0.98)" />
                <stop offset="30%" stopColor="rgba(125,211,252,0.82)" />
                <stop offset="70%" stopColor="rgba(56,189,248,0.18)" />
                <stop offset="100%" stopColor="rgba(56,189,248,0)" />
              </radialGradient>
            </defs>
            <g transform={`translate(${starX.toFixed(1)}, ${starY.toFixed(1)})`} opacity={charBEnter}>
              <circle cx={0} cy={0} r={126 + pulse * 26} fill="url(#fingerStarS11)" />
              <path
                d="M 0 -72 L 6 -6 L 72 0 L 6 6 L 0 72 L -6 6 L -72 0 L -6 -6 Z"
                fill="#ffffff"
                transform={`rotate(${(t * 24).toFixed(1)}) scale(${(0.9 + pulse * 0.28).toFixed(3)})`}
              />
            </g>
          </svg>
        </AbsoluteFill>
      )}

      {/* Bilingual Climax Lyrics */}
      <KineticLyrics
        line={activeLine}
        t={t}
        theme="dark"
        layout={partBBlend < 0.5 ? 'bottom-left' : 'hero-left'}
      />

      {/* Entry Sky Flash from Sunset */}
      {entryFlash > 0.001 && (
        <AbsoluteFill
          style={{
            background: 'radial-gradient(circle at 50% 45%, #ffffff 0%, #bae6fd 58%, rgba(4,71,155,0) 100%)',
            opacity: entryFlash,
            pointerEvents: 'none',
          }}
        />
      )}
    </AbsoluteFill>
  );
};
