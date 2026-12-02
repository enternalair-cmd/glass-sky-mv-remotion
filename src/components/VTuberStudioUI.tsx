import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { MV_ASSETS } from '../data/assets';
import { LyricLine } from '../data/mvLyrics';
import { clamp01, getAudioEnergy, lerp } from '../lib/audio';
import { easeInOutQuart, easeOutCubic, easeOutExpo, seg } from '../lib/motion';
import {
  CamState,
  camTransformCSS,
  CircularRingGauge,
  evalCameraTrack,
  impactPulse,
  LIGHT_UI,
  LightSlantedStamp,
  LineUnfoldPanel,
  sliceTyped,
  SweepHighlightRow,
  UI_FONT_MONO,
  UI_FONT_SANS,
  UI_FONT_SERIF,
} from '../lib/uiTheme';

export type VTuberUIVariant = 'frontstage-live' | 'backstage-director';

export interface VTuberStudioUIProps {
  variant: VTuberUIVariant;
  t: number;
  frame: number;
  start: number;
  end: number;
  lyricLine?: LyricLine;
}

/**
 * REAL Generated 4-Expression Sunflower (情绪-SF / ARIA) Live2D-Style Bust Rig:
 * Crossfades cleanly between our pixel-aligned generated sprites (`calm`, `happy`, `wink`, `starry`)
 * with organic breathing, audio-reactive micro-sway, and sleek studio broadcast condenser mic overlay!
 */
const RealSunflowerVTuberRig: React.FC<{
  t: number;
  lt: number;
  energyMid: number;
}> = ({ t, lt, energyMid }) => {
  // Smooth expression timeline aligned to chat / danmaku / chorus energy beats!
  const wCalm = 1 - seg(lt, 1.45, 1.65);
  const wHappy1 = seg(lt, 1.45, 1.65) * (1 - seg(lt, 2.85, 3.05));
  const wWink = seg(lt, 2.85, 3.05) * (1 - seg(lt, 4.15, 4.35));
  const wStarry = seg(lt, 4.15, 4.35) * (1 - seg(lt, 5.75, 5.95));
  const wHappy2 = seg(lt, 5.75, 5.95);

  const layers = [
    { key: 'calm', asset: MV_ASSETS.vtuberSfCalm, op: clamp01(wCalm) },
    { key: 'happy', asset: MV_ASSETS.vtuberSfHappy, op: clamp01(wHappy1 + wHappy2) },
    { key: 'wink', asset: MV_ASSETS.vtuberSfWink, op: clamp01(wWink) },
    { key: 'starry', asset: MV_ASSETS.vtuberSfStarry, op: clamp01(wStarry) },
  ];

  // Live2D organic physics: gentle breathing float + subtle rhythmic head sway + audio energy lift
  const breatheY = Math.sin(t * 2.35) * 4.5 - energyMid * 6.5;
  const swayDeg = Math.sin(t * 1.42) * 1.15;
  const pulseScale = 1.0 + energyMid * 0.018;

  return (
    <div style={{ position: 'relative', width: 620, height: 610, display: 'flex', justifyContent: 'center', alignItems: 'flex-end' }}>
      {/* Soft Radiant Studio Halo Behind Avatar */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: '48%',
          width: 460,
          height: 460,
          borderRadius: '50%',
          transform: 'translate(-50%, -50%)',
          background: 'radial-gradient(circle, rgba(253,224,71,0.22) 0%, rgba(56,189,248,0.14) 55%, rgba(255,255,255,0) 76%)',
          pointerEvents: 'none',
        }}
      />

      {/* Stacked Pixel-Aligned Generated Expression Sprites */}
      <div
        style={{
          position: 'relative',
          width: 590,
          height: 590,
          transformOrigin: '50% 92%',
          transform: `translate3d(0, ${breatheY.toFixed(1)}px, 0) rotate(${swayDeg.toFixed(2)}deg) scale(${pulseScale.toFixed(4)})`,
        }}
      >
        {layers.map((ly) =>
          ly.op > 0.01 ? (
            <Img
              key={ly.key}
              src={staticFile(ly.asset)}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'contain',
                objectPosition: '50% 100%',
                opacity: ly.op,
                filter: 'drop-shadow(0 12px 24px rgba(14, 92, 173, 0.14))',
              }}
            />
          ) : null,
        )}

        {/* Expressive Sparkling Accents when Wink / Starry */}
        {(wWink > 0.3 || wStarry > 0.3) && (
          <svg width={590} height={590} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            <g fill="#F5B81D" opacity={Math.max(wWink, wStarry) * 0.92}>
              <path d="M 465 190 L 470 206 L 486 211 L 470 216 L 465 232 L 460 216 L 444 211 L 460 206 Z" />
              <path d="M 118 228 L 122 240 L 134 244 L 122 248 L 118 260 L 114 248 L 102 244 L 114 240 Z" fill="#2994EC" />
            </g>
          </svg>
        )}
      </div>

      {/* Sleek Minimalist Foreground Studio Broadcast Condenser Mic Arm (`ARIA / 拡声の会` homage!) */}
      <svg
        width={620}
        height={240}
        style={{ position: 'absolute', left: 0, bottom: 0, pointerEvents: 'none', zIndex: 12 }}
      >
        <defs>
          <linearGradient id="micBoomGradV9" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#6366F1" />
            <stop offset="100%" stopColor="#3B82F6" />
          </linearGradient>
        </defs>
        <line x1={590} y1={236} x2={346} y2={106} stroke="#0F2544" strokeWidth={10} strokeLinecap="round" opacity={0.85} />
        <line x1={590} y1={236} x2={346} y2={106} stroke="url(#micBoomGradV9)" strokeWidth={5.5} strokeLinecap="round" />
        <g transform="translate(338, 101) rotate(28)">
          <rect x={-16} y={-9} width={32} height={18} rx={9} fill="#1E3A5F" stroke="#F8FBFF" strokeWidth={2} />
          <line x1={-6} y1={-6} x2={-6} y2={6} stroke="#93C5FD" strokeWidth={2} />
          <line x1={2} y1={-6} x2={2} y2={6} stroke="#93C5FD" strokeWidth={2} />
        </g>
      </svg>
    </div>
  );
};

export const VTuberStudioUI: React.FC<VTuberStudioUIProps> = ({
  variant,
  t,
  frame,
  start,
  end,
  lyricLine,
}) => {
  const lt = Math.max(0, t - start);
  const dur = Math.max(1.0, end - start);
  const masterIn = easeOutExpo(seg(lt, 0.0, 0.45));
  const masterOut = 1 - easeOutCubic(seg(t, end - 0.36, end));
  const alpha = clamp01(masterIn * masterOut);
  if (alpha < 0.01) return null;

  const energy = getAudioEnergy(frame);

  // =========================================================================
  // ACT 1 (`M10` 01:15.77–01:23.41): UNIFIED LIGHT FRONTSTAGE LIVE + REAL 4-EXPRESSION RIG + SEQUENTIAL +1/3 FOCUS ZOOMS!
  // =========================================================================
  if (variant === 'frontstage-live') {
    const viewers = Math.round(lerp(18420, 24890, easeInOutQuart(seg(lt, 0, dur))));
    const likes = Math.round(lerp(42810, 56340, easeInOutQuart(seg(lt, 0, dur))));
    const stampProg = seg(lt, 5.95, 6.38);
    const stampPulse = impactPulse(lt, 5.95, 0.14);

    // Sequential +1/3 Focus Zoom Camera (`pdoom-video` `01:11–01:15`!)
    // Overview -> Left Chat -> Top Danmaku & Live Avatar -> Right Song List -> Bottom-Right Gifts -> Pull Back
    const cam: CamState = evalCameraTrack(
      lt,
      { x: 960, y: 520, zoom: 1.0, rot: 0.0 },
      [
        // 1. Focus +1/3 onto Left Interactive V.W.P Chat
        { t0: 0.75, t1: 1.30, cam: { x: 405, y: 460, zoom: 1.34, rot: -0.5 }, ease: easeOutExpo },
        // 2. Sweep & Focus +1/3 onto Top Danmaku Stream & Multi-Expression Sunflower Avatar
        { t0: 2.25, t1: 2.80, cam: { x: 960, y: 365, zoom: 1.33, rot: 0.25 }, ease: easeInOutQuart },
        // 3. Sweep & Focus +1/3 onto Right SET LIST Song Panel
        { t0: 3.75, t1: 4.30, cam: { x: 1520, y: 345, zoom: 1.35, rot: 0.45 }, ease: easeOutExpo },
        // 4. Pan down & Focus +1/3 onto Bottom-Right Support Gifts & Counters
        { t0: 5.20, t1: 5.68, cam: { x: 1520, y: 610, zoom: 1.31, rot: -0.30 }, ease: easeInOutQuart },
        // 5. Pull back to Full Overview cleanly
        { t0: 6.75, t1: 7.45, cam: { x: 960, y: 520, zoom: 1.02, rot: 0.0 }, ease: easeInOutQuart },
      ],
    );
    cam.zoom += stampPulse * 0.035;

    const chatMsgs = [
      { user: '観測者_A', col: '#0E5CAD', msg: 'うーまい！！透明感すごい', tIn: 0.25 },
      { user: '理芽 RIM', col: '#C94A5A', msg: '情绪加油！！超好听！', badge: 'V.W.P', tIn: 0.92 },
      { user: 'takamaku', col: '#0E5CAD', msg: 'ガラスの空きたあああ✨', tIn: 1.32 },
      { user: '花譜 KAF', col: '#B83280', msg: '这一段旋律真的太温柔了💙', badge: 'V.W.P', tIn: 1.68 },
      { user: 'SuperChat ¥1,000', col: '#B97804', msg: '🌻 玻璃の空永远的神！！', sc: true, tIn: 2.02 },
      { user: '存流 ARU', col: '#1D6FA5', msg: '跑起来啦 别忘了喘气呀w', badge: 'KAMITSUBAKI', tIn: 3.15 },
      { user: '明透 ASU', col: '#C67B06', msg: '副歌马上就要爆发了！🔥', badge: 'KAMITSUBAKI', tIn: 4.15 },
      { user: '蒼空の蝶', col: '#0E5CAD', msg: '8888888888888888', tIn: 5.25 },
    ];

    const setlist = [
      { idx: '01', title: '玻璃の空 / Sound Online', active: true },
      { idx: '02', title: 'シリウスの心臓 / ヰ世界情緒', active: false },
      { idx: '03', title: 'とめどなき白情 / ヰ世界情緒', active: false },
      { idx: '04', title: 'ARCADIA / 拡声の会 ENCORE', active: false },
    ];

    const setSweep = seg(lt, 4.05, 4.75);
    const scSweep = seg(lt, 2.02, 2.55);
    const giftRingLoad = easeOutCubic(seg(lt, 5.25, 6.25));
    const jp = lyricLine?.jp ?? '君が急に手をとって 駆け出したから';
    const cn = lyricLine?.cn ?? '因为你突然牵起我的手 迎着风奔跑起来';
    const lyricProg = clamp01(seg(lt, 0.25, dur - 0.55));

    return (
      <AbsoluteFill style={{ backgroundColor: LIGHT_UI.paper, overflow: 'hidden', opacity: alpha }}>
        {/* 2D Camera-Controlled Unified Light VTuber Frontstage Canvas */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            width: 1920,
            height: 1080,
            transformOrigin: '0 0',
            transform: camTransformCSS(cam),
            willChange: 'transform',
          }}
        >
          {/* Soft Daylight Sky Wash + Subtle Studio Architectural Blueprint Grid */}
          <Img
            src={staticFile(MV_ASSETS.skyCoverWide)}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.22, filter: 'saturate(0.85) brightness(1.12)' }}
          />
          <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            <defs>
              <pattern id="vtGridV9" width={44} height={44} patternUnits="userSpaceOnUse">
                <path d="M 44 0 L 0 0 0 44" fill="none" stroke="rgba(14, 92, 173, 0.08)" strokeWidth={1.2} />
              </pattern>
            </defs>
            <rect width={1920} height={1080} fill="url(#vtGridV9)" />
          </svg>

          {/* Top Broadcast Header Bar (`ARIA - ISEKAIJOUCHO // LIVE // CLOCK`) */}
          <div
            style={{
              position: 'absolute',
              left: 68,
              right: 68,
              top: 56,
              padding: '10px 20px',
              background: LIGHT_UI.surface,
              border: `1.5px solid ${LIGHT_UI.borderStrong}`,
              boxShadow: LIGHT_UI.shadow,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ padding: '5px 15px', background: 'linear-gradient(90deg, #DC2626, #EF4444)', color: '#FFFFFF', fontFamily: UI_FONT_MONO, fontSize: 14, fontWeight: 700, letterSpacing: '0.2em' }}>
                ● LIVE
              </div>
              <div style={{ fontFamily: UI_FONT_MONO, fontSize: 18, fontWeight: 700, letterSpacing: '0.2em', color: LIGHT_UI.ink }}>
                ARIA - ISEKAIJOUCHO // 拡声の会
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 22, fontFamily: UI_FONT_MONO, fontSize: 15, fontWeight: 700, color: LIGHT_UI.ink }}>
              <span style={{ color: LIGHT_UI.accent }}>{`● ${viewers.toLocaleString()} VIEWING`}</span>
              <span style={{ color: LIGHT_UI.sun }}>{`♥ ${likes.toLocaleString()}`}</span>
              <span style={{ padding: '4px 12px', background: LIGHT_UI.surfaceTint, border: `1px solid ${LIGHT_UI.border}`, color: LIGHT_UI.ink }}>
                08/14 · 20:42
              </span>
            </div>
          </div>

          {/* LEFT PANEL: Live Interactive V.W.P Chat & SuperChat */}
          <LineUnfoldPanel
            progress={seg(lt, 0.06, 0.65)}
            direction="right"
            accentColor={LIGHT_UI.accentGrad}
            style={{ position: 'absolute', left: 68, top: 128, width: 470, height: 676 }}
          >
            <div
              style={{
                marginLeft: 10,
                height: '100%',
                padding: '16px 18px',
                background: LIGHT_UI.surface,
                border: `1.5px solid ${LIGHT_UI.borderStrong}`,
                boxShadow: LIGHT_UI.shadow,
                display: 'flex',
                flexDirection: 'column',
                gap: 9,
                overflow: 'hidden',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingBottom: 8, borderBottom: `1.5px solid ${LIGHT_UI.border}`, fontFamily: UI_FONT_MONO, fontSize: 13, fontWeight: 700, letterSpacing: '0.18em', color: LIGHT_UI.accent }}>
                <span>LIVE CHAT // リアルタイム互動</span>
                <span style={{ color: LIGHT_UI.sun }}>SYNC ON</span>
              </div>
              {chatMsgs.map((cm, idx) => {
                const msgIn = easeOutExpo(seg(lt, cm.tIn, cm.tIn + 0.38));
                if (msgIn < 0.01) return null;
                return (
                  <div
                    key={idx}
                    style={{
                      opacity: msgIn,
                      transform: `translateY(${lerp(18, 0, msgIn).toFixed(1)}px)`,
                    }}
                  >
                    <SweepHighlightRow
                      sweepProgress={cm.sc ? scSweep : 0}
                      gradient={LIGHT_UI.sunGrad}
                      baseBg="rgba(255, 255, 255, 0.85)"
                      borderColor={cm.sc ? LIGHT_UI.sunBright : LIGHT_UI.border}
                      activeBorderColor={LIGHT_UI.sun}
                      padding={cm.sc ? '10px 14px' : '8px 12px'}
                    >
                      {(swept) => (
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                            <span style={{ fontFamily: UI_FONT_SANS, fontSize: 13, fontWeight: 700, color: swept ? '#2B1B02' : cm.col }}>
                              {cm.user}
                            </span>
                            {cm.badge && (
                              <span style={{ padding: '1px 7px', background: LIGHT_UI.accentGrad, color: '#FFFFFF', fontFamily: UI_FONT_MONO, fontSize: 10, fontWeight: 700 }}>
                                {cm.badge}
                              </span>
                            )}
                          </div>
                          <div style={{ fontFamily: UI_FONT_SANS, fontSize: 15, fontWeight: cm.sc ? 700 : 500, color: swept ? '#2B1B02' : LIGHT_UI.ink }}>
                            {cm.msg}
                          </div>
                        </div>
                      )}
                    </SweepHighlightRow>
                  </div>
                );
              })}
            </div>
          </LineUnfoldPanel>

          {/* CENTER LIVE VIEWPORT: Multi-Lane Top Danmaku + REAL 4-Expression Sunflower VTuber Rig! */}
          <div
            style={{
              position: 'absolute',
              left: 560,
              top: 128,
              width: 792,
              height: 676,
              background: 'linear-gradient(180deg, rgba(235, 245, 255, 0.94) 0%, rgba(252, 254, 255, 0.92) 72%, rgba(224, 239, 254, 0.95) 100%)',
              border: `2px solid ${LIGHT_UI.borderStrong}`,
              boxShadow: LIGHT_UI.shadowLift,
              overflow: 'hidden',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'flex-end',
            }}
          >
            {/* Multi-Lane Danmaku Stream across Upper Viewport (`top: 16..104`) */}
            <div style={{ position: 'absolute', inset: '0 0 auto 0', height: 118, background: 'linear-gradient(180deg, rgba(255,255,255,0.72), rgba(255,255,255,0))', pointerEvents: 'none', zIndex: 14 }}>
              <div
                style={{
                  position: 'absolute',
                  top: 18,
                  left: 0,
                  whiteSpace: 'nowrap',
                  fontFamily: UI_FONT_SANS,
                  fontSize: 22,
                  fontWeight: 700,
                  color: LIGHT_UI.accent,
                  transform: `translateX(${lerp(820, -680, seg(lt, 0.2, dur)).toFixed(1)}px)`,
                }}
              >
                88888888　　🌻 情绪太可爱了！！　　玻璃の空最高！！　　✨ KKSK ✨
              </div>
              <div
                style={{
                  position: 'absolute',
                  top: 56,
                  left: 0,
                  whiteSpace: 'nowrap',
                  fontFamily: UI_FONT_SANS,
                  fontSize: 19,
                  fontWeight: 700,
                  color: LIGHT_UI.sun,
                  transform: `translateX(${lerp(960, -560, seg(lt, 1.4, dur)).toFixed(1)}px)`,
                }}
              >
                🌻 向日葵造型绝美！！　　💙 透明感满分　　表情好生动！！　　88888888
              </div>
            </div>

            {/* Rising Support Icons along Right Rim */}
            {Array.from({ length: 6 }, (_, hi) => {
              const p = ((lt * 0.44 + hi * 0.17) % 1 + 1) % 1;
              const hy = lerp(610, 130, p);
              const hx = 716 + Math.sin(p * 8 + hi) * 22;
              return (
                <div
                  key={`ht_${hi}`}
                  style={{
                    position: 'absolute',
                    left: hx,
                    top: hy,
                    fontSize: 22 + (hi % 2) * 5,
                    opacity: Math.sin(p * Math.PI) * 0.9,
                    zIndex: 15,
                  }}
                >
                  {hi % 3 === 0 ? '🌻' : hi % 3 === 1 ? '💙' : '✨'}
                </div>
              );
            })}

            {/* REAL Multi-Expression Generated Sunflower Bust Rig! */}
            <RealSunflowerVTuberRig t={t} lt={lt} energyMid={energy.mid} />
          </div>

          {/* RIGHT COLUMN: SET LIST (Top) + SUPPORT GIFTS & CIRCULAR COUNTERS (Bottom) */}
          <div style={{ position: 'absolute', right: 68, top: 128, width: 472, height: 676, display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* SET LIST Card */}
            <LineUnfoldPanel progress={seg(lt, 0.14, 0.72)} direction="left" accentColor={LIGHT_UI.sunGrad}>
              <div
                style={{
                  marginRight: 10,
                  padding: '16px 18px',
                  background: LIGHT_UI.surface,
                  border: `1.5px solid ${LIGHT_UI.borderStrong}`,
                  boxShadow: LIGHT_UI.shadow,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 9,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
                  <span style={{ fontFamily: UI_FONT_MONO, fontSize: 14, fontWeight: 700, letterSpacing: '0.22em', color: LIGHT_UI.accent }}>
                    SET LIST // 歌唱リスト
                  </span>
                  <span style={{ fontFamily: UI_FONT_MONO, fontSize: 11.5, fontWeight: 700, color: LIGHT_UI.sun }}>NOW PLAYING</span>
                </div>
                {setlist.map((s, si) => {
                  const rowIn = easeOutExpo(seg(lt, 0.35 + si * 0.12, 0.78 + si * 0.12));
                  return (
                    <div key={s.idx} style={{ opacity: rowIn }}>
                      <SweepHighlightRow
                        sweepProgress={s.active ? setSweep : 0}
                        gradient={LIGHT_UI.accentGrad}
                        padding="11px 15px"
                      >
                        {(swept) => (
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <span style={{ fontFamily: UI_FONT_MONO, fontSize: 13, fontWeight: 700, color: swept ? '#FDE047' : LIGHT_UI.accent }}>
                                {s.active ? '▶' : s.idx}
                              </span>
                              <span style={{ fontFamily: UI_FONT_SANS, fontSize: 15.5, fontWeight: s.active ? 700 : 500, color: swept ? '#FFFFFF' : LIGHT_UI.ink }}>
                                {s.title}
                              </span>
                            </div>
                            {s.active && (
                              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height: 16 }}>
                                {[0.6, 1.0, 0.75, 0.9].map((m, bi) => (
                                  <div
                                    key={bi}
                                    style={{
                                      width: 3.5,
                                      height: `${Math.round((0.35 + 0.65 * Math.abs(Math.sin(t * 7 + bi * 1.4))) * m * 100)}%`,
                                      background: swept ? '#FDE047' : LIGHT_UI.accent,
                                    }}
                                  />
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </SweepHighlightRow>
                    </div>
                  );
                })}
              </div>
            </LineUnfoldPanel>

            {/* Bottom-Right Support Gifts & Circular Counters */}
            <LineUnfoldPanel progress={seg(lt, 0.25, 0.85)} direction="left" accentColor={LIGHT_UI.accentGrad} style={{ flex: 1 }}>
              <div
                style={{
                  marginRight: 10,
                  height: '100%',
                  padding: '16px 18px',
                  background: LIGHT_UI.surface,
                  border: `1.5px solid ${LIGHT_UI.borderStrong}`,
                  boxShadow: LIGHT_UI.shadow,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                }}
              >
                <div style={{ fontFamily: UI_FONT_MONO, fontSize: 13, fontWeight: 700, letterSpacing: '0.2em', color: LIGHT_UI.accent }}>
                  LIVE GIFTS &amp; SUPPORT // 応援データ
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-around', alignItems: 'center', padding: '4px 0' }}>
                  <CircularRingGauge
                    size={128}
                    strokeWidth={11}
                    valuePct={lerp(0, 92, giftRingLoad)}
                    label={`SUNFLOWER ×${Math.round(lerp(84, 142, seg(lt, 0, dur)))}`}
                    gradId="vtGiftSunV9"
                    startColor="#D4920A"
                    endColor="#FDE047"
                  />
                  <CircularRingGauge
                    size={128}
                    strokeWidth={11}
                    valuePct={lerp(0, 86, giftRingLoad)}
                    label={`MORPHO ×${Math.round(lerp(52, 98, seg(lt, 0, dur)))}`}
                    gradId="vtGiftMorV9"
                    startColor="#0D56A6"
                    endColor="#38BDF8"
                  />
                </div>
                <div style={{ paddingTop: 8, borderTop: `1.5px solid ${LIGHT_UI.border}`, fontFamily: UI_FONT_MONO, fontSize: 12.5, fontWeight: 700, color: LIGHT_UI.inkSoft, display: 'flex', justifyContent: 'space-between' }}>
                  <span>#ARIA_JOUCHO</span>
                  <span style={{ color: LIGHT_UI.accent }}>@isekaijoucho</span>
                </div>
              </div>
            </LineUnfoldPanel>
          </div>

          <LightSlantedStamp
            label="ON AIR · LIVE SYNC ✓"
            sublabel="ARIA STREAM // 60 FPS"
            progress={stampProg}
            tone="cerulean"
            x={1625}
            y={506}
            angleDeg={-7}
          />
        </div>

        {/* Viewport-Pinned Unified Light Lower-Third Lyric Bar (`L08`) */}
        <div
          style={{
            position: 'absolute',
            left: 68,
            right: 68,
            bottom: 42,
            padding: '15px 32px',
            background: LIGHT_UI.surface,
            border: `1.5px solid ${LIGHT_UI.borderStrong}`,
            borderLeft: `6px solid ${LIGHT_UI.sunBright}`,
            boxShadow: LIGHT_UI.shadowLift,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            zIndex: 88,
          }}
        >
          <div>
            <div style={{ fontFamily: UI_FONT_SERIF, fontSize: 38, fontWeight: 700, letterSpacing: '0.14em', color: LIGHT_UI.ink }}>
              {lyricLine
                ? lyricLine.words.map((wd, idx) => (
                    <span key={idx} style={{ color: t >= wd.s - 0.12 ? (wd.highlight ? LIGHT_UI.accent : LIGHT_UI.ink) : LIGHT_UI.inkFaint }}>
                      {wd.w}
                    </span>
                  ))
                : jp}
            </div>
            <div style={{ fontFamily: UI_FONT_SANS, fontSize: 19, letterSpacing: '0.18em', color: LIGHT_UI.inkSoft, marginTop: 4 }}>
              {cn}
            </div>
          </div>
          <div style={{ width: 210, display: 'flex', flexDirection: 'column', gap: 6 }}>
            <div style={{ fontFamily: UI_FONT_MONO, fontSize: 12, fontWeight: 700, color: LIGHT_UI.accent, textAlign: 'right' }}>LIVE LYRIC SYNC</div>
            <div style={{ width: '100%', height: 7, background: LIGHT_UI.surfaceInset }}>
              <div style={{ width: `${(lyricProg * 100).toFixed(1)}%`, height: '100%', background: LIGHT_UI.sunGrad }} />
            </div>
          </div>
        </div>
      </AbsoluteFill>
    );
  }

  // =========================================================================
  // ACT 2 (`M11` 01:23.41–01:31.02): UNIFIED LIGHT BACKSTAGE DIRECTOR CONSOLE + SEQUENTIAL +1/3 FOCUS ZOOMS!
  // =========================================================================
  const stampProg = seg(lt, 5.45, 5.88);
  const stampPulse = impactPulse(lt, 5.45, 0.14);

  // Sequential +1/3 Focus Zooms across Backstage Themes (`pdoom-video` `01:11–01:15`!)
  // Overview -> Left Hardware (Lights/Cam/VU) -> Right Analytics (Retention/Plays/Heatmap) -> Center Planner & Teleprompter -> Pull Back
  const camBack: CamState = evalCameraTrack(
    lt,
    { x: 960, y: 530, zoom: 1.0, rot: 0.0 },
    [
      { t0: 0.65, t1: 1.20, cam: { x: 455, y: 495, zoom: 1.27, rot: -0.35 }, ease: easeOutExpo },
      { t0: 2.45, t1: 3.05, cam: { x: 1465, y: 495, zoom: 1.27, rot: 0.35 }, ease: easeInOutQuart },
      { t0: 4.35, t1: 4.92, cam: { x: 960, y: 500, zoom: 1.28, rot: -0.22 }, ease: easeOutExpo },
      { t0: 6.75, t1: 7.45, cam: { x: 960, y: 530, zoom: 1.02, rot: 0.0 }, ease: easeInOutQuart },
    ],
  );
  camBack.zoom += stampPulse * 0.035;

  const lightLoad = easeOutCubic(seg(lt, 0.85, 2.15));
  const retDraw = easeInOutQuart(seg(lt, 2.65, 4.05));
  const kpiLoad = easeOutCubic(seg(lt, 2.75, 4.15));

  const retPts: Array<[number, number]> = [
    [16, 118],
    [76, 108],
    [136, 94],
    [196, 86],
    [256, 70],
    [316, 56],
    [376, 36],
    [414, 24],
  ];
  const retD = retPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p[0]} ${p[1]}`).join(' ');
  const retAreaD = `${retD} L 414 148 L 16 148 Z`;

  const cueItems = [
    { id: '01', name: 'CHORUS I BRIGHT SKY', tSweep: 4.55 },
    { id: '02', name: 'GALGAME 4-SCREEN ROUTE', tSweep: 4.82 },
    { id: '03', name: 'ARIA LIVE DANMAKU', tSweep: 5.08 },
    { id: '04', name: 'CHORUS II RAINBOW DROP', tSweep: 5.32 },
  ];

  const jp = lyricLine?.jp ?? 'ほらね、そこで また二人きり';
  const cn = lyricLine?.cn ?? '你看呀 在那片光影里 又只剩我们两个人';

  return (
    <AbsoluteFill style={{ backgroundColor: LIGHT_UI.paper, overflow: 'hidden', opacity: alpha }}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 1920,
          height: 1080,
          transformOrigin: '0 0',
          transform: camTransformCSS(camBack),
          willChange: 'transform',
        }}
      >
        <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          <defs>
            <pattern id="dirGridV9" width={44} height={44} patternUnits="userSpaceOnUse">
              <path d="M 44 0 L 0 0 0 44" fill="none" stroke="rgba(14, 92, 173, 0.08)" strokeWidth={1.2} />
            </pattern>
          </defs>
          <rect width={1920} height={1080} fill="url(#dirGridV9)" />
        </svg>

        {/* Top Director Console Status Header (Unified Light Surface!) */}
        <div
          style={{
            position: 'absolute',
            left: 64,
            right: 64,
            top: 52,
            padding: '11px 22px',
            background: LIGHT_UI.surface,
            border: `1.5px solid ${LIGHT_UI.borderStrong}`,
            borderLeft: `6px solid ${LIGHT_UI.accent}`,
            boxShadow: LIGHT_UI.shadow,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <div style={{ fontFamily: UI_FONT_MONO, fontSize: 16, fontWeight: 700, letterSpacing: '0.2em', color: LIGHT_UI.ink }}>
            DIRECTOR CONSOLE // 演出导播与后台监控
          </div>
          <div style={{ display: 'flex', gap: 22, fontFamily: UI_FONT_MONO, fontSize: 13.5, fontWeight: 700 }}>
            <span style={{ color: LIGHT_UI.accent }}>BITRATE 8.4 Mbps</span>
            <span style={{ color: '#0F8A4B' }}>0 DROPPED FRAMES</span>
            <span style={{ color: LIGHT_UI.sun }}>CHORUS II IN {Math.max(0, end - t).toFixed(1)}s</span>
          </div>
        </div>

        {/* LEFT COLUMN: Lighting Rig Circular Dimmers + Camera AF Viewfinder + Dual Mic Audio-Reactive VU */}
        <div style={{ position: 'absolute', left: 64, top: 126, width: 472, bottom: 72, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <LineUnfoldPanel progress={seg(lt, 0.06, 0.65)} direction="right" accentColor={LIGHT_UI.sunGrad}>
            <div style={{ marginLeft: 10, padding: '16px 18px', background: LIGHT_UI.surface, border: `1.5px solid ${LIGHT_UI.borderStrong}`, boxShadow: LIGHT_UI.shadow }}>
              <div style={{ fontFamily: UI_FONT_MONO, fontSize: 13, fontWeight: 700, letterSpacing: '0.18em', color: LIGHT_UI.accent, marginBottom: 10 }}>
                LIGHTING RIG // 补光灯阵列
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-around' }}>
                <CircularRingGauge
                  size={112}
                  strokeWidth={10}
                  valuePct={lerp(0, 88, lightLoad)}
                  label="KEY 5600K"
                  gradId="dirLightKeyV9"
                  startColor="#D4920A"
                  endColor="#FDE047"
                />
                <CircularRingGauge
                  size={112}
                  strokeWidth={10}
                  valuePct={lerp(0, 74, lightLoad)}
                  label="RIM 6500K"
                  gradId="dirLightRimV9"
                  startColor="#0D56A6"
                  endColor="#38BDF8"
                />
              </div>
            </div>
          </LineUnfoldPanel>

          {/* Camera AF Tracking Viewfinder (shows real Sunflower sprite thumbnail!) */}
          <LineUnfoldPanel progress={seg(lt, 0.14, 0.72)} direction="right" accentColor={LIGHT_UI.accentGrad}>
            <div style={{ marginLeft: 10, padding: '14px 18px', background: LIGHT_UI.surface, border: `1.5px solid ${LIGHT_UI.borderStrong}`, boxShadow: LIGHT_UI.shadow }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: UI_FONT_MONO, fontSize: 12.5, fontWeight: 700, color: LIGHT_UI.accent, marginBottom: 8 }}>
                <span>CAM-01 // 机位追焦</span>
                <span style={{ color: '#0F8A4B' }}>● AF LOCKED</span>
              </div>
              <div style={{ position: 'relative', height: 158, background: LIGHT_UI.surfaceTint, border: `1.5px solid ${LIGHT_UI.border}`, overflow: 'hidden', display: 'flex', justifyContent: 'center', alignItems: 'flex-end' }}>
                <Img src={staticFile(MV_ASSETS.vtuberSfWink)} style={{ height: 154, width: 'auto', objectFit: 'contain' }} />
                {/* Animated Face-Track Reticle */}
                <div
                  style={{
                    position: 'absolute',
                    left: '50%',
                    top: '44%',
                    width: 82,
                    height: 82,
                    transform: `translate(-50%, -50%) scale(${lerp(1.38, 1.0, easeOutExpo(seg(lt, 1.15, 1.65))).toFixed(3)})`,
                    border: `2.5px solid ${LIGHT_UI.sunBright}`,
                    boxShadow: '0 0 12px rgba(245, 184, 29, 0.45)',
                  }}
                >
                  <div style={{ position: 'absolute', left: 0, top: -18, padding: '1px 6px', background: LIGHT_UI.sunBright, color: '#2B1B02', fontFamily: UI_FONT_MONO, fontSize: 10, fontWeight: 700, whiteSpace: 'nowrap' }}>
                    FACE_LOCK 99%
                  </div>
                </div>
                <div style={{ position: 'absolute', left: 10, bottom: 6, fontFamily: UI_FONT_MONO, fontSize: 11, fontWeight: 700, color: LIGHT_UI.inkSoft }}>
                  1080p60 · ISO 400 · f/1.8 · 1/120s
                </div>
              </div>
            </div>
          </LineUnfoldPanel>

          {/* Dual Audio-Reactive Mic VU Meters */}
          <LineUnfoldPanel progress={seg(lt, 0.22, 0.80)} direction="right" accentColor={LIGHT_UI.accentGrad} style={{ flex: 1 }}>
            <div style={{ marginLeft: 10, height: '100%', padding: '16px 18px', background: LIGHT_UI.surface, border: `1.5px solid ${LIGHT_UI.borderStrong}`, boxShadow: LIGHT_UI.shadow, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: UI_FONT_MONO, fontSize: 12.5, fontWeight: 700, color: LIGHT_UI.accent }}>
                <span>MIC INPUT // 麦克风电平</span>
                <span style={{ color: LIGHT_UI.inkSoft }}>48kHz · -1.4 dBTP</span>
              </div>
              {[
                { ch: 'MIC L (VOCAL)', lvl: Math.min(0.95, 0.36 + energy.mid * 0.62) },
                { ch: 'MIC R (AMB)', lvl: Math.min(0.90, 0.28 + energy.high * 0.56) },
              ].map((m) => (
                <div key={m.ch}>
                  <div style={{ fontFamily: UI_FONT_MONO, fontSize: 11.5, fontWeight: 700, color: LIGHT_UI.inkSoft, marginBottom: 6 }}>{m.ch}</div>
                  <div style={{ display: 'flex', gap: 4, height: 22 }}>
                    {Array.from({ length: 18 }, (_, bi) => {
                      const active = bi / 18 < m.lvl;
                      const col = bi >= 14 ? '#F5B81D' : bi >= 10 ? '#38BDF8' : '#0E5CAD';
                      return (
                        <div
                          key={bi}
                          style={{
                            flex: 1,
                            background: active ? col : LIGHT_UI.surfaceInset,
                          }}
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </LineUnfoldPanel>
        </div>

        {/* CENTER COLUMN: Live Concert Cue Planner + Teleprompter (`L09`) */}
        <div style={{ position: 'absolute', left: 558, right: 558, top: 126, bottom: 72, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <LineUnfoldPanel progress={seg(lt, 0.12, 0.72)} direction="down" accentColor={LIGHT_UI.accentGrad}>
            <div style={{ padding: '18px 22px', background: LIGHT_UI.surface, border: `1.5px solid ${LIGHT_UI.borderStrong}`, boxShadow: LIGHT_UI.shadow }}>
              <div style={{ fontFamily: UI_FONT_MONO, fontSize: 13.5, fontWeight: 700, letterSpacing: '0.2em', color: LIGHT_UI.accent, marginBottom: 12 }}>
                LIVE CONCERT PLANNER // 表演企划与候场队列
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
                {cueItems.map((ci) => {
                  const sw = seg(lt, ci.tSweep, ci.tSweep + 0.42);
                  return (
                    <SweepHighlightRow
                      key={ci.id}
                      sweepProgress={sw}
                      gradient={ci.id === '04' ? LIGHT_UI.sunGrad : LIGHT_UI.accentGrad}
                      padding="10px 16px"
                    >
                      {(swept) => (
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: UI_FONT_MONO, fontSize: 14, fontWeight: 700 }}>
                          <span style={{ color: swept ? (ci.id === '04' ? '#2B1B02' : '#FFFFFF') : LIGHT_UI.ink }}>
                            {`${swept ? '[✓]' : '[ ]'} ${ci.id} · ${ci.name}`}
                          </span>
                          <span style={{ fontSize: 12, color: swept ? (ci.id === '04' ? '#523404' : '#FDE047') : LIGHT_UI.inkSoft }}>
                            {swept ? 'VERIFIED' : 'STANDBY'}
                          </span>
                        </div>
                      )}
                    </SweepHighlightRow>
                  );
                })}
              </div>
            </div>
          </LineUnfoldPanel>

          {/* Broadcast Teleprompter (`L09`) */}
          <LineUnfoldPanel progress={seg(lt, 0.22, 0.85)} direction="down" accentColor={LIGHT_UI.sunGrad} style={{ flex: 1 }}>
            <div
              style={{
                height: '100%',
                padding: '24px 30px',
                background: LIGHT_UI.surface,
                border: `2px solid ${LIGHT_UI.borderStrong}`,
                boxShadow: LIGHT_UI.shadowLift,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: UI_FONT_MONO, fontSize: 13, fontWeight: 700, letterSpacing: '0.2em', color: LIGHT_UI.accent }}>
                <span>TELEPROMPTER // 提词板 · L09</span>
                <span style={{ color: LIGHT_UI.sun }}>● SYNCED TO VOCAL</span>
              </div>
              <div style={{ textAlign: 'center', padding: '12px 0' }}>
                <div style={{ fontFamily: UI_FONT_SERIF, fontSize: 48, fontWeight: 700, letterSpacing: '0.14em', color: LIGHT_UI.ink, lineHeight: 1.4 }}>
                  {lyricLine
                    ? lyricLine.words.map((wd, idx) => (
                        <span key={idx} style={{ color: t >= wd.s - 0.12 ? (wd.highlight ? LIGHT_UI.accent : LIGHT_UI.ink) : LIGHT_UI.inkFaint }}>
                          {wd.w}
                        </span>
                      ))
                    : jp}
                </div>
                <div style={{ fontFamily: UI_FONT_SANS, fontSize: 22, letterSpacing: '0.2em', color: LIGHT_UI.inkSoft, marginTop: 14 }}>
                  {cn}
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 12, borderTop: `1.5px solid ${LIGHT_UI.border}`, fontFamily: UI_FONT_MONO, fontSize: 12.5, fontWeight: 700, color: LIGHT_UI.inkSoft }}>
                <span>NEXT: きめいな空 みずいろ 雨がやんだら</span>
                <span style={{ color: LIGHT_UI.accent }}>CUE 01:31.0</span>
              </div>
            </div>
          </LineUnfoldPanel>
        </div>

        {/* RIGHT COLUMN: Retention Area Curve + Circular KPI Rings + Danmaku Heatmap */}
        <div style={{ position: 'absolute', right: 64, top: 126, width: 472, bottom: 72, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <LineUnfoldPanel progress={seg(lt, 0.08, 0.68)} direction="left" accentColor={LIGHT_UI.accentGrad}>
            <div style={{ marginRight: 10, padding: '16px 18px', background: LIGHT_UI.surface, border: `1.5px solid ${LIGHT_UI.borderStrong}`, boxShadow: LIGHT_UI.shadow }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: UI_FONT_MONO, fontSize: 13, fontWeight: 700, color: LIGHT_UI.accent, marginBottom: 8 }}>
                <span>RETENTION // 观众留存曲线</span>
                <span style={{ color: '#0F8A4B' }}>{`${lerp(74.0, 96.4, retDraw).toFixed(1)}% ↑`}</span>
              </div>
              <svg width={426} height={154} style={{ display: 'block', background: LIGHT_UI.surfaceTint, border: `1px solid ${LIGHT_UI.border}` }}>
                <defs>
                  <linearGradient id="retFillV9" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2894EC" stopOpacity={0.34} />
                    <stop offset="100%" stopColor="#2894EC" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                {[38, 76, 114].map((gy) => (
                  <line key={gy} x1={12} y1={gy} x2={414} y2={gy} stroke="rgba(14, 92, 173, 0.16)" strokeWidth={1.2} strokeDasharray="4 4" />
                ))}
                <path d={retAreaD} fill="url(#retFillV9)" opacity={retDraw} />
                <path d={retD} fill="none" stroke={LIGHT_UI.accent} strokeWidth={3.5} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - retDraw} />
                {retPts.map(([rx, ry], ri) => (
                  <circle key={ri} cx={rx} cy={ry} r={4.5} fill={ri === retPts.length - 1 ? LIGHT_UI.sunBright : LIGHT_UI.accent} stroke="#FFFFFF" strokeWidth={1.5} opacity={retDraw > ri / retPts.length ? 1 : 0} />
                ))}
              </svg>
            </div>
          </LineUnfoldPanel>

          {/* Circular KPI Gauges (Plays & Fan Growth) */}
          <LineUnfoldPanel progress={seg(lt, 0.16, 0.76)} direction="left" accentColor={LIGHT_UI.sunGrad}>
            <div style={{ marginRight: 10, padding: '14px 18px', background: LIGHT_UI.surface, border: `1.5px solid ${LIGHT_UI.borderStrong}`, boxShadow: LIGHT_UI.shadow, display: 'flex', justifyContent: 'space-around' }}>
              <CircularRingGauge
                size={122}
                strokeWidth={10}
                valuePct={lerp(0, 91, kpiLoad)}
                label={`PLAYS ${lerp(124.2, 138.6, kpiLoad).toFixed(1)}K`}
                gradId="dirPlaysV9"
                startColor="#0D56A6"
                endColor="#38BDF8"
              />
              <CircularRingGauge
                size={122}
                strokeWidth={10}
                valuePct={lerp(0, 88, kpiLoad)}
                label={`FANS +${Math.round(lerp(1480, 2290, kpiLoad)).toLocaleString()}`}
                gradId="dirFansV9"
                startColor="#D4920A"
                endColor="#FDE047"
              />
            </div>
          </LineUnfoldPanel>

          {/* Danmaku Heatmap Bars */}
          <LineUnfoldPanel progress={seg(lt, 0.24, 0.84)} direction="left" accentColor={LIGHT_UI.accentGrad} style={{ flex: 1 }}>
            <div style={{ marginRight: 10, height: '100%', padding: '16px 18px', background: LIGHT_UI.surface, border: `1.5px solid ${LIGHT_UI.borderStrong}`, boxShadow: LIGHT_UI.shadow, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div style={{ fontFamily: UI_FONT_MONO, fontSize: 13, fontWeight: 700, color: LIGHT_UI.accent, letterSpacing: '0.18em' }}>
                DANMAKU DENSITY // 互动热力
              </div>
              <div style={{ display: 'flex', alignItems: 'flex-end', gap: 8, height: 118 }}>
                {[38, 52, 46, 68, 74, 62, 84, 78, 92, 88, 96, 100].map((hVal, bi) => {
                  const barGrow = easeOutCubic(seg(lt, 2.85 + bi * 0.1, 3.55 + bi * 0.1));
                  return (
                    <div
                      key={bi}
                      style={{
                        flex: 1,
                        height: `${(hVal * barGrow).toFixed(1)}%`,
                        background: bi >= 9 ? LIGHT_UI.sunGrad : LIGHT_UI.accentGrad,
                      }}
                    />
                  );
                })}
              </div>
              <div style={{ fontFamily: UI_FONT_MONO, fontSize: 11.5, fontWeight: 700, color: LIGHT_UI.inkSoft, display: 'flex', justifyContent: 'space-between' }}>
                <span>00:55 GAL</span>
                <span>01:15 LIVE</span>
                <span style={{ color: LIGHT_UI.sun }}>01:31 CHORUS II</span>
              </div>
            </div>
          </LineUnfoldPanel>
        </div>

        <LightSlantedStamp
          label="CHORUS II CUE READY ✓"
          sublabel="DIRECTOR APPROVED"
          progress={stampProg}
          tone="sunflower"
          x={960}
          y={462}
          angleDeg={-7}
        />
      </div>
    </AbsoluteFill>
  );
};
