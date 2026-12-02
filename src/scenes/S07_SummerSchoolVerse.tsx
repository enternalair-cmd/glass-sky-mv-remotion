import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import {
  CurtainBreeze,
  GlassWindChime,
  KomorebiLeaves,
} from '../components/GalgameSceneFX';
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

interface S07SummerSchoolVerseProps {
  frame: number;
  fps: number;
}

/**
 * ACT 03 — S07 Verse 1: Sunlit Summer School Window & Running Dash (60.85s – 91.25s)
 * - Part A (60.9–75.85s): Classic Galgame 2.5D Multi-Layer School Corridor:
 *     Painted sunlit corridor + animated fluttering sheer curtains + hanging glass wind chime (風鈴)
 *     + floating golden dust motes + scattered kanji (`夏 / 午 / 後 / 風`) + poised protagonist!
 * - Part B (75.85–91.25s): "君が急に手をとって駆け出したから" — High-energy horizontal whip-pan
 *     into wide sunlit summer sky + speeding clouds + dynamic single-char burst (`駆 / け / 出 / し / た`)!
 */
export const S07SummerSchoolVerse: React.FC<S07SummerSchoolVerseProps> = ({ frame, fps }) => {
  const t = frame / fps;
  const lt = t - 60.9;
  const pulse = getBeatPulse(t, 0.22);

  const fadeIn = easeOutExpo(seg(t, 60.75, 61.55));
  const partBSplit = easeInOutQuart(seg(t, 75.25, 76.25));
  const outRainWipe = easeInOutQuart(seg(t, 90.45, 91.25));

  // Part A: Steady horizontal school hallway dolly + focal zoom (zero edge exposure!)
  const dollyA = easeOutCubic(seg(t, 60.9, 75.8));
  const bgAScale = logScale(1.12, 1.24, dollyA);
  const bgAX = 42 - 96 * dollyA;
  const bgAY = -18 * dollyA;

  const charAEnter = easeOutQuint(seg(t, 61.1, 62.5));
  const charAX = (1 - charAEnter) * 72 + 28 * dollyA;
  const charAScale = logScale(0.98, 1.06, dollyA);

  // Part B (75.85s – 91.25s): Energetic wide-sky tracking dash + bold 1.22x zoom
  const ltB = Math.max(0, t - 75.85);
  const dashB = easeOutCubic(seg(t, 75.85, 91.2));
  const charBEnter = easeOutExpo(seg(t, 75.85, 77.15));
  const skyBScale = logScale(1.08, 1.22, dashB);
  const skyBX = -115 * dashB;

  const activeLine =
    t < 67.92
      ? MV_LYRICS_FULL[5] // L06 晴れた夏の日の午後
      : t < 75.85
        ? MV_LYRICS_FULL[6] // L07 濡れた風が校舎に舞って
        : t < 83.28
          ? MV_LYRICS_FULL[7] // L08 君が急に手をとって駆け出したから
          : MV_LYRICS_FULL[8]; // L09 ほらね、そこでまた二人きり

  return (
    <AbsoluteFill style={{ backgroundColor: '#EDF4FC', overflow: 'hidden', opacity: fadeIn }}>
      {/* ==================== PART A: GALGAME 2.5D SUNLIT SCHOOL CORRIDOR (60.9–75.85s) ==================== */}
      {partBSplit < 0.999 && (
        <AbsoluteFill style={{ opacity: 1 - partBSplit }}>
          {/* Plane 0: Sunlit Summer School Corridor Background */}
          <Img
            src={staticFile(MV_ASSETS.summerSchoolWindow)}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: `translate3d(${bgAX.toFixed(1)}px, ${bgAY.toFixed(1)}px, 0) scale(${bgAScale.toFixed(4)})`,
            }}
          />

          {/* Soft warm afternoon glaze on bottom-left for razor-sharp lyric contrast */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(180deg, rgba(8,28,62,0.34) 0%, rgba(255,250,240,0) 20%, rgba(255,250,240,0) 64%, rgba(12,26,48,0.68) 100%)',
            }}
          />

          {/* Plane 1 (Z-Behind Hero): Continuous MorphEmblemSVG + Spatial Summer Kanji + Hanging Wind Chime */}
          <MorphEmblemSVG
            frame={frame}
            fps={fps}
            idSuffix="s07a"
            tone="dark"
            opacityScale={0.32}
            offsetX={bgAX * 0.45}
            fullMode={true}
          />
          <SpatialKanjiLayer
            lt={lt}
            camX={-45 * dollyA}
            camY={-16 * dollyA}
            glyphs={[
              { char: '夏', x: 350, y: 310, size: 220, depth: 0.6, delay: 0.2, variant: 'solid', color: 'rgba(255,255,255,0.28)', opacity: 0.3 },
              { char: '午', x: 520, y: 445, size: 145, depth: 0.82, delay: 0.45, variant: 'hollow', strokeColor: 'rgba(255,255,255,0.62)', opacity: 0.62 },
              { char: '後', x: 645, y: 525, size: 145, depth: 0.95, delay: 0.65, variant: 'hollow', strokeColor: 'rgba(255,255,255,0.52)', opacity: 0.52 },
              { char: '風', x: 865, y: 270, size: 190, depth: 0.72, delay: 7.1, variant: 'solid', color: 'rgba(255,255,255,0.26)', opacity: 0.28 },
            ]}
          />
          <GlassWindChime t={t} x={790 + bgAX * 0.65} y={84} opacity={0.92} />

          {/* Plane 2 (Hero): Poised protagonist bathed in warm sunlit hallway rim-light */}
          <div
            style={{
              position: 'absolute',
              right: 130,
              bottom: -26,
              height: 970,
              transform: `translate3d(${charAX.toFixed(1)}px, 0px, 0) scale(${charAScale.toFixed(4)})`,
              transformOrigin: 'bottom center',
              opacity: charAEnter,
              filter:
                'brightness(1.03) saturate(1.04) drop-shadow(-22px 16px 26px rgba(18, 40, 74, 0.28))',
            }}
          >
            <Img
              src={staticFile(MV_ASSETS.charWindowGaze)}
              style={{ height: '100%', width: 'auto', objectFit: 'contain' }}
            />
          </div>

          {/* Plane 3 (Foreground 1.4x Parallax): Fluttering Sheer White Curtain & Sunlit Dust Motes */}
          <CurtainBreeze t={t} camX={-55 * dollyA} opacity={0.78} />
          <KomorebiLeaves t={t} camX={-65 * dollyA} opacity={0.82} />
        </AbsoluteFill>
      )}

      {/* ==================== PART B: RUNNING HAND-IN-HAND SKY DASH (75.85–91.25s) ==================== */}
      {partBSplit > 0.001 && (
        <AbsoluteFill
          style={{
            clipPath: `polygon(${(122 - partBSplit * 155).toFixed(1)}% 0%, 100% 0%, 100% 100%, ${(155 - partBSplit * 155).toFixed(1)}% 100%)`,
          }}
        >
          {/* Plane 0: Wide Cover-Matched Deep Cobalt Summer Sky racing swiftly leftward */}
          <Img
            src={staticFile(MV_ASSETS.skyCoverWide)}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: `translate3d(${skyBX.toFixed(1)}px, ${(-28 * dashB).toFixed(1)}px, 0) scale(${skyBScale.toFixed(4)})`,
            }}
          />

          {/* Dynamic diagonal speedlight bands & architectural split grid */}
          <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            <polygon
              points="0,0 820,0 590,1080 0,1080"
              fill="rgba(246, 249, 255, 0.88)"
            />
            <line x1={820} y1={0} x2={590} y2={1080} stroke="#04479B" strokeWidth={2} />
            <line x1={844} y1={0} x2={614} y2={1080} stroke="rgba(255,255,255,0.72)" strokeWidth={1.2} />
            {/* Wind speed ribbons streaking cleanly across the deep sky right half */}
            {[210, 340, 520, 690, 820].map((y0, i) => {
              const sx = 640 + (((t * (420 + i * 70)) % 1400));
              return (
                <line
                  key={i}
                  x1={sx - 240}
                  y1={y0}
                  x2={sx}
                  y2={y0 - 28}
                  stroke="rgba(255,255,255,0.48)"
                  strokeWidth={1.6}
                  strokeLinecap="round"
                />
              );
            })}
          </svg>

          {/* Plane 1: Fast-drifting 2.5D Cumulus Clouds on the open sky right side */}
          <ParallaxCloudField
            t={ltB * 1.4}
            camX={-120 * dashB}
            camY={-36 * dashB}
            clouds={[
              { asset: 'cloudB', x: 1080, y: 740, scale: 0.95, depth: 0.8, opacity: 0.9 },
              { asset: 'cloudC', x: 1760, y: 280, scale: 0.82, depth: 0.6, opacity: 0.78 },
            ]}
          />

          {/* Plane 2 (Z-Behind Hero): Continuous MorphEmblemSVG + Scattered Kinetic Single Kanji */}
          <MorphEmblemSVG
            frame={frame}
            fps={fps}
            idSuffix="s07b"
            tone="dark"
            opacityScale={0.4}
            offsetX={-24 * dashB}
            fullMode={true}
          />
          <SpatialKanjiLayer
            lt={ltB}
            camX={-75 * dashB}
            camY={-18 * dashB}
            glyphs={[
              { char: '駆', x: 185, y: 240, size: 175, depth: 0.75, delay: 0.08, variant: 'solid', color: 'rgba(4,71,155,0.12)', opacity: 0.14 },
              { char: 'け', x: 355, y: 315, size: 120, depth: 0.95, delay: 0.22, variant: 'hollow', strokeColor: 'rgba(4,71,155,0.34)', opacity: 0.34 },
              { char: '出', x: 515, y: 245, size: 165, depth: 1.15, delay: 0.36, variant: 'solid', color: 'rgba(4,71,155,0.15)', opacity: 0.16 },
              { char: '二', x: 890, y: 280, size: 210, depth: 0.65, delay: 7.4, variant: 'hollow', strokeColor: 'rgba(255,255,255,0.46)', opacity: 0.48 },
              { char: '人', x: 1030, y: 410, size: 180, depth: 0.88, delay: 7.65, variant: 'solid', color: 'rgba(255,255,255,0.26)', opacity: 0.28 },
            ]}
          />

          {/* Butterflies strictly BEHIND hero cutout */}
          <MorphoButterflies
            t={t}
            count={10}
            seedOffset={14}
            pulse={pulse}
            theme="dark"
            avoidZones={[{ cx: 380, cy: 520, rx: 340, ry: 220, minOpacity: 0.12 }]}
            parallaxX={-55 * dashB}
            opacity={0.92}
          />

          {/* Plane 3 (Hero): Dynamic outstretched-hand cutout zooming smoothly in (1.0 -> 1.16x) */}
          <div
            style={{
              position: 'absolute',
              right: 88,
              bottom: -40,
              height: 980,
              transform: `translate3d(${((1 - charBEnter) * 110 - 24 * dashB).toFixed(1)}px, ${(-14 * dashB).toFixed(1)}px, 0) scale(${logScale(0.98, 1.15, dashB).toFixed(4)})`,
              transformOrigin: 'center bottom',
              opacity: charBEnter,
              filter: 'drop-shadow(-20px 18px 28px rgba(2, 30, 82, 0.34))',
            }}
          >
            <Img
              src={staticFile(MV_ASSETS.charRunningTurn)}
              style={{ height: '100%', width: 'auto', objectFit: 'contain' }}
            />
          </div>

          {/* Left Swiss Editorial Snapshot Inset (connecting hallway -> open sky!) */}
          <div
            style={{
              position: 'absolute',
              left: 108,
              top: 196,
              width: 390,
              padding: 10,
              backgroundColor: '#ffffff',
              border: '1px solid rgba(4,71,155,0.28)',
              boxShadow: '0 18px 44px rgba(4,52,124,0.12)',
              opacity: easeOutExpo(seg(ltB, 0.25, 1.3)),
              transform: `translateY(${((1 - easeOutExpo(seg(ltB, 0.25, 1.3))) * 26).toFixed(1)}px)`,
            }}
          >
            <div style={{ height: 185, overflow: 'hidden' }}>
              <Img
                src={staticFile(MV_ASSETS.summerSchoolWindow)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transform: `scale(${logScale(1.06, 1.18, dashB).toFixed(4)})`,
                }}
              />
            </div>
            <div
              style={{
                marginTop: 8,
                display: 'flex',
                justifyContent: 'space-between',
                fontFamily: '"JetBrains Mono", monospace',
                fontSize: 10.5,
                letterSpacing: '0.18em',
                color: '#04479B',
              }}
            >
              <span>MEM.03 // CORRIDOR DASH</span>
              <span>SUMMER WIND</span>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* Unified Kinetic Lyrics (adapts theme automatically between sunlit hallway dark scrim & Part B alabaster left!) */}
      <KineticLyrics
        line={activeLine}
        t={t}
        theme={partBSplit < 0.5 ? 'dark' : 'light'}
        layout={partBSplit < 0.5 ? 'bottom-left' : 'card-left-bottom'}
      />

      {/* Smooth Cool Mist Transition into Act 04 After-Rain Rainbow */}
      {outRainWipe > 0.001 && (
        <AbsoluteFill
          style={{
            background: 'linear-gradient(135deg, #0b4fa4 0%, #38bdf8 60%, #e0f2fe 100%)',
            opacity: outRainWipe,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
