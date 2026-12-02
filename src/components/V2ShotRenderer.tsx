import React from 'react';
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile } from 'remotion';
import { MV_ASSETS } from '../data/assets';
import { MV_LYRICS_FULL } from '../data/fullMvLyrics';
import { LyricLine } from '../data/mvLyrics';
import { CharacterPlacement, SceneFXFlag, V2ShotSpec } from '../data/v2ShotList';
import { lerp } from '../lib/audio';
import { easeInOutQuart, easeOutCubic, easeOutExpo, logScale, seg } from '../lib/motion';
import { AmbientScienceHUD } from './AmbientScienceHUD';
import { mechanicalCalibrateAngle, ShotContainer, ZankoHUDAccents } from './CameraRig';
import { CodeStoryWorld } from './CodeStoryWorld';
import { EndingMiniTheaters } from './EndingMiniTheaters';
import { GalgameUISuite } from './GalgameUISuite';
import {
  CurtainBreeze,
  GlassWindChime,
  KomorebiLeaves,
  RainGlassCurtain,
  SunsetRailing,
  WireframePrism,
} from './GalgameSceneFX';
import { JizuraLyricEngine } from './JizuraLyricEngine';
import { MORPHO_PATHS, MorphoButterflies } from './MorphoButterflies';
import { ThreeRingsMotif } from './ThreeRingsMotif';
import { VTuberStudioUI } from './VTuberStudioUI';

const LYRICS_BY_ID: Record<string, LyricLine> = Object.fromEntries(
  MV_LYRICS_FULL.map((l) => [l.id, l]),
);

const CHAR_GRADES: Record<NonNullable<CharacterPlacement['grade']>, string> = {
  none: 'none',
  sunset: 'sepia(0.24) saturate(1.38) hue-rotate(-14deg) brightness(0.96)',
  twilight: 'brightness(0.88) contrast(1.06) saturate(0.94) hue-rotate(8deg)',
  'cool-shadow': 'brightness(0.86) contrast(1.04) saturate(0.88)',
  silhouette: 'url(#azureSilhouetteV5) drop-shadow(0 0 18px rgba(210,242,255,0.88))',
};

const SunbeamVeil: React.FC<{ camX: number; theme: 'light' | 'dark' | 'sunset' }> = ({
  camX,
  theme,
}) => {
  const stopA =
    theme === 'sunset'
      ? 'rgba(255, 224, 168, 0.22)'
      : theme === 'dark'
        ? 'rgba(186, 236, 255, 0.14)'
        : 'rgba(255, 255, 255, 0.26)';
  const stopB =
    theme === 'sunset'
      ? 'rgba(255, 196, 130, 0.04)'
      : 'rgba(186, 236, 255, 0.02)';

  return (
    <svg
      width={1920}
      height={1080}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        transform: `translateX(${(camX * 0.32).toFixed(1)}px)`,
      }}
    >
      <defs>
        <linearGradient id={`sunbeamGradV8_${theme}`} x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0%" stopColor={stopA} />
          <stop offset="70%" stopColor={stopB} />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </linearGradient>
      </defs>
      <polygon points="140,0 520,0 1080,1080 560,1080" fill={`url(#sunbeamGradV8_${theme})`} />
      <polygon points="780,0 1040,0 1620,1080 1280,1080" fill={`url(#sunbeamGradV8_${theme})`} opacity={0.7} />
    </svg>
  );
};

function renderSceneFX(
  fx: SceneFXFlag[] | undefined,
  t: number,
  lt: number,
  dur: number,
  camX: number,
  camY: number,
  theme: 'light' | 'dark' | 'sunset',
  faceAvoid?: { cx: number; cy: number; rx: number; ry: number },
  seed = 1,
) {
  if (!fx || fx.length === 0) return null;
  const has = (f: SceneFXFlag) => fx.includes(f);

  return (
    <>
      {has('sunbeams') && <SunbeamVeil camX={camX} theme={theme} />}
      {has('curtain') && <CurtainBreeze t={t} camX={camX} opacity={0.68} />}
      {has('wind-chime') && <GlassWindChime t={t} x={390} y={86} opacity={0.92} />}
      {has('komorebi') && <KomorebiLeaves t={t} camX={camX} opacity={0.72} />}
      {has('rain') && <RainGlassCurtain t={t} clearProgress={seg(lt, dur * 0.45, dur)} opacity={0.84} />}
      {has('prism') && <WireframePrism t={t} cx={960} cy={490} radius={165} opacity={0.74} showRainbowRays={true} />}
      {has('railing') && <SunsetRailing camX={camX} camY={camY} opacity={0.86} />}

      {has('water-ripples') && (
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          {[0, 1, 2, 3].map((i) => {
            const p = ((t * 0.46 + i * 0.25) % 1 + 1) % 1;
            const rx = lerp(58, 520, easeOutCubic(p));
            const ry = rx * 0.19;
            return (
              <ellipse
                key={i}
                cx={960}
                cy={878}
                rx={rx}
                ry={ry}
                fill="none"
                stroke={theme === 'light' ? 'rgba(4,71,155,0.42)' : 'rgba(186,230,253,0.58)'}
                strokeWidth={lerp(2.8, 2.5, p)}
                opacity={(1 - p) * 0.78}
              />
            );
          })}
        </svg>
      )}

      {has('cover-strip') && (
        <div
          style={{
            position: 'absolute',
            right: 120,
            top: 170,
            width: 112,
            height: 410,
            padding: 5,
            backgroundColor: 'rgba(255, 255, 255, 0.86)',
            border: '1px solid rgba(4, 71, 155, 0.46)',
            boxShadow: '0 18px 46px rgba(2, 16, 48, 0.28)',
            transform: `translate3d(${(camX * 0.25).toFixed(1)}px, ${(camY * 0.25).toFixed(1)}px, 0)`,
          }}
        >
          <Img src={staticFile(MV_ASSETS.coverSkyCrop)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </div>
      )}

      {has('butterflies') && (
        <MorphoButterflies
          t={t}
          count={8}
          seedOffset={seed}
          theme={theme === 'light' ? 'light' : 'dark'}
          avoidZones={faceAvoid ? [faceAvoid] : []}
          parallaxX={camX * 0.35}
          parallaxY={camY * 0.35}
          opacity={0.84}
        />
      )}

      {has('butterfly-swarm') && (
        <MorphoButterflies
          t={t}
          count={24}
          seedOffset={77}
          theme="light"
          mode="swarm"
          swarmProgress={seg(lt, 0, dur)}
          opacity={0.95}
        />
      )}
    </>
  );
}

const GuestNameplate: React.FC<{
  jpName: string;
  enName: string;
  role: string;
  bioLines?: string[];
  lt: number;
  dur: number;
}> = ({ jpName, enName, role, bioLines, lt, dur }) => {
  if (lt < 0.08 || lt > dur - 0.12) return null;
  const fadeIn = easeOutExpo(seg(lt, 0.08, 0.52));
  const fadeOut = 1 - easeOutCubic(seg(lt, dur - 0.65, dur - 0.12));
  const op = Math.max(0, Math.min(1, fadeIn * fadeOut));
  if (op < 0.01) return null;

  const cursorBlink = Math.floor(lt * 3.6) % 2 === 0 ? 1 : 0.15;
  const sliceChars = (s: string, prog: number) => {
    const arr = Array.from(s);
    const n = Math.max(0, Math.min(arr.length, Math.floor(arr.length * Math.max(0, Math.min(1, prog)))));
    return arr.slice(0, n).join('');
  };

  return (
    <div
      style={{
        position: 'absolute',
        left: 108,
        top: 132,
        maxWidth: 740,
        zIndex: 68,
        pointerEvents: 'none',
        opacity: op,
        transform: `translateX(${lerp(-22, 0, fadeIn).toFixed(1)}px)`,
        display: 'flex',
        flexDirection: 'column',
        gap: 4,
        padding: '12px 28px 14px 20px',
        background: 'linear-gradient(90deg, rgba(6, 17, 38, 0.78) 0%, rgba(6, 17, 38, 0.44) 72%, rgba(6, 17, 38, 0) 100%)',
        borderLeft: '4px solid #38BDF8',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
        <span
          style={{
            fontFamily: '"Yu Mincho", "Noto Serif SC", serif',
            fontSize: 34,
            fontWeight: 700,
            letterSpacing: '0.16em',
            color: '#F4FAFF',
            textShadow: '0 2px 14px rgba(4, 12, 32, 0.9)',
          }}
        >
          {jpName}
        </span>
        <span
          style={{
            fontFamily: '"JetBrains Mono", monospace',
            fontSize: 22,
            fontWeight: 500,
            letterSpacing: '0.24em',
            color: '#7DD3FC',
          }}
        >
          {enName}
        </span>
      </div>
      <div
        style={{
          fontFamily: '"JetBrains Mono", monospace',
          fontSize: 13.5,
          letterSpacing: '0.24em',
          color: 'rgba(210, 236, 255, 0.82)',
        }}
      >
        {role}
      </div>

      {/* Character-by-character poetic bio sentences (`02:02` Bridge Tribute!) */}
      {bioLines && bioLines.length > 0 && (
        <div
          style={{
            marginTop: 8,
            paddingTop: 10,
            borderTop: '1px solid rgba(125, 211, 252, 0.28)',
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          {bioLines.map((line, li) => {
            const t0 = 0.55 + li * 2.15;
            const t1 = t0 + 2.05;
            const p = seg(lt, t0, t1);
            if (p <= 0) return null;
            const typed = sliceChars(line, p);
            const isTyping = p > 0 && p < 1;
            return (
              <div
                key={li}
                style={{
                  fontFamily: '"Noto Serif SC", "Yu Mincho", serif',
                  fontSize: 16.5,
                  fontWeight: 500,
                  lineHeight: 1.54,
                  letterSpacing: '0.08em',
                  color: li === 0 ? 'rgba(244, 250, 255, 0.96)' : 'rgba(202, 232, 255, 0.88)',
                  textShadow: '0 2px 12px rgba(4, 12, 32, 0.92)',
                }}
              >
                {typed}
                {isTyping && <span style={{ color: '#7DD3FC', opacity: cursorBlink }}>▎</span>}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

const FinaleLockupContent: React.FC<{ t: number; lt: number }> = ({ t, lt }) => {
  const ringIn = easeOutExpo(seg(lt, 0.0, 1.4));
  const creditsIn = easeInOutQuart(seg(lt, 6.2, 7.6));
  const titleOut = 1 - easeInOutQuart(seg(lt, 5.4, 6.6));
  const whiteout = easeInOutQuart(seg(lt, 11.4, 13.4));

  const outerRot = mechanicalCalibrateAngle(t, 61, 2.1, 1);
  const midRot = mechanicalCalibrateAngle(t, 79, 1.5, -1);

  const landK = easeOutCubic(seg(lt, 0.2, 4.4));
  const bfX = lerp(420, 960, landK);
  const bfY = lerp(190, 326, landK) + Math.sin(lt * 2.1) * (1 - landK) * 22;
  const bfFlap = 0.28 + 0.72 * Math.pow(0.5 + 0.5 * Math.sin(t * 7.2), 0.75);

  return (
    <AbsoluteFill style={{ backgroundColor: '#F6F5F0', overflow: 'hidden' }}>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          clipPath: 'polygon(64% 0%, 92% 0%, 58% 100%, 30% 100%)',
          opacity: 0.2 * (1 - whiteout * 0.8),
        }}
      >
        <Img
          src={staticFile(MV_ASSETS.skyCoverWide)}
          style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'left center' }}
        />
      </div>

      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <pattern id="finaleDotsV8" width={36} height={36} patternUnits="userSpaceOnUse">
            <circle cx={18} cy={18} r={1.4} fill="rgba(4, 71, 155, 0.14)" />
          </pattern>
          <linearGradient id="finaleMorphoV8" x1="0.08" y1="0" x2="0.92" y2="1">
            <stop offset="0%" stopColor="#a5f3fc" />
            <stop offset="35%" stopColor="#38bdf8" />
            <stop offset="76%" stopColor="#1056b5" />
            <stop offset="100%" stopColor="#071633" />
          </linearGradient>
        </defs>
        <rect width={1920} height={1080} fill="url(#finaleDotsV8)" />
        <line x1={1229} y1={0} x2={576} y2={1080} stroke="rgba(2, 68, 154, 0.30)" strokeWidth={2.5} />
        <line x1={1766} y1={0} x2={1114} y2={1080} stroke="rgba(30, 114, 206, 0.22)" strokeWidth={2.5} />

        <g transform="translate(960, 520)" opacity={ringIn * titleOut}>
          <g transform={`rotate(${outerRot.toFixed(2)})`}>
            <circle cx={0} cy={0} r={255} fill="none" stroke="rgba(20,98,189,0.34)" strokeWidth={2.5} strokeDasharray="10 14" />
          </g>
          <g transform={`rotate(${midRot.toFixed(2)})`}>
            <circle cx={0} cy={0} r={188} fill="none" stroke="#1a75d2" strokeWidth={2.6} strokeDasharray="96 28 18 28" />
          </g>
          <ThreeRingsMotif
            cx={0}
            cy={0}
            scale={1.06}
            t={t}
            pulse={0}
            mode="vertical"
            color="rgba(18, 36, 68, 0.34)"
            accent="#2ea7e0"
            opacity={0.56}
          />
        </g>

        <g
          transform={`translate(${bfX.toFixed(1)}, ${bfY.toFixed(1)}) scale(${lerp(2.05, 1.35, landK).toFixed(3)})`}
          opacity={ringIn * (1 - whiteout * 0.9)}
        >
          {([-1, 1] as const).map((dir) => (
            <g key={dir} transform={`scale(${(dir * bfFlap).toFixed(3)}, 1)`}>
              <path d={MORPHO_PATHS.foreOuter} fill="#0b1933" />
              <path d={MORPHO_PATHS.foreInner} fill="url(#finaleMorphoV8)" />
              <path d={MORPHO_PATHS.hindOuter} fill="#0b1933" />
              <path d={MORPHO_PATHS.hindInner} fill="url(#finaleMorphoV8)" />
            </g>
          ))}
          <path d="M 0 -11 L 1.5 -3 L 1 11 L 0 14 L -1 11 L -1.5 -3 Z" fill="#0b1933" />
        </g>
      </svg>

      {titleOut > 0.01 && (
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', opacity: ringIn * titleOut }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 15, letterSpacing: '0.44em', color: '#1462bd', marginBottom: 20 }}>
              FINALE // GLASS SKY MOTION MV
            </div>
            <div style={{ fontFamily: '"Yu Mincho", "Noto Serif SC", serif', fontSize: 120, fontWeight: 700, letterSpacing: '0.28em', paddingLeft: '0.28em', color: '#10203a' }}>
              玻璃の空
            </div>
            <div style={{ width: 340, height: 2, background: 'linear-gradient(90deg, transparent, #1462bd, transparent)', margin: '22px 0 18px' }} />
            <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 16.5, letterSpacing: '0.32em', color: 'rgba(16, 32, 58, 0.72)' }}>
              HARI NO SORA · STARRING ヰ世界情緒
            </div>
          </div>
        </AbsoluteFill>
      )}

      {creditsIn > 0.01 && (
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', opacity: creditsIn * (1 - whiteout) }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, textAlign: 'center', maxWidth: 1440 }}>
            <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 18, fontWeight: 700, letterSpacing: '0.24em', color: '#04479B' }}>
              {'world.exit("玻璃の空"); // NON-COMMERCIAL CREATIVE MV'}
            </div>
            <div style={{ width: 420, height: 1.5, backgroundColor: 'rgba(4, 71, 155, 0.34)' }} />
            <div style={{ fontFamily: '"Noto Sans SC", sans-serif', fontSize: 20.5, fontWeight: 700, letterSpacing: '0.14em', color: '#04479B', whiteSpace: 'nowrap' }}>
              制作署名 · Amiens伊甸 / Gemini 4 Neon（Extra High）@ Antigravity · B站 EpiscopalChurch
            </div>
            <div style={{ fontFamily: '"Noto Sans SC", sans-serif', fontSize: 18, letterSpacing: '0.12em', color: '#10203a', lineHeight: 1.95 }}>
              MUSIC · 《玻璃の空》— 小清水亜美 / Sound Online · STARRING · ヰ世界情緒（普遍体·Nemophila / 普遍体·Sunflower）
              <br />
              GUESTS · 理芽 RIM ／ 花譜 KAF ／ 存流 ARU (2024 毕业纪念) ／ 明透 ASU
              <br />
              PIPELINE · Gemini 4 Neon (Extra High) @ Antigravity · Remotion · Blender 5.2.2 LTS · FFmpeg · Vertex AI
              <br />
              <span style={{ fontSize: 15, color: 'rgba(16, 32, 58, 0.72)' }}>
                本片为个人非商业二次创作作品，原作音乐与角色权利最终归属 Sound Online / KAMITSUBAKI STUDIO 及原权利方；如有权益疑虑请私信联系作者处理。
              </span>
            </div>
          </div>
        </AbsoluteFill>
      )}

      {whiteout > 0.001 && <AbsoluteFill style={{ backgroundColor: '#F6F5F0', opacity: whiteout }} />}
    </AbsoluteFill>
  );
};

export interface V2ShotRendererProps {
  shot: V2ShotSpec;
  index: number;
  frame: number;
  fps: number;
}

export const V2ShotRenderer: React.FC<V2ShotRendererProps> = ({ shot, index, frame, fps }) => {
  const t = frame / fps;
  const dur = Math.max(0.25, shot.end - shot.start);
  const lt = Math.max(0, t - shot.start);
  const k = easeInOutQuart(seg(t, shot.start, shot.end));

  const bgScale = logScale(shot.bgScaleFrom ?? 1.02, shot.bgScaleTo ?? 1.24, k);
  const camX = shot.bgPanX ? lerp(shot.bgPanX[0], shot.bgPanX[1], k) : 0;
  const camY = shot.bgPanY ? lerp(shot.bgPanY[0], shot.bgPanY[1], k) : 0;

  const matteBg =
    shot.bgColor ??
    (shot.theme === 'light' ? '#F6F5F0' : shot.theme === 'sunset' ? '#1c0f16' : '#0B1830');

  const lyricList = shot.lyrics ?? (shot.lyric ? [shot.lyric] : []);
  const embeddedLine = shot.uiLyricLineId ? LYRICS_BY_ID[shot.uiLyricLineId] : undefined;
  const c = shot.char;
  const seqStartFrame = Math.max(0, Math.floor((shot.start - 0.8) * fps));
  const seqDurFrames = Math.max(30, Math.ceil((dur + 1.8) * fps));
  const srcFrames = shot.videoBg && String(shot.videoBg).startsWith('omni') ? 294 : 232;
  const videoPlaybackRate = Math.min(1, srcFrames / seqDurFrames);

  const renderBody = () => {
    if (shot.kind === 'finale-lockup') {
      return <FinaleLockupContent t={t} lt={lt} />;
    }

    if (shot.miniTheater) {
      return (
        <EndingMiniTheaters
          kind={shot.miniTheater}
          t={t}
          frame={frame}
          start={shot.start}
          end={shot.end}
          lyricLine={embeddedLine}
          lyricOverrideJp={shot.uiLyricOverrideJp}
          lyricOverrideCn={shot.uiLyricOverrideCn}
        />
      );
    }

    return (
      <AbsoluteFill style={{ backgroundColor: matteBg, overflow: 'hidden' }}>
        {c?.grade === 'silhouette' && (
          <svg width={0} height={0} style={{ position: 'absolute' }}>
            <defs>
              <filter id="azureSilhouetteV5" colorInterpolationFilters="sRGB">
                <feColorMatrix
                  type="matrix"
                  values="0.06 0.04 0.02 0 0.14
                          0.06 0.08 0.04 0 0.36
                          0.04 0.08 0.12 0 0.68
                          0    0    0    0.88 0"
                />
              </filter>
            </defs>
          </svg>
        )}

        {/* Layer 0: Blender 3D / Omni AI Video MP4 Plate OR Painted World / CG OR Clean Blueprint Dot Canvas */}
        {shot.videoBg ? (
          <Sequence from={seqStartFrame} durationInFrames={seqDurFrames} layout="none">
            <OffthreadVideo
              src={staticFile(MV_ASSETS[shot.videoBg])}
              playbackRate={videoPlaybackRate}
              muted
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                filter: shot.bgGrade || undefined,
              }}
            />
          </Sequence>
        ) : shot.bg ? (
          <Img
            src={staticFile(MV_ASSETS[shot.bg])}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transformOrigin: shot.focalOrigin ?? '50% 50%',
              transform: `translate3d(${camX.toFixed(1)}px, ${camY.toFixed(1)}px, 0) scale(${bgScale.toFixed(4)})`,
              filter: shot.bgGrade || undefined,
            }}
          />
        ) : (
          <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
            <defs>
              <pattern id={`cleanDotsV8_${index}`} width={36} height={36} patternUnits="userSpaceOnUse">
                <circle
                  cx={18}
                  cy={18}
                  r={1.35}
                  fill={shot.theme === 'light' ? 'rgba(4,71,155,0.16)' : 'rgba(186,230,253,0.18)'}
                />
              </pattern>
            </defs>
            <rect width={1920} height={1080} fill={`url(#cleanDotsV8_${index})`} />
          </svg>
        )}

        {/* Atmospheric Scrim */}
        {(shot.bgDim ?? 0) > 0 && (
          <AbsoluteFill
            style={{
              background:
                shot.theme === 'light'
                  ? `rgba(246, 245, 240, ${shot.bgDim})`
                  : shot.theme === 'sunset'
                    ? `rgba(24, 10, 16, ${shot.bgDim})`
                    : `rgba(8, 18, 40, ${shot.bgDim})`,
            }}
          />
        )}

        {/* Layer 1: Borderless Environmental FX */}
        {renderSceneFX(
          shot.fx?.filter((f) => f !== 'butterflies' && f !== 'butterfly-swarm' && f !== 'railing'),
          t,
          lt,
          dur,
          camX,
          camY,
          shot.theme,
          c?.faceAvoid,
          index + 30,
        )}

        {/* Layer 2: Mechanical Calibration Reticle */}
        {shot.hud?.reticle && (
          <ZankoHUDAccents t={t} frame={frame} theme={shot.theme} reticle={shot.hud.reticle} />
        )}

        {/* Layer 2.5: Pure Procedural Code Storytelling World (100% Pure Code Botanical Anemone, Robins, Dot-Matrix, Bridge FX!) */}
        {(shot.stories ?? []).map((st, sIdx) => (
          <CodeStoryWorld
            key={sIdx}
            kind={st.kind}
            variant={st.variant}
            t={t}
            start={shot.start}
            end={shot.end}
            theme={shot.theme}
            cx={st.cx}
            cy={st.cy}
            scale={st.scale}
            opacity={st.opacity}
          />
        ))}

        {/* Layer 3: Complete Character Sprite / Backlit Distant Silhouette */}
        {c && (() => {
          const charX = c.x + (c.dx ? lerp(0, c.dx, k) : 0);
          const charY = c.y + (c.dy ? lerp(0, c.dy, k) : 0);
          const charScale = logScale(c.scaleFrom ?? 0.98, c.scaleTo ?? 1.06, k);
          return (
            <>
              {c.castShadow && (
                <div
                  style={{
                    position: 'absolute',
                    left: charX,
                    top: charY + c.height * 0.44 * charScale,
                    width: c.height * 0.34 * charScale,
                    height: 24,
                    borderRadius: '50%',
                    background: 'radial-gradient(ellipse, rgba(6, 17, 36, 0.42) 0%, rgba(6, 17, 36, 0) 72%)',
                    transform: 'translate(-50%, -50%)',
                  }}
                />
              )}
              <Img
                src={staticFile(MV_ASSETS[c.asset])}
                style={{
                  position: 'absolute',
                  left: 0,
                  top: 0,
                  height: c.height,
                  width: 'auto',
                  transform: `translate3d(${charX.toFixed(1)}px, ${charY.toFixed(1)}px, 0) translate(-50%, -50%) scale(${(c.flipX ? -charScale : charScale).toFixed(4)}, ${charScale.toFixed(4)})`,
                  filter: c.grade && c.grade !== 'none' ? CHAR_GRADES[c.grade] : undefined,
                  WebkitMaskImage:
                    c.grade === 'silhouette'
                      ? 'linear-gradient(180deg, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.94) 76%, rgba(0,0,0,0.52) 100%)'
                      : undefined,
                }}
              />
            </>
          );
        })()}

        {/* Layer 4: Foreground FX (Railing & Morpho Butterflies) */}
        {renderSceneFX(
          shot.fx?.filter((f) => f === 'butterflies' || f === 'butterfly-swarm' || f === 'railing'),
          t,
          lt,
          dur,
          camX,
          camY,
          shot.theme,
          c?.faceAvoid,
          index + 50,
        )}

        {/* Layer 5: Steady Corner Stripes & Smooth Radial Audio EQ */}
        {shot.hud && (shot.hud.cornerStripes || shot.hud.radialEq) && (
          <ZankoHUDAccents
            t={t}
            frame={frame}
            theme={shot.theme}
            cornerStripes={shot.hud.cornerStripes}
            radialEq={shot.hud.radialEq}
            tag={shot.hud.tag}
          />
        )}

        {/* Layer 5.2: Non-Interfering Ambient Scientific / Aerodynamic Telemetry HUD */}
        {shot.scienceHUD && (
          <AmbientScienceHUD
            kind={shot.scienceHUD}
            t={t}
            start={shot.start}
            end={shot.end}
            theme={shot.theme}
            hudTheme={shot.hudTheme}
          />
        )}

        {/* Layer 5.5: V.W.P / Kamitsubaki Guest Character Nameplate + Typewriter Poetic Bio */}
        {shot.guestCard && (
          <GuestNameplate
            jpName={shot.guestCard.jpName}
            enName={shot.guestCard.enName}
            role={shot.guestCard.role}
            bioLines={shot.guestCard.bioLines}
            lt={lt}
            dur={dur}
          />
        )}

        {/* Layer 5.8: V9 High-Density Unified Light UI Motion Suites (4-Screen Galgame Panorama & VTuber Focus Studio!) */}
        {shot.galgameUI && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 76, pointerEvents: 'none' }}>
            <GalgameUISuite
              variant={shot.galgameUI}
              t={t}
              start={shot.start}
              end={shot.end}
              lyricLineL06={LYRICS_BY_ID['L06']}
              lyricLineL07={LYRICS_BY_ID['L07']}
            />
          </div>
        )}
        {shot.vtuberUI && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 76, pointerEvents: 'none' }}>
            <VTuberStudioUI
              variant={shot.vtuberUI}
              t={t}
              frame={frame}
              start={shot.start}
              end={shot.end}
              lyricLine={embeddedLine}
            />
          </div>
        )}

        {/* Layer 6: Highest Priority V8 Zero-Jitter Kinetic Lyrics */}
        <div style={{ position: 'absolute', inset: 0, zIndex: 80, pointerEvents: 'none' }}>
          {lyricList.map((spec, lIdx) => {
            const line = LYRICS_BY_ID[spec.lineId];
            if (!line) return null;
            return (
              <JizuraLyricEngine
                key={`${spec.lineId}_${lIdx}`}
                line={line}
                t={t}
                mode={spec.mode}
                theme={shot.theme}
                align={spec.align}
                echoDirection={spec.echoDirection}
                backdrop={spec.backdrop}
                bandStyle={spec.bandStyle}
                windowStart={spec.start}
                windowEnd={spec.end}
                focusJp={spec.focusJp}
                focusCn={spec.focusCn}
                legibleBackdrop={shot.kind === 'omni-video' || shot.kind === 'blender-3d'}
              />
            );
          })}
        </div>
      </AbsoluteFill>
    );
  };

  return (
    <ShotContainer
      t={t}
      start={shot.start}
      end={shot.end}
      enter={shot.enter}
      exit={shot.exit}
      enterDur={shot.enterDur}
      exitDur={shot.exitDur}
      glassGlint={shot.glassGlint}
      zIndex={10 + index}
    >
      {renderBody()}
    </ShotContainer>
  );
};
