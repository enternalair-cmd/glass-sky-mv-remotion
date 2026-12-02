import React from 'react';
import { AbsoluteFill } from 'remotion';
import { LyricLine } from '../data/mvLyrics';
import { clamp01, lerp } from '../lib/audio';
import {
  easeInOutQuart,
  easeOutCubic,
  easeOutExpo,
  easeOutQuint,
  logScale,
  seg,
} from '../lib/motion';

/**
 * V3 Zero-Jitter Kinetic Typography & Camera-Follow Lyric Engine.
 *
 * Strictly addresses all user feedback:
 * - ZERO cyclic beat-pulse text twitching/jumping anywhere! Every motion is purposeful & unidirectional.
 * - `center-hollow-echo`   : Smooth unidirectional outward expansion OR inward convergence (ZERO bouncing!)
 * - `dual-scroll-opposing` : Prominent legible main sung lyric + subtle opposing ambient ticker bands
 * - `beat-stamp-chars`     : Clean bare alternating-color giant typography on simple backgrounds (NO letter squares!),
 *                            gracefully falling back to one sleek frosted editorial bar on busy backgrounds!
 * - `camera-follow-h`      : Inspired by `pdoom-video` 01:30 & 01:43 — oversized wider-than-screen horizontal
 *                            lyric line tracked word-by-word by a smooth 2D camera, zooming onto the final words!
 * - `camera-follow-v`      : Inspired by `pdoom-video` 01:50 — tall vertical lyric column tracked downward!
 * - `converge-drop`, `perimeter-marquee`, `split-backdrop-pills`, `vertical-editorial`, `whisper-cinema`
 */

export type JizuraMode =
  | 'center-hollow-echo'
  | 'converge-drop'
  | 'beat-stamp-chars'
  | 'tight-dual-scroll'
  | 'multi-band-scroll'
  | 'perimeter-marquee'
  | 'split-backdrop-pills'
  | 'vertical-editorial'
  | 'whisper-cinema'
  | 'camera-follow-h'
  | 'camera-follow-v';

export interface JizuraLyricProps {
  line: LyricLine;
  t: number;
  mode: JizuraMode;
  theme?: 'light' | 'dark' | 'sunset';
  align?: 'center' | 'left' | 'right';
  /** For `center-hollow-echo`: unidirectional expansion direction */
  echoDirection?: 'outward' | 'inward';
  /** For `beat-stamp-chars`: 'clean' = bare high-contrast typography (no boxes!), 'busy' = single frosted lyric bar */
  backdrop?: 'clean' | 'busy';
  /** For `multi-band-scroll` (《残光》00:26-00:28): 'solid-accent' = 2x2 solid color bands, 'hollow-3tier' = 3x3 hollow staggered bands */
  bandStyle?: 'solid-accent' | 'hollow-3tier';
  windowStart?: number;
  windowEnd?: number;
  focusJp?: string;
  focusCn?: string;
  splitLeft?: string;
  splitRight?: string;
  layer?: 'all' | 'backdrop' | 'foreground';
  opacity?: number;
  /** Adds a subtle zero-edge feathered dark atmospheric halo behind lyrics over bright Omni/3D video scenes */
  legibleBackdrop?: boolean;
}

function getPalette(theme: 'light' | 'dark' | 'sunset') {
  if (theme === 'light') {
    return {
      ink: '#0d2240',
      inkAlt: '#ffffff',
      inkMuted: 'rgba(13, 34, 64, 0.36)',
      accent: '#04479B',
      accentBright: '#1a75d2',
      stroke: 'rgba(4, 71, 155, 0.42)',
      pillBg: 'rgba(255, 255, 255, 0.82)',
      pillBorder: 'rgba(4, 71, 155, 0.32)',
      glow: '0 4px 22px rgba(255, 255, 255, 0.72), 0 2px 10px rgba(4, 71, 155, 0.14)',
      bareOutline: '1.5px rgba(4, 71, 155, 0.55)',
      backdropText: 'rgba(4, 71, 155, 0.13)',
      backdropStroke: 'rgba(4, 71, 155, 0.28)',
    };
  }
  if (theme === 'sunset') {
    return {
      ink: '#fff7ed',
      inkAlt: '#fde68a',
      inkMuted: 'rgba(255, 232, 206, 0.42)',
      accent: '#fbbf24',
      accentBright: '#fde68a',
      stroke: 'rgba(251, 191, 36, 0.56)',
      pillBg: 'rgba(26, 12, 16, 0.74)',
      pillBorder: 'rgba(251, 191, 36, 0.44)',
      glow: '0 4px 26px rgba(12, 4, 8, 0.72), 0 0 22px rgba(251, 146, 60, 0.38)',
      bareOutline: '1.5px rgba(24, 10, 14, 0.65)',
      backdropText: 'rgba(255, 224, 178, 0.14)',
      backdropStroke: 'rgba(251, 191, 36, 0.34)',
    };
  }
  return {
    ink: '#f4faff',
    inkAlt: '#7dd3fc',
    inkMuted: 'rgba(210, 236, 255, 0.38)',
    accent: '#38bdf8',
    accentBright: '#bae6fd',
    stroke: 'rgba(125, 211, 252, 0.54)',
    pillBg: 'rgba(6, 18, 42, 0.74)',
    pillBorder: 'rgba(125, 211, 252, 0.4)',
    glow: '0 4px 24px rgba(3, 10, 26, 0.76), 0 0 20px rgba(56, 189, 248, 0.36)',
    bareOutline: '1.5px rgba(4, 16, 38, 0.68)',
    backdropText: 'rgba(186, 230, 253, 0.12)',
    backdropStroke: 'rgba(56, 189, 248, 0.3)',
  };
}

function getActiveWords(line: LyricLine, t: number) {
  const nonSpace = line.words.filter((w) => w.w.trim().length > 0);
  let activeIdx = 0;
  for (let i = 0; i < nonSpace.length; i++) {
    if (t >= nonSpace[i].s - 0.12) activeIdx = i;
  }
  return { nonSpace, activeIdx, currentWord: nonSpace[activeIdx] ?? nonSpace[0] };
}

export const JizuraLyricEngine: React.FC<JizuraLyricProps> = ({
  line,
  t,
  mode,
  theme = 'dark',
  align = 'center',
  echoDirection = 'outward',
  backdrop = 'clean',
  bandStyle = 'solid-accent',
  windowStart,
  windowEnd,
  focusJp,
  focusCn,
  splitLeft,
  splitRight,
  layer = 'all',
  opacity = 1,
  legibleBackdrop = false,
}) => {
  const s0 = windowStart ?? line.start;
  const s1 = windowEnd ?? line.end;
  if (t < s0 - 0.18 || t > s1 + 0.34) return null;

  const pal = getPalette(theme);
  const enter = easeOutExpo(seg(t, s0 - 0.1, s0 + 0.45));
  const exit = 1 - easeOutCubic(seg(t, s1 - 0.28, s1 + 0.22));
  const masterAlpha = clamp01(enter * exit) * opacity;
  if (masterAlpha < 0.01) return null;

  const jpText = focusJp ?? line.jp;
  const cnText = focusCn ?? line.cn;
  const { nonSpace, activeIdx, currentWord } = getActiveWords(line, t);
  const serifFont = '"Yu Mincho", "Noto Serif SC", serif';
  const sansFont = '"Noto Sans SC", "Yu Gothic", sans-serif';
  const monoFont = '"JetBrains Mono", monospace';

  // ---------------------------------------------------------------------------
  // MODE 1: CENTER-HOLLOW-ECHO (纯单向缓慢扩张或收缩空心回声，彻底杜绝抽搐！)
  // ---------------------------------------------------------------------------
  if (mode === 'center-hollow-echo') {
    const prog = easeOutCubic(seg(t, s0 - 0.08, s1));
    const echo1Scale =
      echoDirection === 'outward'
        ? logScale(1.04, 1.54, prog)
        : logScale(1.78, 1.02, prog);
    const echo2Scale =
      echoDirection === 'outward'
        ? logScale(1.12, 2.02, prog)
        : logScale(2.26, 1.08, prog);
    const echo1Op =
      echoDirection === 'outward'
        ? lerp(0.46, 0.07, prog)
        : lerp(0.1, 0.42, prog) * (1 - seg(prog, 0.82, 1.0));
    const echo2Op =
      echoDirection === 'outward'
        ? lerp(0.28, 0.03, prog)
        : lerp(0.06, 0.26, prog) * (1 - seg(prog, 0.82, 1.0));

    const jpLen = Array.from(jpText).length;
    const isOffCenter = align !== 'center';
    const heroSize = isOffCenter
      ? Math.min(60, Math.floor(880 / Math.max(8, jpLen * 1.12)))
      : Math.min(76, Math.floor(1520 / Math.max(8, jpLen * 1.12)));
    const echoSize = Math.round(heroSize * 1.06);
    const xShift = align === 'left' ? -365 : align === 'right' ? 365 : 0;

    return (
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          opacity: masterAlpha,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            position: 'relative',
            transform: `translateX(${xShift}px)`,
            maxWidth: isOffCenter ? 940 : 1620,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {/* Outer Unidirectional Hollow Stroke Echo (V8: Bright Luminous Pale Cyan-White on Dark Backgrounds like 03:21!) */}
          <div
            style={{
              position: 'absolute',
              fontFamily: serifFont,
              fontSize: echoSize,
              fontWeight: 700,
              letterSpacing: '0.14em',
              whiteSpace: 'nowrap',
              color: 'transparent',
              WebkitTextStroke:
                theme === 'dark'
                  ? '2.0px rgba(214, 240, 255, 0.78)'
                  : `1.8px ${pal.stroke}`,
              opacity: theme === 'dark' ? Math.min(0.68, echo2Op * 1.9) : echo2Op,
              transform: `scale(${echo2Scale.toFixed(4)})`,
            }}
          >
            {jpText}
          </div>

          {/* Inner Unidirectional Hollow Stroke Echo (V8: Crisp Pale Ice-White on Dark Backgrounds like 03:21!) */}
          <div
            style={{
              position: 'absolute',
              fontFamily: serifFont,
              fontSize: echoSize,
              fontWeight: 700,
              letterSpacing: '0.14em',
              whiteSpace: 'nowrap',
              color: 'transparent',
              WebkitTextStroke:
                theme === 'dark'
                  ? '2.4px rgba(240, 250, 255, 0.92)'
                  : `2.0px ${pal.accent}`,
              opacity: theme === 'dark' ? Math.min(0.86, echo1Op * 1.65) : echo1Op,
              transform: `scale(${echo1Scale.toFixed(4)})`,
            }}
          >
            {jpText}
          </div>

          {/* Smooth Serene Solid Center Hero Text (ZERO cyclic bouncing!) */}
          <div
            style={{
              position: 'relative',
              display: 'flex',
              flexWrap: 'nowrap',
              whiteSpace: 'nowrap',
              justifyContent: 'center',
              alignItems: 'baseline',
              gap: '0.12em',
              fontFamily: serifFont,
              fontSize: heroSize,
              fontWeight: 700,
              letterSpacing: '0.12em',
              transform: `translateY(${lerp(18, 0, enter).toFixed(1)}px)`,
              textShadow:
                theme === 'light'
                  ? '0 0 18px rgba(255,255,255,0.95), 0 0 8px rgba(255,255,255,0.9), 0 2px 10px rgba(4,71,155,0.18)'
                  : pal.glow,
            }}
          >
            {focusJp ? (
              <span style={{ color: pal.ink }}>{focusJp}</span>
            ) : (
              line.words.map((wd, idx) => {
                if (!wd.w.trim()) return <span key={idx} style={{ width: 22 }} />;
                const wIn = easeOutCubic(seg(t, wd.s - 0.14, wd.s + 0.24));
                return (
                  <span
                    key={idx}
                    style={{
                      display: 'inline-block',
                      color: wIn > 0.35 ? (wd.highlight ? pal.accentBright : pal.ink) : pal.inkMuted,
                      transform: `translateY(${lerp(10, 0, wIn).toFixed(1)}px)`,
                    }}
                  >
                    {wd.w}
                  </span>
                );
              })
            )}
          </div>

          {/* Clean Subtle CN Subtitle */}
          <div
            style={{
              marginTop: 22,
              display: 'inline-flex',
              alignItems: 'center',
              gap: 14,
              padding: '7px 22px',
              backgroundColor: pal.pillBg,
              border: `1px solid ${pal.pillBorder}`,
              backdropFilter: 'blur(8px)',
            }}
          >
            <span style={{ fontFamily: monoFont, fontSize: 11.5, letterSpacing: '0.2em', color: pal.accent }}>
              {line.id}
            </span>
            <span style={{ width: 1, height: 14, backgroundColor: pal.pillBorder }} />
            <span style={{ fontFamily: sansFont, fontSize: 20.5, letterSpacing: '0.16em', color: pal.ink }}>
              {cnText}
            </span>
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // ---------------------------------------------------------------------------
  // MODE 2: CAMERA-FOLLOW-H (精准还原 mexicat/pdoom-video `prompt.ts` 01:30 相机沿超宽单行歌词跟随 + 01:43 尾字推进聚焦!)
  // ---------------------------------------------------------------------------
  if (mode === 'camera-follow-h') {
    const words = nonSpace.length > 0 ? nonSpace : [{ w: jpText, s: s0, e: s1, highlight: true }];
    const charW = 104;
    const gapW = 46;
    const positions: Array<{ x0: number; x1: number; cx: number; width: number; word: (typeof words)[number] }> = [];
    let cursor = 0;
    for (const wd of words) {
      const wPx = Math.max(1, Array.from(wd.w).length) * charW;
      positions.push({ x0: cursor, x1: cursor + wPx, cx: cursor + wPx * 0.5, width: wPx, word: wd });
      cursor += wPx + gapW;
    }

    // Exact `pdoom-video` `prompt.ts` caretX(t, smooth=0.45): crisp easeOutExpo tracking onto each new token!
    let caretX = positions[0].x0;
    for (let i = 0; i < positions.length; i++) {
      const p = positions[i];
      if (t < p.word.s - 0.08) break;
      const kTok = easeOutExpo(seg(t, p.word.s - 0.08, Math.min(p.word.e, p.word.s + 0.52)));
      caretX = lerp(p.x0, p.x1, kTok);
    }

    // 3-Stage Logarithmic Zoom & Focus Curve modeled directly on `prompt.ts` `camAt(t)`:
    //  Stage 1 (first 62% of line): tight caret-tracking (`zoom 1.48 -> 1.24`, framed slightly ahead of caret)
    //  Stage 2 (mid breath): wider line overview (`zoom 1.24 -> 1.04`)
    //  Stage 3 (final 1-2 words — 01:43 signature!): deliberate logarithmic push-in (`1.04 -> 1.56`) locking onto the final word!
    const lastPos = positions[positions.length - 1];
    const midTime = lerp(s0, lastPos.word.s, 0.55);
    const kWide = easeInOutQuart(seg(t, midTime, lastPos.word.s));
    const kFinal = easeInOutQuart(seg(t, lastPos.word.s - 0.14, Math.min(s1, lastPos.word.e + 0.35)));

    const zoomBase = logScale(1.42, 1.04, kWide);
    const camZoom = logScale(zoomBase, 1.54, kFinal);

    // Camera center X glides smoothly from ahead-of-caret -> final word center!
    const camCxCaret = caretX - 160 / camZoom;
    const camCxFinal = lastPos.cx;
    const camCx = lerp(camCxCaret, camCxFinal, kFinal);

    // Clean vertical placement: lower unobstructed third on busy video/character scenes so lyrics never block center subject!
    const railCenterY = align === 'left' || legibleBackdrop ? 768 : 530;
    const tx = 960 - camCx;

    return (
      <AbsoluteFill style={{ pointerEvents: 'none', opacity: masterAlpha, overflow: 'hidden' }}>
        {/* World-Space 2D Affine Camera Container (matches `prompt.ts` `setTransform` around screen center!) */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `translate3d(0, 0, 0) scale(${camZoom.toFixed(4)})`,
            transformOrigin: `960px ${railCenterY}px`,
          }}
        >
          {/* Soft Feathered Gradient Atmospheric Scrim (boosted over bright Omni/3D footage for crisp legibility!) */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: railCenterY - 125,
              width: cursor + 580,
              height: 250,
              transform: `translate3d(${(tx - 240).toFixed(1)}px, 0, 0)`,
              background:
                theme === 'light'
                  ? 'linear-gradient(180deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.52) 30%, rgba(255,255,255,0.52) 70%, rgba(255,255,255,0) 100%)'
                  : theme === 'sunset'
                    ? `linear-gradient(180deg, rgba(22,8,16,0) 0%, rgba(22,8,16,${legibleBackdrop ? 0.62 : 0.42}) 30%, rgba(22,8,16,${legibleBackdrop ? 0.62 : 0.42}) 70%, rgba(22,8,16,0) 100%)`
                    : `linear-gradient(180deg, rgba(6,17,36,0) 0%, rgba(6,17,36,${legibleBackdrop ? 0.64 : 0.40}) 30%, rgba(6,17,36,${legibleBackdrop ? 0.64 : 0.40}) 70%, rgba(6,17,36,0) 100%)`,
            }}
          />

          {/* Horizontal Word Ribbon + Per-Word 3px Karaoke Underline + Live Caret */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: railCenterY - 58,
              display: 'flex',
              alignItems: 'baseline',
              gap: gapW,
              transform: `translate3d(${tx.toFixed(1)}px, 0, 0)`,
              whiteSpace: 'nowrap',
            }}
          >
            {positions.map(({ word }, idx) => {
              const isSung = t >= word.s - 0.1;
              const isActive = idx === activeIdx;
              const isPast = idx < activeIdx;
              const isLast = idx === positions.length - 1;
              const wordProg = clamp01(seg(t, word.s - 0.08, word.e));
              // `prompt.ts` subtle arrival flash -> steady ink -> dimmed past tokens (0.42)
              const flash = isSung ? Math.exp(-Math.max(0, t - word.s) / 0.16) : 0;
              const op = isActive || (isLast && kFinal > 0.15) ? 1 : isPast ? 0.4 : 0.18;
              // Gentle outward drift on older tokens during final-word focus (01:35 -> 01:43 vibe!)
              const driftX = isPast ? -(positions.length - 1 - idx) * 14 * kFinal : 0;

              return (
                <div
                  key={idx}
                  style={{
                    position: 'relative',
                    display: 'inline-block',
                    transform: `translateX(${driftX.toFixed(1)}px)`,
                    opacity: op,
                  }}
                >
                  <span
                    style={{
                      fontFamily: serifFont,
                      fontSize: 96,
                      fontWeight: 700,
                      letterSpacing: '0.08em',
                      color:
                        flash > 0.35
                          ? pal.accentBright
                          : isSung && (word.highlight || isLast)
                            ? pal.accent
                            : pal.ink,
                      textShadow: isActive || isLast ? pal.glow : 'none',
                    }}
                  >
                    {word.w}
                  </span>
                  {/* Crisp 3px Karaoke Fill Bar beneath active/sung word (exact `prompt.ts` detail!) */}
                  <div
                    style={{
                      position: 'absolute',
                      left: 0,
                      bottom: -8,
                      height: 3,
                      width: `${(wordProg * 100).toFixed(1)}%`,
                      backgroundColor: pal.accent,
                      opacity: isActive || (isLast && kFinal > 0.1) ? 0.95 : 0.35,
                    }}
                  />
                </div>
              );
            })}

            {/* Live Signal Vertical Caret locked to caretX */}
            <div
              style={{
                position: 'absolute',
                left: caretX + 10,
                top: 12,
                width: 3.5,
                height: 92,
                backgroundColor: pal.accent,
                boxShadow: `0 0 14px ${pal.accent}`,
                opacity: 0.92,
              }}
            />
          </div>
        </div>

        {/* Clean Fixed Bottom Translation Rail */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 118,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <div
            style={{
              padding: '6px 24px',
              backgroundColor: pal.pillBg,
              border: `1px solid ${pal.pillBorder}`,
              fontFamily: sansFont,
              fontSize: 20,
              letterSpacing: '0.18em',
              color: pal.ink,
            }}
          >
            {cnText}
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // ---------------------------------------------------------------------------
  // MODE 3: CAMERA-FOLLOW-V (精准还原 mexicat/pdoom-video `stack.ts` 01:50 — 竖排超长词块提前预动 + 阻尼弹簧逐拍锁定!)
  // ---------------------------------------------------------------------------
  if (mode === 'camera-follow-v') {
    const words = nonSpace.length > 0 ? nonSpace : [{ w: jpText, s: s0, e: s1, highlight: true }];
    const blockPitch = 308; // V8: Generous vertical spacing prevents any block overlap even at 1.24x final-word zoom!

    // Exact `stack.ts` beat-locked vertical stepping: LEAD=0.22 pre-move (`inQuad`) + critically damped spring settle!
    const springSettle = (dt: number): number => {
      if (dt <= 0) return 0;
      const w = 3.8;
      const z = 0.78;
      const wd = w * Math.sqrt(1 - z * z);
      const env = Math.exp(-z * w * dt);
      return clamp01(1 - env * (Math.cos(wd * dt) + (z / Math.sqrt(1 - z * z)) * Math.sin(wd * dt)));
    };

    let stepPos = 0;
    const LEAD = 0.22;
    for (let i = 1; i < words.length; i++) {
      const bt = words[i].s;
      if (t >= bt - LEAD) {
        if (t < bt) {
          const p = (t - (bt - LEAD)) / LEAD;
          stepPos += LEAD * p * p; // ease.inQuad anticipation right before the word!
        } else {
          stepPos += LEAD + (1 - LEAD) * springSettle(t - bt);
        }
      }
    }

    const lastIdx = words.length - 1;
    const stopZoomK = easeInOutQuart(seg(t, words[lastIdx].s - 0.1, Math.min(s1, words[lastIdx].e + 0.35)));
    const camScale = logScale(0.96, 1.24, stopZoomK);
    const camShiftY = 520 - stepPos * blockPitch;
    const colX = align === 'left' ? 420 : align === 'right' ? 1480 : 960;

    return (
      <AbsoluteFill style={{ pointerEvents: 'none', opacity: masterAlpha, overflow: 'hidden' }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `scale(${camScale.toFixed(4)})`,
            transformOrigin: `${colX}px 520px`,
          }}
        >
          {/* Vertical Precision Architectural Track Rail */}
          <div
            style={{
              position: 'absolute',
              left: colX - 110,
              top: 110,
              bottom: 110,
              width: 220,
              borderLeft: `1px solid ${pal.pillBorder}`,
              borderRight: `1px solid ${pal.pillBorder}`,
              opacity: 0.45,
            }}
          />

          <div
            style={{
              position: 'absolute',
              left: colX,
              top: 0,
              transform: `translate3d(-50%, ${camShiftY.toFixed(1)}px, 0)`,
            }}
          >
            {words.map((word, idx) => {
              const isSung = t >= word.s - 0.12;
              const isActive = idx === activeIdx;
              const dist = Math.abs(idx - stepPos);
              const depthOp = Math.max(0.14, 1 - dist * 0.46);
              const wordProg = clamp01(seg(t, word.s - 0.08, word.e));
              return (
                <div
                  key={idx}
                  style={{
                    position: 'absolute',
                    left: 0,
                    top: idx * blockPitch,
                    transform: 'translate(-50%, -50%)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 18,
                    opacity: depthOp,
                  }}
                >
                  {/* Technical Block Index Tag (`L.001` stack.ts homage!) */}
                  <div
                    style={{
                      fontFamily: monoFont,
                      fontSize: 11.5,
                      letterSpacing: '0.18em',
                      color: isActive ? pal.accent : pal.inkMuted,
                    }}
                  >
                    {`L.${String(idx + 1).padStart(2, '0')}`}
                  </div>

                  <div
                    style={{
                      position: 'relative',
                      padding: '14px 28px',
                      border: `1px solid ${isActive ? pal.accent : pal.pillBorder}`,
                      backgroundColor: isActive ? pal.pillBg : 'transparent',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    <span
                      style={{
                        fontFamily: serifFont,
                        fontSize: 82,
                        fontWeight: 700,
                        letterSpacing: '0.14em',
                        color: isSung && (word.highlight || isActive) ? pal.accentBright : pal.ink,
                        textShadow: isActive ? pal.glow : 'none',
                      }}
                    >
                      {word.w}
                    </span>
                    {/* Vertical/Horizontal progress indicator inside active block */}
                    <div
                      style={{
                        position: 'absolute',
                        left: 0,
                        bottom: 0,
                        height: 3,
                        width: `${(wordProg * 100).toFixed(1)}%`,
                        backgroundColor: pal.accent,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quiet Vertical CN Column placed cleanly on OPPOSITE margin (V8 FIX for 02:52: ZERO overlap with wide zoomed words like `してるなんて`!) */}
        <div
          style={{
            position: 'absolute',
            left: align === 'right' ? 110 : undefined,
            right: align === 'right' ? undefined : 110,
            top: 210,
            padding: '20px 16px',
            backgroundColor: pal.pillBg,
            borderLeft: `3px solid ${pal.accent}`,
            writingMode: 'vertical-rl',
            fontFamily: sansFont,
            fontSize: 21,
            letterSpacing: '0.24em',
            color: pal.ink,
          }}
        >
          {cnText}
        </div>
      </AbsoluteFill>
    );
  }

  // ---------------------------------------------------------------------------
  // MODE 4: BEAT-STAMP-CHARS (干净背景：无边框大号群青/白相嵌裸字逐字打出！复杂背景：标准单条优雅歌词框！)
  // ---------------------------------------------------------------------------
  if (mode === 'beat-stamp-chars') {
    const cleanChars = Array.from(jpText.trim());
    const nonSpaceCount = Math.max(1, cleanChars.filter((ch) => ch.trim().length > 0).length);
    const span = Math.max(0.8, s1 - s0 - 0.65);
    const stepDur = span / nonSpaceCount;
    const revealedNonSpace = Math.max(
      1,
      Math.min(nonSpaceCount, Math.floor((t - (s0 - 0.08)) / stepDur) + 1),
    );
    let seen = 0;
    let revealedCount = cleanChars.length;
    for (let i = 0; i < cleanChars.length; i++) {
      if (cleanChars[i].trim().length > 0) seen++;
      if (seen >= revealedNonSpace) {
        revealedCount = i + 1;
        break;
      }
    }

    if (backdrop === 'busy') {
      // Standard refined frosted editorial lyric bar when background elements are complex!
      const barLeft = align === 'left' ? 116 : align === 'right' ? 880 : 320;
      const barWidth = align === 'center' ? 1280 : 920;
      return (
        <AbsoluteFill style={{ pointerEvents: 'none', opacity: masterAlpha }}>
          <div
            style={{
              position: 'absolute',
              left: barLeft,
              bottom: 138,
              width: barWidth,
              padding: '20px 34px',
              backgroundColor: pal.pillBg,
              border: `1px solid ${pal.pillBorder}`,
              borderLeft: `4px solid ${pal.accent}`,
              backdropFilter: 'blur(10px)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: align === 'center' ? 'center' : 'flex-start',
              gap: 10,
            }}
          >
            <div
              style={{
                fontFamily: serifFont,
                fontSize: 48,
                fontWeight: 700,
                letterSpacing: '0.14em',
                color: pal.ink,
              }}
            >
              {cleanChars.slice(0, revealedCount).map((ch, idx) => (
                <span
                  key={idx}
                  style={{
                    display: 'inline-block',
                    color: idx === revealedCount - 1 ? pal.accentBright : pal.ink,
                  }}
                >
                  {ch}
                </span>
              ))}
            </div>
            <div
              style={{
                fontFamily: sansFont,
                fontSize: 20,
                letterSpacing: '0.18em',
                color: pal.inkMuted,
              }}
            >
              {cnText}
            </div>
          </div>
        </AbsoluteFill>
      );
    }

    // V7 P1 #7 FIX: Group semantic phrases (`whiteSpace: 'nowrap'`) & auto-fit fontSize so NO Japanese word EVER splits into orphan characters (`呼んでるよ / う`)!
    const xOffset = align === 'left' ? -345 : align === 'right' ? 345 : 0;
    const containerMaxW = align === 'center' ? 1520 : 860;
    const semanticPhrases = jpText.trim().split(/\s+/).filter(Boolean);
    const longestPhraseLen = Math.max(4, ...semanticPhrases.map((p) => Array.from(p).length));
    const totalCharLen = Array.from(jpText.trim()).length;
    const baseSize = align === 'center' ? 84 : 68;
    const fittedFontSize = Math.max(
      44,
      Math.min(
        baseSize,
        Math.floor(containerMaxW / (longestPhraseLen * 1.18)),
        semanticPhrases.length === 1 ? Math.floor(containerMaxW / (totalCharLen * 1.18)) : baseSize,
      ),
    );
    let globalIdx = 0;

    return (
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          opacity: masterAlpha,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <div
          style={{
            transform: `translateX(${xOffset}px)`,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            maxWidth: containerMaxW,
          }}
        >
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              alignItems: 'baseline',
              columnGap: '0.42em',
              rowGap: '0.18em',
              fontFamily: serifFont,
              fontSize: fittedFontSize,
              fontWeight: 700,
              letterSpacing: '0.1em',
            }}
          >
            {semanticPhrases.map((phrase, pIdx) => {
              const pChars = Array.from(phrase);
              const phraseStartIdx = globalIdx;
              globalIdx += pChars.length + 1;
              return (
                <span key={`ph_${pIdx}`} style={{ display: 'inline-flex', whiteSpace: 'nowrap' }}>
                  {pChars.map((ch, localI) => {
                    const idx = phraseStartIdx + localI;
                    if (idx >= revealedCount) return null;
                    const charBorn = s0 - 0.08 + idx * (stepDur * 0.85);
                    const age = Math.max(0, t - charBorn);
                    const pop = easeOutExpo(seg(age, 0, 0.22));
                    const useAlt = idx % 2 === 1;
                    const charColor =
                      theme === 'light'
                        ? useAlt
                          ? '#04479B'
                          : '#0d2240'
                        : useAlt
                          ? pal.accentBright
                          : '#ffffff';
                    return (
                      <span
                        key={idx}
                        style={{
                          display: 'inline-block',
                          color: charColor,
                          WebkitTextStroke: theme === 'light' && useAlt ? '0.6px rgba(255,255,255,0.65)' : undefined,
                          textShadow: pal.glow,
                          opacity: pop,
                          transform: `translateY(${lerp(20, 0, pop).toFixed(1)}px) scale(${lerp(1.14, 1.0, pop).toFixed(3)})`,
                        }}
                      >
                        {ch}
                      </span>
                    );
                  })}
                </span>
              );
            })}
          </div>

          <div
            style={{
              marginTop: 22,
              fontFamily: sansFont,
              fontSize: 22,
              fontWeight: 500,
              letterSpacing: '0.2em',
              color: pal.ink,
              textShadow: pal.glow,
            }}
          >
            {cnText}
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // ---------------------------------------------------------------------------
  // MODE 5: TIGHT-DUAL-SCROLL (精准还原《残光》BV1P7aJ6LEJ1 第 19 秒: 上下滚动条紧贴巨大主歌词！)
  // Upper row: low-opacity hollow/soft ghost text hugging ~18px above cap-height
  // Center:    huge glowing white/cobalt serif main sung phrase
  // Lower row: solid high-contrast deep-ink text hugging ~14px below baseline scrolling opposite!
  // ---------------------------------------------------------------------------
  if (mode === 'tight-dual-scroll') {
    const dt = Math.max(0, t - s0);
    const upperShift = (dt * 155) % 1600;
    const lowerShift = (dt * 175) % 1600;
    const jpLen = Array.from(jpText).length;
    const reps = Math.max(8, Math.ceil(64 / Math.max(2, jpLen)));
    const repeatPhrase = Array(reps).fill(jpText).join('    ');
    const heroFontSize = Math.min(106, Math.floor(1620 / Math.max(9, jpLen * 1.14)));
    // V5 Staged Beat Choreography: Center Lyric First -> Upper Hollow Scroll -> Lower Solid Ink Scroll!
    const upperBandIn = easeOutExpo(seg(dt, 0.72, 1.38));
    const lowerBandIn = easeOutExpo(seg(dt, 1.48, 2.15));
    const lowerSolidColor =
      theme === 'light' ? '#071633' : theme === 'sunset' ? '#fde68a' : '#dbeafe';
    const upperStrokeColor =
      theme === 'light'
        ? 'rgba(4, 71, 155, 0.48)'
        : theme === 'sunset'
          ? 'rgba(253, 224, 138, 0.56)'
          : 'rgba(186, 230, 253, 0.56)';
    const heroHalo =
      theme === 'light'
        ? '0 0 22px rgba(255,255,255,0.96), 0 0 8px rgba(255,255,255,0.92), 0 2px 12px rgba(4,71,155,0.22)'
        : '0 0 28px rgba(4,14,34,0.88), 0 0 18px rgba(56,189,248,0.46)';

    return (
      <AbsoluteFill style={{ pointerEvents: 'none', opacity: masterAlpha, justifyContent: 'center', alignItems: 'center' }}>
        <div
          style={{
            width: 1920,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 8,
            transform: `translateY(${lerp(18, 0, enter).toFixed(1)}px)`,
          }}
        >
          {/* Stage 2: Upper Hugging Ghost Row (hollow architectural stroke directly above main lyric!) */}
          <div
            style={{
              width: '100%',
              overflow: 'hidden',
              lineHeight: 1.04,
              opacity: upperBandIn,
              transform: `translateY(${lerp(22, 0, upperBandIn).toFixed(1)}px)`,
            }}
          >
            <div
              style={{
                whiteSpace: 'nowrap',
                fontFamily: serifFont,
                fontSize: 56,
                fontWeight: 700,
                letterSpacing: '0.18em',
                color: 'transparent',
                WebkitTextStroke: `1.5px ${upperStrokeColor}`,
                opacity: 0.62,
                transform: `translateX(${(-1600 + upperShift).toFixed(1)}px)`,
              }}
            >
              {repeatPhrase}
            </div>
          </div>

          {/* Stage 1: Giant Glowing Single-Line Center Hero Lyric appears FIRST! */}
          <div
            style={{
              display: 'flex',
              flexWrap: 'nowrap',
              whiteSpace: 'nowrap',
              justifyContent: 'center',
              alignItems: 'baseline',
              gap: '0.12em',
              padding: '0 72px',
              fontFamily: serifFont,
              fontSize: heroFontSize,
              fontWeight: 700,
              letterSpacing: '0.12em',
              lineHeight: 1.06,
              textShadow: heroHalo,
            }}
          >
            {focusJp ? (
              <span style={{ color: pal.ink }}>{focusJp}</span>
            ) : (
              line.words.map((wd, idx) => {
                if (!wd.w.trim()) return <span key={idx} style={{ width: 20 }} />;
                const lit = t >= wd.s - 0.12;
                return (
                  <span
                    key={idx}
                    style={{ color: lit ? (wd.highlight ? pal.accentBright : pal.ink) : pal.inkMuted }}
                  >
                    {wd.w}
                  </span>
                );
              })
            )}
          </div>

          {/* Stage 3: Lower Hugging Solid High-Contrast Ink Row scrolling opposite */}
          <div
            style={{
              width: '100%',
              overflow: 'hidden',
              lineHeight: 1.04,
              opacity: lowerBandIn,
              transform: `translateY(${lerp(-22, 0, lowerBandIn).toFixed(1)}px)`,
            }}
          >
            <div
              style={{
                whiteSpace: 'nowrap',
                fontFamily: serifFont,
                fontSize: 54,
                fontWeight: 700,
                letterSpacing: '0.18em',
                color: lowerSolidColor,
                textShadow: theme === 'dark' ? '0 2px 12px rgba(4,12,30,0.82)' : undefined,
                opacity: theme === 'light' ? 0.88 : 0.78,
                transform: `translateX(${(-lowerShift).toFixed(1)}px)`,
              }}
            >
              {repeatPhrase}
            </div>
          </div>

          {/* Quiet CN translation caption cleanly below lower hugging strip */}
          <div
            style={{
              marginTop: 18,
              padding: '5px 22px',
              backgroundColor: pal.pillBg,
              border: `1px solid ${pal.pillBorder}`,
              fontFamily: sansFont,
              fontSize: 19.5,
              letterSpacing: '0.2em',
              color: pal.ink,
            }}
          >
            {cnText}
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // ---------------------------------------------------------------------------
  // MODE 5B: MULTI-BAND-SCROLL (精准还原《残光》00:26–00:28 + V5 三段式分拍登场!)
  // Stage 1: Center Giant Hero Lyric appears FIRST!
  // Stage 2: First inner pair of scroll bands (1 above + 1 below) expands out!
  // Stage 3: Second outer pair of scroll bands (and 3rd hollow tier) expands out!
  // ---------------------------------------------------------------------------
  if (mode === 'multi-band-scroll') {
    // V7 P1 #8 FIX: Outer scroll bands display English/Romaji (`line.enSub`) & Chinese translation (`cnText`) instead of repeating identical JP 4x!
    // Plus soft horizontal alpha mask over the right-side character when `align === 'left'` (`M10` 01:16)!
    const dt = Math.max(0, t - s0);
    const jpLen = Array.from(jpText).length;
    const stripReps = Math.max(8, Math.ceil(64 / Math.max(2, jpLen)));
    const stripPhraseJp = Array(stripReps).fill(jpText).join('     ');
    const enSeed = (line.enSub || jpText).toUpperCase();
    const stripPhraseEn = Array(Math.max(6, Math.ceil(72 / Math.max(8, enSeed.length)))).fill(enSeed).join('   ///   ');
    const stripPhraseCn = Array(Math.max(8, Math.ceil(64 / Math.max(4, cnText.length)))).fill(cnText).join('     ');
    const solidHeroSize = Math.min(96, Math.floor(1560 / Math.max(9, jpLen * 1.15)));
    const hollowHeroSize = Math.min(98, Math.floor(1560 / Math.max(9, jpLen * 1.14)));
    const accentBandBg =
      theme === 'sunset'
        ? 'rgba(253, 224, 138, 0.88)'
        : theme === 'light'
          ? 'rgba(186, 230, 253, 0.88)'
          : 'rgba(125, 211, 252, 0.86)';
    const accentBandText = theme === 'sunset' ? '#3a1a0e' : '#061a3e';
    const seamCol = theme === 'sunset' ? 'rgba(58, 26, 14, 0.35)' : 'rgba(6, 26, 62, 0.35)';
    const charSoftMask =
      align === 'left'
        ? 'linear-gradient(90deg, rgba(0,0,0,0.96) 0%, rgba(0,0,0,0.96) 48%, rgba(0,0,0,0.24) 74%, rgba(0,0,0,0.20) 100%)'
        : undefined;

    const tier1In = easeOutExpo(seg(dt, 1.15, 1.85));
    const tier2In = easeOutExpo(seg(dt, 2.35, 3.05));
    const tier3In = easeOutExpo(seg(dt, 3.45, 4.15));

    if (bandStyle === 'solid-accent') {
      const renderSolidRow = (
        rowIdx: number,
        dir: 1 | -1,
        revealK: number,
        slideFromY: number,
        textContent: string,
        isOuter = false,
      ) => {
        const speed = 130 + rowIdx * 32;
        const phase = rowIdx * 240;
        const shift = (dt * speed + phase) % 1400;
        const tx = dir === 1 ? -1400 + shift : -shift;
        return (
          <div
            key={`sb_${dir}_${rowIdx}`}
            style={{
              width: '100%',
              height: Math.round((isOuter ? 44 : 54) * revealK),
              opacity: revealK * (isOuter ? 0.82 : 0.94),
              backgroundColor: isOuter
                ? theme === 'sunset'
                  ? 'rgba(32, 14, 22, 0.72)'
                  : 'rgba(8, 24, 54, 0.72)'
                : accentBandBg,
              borderTop: revealK > 0.05 ? `1.5px solid ${seamCol}` : 'none',
              borderBottom: revealK > 0.05 ? `1.5px solid ${seamCol}` : 'none',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              transform: `translateY(${(slideFromY * (1 - revealK)).toFixed(1)}px)`,
              WebkitMaskImage: charSoftMask,
            }}
          >
            <div
              style={{
                whiteSpace: 'nowrap',
                fontFamily: isOuter && rowIdx === 0 ? monoFont : serifFont,
                fontSize: isOuter ? 24 : 36,
                fontWeight: 700,
                letterSpacing: '0.2em',
                color: isOuter ? pal.accentBright : accentBandText,
                transform: `translateX(${tx.toFixed(1)}px)`,
              }}
            >
              {textContent}
            </div>
          </div>
        );
      };

      const yOffset = align === 'left' ? 140 : 0;

      return (
        <AbsoluteFill style={{ pointerEvents: 'none', opacity: masterAlpha, justifyContent: 'center', alignItems: 'center' }}>
          <div
            style={{
              width: 1920,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              transform: `translateY(${yOffset}px)`,
            }}
          >
            {/* Stage 3: Outer Top Band — English Poetic Subtitle */}
            {renderSolidRow(0, 1, tier2In, 24, stripPhraseEn, true)}
            {/* Stage 2: Inner Top Band — Japanese Sung Lyric */}
            {renderSolidRow(1, -1, tier1In, 16, stripPhraseJp, false)}

            {/* Stage 1: Central Slot Holding Single-Line Giant Glowing Lyric */}
            <div
              style={{
                width: '100%',
                padding: '22px 72px',
                backgroundColor: theme === 'sunset' ? 'rgba(20, 8, 16, 0.76)' : 'rgba(6, 17, 36, 0.74)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: align === 'left' ? 'flex-start' : 'center',
                gap: 8,
                WebkitMaskImage: charSoftMask,
              }}
            >
              <div
                style={{
                  whiteSpace: 'nowrap',
                  fontFamily: serifFont,
                  fontSize: align === 'left' ? Math.min(72, solidHeroSize) : solidHeroSize,
                  fontWeight: 700,
                  letterSpacing: '0.12em',
                  color: '#ffffff',
                  textShadow: `0 0 24px ${pal.accent}, 3px 0 0 rgba(56,189,248,0.55)`,
                  transform: `scale(${lerp(1.06, 1.0, enter).toFixed(3)})`,
                }}
              >
                {jpText}
              </div>
              <div style={{ fontFamily: sansFont, fontSize: 19.5, letterSpacing: '0.22em', color: pal.accentBright }}>
                {cnText}
              </div>
            </div>

            {/* Stage 2: Inner Bottom Band — Chinese Poetic Translation */}
            {renderSolidRow(2, 1, tier1In, -16, stripPhraseCn, false)}
            {/* Stage 3: Outer Bottom Band — English Poetic Subtitle */}
            {renderSolidRow(3, -1, tier2In, -24, stripPhraseEn, true)}
          </div>
        </AbsoluteFill>
      );
    }

    // 'hollow-3tier' (V7: Adds subtle dark-indigo atmospheric contrast band behind text over bright 3D Airship + bilingual outer tiers!)
    const renderHollowTier = (
      rowIdx: number,
      dir: 1 | -1,
      op: number,
      revealK: number,
      slideFromY: number,
      textContent: string,
    ) => {
      const speed = 115 + rowIdx * 28;
      const shift = (dt * speed + rowIdx * 290) % 1500;
      const tx = dir === 1 ? -1500 + shift : -shift;
      return (
        <div
          key={`ht_${dir}_${rowIdx}`}
          style={{
            width: '100%',
            overflow: 'hidden',
            lineHeight: 0.96,
            opacity: revealK,
            transform: `translateY(${(slideFromY * (1 - revealK)).toFixed(1)}px)`,
          }}
        >
          <div
            style={{
              whiteSpace: 'nowrap',
              fontFamily: serifFont,
              fontSize: 48,
              fontWeight: 700,
              letterSpacing: '0.18em',
              color: 'transparent',
              WebkitTextStroke: `1.8px ${pal.stroke}`,
              opacity: op,
              transform: `translateX(${tx.toFixed(1)}px)`,
            }}
          >
            {textContent}
          </div>
        </div>
      );
    };

    return (
      <AbsoluteFill style={{ pointerEvents: 'none', opacity: masterAlpha, justifyContent: 'flex-end', alignItems: 'center', paddingBottom: 122 }}>
        <div
          style={{
            width: 1920,
            padding: '28px 0 18px',
            background: legibleBackdrop
              ? 'linear-gradient(180deg, rgba(6,17,38,0) 0%, rgba(6,17,38,0.68) 28%, rgba(6,17,38,0.74) 76%, rgba(6,17,38,0) 100%)'
              : undefined,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 4,
          }}
        >
          {renderHollowTier(0, 1, 0.34, tier3In, 24, stripPhraseEn)}
          {renderHollowTier(1, -1, 0.56, tier2In, 16, stripPhraseCn)}
          {renderHollowTier(2, 1, 0.72, tier1In, 10, stripPhraseJp)}

          <div
            style={{
              whiteSpace: 'nowrap',
              padding: '10px 64px',
              fontFamily: serifFont,
              fontSize: hollowHeroSize,
              fontWeight: 700,
              letterSpacing: '0.12em',
              color: '#FFFFFF',
              textShadow: '0 4px 26px rgba(4, 12, 32, 0.96), 0 0 22px rgba(56, 189, 248, 0.55)',
            }}
          >
            {jpText}
          </div>

          {renderHollowTier(3, -1, 0.72, tier1In, -10, stripPhraseCn)}
          {renderHollowTier(4, 1, 0.44, tier2In, -16, stripPhraseEn)}

          <div
            style={{
              marginTop: 12,
              padding: '6px 24px',
              backgroundColor: 'rgba(6, 18, 42, 0.84)',
              border: `1.5px solid ${pal.pillBorder}`,
              fontFamily: sansFont,
              fontSize: 20,
              letterSpacing: '0.2em',
              color: '#F4FAFF',
            }}
          >
            {cnText}
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // ---------------------------------------------------------------------------
  // MODE 6: CONVERGE-DROP (左右飞入平滑拼合 + 收尾优雅坠落，零抽搐)
  // ---------------------------------------------------------------------------
  if (mode === 'converge-drop') {
    const midIdx = Math.max(1, Math.ceil(jpText.length / 2));
    const leftChars = Array.from(jpText.slice(0, midIdx));
    const rightChars = Array.from(jpText.slice(midIdx));
    const snapIn = easeOutExpo(seg(t, s0 - 0.08, s0 + 0.52));
    const dropK = seg(t, s1 - 0.62, s1 + 0.04);
    const xOffset = align === 'left' ? -255 : align === 'right' ? 255 : 0;
    const fontSize = align === 'center' ? 82 : 68;

    return (
      <AbsoluteFill style={{ pointerEvents: 'none', opacity: masterAlpha }}>
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: 462,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            transform: `translateX(${xOffset}px)`,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: serifFont,
              fontSize,
              fontWeight: 700,
              letterSpacing: '0.12em',
              color: pal.ink,
              textShadow: pal.glow,
            }}
          >
            <div style={{ display: 'flex', transform: `translateX(${lerp(-420, 0, snapIn).toFixed(1)}px)` }}>
              {leftChars.map((ch, idx) => {
                const staggerDrop = clamp01((dropK - idx * 0.05) / 0.58);
                const dy = staggerDrop * staggerDrop * 260;
                const rot = staggerDrop * (idx % 2 === 0 ? -12 : 9);
                return (
                  <span
                    key={`L_${idx}`}
                    style={{
                      display: 'inline-block',
                      transform: `translateY(${dy.toFixed(1)}px) rotate(${rot.toFixed(1)}deg)`,
                      opacity: 1 - staggerDrop * 0.95,
                    }}
                  >
                    {ch === ' ' ? '\u00A0' : ch}
                  </span>
                );
              })}
            </div>
            <div style={{ display: 'flex', transform: `translateX(${lerp(420, 0, snapIn).toFixed(1)}px)` }}>
              {rightChars.map((ch, idx) => {
                const totalIdx = leftChars.length + idx;
                const staggerDrop = clamp01((dropK - totalIdx * 0.05) / 0.58);
                const dy = staggerDrop * staggerDrop * 280;
                const rot = staggerDrop * (idx % 2 === 0 ? 14 : -10);
                return (
                  <span
                    key={`R_${idx}`}
                    style={{
                      display: 'inline-block',
                      color: idx >= rightChars.length - 3 ? pal.accentBright : pal.ink,
                      transform: `translateY(${dy.toFixed(1)}px) rotate(${rot.toFixed(1)}deg)`,
                      opacity: 1 - staggerDrop * 0.95,
                    }}
                  >
                    {ch === ' ' ? '\u00A0' : ch}
                  </span>
                );
              })}
            </div>
          </div>

          <div
            style={{
              marginTop: 24,
              fontFamily: sansFont,
              fontSize: 21,
              letterSpacing: '0.2em',
              color: pal.ink,
              opacity: snapIn * (1 - dropK),
              padding: '6px 20px',
              backgroundColor: pal.pillBg,
              borderLeft: `3px solid ${pal.accent}`,
            }}
          >
            {cnText}
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // ---------------------------------------------------------------------------
  // MODE 7: PERIMETER-MARQUEE (四边滚动轨道 + 沉稳正中发光主词，零抖动)
  // ---------------------------------------------------------------------------
  if (mode === 'perimeter-marquee') {
    const scroll = (t - s0) * 145;
    const mReps = Math.max(8, Math.ceil(60 / Math.max(2, jpText.length)));
    const strip = Array(mReps).fill(jpText).join('   /   ');
    const heroWord = focusJp ?? currentWord?.w ?? jpText;
    const heroIn = easeOutExpo(seg(t, s0 - 0.06, s0 + 0.42));

    return (
      <AbsoluteFill style={{ pointerEvents: 'none', opacity: masterAlpha }}>
        <div
          style={{
            position: 'absolute',
            left: 72,
            right: 72,
            top: 96,
            height: 34,
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              whiteSpace: 'nowrap',
              fontFamily: serifFont,
              fontSize: 19,
              letterSpacing: '0.26em',
              color: pal.inkMuted,
              transform: `translateX(${(-(scroll % 1100)).toFixed(1)}px)`,
            }}
          >
            {strip}
          </div>
        </div>
        <div
          style={{
            position: 'absolute',
            left: 72,
            right: 72,
            bottom: 92,
            height: 34,
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              whiteSpace: 'nowrap',
              fontFamily: serifFont,
              fontSize: 19,
              letterSpacing: '0.26em',
              color: pal.inkMuted,
              transform: `translateX(${(-1100 + (scroll % 1100)).toFixed(1)}px)`,
            }}
          >
            {strip}
          </div>
        </div>
        <div
          style={{
            position: 'absolute',
            left: 58,
            top: 140,
            bottom: 140,
            width: 32,
            overflow: 'hidden',
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              writingMode: 'vertical-rl',
              whiteSpace: 'nowrap',
              fontFamily: serifFont,
              fontSize: 18,
              letterSpacing: '0.28em',
              color: pal.inkMuted,
              transform: `translateY(${(-(scroll * 0.6) % 800).toFixed(1)}px)`,
            }}
          >
            {strip}
          </div>
        </div>
        <div
          style={{
            position: 'absolute',
            right: 58,
            top: 140,
            bottom: 140,
            width: 32,
            overflow: 'hidden',
            display: 'flex',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              writingMode: 'vertical-rl',
              whiteSpace: 'nowrap',
              fontFamily: serifFont,
              fontSize: 18,
              letterSpacing: '0.28em',
              color: pal.inkMuted,
              transform: `translateY(${(-800 + ((scroll * 0.6) % 800)).toFixed(1)}px)`,
            }}
          >
            {strip}
          </div>
        </div>

        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              transform: `translateY(${lerp(18, 0, heroIn).toFixed(1)}px)`,
            }}
          >
            <div
              style={{
                fontFamily: serifFont,
                fontSize: 98,
                fontWeight: 700,
                letterSpacing: '0.22em',
                paddingLeft: '0.22em',
                color: pal.ink,
                textShadow: pal.glow,
              }}
            >
              {heroWord}
            </div>
            <div
              style={{
                marginTop: 18,
                padding: '6px 22px',
                backgroundColor: pal.pillBg,
                border: `1px solid ${pal.pillBorder}`,
                fontFamily: sansFont,
                fontSize: 20,
                letterSpacing: '0.18em',
                color: pal.accentBright,
              }}
            >
              {cnText}
            </div>
          </div>
        </AbsoluteFill>
      </AbsoluteFill>
    );
  }

  // ---------------------------------------------------------------------------
  // MODE 8: SPLIT-BACKDROP-PILLS (巨幅左右背景书法 + 底部平滑胶囊字幕，零跳动)
  // ---------------------------------------------------------------------------
  if (mode === 'split-backdrop-pills') {
    const parts = jpText.split(/\s+/).filter(Boolean);
    const leftWord = splitLeft ?? (parts.length > 1 ? parts[0] : jpText.slice(0, Math.ceil(jpText.length / 2)));
    const rightWord =
      splitRight ?? (parts.length > 1 ? parts.slice(1).join(' ') : jpText.slice(Math.ceil(jpText.length / 2)));
    const slideIn = easeOutExpo(seg(t, s0 - 0.1, s0 + 0.65));
    const showBack = layer === 'all' || layer === 'backdrop';
    const showFront = layer === 'all' || layer === 'foreground';

    return (
      <AbsoluteFill style={{ pointerEvents: 'none', opacity: masterAlpha }}>
        {showBack && (
          <>
            <div
              style={{
                position: 'absolute',
                left: 88,
                top: 195,
                fontFamily: serifFont,
                fontSize: 154,
                fontWeight: 700,
                lineHeight: 1.06,
                letterSpacing: '0.08em',
                color: pal.backdropText,
                WebkitTextStroke: `2px ${pal.backdropStroke}`,
                maxWidth: 740,
                transform: `translateX(${lerp(-70, 0, slideIn).toFixed(1)}px)`,
              }}
            >
              {leftWord}
            </div>
            <div
              style={{
                position: 'absolute',
                right: 88,
                bottom: 245,
                textAlign: 'right',
                fontFamily: serifFont,
                fontSize: 142,
                fontWeight: 700,
                lineHeight: 1.08,
                letterSpacing: '0.08em',
                color: pal.backdropText,
                WebkitTextStroke: `2px ${pal.backdropStroke}`,
                maxWidth: 780,
                transform: `translateX(${lerp(70, 0, slideIn).toFixed(1)}px)`,
              }}
            >
              {rightWord}
            </div>
          </>
        )}

        {showFront && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 132,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 12 }}>
              {nonSpace.map((wd, idx) => {
                const isActive = idx === activeIdx;
                const isSung = idx <= activeIdx;
                return (
                  <span
                    key={idx}
                    style={{
                      padding: '8px 20px',
                      borderRadius: 4,
                      backgroundColor: isActive ? pal.accent : pal.pillBg,
                      border: `1.5px solid ${isActive ? pal.accentBright : pal.pillBorder}`,
                      fontFamily: serifFont,
                      fontSize: 31,
                      fontWeight: 700,
                      letterSpacing: '0.14em',
                      color: isActive ? '#061124' : isSung ? pal.ink : pal.inkMuted,
                    }}
                  >
                    {wd.w}
                  </span>
                );
              })}
            </div>
            <div
              style={{
                padding: '4px 18px',
                backgroundColor: pal.pillBg,
                fontFamily: sansFont,
                fontSize: 19,
                letterSpacing: '0.18em',
                color: pal.ink,
              }}
            >
              {cnText}
            </div>
          </div>
        )}
      </AbsoluteFill>
    );
  }

  // ---------------------------------------------------------------------------
  // MODE 9: VERTICAL-EDITORIAL (极简日式竖排诗笺)
  // ---------------------------------------------------------------------------
  if (mode === 'vertical-editorial') {
    const slide = easeOutQuint(seg(t, s0 - 0.1, s0 + 0.65));
    const isLeft = align === 'left';
    return (
      <AbsoluteFill style={{ pointerEvents: 'none', opacity: masterAlpha }}>
        <div
          style={{
            position: 'absolute',
            top: 158,
            left: isLeft ? 108 : undefined,
            right: isLeft ? undefined : 114,
            padding: '32px 28px',
            backgroundColor: pal.pillBg,
            border: `1px solid ${pal.pillBorder}`,
            borderTop: `3px solid ${pal.accent}`,
            backdropFilter: 'blur(10px)',
            display: 'flex',
            flexDirection: 'row-reverse',
            alignItems: 'flex-start',
            gap: 24,
            transform: `translateY(${lerp(24, 0, slide).toFixed(1)}px)`,
          }}
        >
          <div
            style={{
              writingMode: 'vertical-rl',
              fontFamily: serifFont,
              fontSize: 44,
              fontWeight: 700,
              letterSpacing: '0.2em',
              lineHeight: 1.35,
              color: pal.ink,
              maxHeight: 650,
            }}
          >
            {line.words.map((wd, idx) => {
              const lit = t >= wd.s - 0.12;
              return (
                <span
                  key={idx}
                  style={{
                    color: lit ? (wd.highlight ? pal.accentBright : pal.ink) : pal.inkMuted,
                  }}
                >
                  {wd.w}
                </span>
              );
            })}
          </div>
          <div style={{ width: 1, height: 420, backgroundColor: pal.pillBorder, alignSelf: 'center' }} />
          <div
            style={{
              writingMode: 'vertical-rl',
              fontFamily: sansFont,
              fontSize: 19,
              letterSpacing: '0.22em',
              color: pal.inkMuted,
              maxHeight: 620,
              paddingTop: 12,
            }}
          >
            {cnText}
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // ---------------------------------------------------------------------------
  // MODE 10: WHISPER-CINEMA (2.39:1 电影低语字幕 — 仅当句子内嵌短引语时单独浮现引语，绝不重复整句!)
  // ---------------------------------------------------------------------------
  const quoteMatch = jpText.match(/「([^」]+)」/);
  const extractedQuote = quoteMatch ? `「${quoteMatch[1]}」` : null;
  const whisperQuote =
    extractedQuote && extractedQuote.length < jpText.trim().length - 3 ? extractedQuote : null;
  const reveal = easeOutExpo(seg(t, s0 - 0.1, s0 + 0.5));

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity: masterAlpha }}>
      {whisperQuote && (
        <div
          style={{
            position: 'absolute',
            left: align === 'right' ? 980 : 128,
            top: 332,
            fontFamily: serifFont,
            fontSize: 48,
            fontWeight: 700,
            letterSpacing: '0.18em',
            color: pal.accentBright,
            textShadow: pal.glow,
            opacity: easeOutCubic(seg(t, s0 + 2.45, s0 + 3.15)),
            transform: `translateY(${lerp(18, 0, reveal).toFixed(1)}px)`,
          }}
        >
          {whisperQuote}
        </div>
      )}

      <div
        style={{
          position: 'absolute',
          left: 160,
          right: 160,
          bottom: 162,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          transform: `translateY(${lerp(16, 0, reveal).toFixed(1)}px)`,
        }}
      >
        <div
          style={{
            padding: '10px 30px',
            backgroundColor: pal.pillBg,
            border: `1px solid ${pal.pillBorder}`,
            backdropFilter: 'blur(8px)',
            display: 'inline-flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <div
            style={{
              fontFamily: serifFont,
              fontSize: 38,
              fontWeight: 700,
              letterSpacing: '0.18em',
              color: pal.ink,
              textShadow: pal.glow,
            }}
          >
            {jpText}
          </div>
          <div style={{ fontFamily: sansFont, fontSize: 18.5, letterSpacing: '0.2em', color: pal.accentBright }}>
            {cnText}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export interface PureTypoIntercutProps {
  t: number;
  start: number;
  end: number;
  bigKanji: string;
  subEn: string;
  subCn: string;
  theme?: 'light' | 'dark' | 'sunset';
  variant?: 'slam-pair' | 'code-grid';
  asBackdrop?: boolean;
}

/**
 * Zero-Jitter Pure Code / Typography Intercut Plate.
 * One-way clean architectural entrance — ZERO cyclic bouncing!
 */
export const PureTypoIntercut: React.FC<PureTypoIntercutProps> = ({
  t,
  start,
  end,
  bigKanji,
  subEn,
  subCn,
  theme = 'dark',
  variant = 'slam-pair',
  asBackdrop = false,
}) => {
  const pal = getPalette(theme);
  const bg = theme === 'light' ? '#F6F5F0' : theme === 'sunset' ? '#1c0f16' : '#061124';
  const chars = Array.from(bigKanji);
  const dur = Math.max(0.6, end - start);
  const lt = t - start;

  return (
    <AbsoluteFill style={{ backgroundColor: bg, overflow: 'hidden' }}>
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <pattern id={`typoDotsV3_${theme}_${variant}`} width={38} height={38} patternUnits="userSpaceOnUse">
            <circle cx={19} cy={19} r={1.15} fill={pal.pillBorder} opacity={0.45} />
          </pattern>
        </defs>
        <rect width={1920} height={1080} fill={`url(#typoDotsV3_${theme}_${variant})`} />
        <line x1={960} y1={84} x2={960} y2={1002} stroke={pal.pillBorder} strokeWidth={1} opacity={0.5} />
        <line x1={44} y1={540} x2={1876} y2={540} stroke={pal.pillBorder} strokeWidth={1} opacity={0.5} />
      </svg>

      {variant === 'slam-pair' || asBackdrop ? (
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: chars.length <= 2 ? (asBackdrop ? 520 : 220) : 48 }}>
            {chars.map((ch, idx) => {
              const born = idx * Math.min(0.36, (dur * 0.36) / Math.max(1, chars.length));
              const k = easeOutExpo(seg(lt, born, born + 0.42));
              const slamScale = lerp(1.65, 1.0, k);
              const isOutline = asBackdrop || (idx % 2 === 1 && chars.length >= 3);
              return (
                <div
                  key={idx}
                  style={{
                    fontFamily: '"Yu Mincho", "Noto Serif SC", serif',
                    fontSize: chars.length <= 2 ? (asBackdrop ? 370 : 320) : 210,
                    fontWeight: 700,
                    color: isOutline ? 'transparent' : pal.ink,
                    WebkitTextStroke: isOutline ? `${asBackdrop ? 2.2 : 3}px ${pal.accent}` : undefined,
                    opacity: k * (asBackdrop ? 0.25 : 1),
                    transform: `scale(${slamScale.toFixed(3)})`,
                    textShadow: isOutline ? undefined : pal.glow,
                    lineHeight: 1,
                  }}
                >
                  {ch}
                </div>
              );
            })}
          </div>

          {!asBackdrop && (
            <div
              style={{
                position: 'absolute',
                bottom: 170,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 15, letterSpacing: '0.38em', color: pal.accent }}>
                {subEn}
              </div>
              <div style={{ fontFamily: '"Noto Sans SC", sans-serif', fontSize: 22, letterSpacing: '0.24em', color: pal.ink }}>
                {subCn}
              </div>
            </div>
          )}
        </AbsoluteFill>
      ) : (
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
          <div
            style={{
              width: 1180,
              padding: '48px 64px',
              border: `1.5px solid ${pal.pillBorder}`,
              backgroundColor: pal.pillBg,
              display: 'flex',
              flexDirection: 'column',
              gap: 18,
            }}
          >
            <div style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: 13, letterSpacing: '0.3em', color: pal.accent }}>
              {`// EXECUTE.MEMORY_FRAME — ${subEn}`}
            </div>
            <div style={{ fontFamily: '"Yu Mincho", "Noto Serif SC", serif', fontSize: 96, fontWeight: 700, letterSpacing: '0.2em', color: pal.ink, textShadow: pal.glow }}>
              {bigKanji}
            </div>
            <div style={{ height: 2, width: `${(easeOutExpo(seg(lt, 0.05, 0.7)) * 100).toFixed(1)}%`, backgroundColor: pal.accent }} />
            <div style={{ fontFamily: '"Noto Sans SC", sans-serif', fontSize: 24, letterSpacing: '0.2em', color: pal.inkMuted }}>
              {subCn}
            </div>
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
