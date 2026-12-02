import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { MorphEmblemSVG } from '../components/MorphEmblemLayer';
import { MorphoButterflies } from '../components/MorphoButterflies';
import { ThreeRingsMotif } from '../components/ThreeRingsMotif';
import { clamp01, getAudioEnergy, getBeatPulse, smoothstep } from '../lib/audio';
import {
  easeInOutQuart,
  easeOutCubic,
  easeOutExpo,
  easeOutQuint,
  logScale,
  seg,
} from '../lib/motion';

interface S00IntroProps {
  frame: number;
  fps: number;
}

/**
 * S00 Intro (0.0s – 14.4s):
 * - 0.0–4.2s : Warm Alabaster Porcelain + Cover-Sky Diagonal Ribbon + Literal SKY.CROP Swatch
 * - 4.2–12.6s: Smooth Morph wipe into Pavilion + Curved Crane Push-In & 2-Plane Typography Parallax
 *              + Soft Radial Subject-Clearance Mask so rings/butterflies NEVER clutter the protagonist!
 * - 12.6–14.4s: Dual-pass cobalt/cyan fracture lines crawling radially into 14.4s Drop!
 */
export const S00Intro: React.FC<S00IntroProps> = ({ frame, fps }) => {
  const t = frame / fps;
  const energy = getAudioEnergy(frame);
  const pulse = getBeatPulse(t, 0.22);

  // Crisp fast launch + silky long deceleration
  const titleReveal = easeOutExpo(seg(t, 0.05, 1.35));
  const subReveal = easeOutQuint(seg(t, 0.3, 1.55));
  const lineDraw = easeOutExpo(seg(t, 0.25, 1.4));
  const openDrift = easeOutCubic(seg(t, 0, 4.6));

  // Smooth Morph diagonal glass wipe into full illustration (4.1s – 5.45s)
  const sceneReveal = easeInOutQuart(seg(t, 4.1, 5.45));
  const wipePoly = `polygon(${(105 - sceneReveal * 140).toFixed(1)}% 0%, 100% 0%, 100% 100%, ${(140 - sceneReveal * 140).toFixed(1)}% 100%)`;

  // Curved Cinema Crane Push-In with subtle horizon-leveling roll (0.55deg -> 0deg, ZERO bounce)
  const pushK = easeOutCubic(seg(t, 4.1, 14.4));
  const craneSettle = easeOutExpo(seg(t, 4.1, 7.2));
  const bgScale = logScale(1.03, 1.155, pushK);
  const bgX = -32 * pushK;
  const bgY = -16 * pushK;
  const bgRot = (1 - craneSettle) * 0.55;

  // 12.6s – 14.4s fracture tension build
  const tension = easeOutCubic(seg(t, 12.6, 14.35));
  const flashOut = easeInOutQuart(seg(t, 14.08, 14.42));

  // Smooth morph cross-glide of opening title -> left vertical prelude card
  const openingOut = easeInOutQuart(seg(t, 3.9, 4.95));
  const openingAlpha = 1 - openingOut;
  const cardIn = easeOutExpo(seg(t, 4.95, 6.2));
  const cardAlpha = cardIn * (1 - tension * 0.6);

  // Dynamically blend subject-clearance mask in once pavilion is revealed, then relax during 12.8–14.4 shatter lock
  const pavilionSubjectActive = smoothstep(4.2, 5.2, t) * (1 - smoothstep(12.6, 13.6, t));
  const subjectCx = 1185 - 24 * pushK;
  const subjectCy = 435 - 12 * pushK;

  // Restrain emblem opacity gracefully over the pavilion portrait, then restore full punch at crack build
  const emblemOpacity = 0.88 - 0.36 * pavilionSubjectActive;

  return (
    <AbsoluteFill style={{ backgroundColor: '#F6F5F0', overflow: 'hidden' }}>
      {/* Layer 0: Alabaster porcelain backdrop + cover-matched summer sky prism ribbon & crop swatch */}
      <AbsoluteFill style={{ opacity: openingAlpha }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            clipPath: 'polygon(64% 0%, 92% 0%, 58% 100%, 30% 100%)',
            opacity: 0.22,
          }}
        >
          <Img
            src={staticFile('assets/gen/bg_cover_sky_16x9.jpg')}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'left center',
              transform: `scale(${logScale(1.09, 1.01, openDrift).toFixed(4)}) translateX(${(-22 * openDrift).toFixed(1)}px)`,
            }}
          />
        </div>
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
          <defs>
            <pattern id="alabasterDotsV2" width={36} height={36} patternUnits="userSpaceOnUse">
              <circle cx={18} cy={18} r={1.1} fill="rgba(20, 98, 189, 0.14)" />
            </pattern>
          </defs>
          <rect width={1920} height={1080} fill="url(#alabasterDotsV2)" />
          <line x1={1229} y1={0} x2={576} y2={1080} stroke="rgba(2, 68, 154, 0.36)" strokeWidth={1.2} />
          <line x1={1766} y1={0} x2={1114} y2={1080} stroke="rgba(30, 114, 206, 0.28)" strokeWidth={1} />
          <ThreeRingsMotif
            cx={960}
            cy={520}
            scale={1.06}
            t={t}
            pulse={pulse}
            mode="vertical"
            color="rgba(18, 36, 68, 0.34)"
            accent="#2ea7e0"
            opacity={0.52 * titleReveal}
          />
        </svg>

        {/* Authentic Literal Crop from Original Cover Art (subtle foreground parallax plane) */}
        <div
          style={{
            position: 'absolute',
            right: 152,
            top: 214,
            width: 96,
            opacity: subReveal,
            transform: `translate3d(${(10 * openDrift).toFixed(1)}px, ${((1 - subReveal) * 26).toFixed(1)}px, 0)`,
          }}
        >
          <div
            style={{
              width: 96,
              height: 360,
              overflow: 'hidden',
              border: '1px solid rgba(2, 68, 154, 0.42)',
              padding: 4,
              backgroundColor: 'rgba(255, 255, 255, 0.78)',
              boxShadow: '0 14px 36px rgba(2, 68, 154, 0.14)',
            }}
          >
            <Img
              src={staticFile('assets/gen/cover_sky_crop.png')}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                objectPosition: 'center 25%',
                transform: `scale(${logScale(1.08, 1.0, openDrift).toFixed(4)})`,
              }}
            />
          </div>
          <div
            style={{
              marginTop: 10,
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 9.5,
              letterSpacing: '0.18em',
              color: 'rgba(16, 32, 58, 0.62)',
              lineHeight: 1.6,
            }}
          >
            <div style={{ color: '#04479B', fontWeight: 700 }}>SKY.CROP</div>
            <div>#02449A</div>
          </div>
        </div>
      </AbsoluteFill>

      {/* Layer 1: Opening Masked Kinetic Title Card */}
      {openingAlpha > 0.01 && (
        <AbsoluteFill
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            opacity: openingAlpha,
            transform: `translateX(${(-openingOut * 155).toFixed(1)}px) scale(${logScale(0.985, 1.015, openDrift).toFixed(4)})`,
          }}
        >
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ overflow: 'hidden', marginBottom: 20 }}>
              <div
                style={{
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 15,
                  letterSpacing: '0.45em',
                  color: '#1462bd',
                  transform: `translateY(${((1 - subReveal) * 28).toFixed(1)}px)`,
                  opacity: subReveal,
                }}
              >
                NO.01 // GLASS SKY MOTION MV
              </div>
            </div>

            <div style={{ overflow: 'hidden', padding: '6px 0' }}>
              <div
                style={{
                  fontFamily: '"Yu Mincho", "Noto Serif SC", serif',
                  fontSize: 120,
                  fontWeight: 700,
                  letterSpacing: '0.28em',
                  color: '#10203a',
                  paddingLeft: '0.28em',
                  transform: `translateY(${((1 - titleReveal) * 72).toFixed(1)}px)`,
                  opacity: titleReveal,
                }}
              >
                玻璃の空
              </div>
            </div>

            <div
              style={{
                width: `${(lineDraw * 340).toFixed(1)}px`,
                height: 1.5,
                background:
                  'linear-gradient(90deg, rgba(20,98,189,0) 0%, #1462bd 50%, rgba(20,98,189,0) 100%)',
                margin: '22px 0 18px',
              }}
            />

            <div style={{ overflow: 'hidden' }}>
              <div
                style={{
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 17,
                  letterSpacing: '0.32em',
                  color: 'rgba(16, 32, 58, 0.66)',
                  transform: `translateY(${((1 - subReveal) * 24).toFixed(1)}px)`,
                  opacity: subReveal,
                }}
              >
                HARI NO SORA · STARRING ヰ世界情緒
              </div>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {/* Layer 2: Alabaster Glass Pavilion Key Visual with Curved Crane Push-In */}
      {sceneReveal > 0.001 && (
        <AbsoluteFill style={{ clipPath: wipePoly }}>
          <Img
            src={staticFile('assets/gen/scene01_alabaster_sky.jpg')}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: `translate3d(${bgX.toFixed(1)}px, ${bgY.toFixed(1)}px, 0) scale(${bgScale.toFixed(4)}) rotate(${bgRot.toFixed(3)}deg)`,
              filter: `brightness(${1 + tension * 0.14}) contrast(${1 + tension * 0.06})`,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(90deg, rgba(246,245,240,0.86) 0%, rgba(246,245,240,0.42) 38%, rgba(246,245,240,0) 62%)',
            }}
          />
        </AbsoluteFill>
      )}

      {/* Layer 2.5: Continuous PPT-Morph Three-Rings Emblem (softly radial-masked over protagonist!) */}
      <MorphEmblemSVG
        frame={frame}
        fps={fps}
        idSuffix="s00"
        tone="light"
        opacityScale={emblemOpacity}
        offsetX={-12 * pushK}
        offsetY={-6 * pushK}
        maskZones={
          pavilionSubjectActive > 0.02
            ? [
                {
                  cx: subjectCx,
                  cy: subjectCy,
                  rx: 250,
                  ry: 380,
                  coreVisibility: 1 - 0.94 * pavilionSubjectActive,
                },
              ]
            : []
        }
      />

      {/* Layer 3: Editorial Left Prelude Card (foreground parallax plane for 3D depth) */}
      {cardAlpha > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 110,
            top: 222,
            width: 570,
            opacity: cardAlpha,
            transform: `translate3d(${(-14 * pushK).toFixed(1)}px, ${((1 - cardIn) * 28).toFixed(1)}px, 0)`,
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              padding: '6px 14px',
              border: '1px solid rgba(20, 98, 189, 0.34)',
              backgroundColor: 'rgba(255, 255, 255, 0.66)',
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 12,
              letterSpacing: '0.22em',
              color: '#1462bd',
              marginBottom: 26,
            }}
          >
            <span>PRELUDE</span>
            <span>·</span>
            <span>00:00 — 00:14</span>
            <span>·</span>
            <span>KEY C#m</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 36 }}>
            <div
              style={{
                writingMode: 'vertical-rl',
                fontFamily: '"Yu Mincho", "Noto Serif SC", serif',
                fontSize: 82,
                fontWeight: 700,
                letterSpacing: '0.22em',
                color: '#10203a',
                lineHeight: 1.1,
              }}
            >
              玻璃の空
            </div>

            <div style={{ paddingTop: 10 }}>
              <div
                style={{
                  fontFamily: '"JetBrains Mono", monospace',
                  fontSize: 13.5,
                  letterSpacing: '0.24em',
                  color: '#1462bd',
                  marginBottom: 14,
                }}
              >
                GLASS SKY / CERULEAN HORIZON
              </div>
              <div
                style={{
                  fontFamily: '"Noto Serif SC", serif',
                  fontSize: 24,
                  lineHeight: 1.8,
                  color: 'rgba(16, 32, 58, 0.8)',
                  letterSpacing: '0.1em',
                }}
              >
                澄澈如玻璃的苍穹之下
                <br />
                蓝闪蝶掠过寂静白廊
              </div>

              {/* Praised circular live audio energy gauge + drop countdown */}
              <div
                style={{
                  marginTop: 34,
                  padding: '14px 18px',
                  backgroundColor: 'rgba(255, 255, 255, 0.62)',
                  borderLeft: '2.5px solid #1462bd',
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 18,
                }}
              >
                <svg width={76} height={76} viewBox="-40 -40 80 80">
                  <circle cx={0} cy={0} r={31} fill="none" stroke="rgba(20,98,189,0.18)" strokeWidth={2} />
                  <circle
                    cx={0}
                    cy={0}
                    r={31}
                    fill="none"
                    stroke="#1462bd"
                    strokeWidth={2.5}
                    strokeDasharray={195}
                    strokeDashoffset={195 * (1 - clamp01(t / 14.4))}
                    transform="rotate(-90)"
                  />
                  <circle
                    cx={0}
                    cy={0}
                    r={9 + energy.rms * 14 + pulse * 4}
                    fill="rgba(46, 167, 224, 0.28)"
                    stroke="#1462bd"
                    strokeWidth={1.2}
                  />
                </svg>
                <div
                  style={{
                    fontFamily: '"JetBrains Mono", monospace',
                    fontVariantNumeric: 'tabular-nums',
                    fontSize: 12.5,
                    lineHeight: 1.75,
                    letterSpacing: '0.16em',
                    color: 'rgba(16, 32, 58, 0.68)',
                  }}
                >
                  <div>DROP IN <strong style={{ color: '#1462bd' }}>{Math.max(0, 14.4 - t).toFixed(2)}s</strong></div>
                  <div>ENERGY <strong style={{ color: '#10203a' }}>{(energy.rms * 100).toFixed(0).padStart(2, '0')}%</strong></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Layer 4: Sharp Anime Morpho Blue Butterflies (clearing hero face/torso & title corridor!) */}
      <MorphoButterflies
        t={t}
        count={10}
        seedOffset={1}
        pulse={pulse}
        theme="light"
        avoidCenterTitle={t < 4.6}
        avoidZones={
          t >= 4.1
            ? [{ cx: subjectCx, cy: subjectCy + 20, rx: 270, ry: 390, minOpacity: 0.04 }]
            : []
        }
        parallaxX={-28 * pushK}
        parallaxY={-12 * pushK}
        opacity={0.9}
      />

      {/* Layer 5: 12.6s – 14.4s High-Contrast Dual-Pass Glass Cracks */}
      {tension > 0.01 && (
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
          <rect width={1920} height={1080} fill="rgba(6, 20, 48, 0.38)" opacity={tension} />
          {[
            'M 960 540 L 1180 430 L 1460 295 L 1920 110',
            'M 960 540 L 725 440 L 410 300 L 0 155',
            'M 960 540 L 1165 675 L 1540 845 L 1920 980',
            'M 960 540 L 740 705 L 435 870 L 0 1040',
            'M 960 540 L 995 280 L 1070 0',
            'M 960 540 L 895 805 L 810 1080',
            'M 1180 430 L 1360 490 L 1720 440',
            'M 725 440 L 560 540 L 180 610',
          ].map((d, i) => {
            const prog = easeOutExpo(seg(tension, i * 0.04, 0.85));
            return (
              <g key={i} opacity={tension * 0.96}>
                <path
                  d={d}
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth={6.5}
                  strokeDasharray={1500}
                  strokeDashoffset={1500 * (1 - prog)}
                  opacity={0.55}
                />
                <path
                  d={d}
                  fill="none"
                  stroke="#0b1f44"
                  strokeWidth={2.5}
                  strokeDasharray={1500}
                  strokeDashoffset={1500 * (1 - prog)}
                />
                <path
                  d={d}
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth={1.1}
                  strokeDasharray={1500}
                  strokeDashoffset={1500 * (1 - prog)}
                  transform="translate(2, -1.5)"
                />
              </g>
            );
          })}
        </svg>
      )}

      {/* Layer 6: Prismatic Flash right into 14.4s Drop */}
      {flashOut > 0.001 && (
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(circle at 50% 50%, #ffffff 0%, #bae6fd 55%, #38bdf8 100%)',
            opacity: flashOut,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
