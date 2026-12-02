import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { AnamorphicHeartbeat, KomorebiLeaves } from '../components/GalgameSceneFX';
import { KineticLyrics } from '../components/KineticLyrics';
import { MorphEmblemSVG } from '../components/MorphEmblemLayer';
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

interface S09QuietSchoolBridgeProps {
  frame: number;
  fps: number;
}

/**
 * ACT 05 — S09 Quiet Bridge: 2.39:1 Cinema Letterbox, Whispered Shadows & Eyes Close-Up (121.70s – 152.00s)
 * - 121.7–144.4s: Whisper-quiet shadowed late-afternoon schoolhouse, live ECG heartbeat pulse,
 *                 delicate spatial single-char kanji (`静 / 音 / 影 / 鼓 / 動`) & cinema-center whisper dialogue
 * - 144.4–152.0s: "瞳そらせぬまま 息、止まるの" — BOLD tight focal zoom (1.28 -> 1.62x into eyes/upper profile)
 *                 as heartbeat stills → explodes in golden sunrise light into Act 06 at 151.9s!
 */
export const S09QuietSchoolBridge: React.FC<S09QuietSchoolBridgeProps> = ({ frame, fps }) => {
  const t = frame / fps;
  const lt = t - 121.75;
  const pulse = getBeatPulse(t, 0.25);

  const fadeIn = easeOutExpo(seg(t, 121.65, 122.6));
  const barIn = seg(t, 121.75, 123.1);
  const closeupBlend = easeInOutQuart(seg(t, 144.1, 145.0));

  // Calm meditative hallway drift during Part A
  const driftA = easeOutCubic(seg(t, 121.75, 144.4));

  // Bold intimate close-up focal push centered directly on her eyes in scene_closeup_eyes_glass.jpg!
  const eyePush = easeOutCubic(seg(t, 144.4, 151.85));
  const eyeScale = logScale(1.04, 1.38, eyePush);

  // Breathless golden ignition flash at 151.4–152.0s ("息、止まるの" -> "きれいな空 夕暮れ")
  const goldenFlash = easeInOutQuart(seg(t, 151.42, 151.96));

  const activeLine =
    t < 128.42
      ? MV_LYRICS_FULL[13] // L14 静かな校舎「音…消えたみたい」
      : t < 136.02
        ? MV_LYRICS_FULL[14] // L15 重なる影、呼吸「不思議、トキドキする」
        : t < 144.45
          ? MV_LYRICS_FULL[15] // L16 気まずいから、ねえ「何か言ってよ…バカ」
          : MV_LYRICS_FULL[16]; // L17 瞳そらせぬまま 息、止まるの

  return (
    <AbsoluteFill style={{ backgroundColor: '#060D1C', overflow: 'hidden', opacity: fadeIn }}>
      {/* Part A: Quiet Dusk-Approaching Shadowed School Corridor (121.75–144.6s) */}
      {closeupBlend < 0.999 && (
        <AbsoluteFill style={{ opacity: 1 - closeupBlend }}>
          <Img
            src={staticFile(MV_ASSETS.quietClassroomBg)}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: `scale(${logScale(1.14, 1.05, driftA).toFixed(4)}) translateX(${(-28 * driftA).toFixed(1)}px)`,
              filter: 'brightness(0.72) contrast(1.08) saturate(0.92)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'radial-gradient(circle at 52% 48%, rgba(16,38,76,0.12) 0%, rgba(4,9,20,0.72) 100%)',
            }}
          />

          {/* Subtle backlit wistful side-gaze cutout standing quietly in the dim sunlit classroom */}
          <div
            style={{
              position: 'absolute',
              left: '50%',
              bottom: 64,
              height: 770,
              transform: `translateX(-50%) scale(${logScale(0.96, 1.05, driftA).toFixed(4)})`,
              opacity: 0.86 * easeOutExpo(seg(lt, 0.4, 2.0)),
              filter: 'brightness(0.84) contrast(1.06) drop-shadow(0 0 36px rgba(186,230,253,0.3))',
            }}
          >
            <Img
              src={staticFile(MV_ASSETS.charWindowGaze)}
              style={{ height: '100%', width: 'auto', objectFit: 'contain' }}
            />
          </div>

          {/* Poetic Whisper Single-Character Kanji drifting silently across depth planes */}
          <SpatialKanjiLayer
            lt={lt}
            camX={-24 * driftA}
            camY={-10 * driftA}
            glyphs={[
              { char: '静', x: 310, y: 340, size: 190, depth: 0.65, delay: 0.25, variant: 'hollow', strokeColor: 'rgba(186,230,253,0.34)', opacity: 0.36 },
              { char: '音', x: 1580, y: 360, size: 165, depth: 0.85, delay: 3.2, variant: 'solid', color: 'rgba(186,230,253,0.16)', opacity: 0.18 },
              { char: '影', x: 360, y: 610, size: 175, depth: 0.78, delay: 6.8, variant: 'hollow', strokeColor: 'rgba(186,230,253,0.32)', opacity: 0.34 },
              { char: '鼓動', x: 1535, y: 590, size: 88, depth: 1.05, delay: 11.4, variant: 'solid', color: 'rgba(186,230,253,0.26)', opacity: 0.28 },
            ]}
          />
        </AbsoluteFill>
      )}

      {/* Part B: Intimate High-Res Eyes Close-Up Focal Zoom (144.4–152.0s: "瞳そらせぬまま 息、止まるの") */}
      {closeupBlend > 0.001 && (
        <AbsoluteFill style={{ opacity: closeupBlend }}>
          <Img
            src={staticFile(MV_ASSETS.closeupEyesHero)}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transformOrigin: '58% 45%',
              transform: `translate3d(${(-18 * eyePush).toFixed(1)}px, ${(6 * eyePush).toFixed(1)}px, 0) scale(${eyeScale.toFixed(4)})`,
              filter: 'brightness(0.96) contrast(1.06) saturate(1.04)',
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'radial-gradient(circle at 58% 44%, rgba(255,255,255,0) 24%, rgba(4,10,24,0.72) 86%)',
            }}
          />
          <SpatialKanjiLayer
            lt={Math.max(0, t - 144.4)}
            camX={-30 * eyePush}
            glyphs={[
              { char: '瞳', x: 280, y: 380, size: 210, depth: 0.8, delay: 0.08, variant: 'hollow', strokeColor: 'rgba(224,244,255,0.42)', opacity: 0.44 },
              { char: 'BREATHLESS', x: 290, y: 520, size: 15, depth: 1.05, delay: 0.4, variant: 'mono', color: '#bae6fd', opacity: 0.72 },
            ]}
          />
        </AbsoluteFill>
      )}

      {/* Continuous PPT-Morph Emblem contracting softly at center like a heartbeat iris */}
      <MorphEmblemSVG
        frame={frame}
        fps={fps}
        idSuffix="s09"
        tone="dark"
        opacityScale={0.28}
        maskZones={[{ cx: 960, cy: 480, rx: 280, ry: 260, coreVisibility: 0.05 }]}
        fullMode={true}
      />

      <KomorebiLeaves t={t} camX={-18 * driftA} opacity={0.45} />

      {/* Cinema 2.39:1 Anamorphic Letterbox Bars + Whisper-Thin Live ECG Heartbeat Trace */}
      <AnamorphicHeartbeat
        t={t}
        lt={lt}
        pulse={t > 148.6 ? 0.05 : pulse}
        barProgress={barIn}
        showECG={t < 150.8}
      />

      {/* Japanese Film Centered Whisper Dialogue Typography */}
      <KineticLyrics line={activeLine} t={t} theme="dark" layout="cinema-center" />

      {/* Golden Sunrise Ignition Flash directly into Act 06 Sunset Chorus at 151.9s */}
      {goldenFlash > 0.001 && (
        <AbsoluteFill
          style={{
            background:
              'radial-gradient(circle at 50% 48%, #ffffff 0%, #fde68a 42%, #f97316 100%)',
            opacity: goldenFlash,
          }}
        />
      )}
    </AbsoluteFill>
  );
};
