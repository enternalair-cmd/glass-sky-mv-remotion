import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { KineticLyrics } from '../components/KineticLyrics';
import { MorphEmblemSVG } from '../components/MorphEmblemLayer';
import { MorphoButterflies } from '../components/MorphoButterflies';
import { ParallaxCloudField } from '../components/ParallaxCloudField';
import { SpatialKanjiLayer } from '../components/SpatialKanjiLayer';
import { MV_ASSETS } from '../data/assets';
import { MV_LYRICS_PART1 } from '../data/mvLyrics';
import { SONG_BEATS, getBeatPulse } from '../lib/audio';
import {
  easeInOutQuart,
  easeOutCubic,
  easeOutQuint,
  logScale,
  seg,
} from '../lib/motion';

interface S03WaterRipplesProps {
  frame: number;
  fps: number;
  fullMode?: boolean;
}

/**
 * S03 Water Mirror (30.10s – 36.82s) — FULL 2.5D MULTI-LAYER UPGRADE:
 * "ゆうらりゆれて 水面ひろがるように"
 * Replaced the simple flat blue water block with:
 * - True painted shallow crystal-water sky-mirror illustration (`bg_water_mirror_horizon.jpg`)
 *   featuring submerged sunlight caustics, rippled cloud reflections & sparkling horizon!
 * - Independent floating 2.5D cumulus cloud sprites (`cloud_a.png`, `cloud_c.png`)
 * - Bold, un-clipped vertical sky-to-water crane sweep (110px tilt + 1.15x depth zoom)
 * - Scattered spatial single-character kanji art (`水 / 面 / 揺`) behind the protagonist
 * - Flattened 3D PPT-Morph emblem locked directly onto shimmering beat-triggered water ripples!
 */
export const S03WaterRipples: React.FC<S03WaterRipplesProps> = ({
  frame,
  fps,
  fullMode = false,
}) => {
  const t = frame / fps;
  const lt = t - 30.1;
  const pulse = getBeatPulse(t, 0.24);
  const fadeIn = easeOutCubic(seg(t, 30.0, 30.65));

  // Bold vertical crane camera descending smoothly from sky toward the glowing water mirror!
  const enter = easeOutQuint(seg(lt, 0, 1.2));
  const crane = easeOutCubic(seg(lt, 0, 6.8));

  // Dynamic horizon rises gracefully from y=690 -> y=608 as camera tilts down toward the water caustics
  const HORIZON_Y = 688 - 82 * crane;
  const bgScale = logScale(1.16, 1.28, crane); // Oversized >= 1.16x guarantees ZERO edge clipping during vertical sweep!
  const bgX = -42 * crane;
  const bgY = 58 - 108 * crane; // Matches HORIZON_Y movement smoothly

  const charScale = logScale(0.98, 1.075, crane);
  const charX = 24 * crane;
  const charY = (1 - enter) * 30 - 54 * crane;

  const activeRipples = SONG_BEATS.filter((bt) => bt >= 28.8 && bt <= t && t - bt <= 3.8);
  const swarmProgress = seg(t, 35.95, 36.98);

  return (
    <AbsoluteFill style={{ backgroundColor: '#061A3B', overflow: 'hidden', opacity: fadeIn }}>
      {/* Plane 0: Full Painted Shallow Crystal-Water Sky-Mirror Horizon (submerged caustics + reflections!) */}
      <Img
        src={staticFile(MV_ASSETS.waterMirrorHorizon)}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center 52%',
          transform: `translate3d(${bgX.toFixed(1)}px, ${bgY.toFixed(1)}px, 0) scale(${bgScale.toFixed(4)})`,
        }}
      />

      {/* Delicate top readability gradient so dark-theme white HUD pops over bright clouds */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(2,24,68,0.48) 0%, rgba(2,34,88,0.06) 20%, rgba(2,34,88,0) 68%, rgba(3,18,46,0.42) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Plane 1: Independent 2.5D Floating Cumulus Clouds drifting above horizon (clipped cleanly above water!) */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          height: Math.max(0, HORIZON_Y),
          overflow: 'hidden',
          pointerEvents: 'none',
        }}
      >
        <ParallaxCloudField
          t={lt}
          camX={-58 * crane}
          camY={-48 * crane}
          clouds={[
            { asset: 'cloudA', x: 260, y: 310, scale: 0.92, depth: 0.72, opacity: 0.84 },
            { asset: 'cloudC', x: 1460, y: 420, scale: 0.72, depth: 0.55, opacity: 0.68, flipX: true },
          ]}
        />
      </div>

      {/* Plane 1.5: Spatial Single-Character Art Typography (`水 / 面 / 揺`) floating behind protagonist */}
      <SpatialKanjiLayer
        lt={lt}
        camX={-36 * crane}
        camY={-68 * crane}
        glyphs={[
          { char: '水', x: 1085, y: 300, size: 220, depth: 0.62, delay: 0.15, variant: 'hollow', strokeColor: 'rgba(224,244,255,0.42)', opacity: 0.44 },
          { char: '面', x: 1215, y: 465, size: 175, depth: 0.85, delay: 0.35, variant: 'solid', color: 'rgba(244,250,255,0.22)', opacity: 0.24 },
          { char: 'MIRROR', x: 1080, y: 545, size: 16, depth: 1.05, delay: 0.5, variant: 'mono', color: 'rgba(224,244,255,0.72)', opacity: 0.72 },
        ]}
      />

      {/* Plane 2: True Downward Shimmering Reflection of Protagonist clipped cleanly below dynamic HORIZON_Y */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: HORIZON_Y,
          bottom: 0,
          overflow: 'hidden',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 335,
            top: -18,
            height: 620,
            transform: `translate3d(${charX.toFixed(1)}px, ${(-charY * 0.35).toFixed(1)}px, 0) scaleY(-1) scale(${charScale.toFixed(4)})`,
            transformOrigin: 'center center',
            opacity: 0.48 * enter,
            filter: 'blur(2.4px) saturate(1.12) brightness(0.92)',
            WebkitMaskImage:
              'linear-gradient(180deg, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.34) 55%, rgba(0,0,0,0) 100%)',
            maskImage:
              'linear-gradient(180deg, rgba(0,0,0,0.88) 0%, rgba(0,0,0,0.34) 55%, rgba(0,0,0,0) 100%)',
          }}
        >
          <Img
            src={staticFile(MV_ASSETS.charSerene)}
            style={{ height: '100%', width: 'auto', objectFit: 'contain' }}
          />
        </div>
      </div>

      {/* Sharp anime Morpho butterflies gliding BEHIND protagonist & BEHIND lyric card! */}
      <MorphoButterflies
        t={t}
        count={10}
        seedOffset={4}
        pulse={pulse}
        theme="dark"
        parallaxX={-30 * crane}
        parallaxY={-42 * crane}
        opacity={0.92}
      />

      {/* Plane 3: Main Poised Protagonist standing cleanly on the Sky-Mirror horizon */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          height: Math.max(0, HORIZON_Y + 2),
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 335,
            top: 94,
            height: 684,
            transform: `translate3d(${charX.toFixed(1)}px, ${charY.toFixed(1)}px, 0) scale(${charScale.toFixed(4)})`,
            transformOrigin: 'bottom center',
            opacity: enter,
            filter: 'drop-shadow(0 12px 26px rgba(6, 32, 82, 0.24))',
          }}
        >
          <Img
            src={staticFile(MV_ASSETS.charSerene)}
            style={{ height: '100%', width: 'auto', objectFit: 'contain' }}
          />
        </div>
      </div>

      {/* Flattened 3D PPT-Morph Ring locked seamlessly onto the shimmering water mirror plane! */}
      <MorphEmblemSVG
        frame={frame}
        fps={fps}
        idSuffix="s03"
        tone="dark"
        opacityScale={0.8}
        offsetX={charX * 0.45}
        offsetY={HORIZON_Y - 676}
        fullMode={fullMode}
      />

      {/* Glowing Horizon Line + Beat-Triggered Concentric Water Ripples + Luminous Caustic Glints */}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <defs>
          <linearGradient id="horizonGlowV3" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="rgba(255,255,255,0)" />
            <stop offset="50%" stopColor="rgba(255,255,255,0.92)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0)" />
          </linearGradient>
        </defs>

        <line
          x1={56}
          y1={HORIZON_Y}
          x2={1864}
          y2={HORIZON_Y}
          stroke="url(#horizonGlowV3)"
          strokeWidth={2.2}
        />

        {activeRipples.map((bt, idx) => {
          const age = t - bt;
          const k = easeOutCubic(age / 3.8);
          const rx = 68 + k * 840;
          const ry = 15 + k * 165;
          const alpha = (1 - age / 3.8) * (1 - age / 3.8) * 0.82;
          const rcy = HORIZON_Y + 89;
          return (
            <g key={idx}>
              <ellipse
                cx={595 + charX * 0.45}
                cy={rcy}
                rx={rx}
                ry={ry}
                fill="none"
                stroke="#e0f2fe"
                strokeWidth={2.3 * (1 - k) + 0.6}
                opacity={alpha}
              />
              <ellipse
                cx={595 + charX * 0.45}
                cy={rcy}
                rx={rx * 0.68}
                ry={ry * 0.68}
                fill="none"
                stroke="#ffffff"
                strokeWidth={1.0}
                opacity={alpha * 0.62}
              />
            </g>
          );
        })}

        {/* Shimmering sunlight water glints scattered across foreground mirror */}
        {Array.from({ length: 18 }, (_, i) => {
          const y = HORIZON_Y + 26 + i * 21;
          if (y > 1030) return null;
          const w = 85 + Math.sin(t * 2.4 + i * 1.3) * 58;
          const x = 320 + ((i * 197) % 1180) + Math.cos(t * 1.1 + i * 0.9) * 65;
          return (
            <line
              key={i}
              x1={x}
              y1={y}
              x2={x + w}
              y2={y}
              stroke="rgba(224, 246, 255, 0.46)"
              strokeWidth={1.4}
              strokeLinecap="round"
            />
          );
        })}
      </svg>

      {/* Left vertical metadata label */}
      <div
        style={{
          position: 'absolute',
          left: 96,
          top: 150,
          writingMode: 'vertical-rl',
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: 13,
          letterSpacing: '0.28em',
          color: 'rgba(242, 249, 255, 0.88)',
          textShadow: '0 2px 10px rgba(2, 34, 88, 0.65)',
        }}
      >
        REFLECTION // SKY MIRROR · 03
      </div>

      {/* Right-side clean 2-column poetic vertical lyrics (always unobstructed!) */}
      <KineticLyrics line={MV_LYRICS_PART1[2]} t={t} theme="light" layout="right-vertical" />

      {/* Native Medium Transition: Dense Sharp Morpho Butterfly Swarm into S04 */}
      {swarmProgress > 0.001 && (
        <>
          <AbsoluteFill
            style={{
              backgroundColor: '#050E20',
              opacity: easeInOutQuart(seg(t, 36.25, 36.88)),
            }}
          />
          <MorphoButterflies
            t={t}
            count={46}
            seedOffset={9}
            pulse={pulse}
            theme="dark"
            mode="swarm"
            swarmProgress={swarmProgress}
            opacity={1}
          />
        </>
      )}
    </AbsoluteFill>
  );
};
