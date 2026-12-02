import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { KineticLyrics } from '../components/KineticLyrics';
import { MorphEmblemSVG } from '../components/MorphEmblemLayer';
import { MorphoButterflies } from '../components/MorphoButterflies';
import { ParallaxCloudField } from '../components/ParallaxCloudField';
import { CoverWallTypography, SpatialKanjiLayer } from '../components/SpatialKanjiLayer';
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

interface S06InterludeCoverSkyProps {
  frame: number;
  fps: number;
}

/**
 * ACT 02 — S06 Interlude I: Cover-Art Homage Sky Dive & Giant Calligraphy Wall (43.95s – 60.90s)
 * Features:
 * - Bold 360px vertical sky-dive pan through 3 independent chroma-keyed cumulus cloud layers!
 * - Original album-cover vertical repeating "玻璃の空" Mincho wall parting gracefully at 51.9s ("I'll be with you")
 * - Architectural sky-specimen polaroid frames gliding in opposing 2.5D depth parallax
 */
export const S06InterludeCoverSky: React.FC<S06InterludeCoverSkyProps> = ({ frame, fps }) => {
  const t = frame / fps;
  const lt = t - 44.0;
  const pulse = getBeatPulse(t, 0.22);

  const fadeIn = easeInOutQuart(seg(t, 43.75, 44.45));
  const outWipe = easeInOutQuart(seg(t, 60.15, 60.95));

  // Bold 360px vertical sky-dive camera: starts high in ultramarine zenith, dives through cumulus layers toward summer school!
  const dive = easeOutCubic(seg(lt, 0, 16.9));
  const bgScale = logScale(1.36, 1.18, dive);
  const bgY = 148 - 260 * dive; // Stays 100% safely inside 1.18x+ scaled canvas — ZERO edge clipping!
  const bgX = -38 * dive;

  // Cover calligraphy wall parts cleanly right around the 51.9s vocal echo "I'll be with you"
  const splitProgress = easeInOutQuart(seg(t, 50.8, 54.6));
  const frameIn = easeOutExpo(seg(lt, 1.2, 2.5));

  // L05 ("I'll be with you")
  const whisperLine = MV_LYRICS_FULL[4];

  return (
    <AbsoluteFill style={{ backgroundColor: '#043C88', overflow: 'hidden', opacity: fadeIn }}>
      {/* Plane 0: Full-bleed Cover-Matched Deep Cobalt Summer Sky diving dramatically downward */}
      <Img
        src={staticFile(MV_ASSETS.skyCoverWide)}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `translate3d(${bgX.toFixed(1)}px, ${bgY.toFixed(1)}px, 0) scale(${bgScale.toFixed(4)})`,
        }}
      />

      {/* Subtle top HUD readability glaze */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(2,28,78,0.44) 0%, rgba(2,44,112,0) 24%, rgba(2,44,112,0) 78%, rgba(2,24,68,0.45) 100%)',
        }}
      />

      {/* Plane 1: Far & Mid-Depth Independent 2.5D Cumulus Clouds sweeping upward as camera dives! */}
      <ParallaxCloudField
        t={lt}
        camX={-48 * dive}
        camY={180 - 440 * dive}
        clouds={[
          { asset: 'cloudB', x: 340, y: 260, scale: 1.08, depth: 0.65, opacity: 0.88 },
          { asset: 'cloudA', x: 1620, y: 420, scale: 1.16, depth: 0.85, opacity: 0.9, flipX: true },
          { asset: 'cloudC', x: 820, y: 840, scale: 1.32, depth: 1.15, opacity: 0.94 },
        ]}
      />

      {/* Plane 2: Continuous PPT-Morph Three-Rings Emblem gliding smoothly to left-center sky */}
      <MorphEmblemSVG
        frame={frame}
        fps={fps}
        idSuffix="s06"
        tone="dark"
        opacityScale={0.56}
        offsetY={60 - 110 * dive}
        fullMode={true}
      />

      {/* Plane 2.5: Original Album Cover Repeating Vertical "玻璃の空" Calligraphy Wall */}
      <CoverWallTypography
        lt={lt}
        camX={-30 * dive}
        camY={85 - 190 * dive}
        splitProgress={splitProgress}
        opacity={0.94}
      />

      {/* Plane 3: Floating Architectural Specimen Frame (Left Side — Cover Crop + Quiet Sky Telemetry) */}
      <div
        style={{
          position: 'absolute',
          left: 118,
          top: 230,
          width: 470,
          padding: 16,
          backgroundColor: 'rgba(255, 255, 255, 0.90)',
          border: '1px solid rgba(4, 71, 155, 0.32)',
          boxShadow: '0 26px 64px rgba(2, 30, 82, 0.34)',
          transform: `translate3d(${(22 * dive).toFixed(1)}px, ${(60 - 130 * dive + (1 - frameIn) * 44).toFixed(1)}px, 0)`,
          opacity: frameIn * (1 - easeInOutQuart(seg(t, 50.2, 51.8))),
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 11,
            letterSpacing: '0.2em',
            color: '#04479B',
            marginBottom: 10,
          }}
        >
          <span style={{ fontWeight: 700 }}>INTERLUDE I // SKY DIVE</span>
          <span>ALT DESCENDING</span>
        </div>
        <div style={{ display: 'flex', gap: 12, height: 240 }}>
          <div style={{ width: 92, overflow: 'hidden', border: '1px solid rgba(4,71,155,0.28)' }}>
            <Img
              src={staticFile(MV_ASSETS.coverSkyCrop)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                transform: `scale(${logScale(1.12, 1.0, dive).toFixed(4)})`,
              }}
            />
          </div>
          <div
            style={{
              flex: 1,
              overflow: 'hidden',
              border: '1px solid rgba(4,71,155,0.28)',
              position: 'relative',
              backgroundColor: '#082c64',
            }}
          >
            <Img
              src={staticFile(MV_ASSETS.pavilionAlabaster)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: '68% 28%',
                transform: `scale(${logScale(1.04, 1.18, dive).toFixed(4)})`,
              }}
            />
          </div>
        </div>
        <div
          style={{
            marginTop: 12,
            display: 'flex',
            justifyContent: 'space-between',
            fontFamily: '"Noto Serif SC", serif',
            fontSize: 16,
            color: '#10203a',
            letterSpacing: '0.14em',
          }}
        >
          <span>穿越入道云的夏日午后</span>
          <span style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 11, color: '#04479B' }}>
            00:44 — 01:01
          </span>
        </div>
      </div>

      {/* Plane 3.5: Dramatic "I'LL BE WITH YOU" English Spatial Typography Echo (51.5s – 57.5s) */}
      {t >= 51.2 && t <= 58.5 && (
        <SpatialKanjiLayer
          lt={t - 51.4}
          camX={36 * dive}
          camY={-55 * dive}
          opacity={1 - easeInOutQuart(seg(t, 56.2, 58.2))}
          glyphs={[
            { char: "I'LL BE", x: 860, y: 405, size: 84, depth: 0.9, delay: 0.05, variant: 'mono', color: '#ffffff', opacity: 0.94 },
            { char: 'WITH YOU', x: 1020, y: 520, size: 98, depth: 1.15, delay: 0.28, variant: 'hollow', strokeColor: '#e0f2fe', opacity: 0.88 },
            { char: '空', x: 520, y: 460, size: 190, depth: 0.65, delay: 0.15, variant: 'solid', color: 'rgba(255,255,255,0.22)', opacity: 0.24 },
          ]}
        />
      )}

      {/* Subtle bilingual echo line for 51.92s whisper */}
      {t >= 51.5 && t <= 56.2 && (
        <KineticLyrics line={whisperLine} t={t} theme="dark" layout="bottom-left" />
      )}

      {/* Plane 4 (Foreground Passing Cloud & Butterflies at fast 1.55x depth parallax!) */}
      <ParallaxCloudField
        t={lt}
        camX={-90 * dive}
        camY={320 - 760 * dive}
        clouds={[
          { asset: 'cloudA', x: 1580, y: 1020, scale: 1.55, depth: 1.55, opacity: 0.56, blurPx: 4 },
        ]}
      />
      <MorphoButterflies
        t={t}
        count={12}
        seedOffset={12}
        pulse={pulse}
        theme="dark"
        parallaxX={-40 * dive}
        parallaxY={120 - 320 * dive}
        opacity={0.92}
      />

      {/* Luminous Sunlit White-Glass Wipe diving into Act 03 Sunlit School Corridor */}
      {outWipe > 0.001 && (
        <AbsoluteFill
          style={{
            background: 'linear-gradient(180deg, #ffffff 0%, #e8f4ff 100%)',
            opacity: outWipe,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
