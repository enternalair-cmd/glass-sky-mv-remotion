import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { KineticLyrics } from '../components/KineticLyrics';
import { MorphEmblemSVG } from '../components/MorphEmblemLayer';
import { MorphoButterflies } from '../components/MorphoButterflies';
import { SpatialKanjiLayer } from '../components/SpatialKanjiLayer';
import { MV_ASSETS } from '../data/assets';
import { MV_LYRICS_FULL } from '../data/fullMvLyrics';
import { getBeatPulse } from '../lib/audio';
import {
  easeInOutQuart,
  easeOutCubic,
  easeOutExpo,
  logScale,
  seg,
} from '../lib/motion';

interface S12EpilogueGlassMemoryProps {
  frame: number;
  fps: number;
}

/**
 * ACT 08 — S12 Epilogue Monologue & Full-Circle Finale (213.80s – 260.40s)
 * - 213.8–245.8s: Returns full-circle to Warm Alabaster Porcelain editorial space!
 *   Floating glass memory windows (Cover Sky, Water Mirror, School Corridor, Rainbow, Sunset)
 *   drift gently along the outer margins while the spoken Japanese epilogue unfolds cleanly,
 *   including a delicate cerulean thread measuring "小指の先程の二人の距離" (a pinky-tip's distance)!
 * - 245.8–260.4s: Full-Circle Dual-World Diptych (Alabaster Pavilion ↔ Cover-Matched Summer Sky)
 *   locking symmetrically behind the MorphEmblem & final "玻璃の空 · FIN" seal → dissolves to pure light!
 */
export const S12EpilogueGlassMemory: React.FC<S12EpilogueGlassMemoryProps> = ({ frame, fps }) => {
  const t = frame / fps;
  const lt = t - 214.0;
  const pulse = getBeatPulse(t, 0.25);

  const fadeIn = easeInOutQuart(seg(t, 213.8, 215.2));
  const epilogueDrift = easeOutCubic(seg(t, 214.0, 246.0));
  const threadDraw = easeOutExpo(seg(t, 224.2, 228.8));
  const threadFade = 1 - easeInOutQuart(seg(t, 233.2, 234.8));

  const finaleBlend = easeInOutQuart(seg(t, 245.4, 247.0));
  const finalePull = easeOutCubic(seg(t, 246.0, 260.0));
  const endWhiteFade = easeInOutQuart(seg(t, 257.2, 260.2));

  const activeLine =
    t < 224.0
      ? MV_LYRICS_FULL[25] // L26 「あなたと見たあの空 玻璃ごしの記憶の向こう」
      : t < 233.8
        ? MV_LYRICS_FULL[26] // L27 「小指の先程の二人の距離と、あの時感じた鼓動・ニオイ・」
        : t < 239.8
          ? MV_LYRICS_FULL[27] // L28 「届いたのに届いていないような そんな思い」
          : MV_LYRICS_FULL[28]; // L29 「今でも… 覚えていますか？」

  const memoryCards = [
    { src: MV_ASSETS.coverSkyCrop, x: 114, y: 175, w: 114, h: 270, depth: 0.7, tag: 'REF // COVER', pos: 'center center' },
    { src: MV_ASSETS.quietClassroomBg, x: 258, y: 155, w: 225, h: 136, depth: 0.9, tag: '05 // SHADOWS', pos: 'center center' },
    { src: MV_ASSETS.waterMirrorHorizon, x: 1470, y: 155, w: 245, h: 145, depth: 0.85, tag: '02 // MIRROR', pos: 'center center' },
    { src: MV_ASSETS.sunsetHeroArt, x: 1620, y: 375, w: 185, h: 235, depth: 1.05, tag: '06 // SUNSET', pos: '72% center' },
    { src: MV_ASSETS.afterRainRainbow, x: 114, y: 505, w: 215, h: 126, depth: 1.0, tag: '04 // RAINBOW', pos: 'center center' },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: '#F6F5F0', overflow: 'hidden', opacity: fadeIn }}>
      {/* ==================== PART A: ALABASTER GLASS MONOLOGUE SPACE (214.0–246.5s) ==================== */}
      {finaleBlend < 0.999 && (
        <AbsoluteFill style={{ opacity: 1 - finaleBlend }}>
          {/* Subtle dot grid & diagonal cover-sky veil echoing 00:00 opening full-circle! */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              clipPath: 'polygon(64% 0%, 92% 0%, 58% 100%, 30% 100%)',
              opacity: 0.16,
            }}
          >
            <Img
              src={staticFile(MV_ASSETS.skyCoverWide)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: `scale(${logScale(1.08, 1.0, epilogueDrift).toFixed(4)})`,
              }}
            />
          </div>
          <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
            <defs>
              <pattern id="epilogueDots" width={36} height={36} patternUnits="userSpaceOnUse">
                <circle cx={18} cy={18} r={1.05} fill="rgba(4, 71, 155, 0.14)" />
              </pattern>
            </defs>
            <rect width={1920} height={1080} fill="url(#epilogueDots)" />
            <line x1={1229} y1={0} x2={576} y2={1080} stroke="rgba(4, 71, 155, 0.22)" strokeWidth={1.1} />

            {/* Delicate Cerulean Thread illustrating "小指の先程の二人の距離" (224.2–234.8s) */}
            {t >= 224.0 && t <= 235.0 && (
              <g opacity={threadFade}>
                <line
                  x1={560}
                  y1={430}
                  x2={560 + 800 * threadDraw}
                  y2={430}
                  stroke="#1462bd"
                  strokeWidth={1.6}
                />
                <circle cx={560} cy={430} r={5} fill="#1462bd" />
                <circle cx={1360} cy={430} r={5} fill="none" stroke="#1462bd" strokeWidth={1.8} opacity={threadDraw} />
                <text
                  x={960}
                  y={412}
                  textAnchor="middle"
                  fill="rgba(4,71,155,0.72)"
                  fontSize={12}
                  fontFamily='"JetBrains Mono", monospace'
                  letterSpacing="0.26em"
                  opacity={threadDraw}
                >
                  DISTANCE · 1.2 CM // PINKY-TIP MEMORY
                </text>
              </g>
            )}
          </svg>

          {/* Outer-Margin Floating Photographic Memory Cards (leaving center breathing corridor 100% open!) */}
          {memoryCards.map((c, idx) => {
            const cIn = easeOutExpo(seg(lt, 0.6 + idx * 0.28, 2.0 + idx * 0.28));
            const dy = -26 * epilogueDrift * c.depth;
            return (
              <div
                key={c.tag}
                style={{
                  position: 'absolute',
                  left: c.x,
                  top: c.y + dy + (1 - cIn) * 32,
                  width: c.w,
                  padding: 6,
                  backgroundColor: 'rgba(255,255,255,0.88)',
                  border: '1px solid rgba(4,71,155,0.26)',
                  boxShadow: '0 14px 36px rgba(4,44,108,0.1)',
                  opacity: cIn * 0.88,
                }}
              >
                <div style={{ width: '100%', height: c.h, overflow: 'hidden' }}>
                  <Img
                    src={staticFile(c.src)}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: c.pos }}
                  />
                </div>
                <div
                  style={{
                    marginTop: 5,
                    fontFamily: '"JetBrains Mono", monospace',
                    fontSize: 9,
                    letterSpacing: '0.16em',
                    color: 'rgba(4,71,155,0.72)',
                  }}
                >
                  {c.tag}
                </div>
              </div>
            );
          })}

          {/* Faint Architectural Watermark Kanji (`玻 / 璃 / の / 空`) in Center Backdrop */}
          <SpatialKanjiLayer
            lt={lt}
            camY={-24 * epilogueDrift}
            glyphs={[
              { char: '玻', x: 750, y: 310, size: 170, depth: 0.6, delay: 0.3, variant: 'hollow', strokeColor: 'rgba(4,71,155,0.14)', opacity: 0.16 },
              { char: '璃', x: 1170, y: 310, size: 170, depth: 0.6, delay: 0.55, variant: 'hollow', strokeColor: 'rgba(4,71,155,0.14)', opacity: 0.16 },
            ]}
          />

          <MorphEmblemSVG
            frame={frame}
            fps={fps}
            idSuffix="s12a"
            tone="light"
            opacityScale={0.52}
            fullMode={true}
          />

          <MorphoButterflies
            t={t}
            count={8}
            seedOffset={31}
            pulse={pulse}
            theme="light"
            avoidCenterTitle={true}
            opacity={0.78}
          />

          {/* Centered Japanese Cinema Monologue Typography */}
          {t >= 216.6 && t <= 246.5 && (
            <KineticLyrics line={activeLine} t={t} theme="light" layout="cinema-center" />
          )}
        </AbsoluteFill>
      )}

      {/* ==================== PART B: FULL-CIRCLE GRAND FINALE DIPTYCH (245.4–260.4s) ==================== */}
      {finaleBlend > 0.001 && (
        <AbsoluteFill style={{ backgroundColor: '#061124', opacity: finaleBlend }}>
          <div
            style={{
              position: 'absolute',
              inset: '124px 110px 146px 110px',
              display: 'flex',
              gap: 28,
              transform: `scale(${logScale(1.04, 0.99, finalePull).toFixed(4)})`,
            }}
          >
            {/* Left World: Alabaster Pavilion (where the journey began at 00:00) */}
            <div
              style={{
                flex: 1,
                position: 'relative',
                overflow: 'hidden',
                border: '1px solid rgba(186, 230, 253, 0.4)',
              }}
            >
              <Img
                src={staticFile(MV_ASSETS.pavilionAlabaster)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  objectPosition: '68% center',
                  transform: `scale(${logScale(1.12, 1.02, finalePull).toFixed(4)}) translateX(${(18 * finalePull).toFixed(1)}px)`,
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(180deg, rgba(6,17,36,0.12) 0%, rgba(6,17,36,0.62) 100%)',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  left: 24,
                  bottom: 20,
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 12,
                  letterSpacing: '0.24em',
                  color: 'rgba(224, 242, 254, 0.86)',
                }}
              >
                00:00 // ALABASTER PAVILION
              </div>
            </div>

            {/* Right World: Pure Cover-Matched Deep Cobalt Summer Sky (eternal glass sky!) */}
            <div
              style={{
                flex: 1,
                position: 'relative',
                overflow: 'hidden',
                border: '1px solid rgba(186, 230, 253, 0.4)',
              }}
            >
              <Img
                src={staticFile(MV_ASSETS.waterMirrorHorizon)}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transform: `scale(${logScale(1.12, 1.02, finalePull).toFixed(4)}) translateX(${(-18 * finalePull).toFixed(1)}px)`,
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(180deg, rgba(6,17,36,0.14) 0%, rgba(6,17,36,0.62) 100%)',
                }}
              />
              <div
                style={{
                  position: 'absolute',
                  right: 24,
                  bottom: 20,
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 12,
                  letterSpacing: '0.24em',
                  color: 'rgba(224, 242, 254, 0.86)',
                }}
              >
                04:20 // ETERNAL GLASS SKY
              </div>
            </div>
          </div>

          <MorphEmblemSVG
            frame={frame}
            fps={fps}
            idSuffix="s12b"
            tone="dark"
            opacityScale={0.56}
            maskZones={[{ cx: 565, cy: 365, rx: 225, ry: 290, coreVisibility: 0.05 }]}
            fullMode={true}
          />
          <MorphoButterflies
            t={t}
            count={10}
            seedOffset={35}
            pulse={pulse}
            theme="dark"
            avoidCenterTitle={true}
            avoidZones={[{ cx: 565, cy: 365, rx: 225, ry: 290, minOpacity: 0.04 }]}
            opacity={0.82}
          />

          {/* Final Center Lock-In Credit Seal */}
          <AbsoluteFill
            style={{
              justifyContent: 'center',
              alignItems: 'center',
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                padding: '32px 62px',
                backgroundColor: 'rgba(6, 17, 36, 0.88)',
                border: '1px solid rgba(186, 230, 253, 0.54)',
                textAlign: 'center',
                boxShadow: '0 24px 68px rgba(0, 0, 0, 0.62)',
              }}
            >
              <div
                style={{
                  fontFamily: '"Yu Mincho", "Noto Serif SC", serif',
                  fontSize: 70,
                  fontWeight: 700,
                  letterSpacing: '0.32em',
                  paddingLeft: '0.32em',
                  color: '#f8fafc',
                }}
              >
                玻璃の空
              </div>
              <div
                style={{
                  marginTop: 14,
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 14,
                  letterSpacing: '0.28em',
                  color: '#7dd3fc',
                }}
              >
                HARI NO SORA · FULL MOTION MV · STARRING ヰ世界情緒
              </div>
              <div
                style={{
                  marginTop: 10,
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 11.5,
                  letterSpacing: '0.3em',
                  color: 'rgba(224, 242, 254, 0.62)',
                }}
              >
                00:00 — 04:20 · FIN
              </div>
            </div>
          </AbsoluteFill>
        </AbsoluteFill>
      )}

      {/* Serene Alabaster White Finale Dissolve synced to final audio tail (257.2–260.2s) */}
      {endWhiteFade > 0.001 && (
        <AbsoluteFill style={{ backgroundColor: '#F6F5F0', opacity: endWhiteFade }} />
      )}
    </AbsoluteFill>
  );
};
