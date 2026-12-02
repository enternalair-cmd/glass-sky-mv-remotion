import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { MorphEmblemSVG } from '../components/MorphEmblemLayer';
import { MorphoButterflies } from '../components/MorphoButterflies';
import { getBeatPulse } from '../lib/audio';
import {
  easeInOutQuart,
  easeOutCubic,
  easeOutExpo,
  logScale,
  seg,
} from '../lib/motion';

interface S05ChorusCodaProps {
  frame: number;
  fps: number;
}

/**
 * S05 Chorus Coda (44.00s – 48.00s):
 * Symmetric Wide Cinema Pull-Back + Opposing Gallery Panel Parallax (Alabaster Sky ↔ Cobalt Shatter Night),
 * with MorphEmblemSVG locked cleanly BEHIND the center title seal and masked softly over both portraits!
 */
export const S05ChorusCoda: React.FC<S05ChorusCodaProps> = ({ frame, fps }) => {
  const t = frame / fps;
  const lt = t - 44.0;
  const pulse = getBeatPulse(t, 0.22);

  const reveal = easeOutExpo(seg(lt, 0, 1.15));
  const pullBack = easeOutCubic(seg(lt, 0, 4.0));
  const fadeIn = easeInOutQuart(seg(t, 43.75, 44.35));
  const fadeOut = 1 - easeInOutQuart(seg(t, 46.75, 48.0));

  // Protect both diptych faces from rings and stray foreground butterflies
  const portraitClearance = [
    { cx: 565, cy: 365, rx: 225, ry: 290, coreVisibility: 0.05, minOpacity: 0.04 },
    { cx: 1385, cy: 365, rx: 245, ry: 290, coreVisibility: 0.05, minOpacity: 0.04 },
  ];

  return (
    <AbsoluteFill
      style={{
        backgroundColor: '#061124',
        overflow: 'hidden',
        opacity: fadeIn * fadeOut,
      }}
    >
      {/* Dual-World Diptych Gallery Panels with symmetric pull-back & opposing interior drift */}
      <div
        style={{
          position: 'absolute',
          inset: '124px 110px 146px 110px',
          display: 'flex',
          gap: 28,
          transform: `scale(${(logScale(0.95, 1.03, reveal) * logScale(1.0, 0.968, pullBack)).toFixed(4)})`,
        }}
      >
        {/* Left Panel: Alabaster Pavilion */}
        <div
          style={{
            flex: 1,
            position: 'relative',
            overflow: 'hidden',
            border: '1px solid rgba(125, 211, 252, 0.36)',
          }}
        >
          <Img
            src={staticFile('assets/gen/scene01_alabaster_sky.jpg')}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: '68% center',
              transform: `scale(${logScale(1.11, 1.02, pullBack).toFixed(4)}) translateX(${(16 * pullBack).toFixed(1)}px)`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, rgba(6,17,36,0.12) 0%, rgba(6,17,36,0.6) 100%)',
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
              color: 'rgba(224, 242, 254, 0.84)',
            }}
          >
            WORLD A // ALABASTER PAVILION
          </div>
        </div>

        {/* Right Panel: Deep Cobalt Shatter World */}
        <div
          style={{
            flex: 1,
            position: 'relative',
            overflow: 'hidden',
            border: '1px solid rgba(125, 211, 252, 0.36)',
          }}
        >
          <Img
            src={staticFile('assets/gen/scene02_cobalt_shatter.jpg')}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: '50% center',
              transform: `scale(${logScale(1.11, 1.02, pullBack).toFixed(4)}) translateX(${(-16 * pullBack).toFixed(1)}px)`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'linear-gradient(180deg, rgba(6,17,36,0.12) 0%, rgba(6,17,36,0.6) 100%)',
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
              color: 'rgba(224, 242, 254, 0.84)',
            }}
          >
            WORLD B // CERULEAN SHATTER
          </div>
        </div>
      </div>

      {/* Continuous PPT-Morph Emblem locked symmetrically BEHIND center seal & masked clear of both faces */}
      <MorphEmblemSVG
        frame={frame}
        fps={fps}
        idSuffix="s05"
        tone="dark"
        opacityScale={0.56}
        maskZones={portraitClearance}
      />

      <MorphoButterflies
        t={t}
        count={10}
        seedOffset={7}
        pulse={pulse}
        theme="dark"
        avoidCenterTitle={true}
        avoidZones={portraitClearance}
        opacity={0.82}
      />

      {/* Center Lock-In Title Card (unobstructed above rings & butterflies) */}
      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            padding: '28px 54px',
            backgroundColor: 'rgba(6, 17, 36, 0.86)',
            border: '1px solid rgba(125, 211, 252, 0.52)',
            textAlign: 'center',
            boxShadow: '0 22px 64px rgba(0, 0, 0, 0.58)',
            transform: `translateY(${((1 - reveal) * 20).toFixed(1)}px)`,
          }}
        >
          <div
            style={{
              fontFamily: '"Yu Mincho", "Noto Serif SC", serif',
              fontSize: 64,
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
              marginTop: 12,
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 14,
              letterSpacing: '0.28em',
              color: '#7dd3fc',
            }}
          >
            PART I · V3 CINEMA CUT · 00:00 — 00:48 · ヰ世界情緒
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
