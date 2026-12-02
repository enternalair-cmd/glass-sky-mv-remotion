import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { GlassPrisms } from '../components/GlassPrisms';
import { KineticLyrics } from '../components/KineticLyrics';
import { MorphEmblemSVG } from '../components/MorphEmblemLayer';
import { MorphoButterflies } from '../components/MorphoButterflies';
import { MV_LYRICS_PART1 } from '../data/mvLyrics';
import { getAudioEnergy, getBeatPulse } from '../lib/audio';
import {
  easeInOutQuart,
  easeOutCubic,
  easeOutExpo,
  easeOutQuint,
  logScale,
  seg,
} from '../lib/motion';

interface S02CallingHorizonProps {
  frame: number;
  fps: number;
}

/**
 * S02 Calling Horizon (21.92s – 30.10s):
 * "ほら見て、そら あの場所 呼んでるような"
 * Multi-Plane Horizontal Tracking Dolly across Swiss Editorial Split-Sky Architecture:
 * - Plane 0 (Back)  : Swiss drafting grid & hollow typography drifting steadily
 * - Plane 1 (Window): Windowed cloud parallax inside CROP.01 & FIG.02 cover-sky frames
 * - Plane 2 (Mid)   : Sky frames + TRUE Z-BEHIND MorphEmblemSVG + Z-behind prisms/butterflies
 * - Plane 3 (Hero)  : ImageMagick-refined poised portrait cleanly IN FRONT of all rings/butterflies!
 * - Plane 4 (Front) : Frosted editorial lyric, spectrum & cover-palette card floating on foreground plane
 */
export const S02CallingHorizon: React.FC<S02CallingHorizonProps> = ({ frame, fps }) => {
  const t = frame / fps;
  const lt = t - 21.92;
  const energy = getAudioEnergy(frame);
  const pulse = getBeatPulse(t, 0.2);

  // Purposeful easeOutExpo / easeOutQuint arrivals -> calm poised spatial tracking
  const frameReveal = easeOutExpo(seg(lt, 0.0, 1.15));
  const stripReveal = easeOutExpo(seg(lt, 0.14, 1.25));
  const charEnter = easeOutQuint(seg(lt, 0.08, 1.35));
  const cardEnter = easeOutExpo(seg(lt, 0.16, 1.25));

  // Unidirectional cinema tracking dolly (ZERO oscillation — genuine 5-plane spatial parallax!)
  const dolly = easeOutCubic(seg(lt, 0, 8.2));
  const gridShiftX = -10 * dolly;
  const bigTextX = 52 - dolly * 145;
  const skyCloudX = -54 * dolly;
  const skyCloudScale = logScale(1.06, 1.15, dolly);
  const skyFrameX = -16 * dolly;
  const charX = (1 - charEnter) * 76 + dolly * 22;
  const charY = -7 * dolly;
  const charScale = logScale(0.99, 1.044, dolly);
  const cardX = 12 * dolly;

  // Live 26-bar audio reactive spectrum inside the editorial card
  const spectrum = Array.from({ length: 26 }, (_, i) => {
    const band = i < 9 ? energy.low : i < 18 ? energy.mid : energy.high;
    const mod = 0.45 + 0.55 * Math.abs(Math.sin(t * 7.2 + i * 0.58));
    return Math.max(6, Math.min(54, 6 + band * mod * 46 + pulse * 9));
  });

  // Smooth deep-cobalt horizon curtain into S03 Water Mirror (29.45s – 30.25s)
  const waveOut = easeInOutQuart(seg(t, 29.45, 30.25));

  return (
    <AbsoluteFill style={{ backgroundColor: '#F5F6FA', overflow: 'hidden' }}>
      {/* Plane 0: Ambient wash & Swiss drafting grid drifting on deepest plane */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(125deg, #F7F8FB 0%, #EFF4FA 56%, #E4EEF9 100%)',
        }}
      />
      <svg
        width={1920}
        height={1080}
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translateX(${gridShiftX.toFixed(1)}px)`,
        }}
      >
        <defs>
          <pattern id="s02SwissGrid" width={40} height={40} patternUnits="userSpaceOnUse">
            <circle cx={20} cy={20} r={1.0} fill="rgba(4, 71, 155, 0.16)" />
          </pattern>
        </defs>
        <rect width={1960} height={1080} fill="url(#s02SwissGrid)" />

        <line x1={106} y1={84} x2={106} y2={1002} stroke="rgba(4, 71, 155, 0.12)" strokeWidth={1} />
        <line x1={880} y1={84} x2={880} y2={1002} stroke="rgba(4, 71, 155, 0.14)" strokeWidth={1} />
        <line x1={966} y1={84} x2={966} y2={1002} stroke="rgba(4, 71, 155, 0.16)" strokeWidth={1} />
        <line x1={1790} y1={84} x2={1790} y2={1002} stroke="rgba(4, 71, 155, 0.14)" strokeWidth={1} />
        <line x1={44} y1={206} x2={1876} y2={206} stroke="rgba(4, 71, 155, 0.1)" strokeWidth={1} />
        <line x1={44} y1={880} x2={1876} y2={880} stroke="rgba(4, 71, 155, 0.1)" strokeWidth={1} />
      </svg>

      {/* Oversized Swiss hollow typography */}
      <div
        style={{
          position: 'absolute',
          top: 102,
          left: 0,
          whiteSpace: 'nowrap',
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: 168,
          fontWeight: 700,
          letterSpacing: '0.09em',
          color: 'transparent',
          WebkitTextStroke: '1.2px rgba(4, 71, 155, 0.11)',
          transform: `translateX(${bigTextX.toFixed(1)}px)`,
          userSelect: 'none',
        }}
      >
        HARI NO SORA // 02
      </div>

      {/* Plane 1 & 2: Architectural Split-Sky Frames moving together as cohesive midground */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translateX(${skyFrameX.toFixed(1)}px)`,
        }}
      >
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          {/* Offset fine architectural shadow frame */}
          <rect
            x={984}
            y={132}
            width={816}
            height={822}
            fill="none"
            stroke="rgba(4, 71, 155, 0.28)"
            strokeWidth={1.2}
            opacity={frameReveal}
          />
          {[
            [966, 114],
            [1790, 114],
            [966, 942],
            [1790, 942],
          ].map(([x, y], idx) => (
            <g key={idx} stroke="#04479B" strokeWidth={1.3} opacity={0.7 * frameReveal}>
              <line x1={x - 7} y1={y} x2={x + 7} y2={y} />
              <line x1={x} y1={y - 7} x2={x} y2={y + 7} />
            </g>
          ))}
        </svg>

        {/* Authentic Literal Vertical Crop from Original Song Cover Art */}
        <div
          style={{
            position: 'absolute',
            left: 888,
            top: 196,
            width: 62,
            height: 590,
            overflow: 'hidden',
            border: '1px solid rgba(4, 71, 155, 0.42)',
            padding: 3,
            backgroundColor: '#FFFFFF',
            boxShadow: '0 14px 32px rgba(4, 52, 124, 0.16)',
            clipPath: `inset(${((1 - stripReveal) * 100).toFixed(1)}% 0% 0% 0%)`,
          }}
        >
          <Img
            src={staticFile('assets/gen/cover_sky_crop.png')}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center 30%',
              transform: `scale(${logScale(1.08, 1.0, dolly).toFixed(4)}) translateY(${(-12 * dolly).toFixed(1)}px)`,
            }}
          />
        </div>
        <div
          style={{
            position: 'absolute',
            left: 896,
            top: 800,
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 9.5,
            letterSpacing: '0.16em',
            color: 'rgba(4, 71, 155, 0.72)',
            lineHeight: 1.55,
            opacity: stripReveal,
          }}
        >
          <div style={{ fontWeight: 700 }}>CROP.01</div>
          <div>ORIG.SKY</div>
        </div>

        {/* Hero Cropped Cover-Matched Deep Cobalt Summer Sky Window (windowed cloud parallax!) */}
        <div
          style={{
            position: 'absolute',
            left: 966,
            top: 114,
            width: 824,
            height: 828,
            overflow: 'hidden',
            border: '1.5px solid rgba(4, 71, 155, 0.55)',
            boxShadow: '0 26px 64px rgba(3, 46, 114, 0.22)',
            clipPath: `inset(0% 0% ${((1 - frameReveal) * 100).toFixed(1)}% 0%)`,
          }}
        >
          <Img
            src={staticFile('assets/gen/bg_cover_sky_16x9.jpg')}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: '36% center',
              transform: `scale(${skyCloudScale.toFixed(4)}) translateX(${skyCloudX.toFixed(1)}px)`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              border: '1px solid rgba(255, 255, 255, 0.35)',
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              position: 'absolute',
              top: 18,
              left: 22,
              right: 22,
              display: 'flex',
              justifyContent: 'space-between',
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 11,
              letterSpacing: '0.2em',
              color: 'rgba(244, 249, 255, 0.88)',
              textShadow: '0 1px 6px rgba(2, 34, 88, 0.55)',
            }}
          >
            <span>FIG.02 // CUMULUS SKY FIELD</span>
            <span>COBALT #02449A · 16:9</span>
          </div>
        </div>
      </div>

      {/* TRUE Z-BEHIND LAYER: Continuous PPT-Morph Three-Rings Emblem + Prisms + Butterflies
          STRICTLY BEHIND the transparent PNG protagonist — ZERO lines or wings ever cross her face or coat! */}
      <MorphEmblemSVG
        frame={frame}
        fps={fps}
        idSuffix="s02"
        tone="dark"
        opacityScale={0.44}
        offsetX={skyFrameX}
      />
      <GlassPrisms
        t={t}
        count={8}
        theme="light"
        avoidZones={[{ cx: 482, cy: 440, rx: 370, ry: 220, minOpacity: 0.1 }]}
        parallaxX={-24 * dolly}
        opacity={0.46}
      />
      <MorphoButterflies
        t={t}
        count={9}
        seedOffset={3}
        pulse={pulse}
        theme="light"
        avoidZones={[{ cx: 482, cy: 440, rx: 360, ry: 220, minOpacity: 0.1 }]}
        parallaxX={-30 * dolly}
        opacity={0.86}
      />

      {/* Plane 3 (HERO FOREGROUND): ImageMagick-Refined Poised Cutout Portrait cleanly ON TOP of emblem & butterflies! */}
      <div
        style={{
          position: 'absolute',
          right: 118,
          bottom: -36,
          height: 985,
          transform: `translate3d(${charX.toFixed(1)}px, ${charY.toFixed(1)}px, 0) scale(${charScale.toFixed(4)})`,
          transformOrigin: 'bottom center',
          opacity: charEnter,
          filter: 'drop-shadow(-18px 20px 26px rgba(2, 32, 82, 0.28))',
        }}
      >
        <Img
          src={staticFile('assets/gen/char_serene_headphone_im.png')}
          style={{ height: '100%', width: 'auto', objectFit: 'contain' }}
        />
      </div>

      {/* Plane 4: Enriched Swiss Editorial Lyric, Palette Swatch & Live Spectrum Card (front glass plane!) */}
      <div
        style={{
          position: 'absolute',
          left: 106,
          top: 206,
          width: 752,
          padding: '38px 42px',
          backgroundColor: 'rgba(255, 255, 255, 0.91)',
          border: '1px solid rgba(4, 71, 155, 0.24)',
          boxShadow:
            '0 24px 60px rgba(4, 52, 124, 0.10), inset 4px 0 0 #04479B',
          transform: `translate3d(${cardX.toFixed(1)}px, ${((1 - cardEnter) * 30).toFixed(1)}px, 0)`,
          opacity: cardEnter,
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: 24,
            paddingBottom: 14,
            borderBottom: '1px solid rgba(4, 71, 155, 0.16)',
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 12,
            letterSpacing: '0.18em',
            color: 'rgba(18, 36, 62, 0.56)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <span style={{ width: 8, height: 8, borderRadius: '50%', backgroundColor: '#04479B' }} />
            <span style={{ width: 8, height: 8, borderRadius: '50%', border: '1px solid #04479B' }} />
            <span style={{ marginLeft: 6, color: '#04479B', fontWeight: 700 }}>
              PLAYBACK // SCENE 02
            </span>
          </div>
          <span>35°41&apos;N · 139°41&apos;E · SUMMER SKY</span>
        </div>

        <KineticLyrics line={MV_LYRICS_PART1[1]} t={t} theme="light" layout="card-left" />

        <div
          style={{
            marginTop: 30,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'space-between',
            height: 58,
            paddingTop: 12,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: 5, height: 54 }}>
            {spectrum.map((h, i) => (
              <div
                key={i}
                style={{
                  width: 7,
                  height: h,
                  borderRadius: 1.5,
                  background:
                    i % 4 === 0
                      ? '#04479B'
                      : 'linear-gradient(180deg, #2E80D5 0%, rgba(4,71,155,0.42) 100%)',
                }}
              />
            ))}
          </div>
          <div
            style={{
              fontFamily: '"JetBrains Mono", monospace',
              fontVariantNumeric: 'tabular-nums',
              fontSize: 12,
              letterSpacing: '0.18em',
              color: '#04479B',
              textAlign: 'right',
            }}
          >
            RESONANCE
            <div style={{ fontSize: 24, fontWeight: 700, color: '#0d2244' }}>
              {(energy.mid * 100).toFixed(0).padStart(2, '0')}%
            </div>
          </div>
        </div>
      </div>

      {/* Swiss Editorial Cover-Sky Color Swatch & Spec Footer Card */}
      <div
        style={{
          position: 'absolute',
          left: 106,
          top: 672,
          width: 752,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 20px',
          backgroundColor: 'rgba(255, 255, 255, 0.84)',
          border: '1px solid rgba(4, 71, 155, 0.2)',
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: 11,
          letterSpacing: '0.16em',
          color: 'rgba(16, 36, 68, 0.72)',
          opacity: easeOutQuint(seg(lt, 0.45, 1.55)),
          transform: `translate3d(${cardX.toFixed(1)}px, ${((1 - easeOutQuint(seg(lt, 0.45, 1.55))) * 16).toFixed(1)}px, 0)`,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ color: '#04479B', fontWeight: 700 }}>SKY PALETTE</span>
          {[
            { hex: '#02449A', border: 'none' },
            { hex: '#1E72CE', border: 'none' },
            { hex: '#8CA1C4', border: 'none' },
            { hex: '#FAF8F1', border: '1px solid rgba(4,71,155,0.28)' },
          ].map((sw) => (
            <span
              key={sw.hex}
              style={{
                display: 'inline-block',
                width: 24,
                height: 12,
                backgroundColor: sw.hex,
                border: sw.border,
              }}
            />
          ))}
        </div>
        <span>COVER REF · CUMULUS · 123.1 BPM</span>
      </div>

      {/* Layer 6: Smooth Deep-Cobalt Sky-to-Water Horizon Curtain into S03 */}
      {waveOut > 0.001 && (
        <AbsoluteFill
          style={{
            background:
              'linear-gradient(180deg, #04479B 0%, #2478D0 54%, #9BC9F2 62.5%, #0D3975 63.2%, #061A3C 100%)',
            opacity: waveOut,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
