import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { MV_ASSETS } from '../data/assets';
import { LyricLine } from '../data/mvLyrics';
import { clamp01, getAudioEnergy, lerp } from '../lib/audio';
import { easeOutBack, easeOutCubic, easeOutExpo, logScale, seg } from '../lib/motion';
import { sliceTyped, UI_FONT_MONO, UI_FONT_SANS, UI_FONT_SERIF } from '../lib/uiTheme';

export type MiniTheaterKind = 'dragon-300gb' | 'custom-pc' | 'neon-cat-victory';

export interface EndingMiniTheatersProps {
  kind: MiniTheaterKind;
  t: number;
  frame: number;
  start: number;
  end: number;
  lyricLine?: LyricLine;
  lyricOverrideJp?: string;
  lyricOverrideCn?: string;
}

/** Clean bottom-edge lyric subtitle pill so song lyrics stay legible with ZERO collision against mini-theater UI */
const TheaterLyricPill: React.FC<{
  jp?: string;
  cn?: string;
  lightMode?: boolean;
  alpha: number;
}> = ({ jp, cn, lightMode = false, alpha }) => {
  if (!jp || alpha < 0.02) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: '50%',
        bottom: 34,
        transform: 'translateX(-50%)',
        padding: '9px 28px 10px',
        borderRadius: 999,
        backgroundColor: lightMode ? 'rgba(246, 250, 255, 0.90)' : 'rgba(8, 18, 40, 0.80)',
        border: lightMode ? '1.5px solid rgba(4, 71, 155, 0.28)' : '1.5px solid rgba(125, 211, 252, 0.34)',
        boxShadow: lightMode ? '0 8px 26px rgba(4, 34, 88, 0.14)' : '0 10px 28px rgba(0, 6, 22, 0.45)',
        backdropFilter: 'blur(10px)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 2,
        opacity: alpha,
        zIndex: 95,
        whiteSpace: 'nowrap',
      }}
    >
      <div
        style={{
          fontFamily: UI_FONT_SERIF,
          fontSize: 22,
          fontWeight: 700,
          letterSpacing: '0.1em',
          color: lightMode ? '#0F2544' : '#F4FAFF',
        }}
      >
        {jp}
      </div>
      {cn && (
        <div
          style={{
            fontFamily: UI_FONT_SANS,
            fontSize: 13.5,
            fontWeight: 600,
            letterSpacing: '0.12em',
            color: lightMode ? '#04479B' : '#93C5FD',
          }}
        >
          {cn}
        </div>
      )}
    </div>
  );
};

/**
 * V11 External Mini-Theaters (`03:39.34 – 03:53.50` video = `song 214.34 – 228.50s`):
 * 1. `dragon-300gb`: 隔壁大肥龙狂吃 300GB 流量（白紫双角软萌龙娘 CG ＋ 排查清单 ＋ 实时流量爆表 ＋ 吐槽气泡）
 * 2. `custom-pc`: 定制机箱“你以为呢，大哥”（红蓝发崩溃＋墨镜大佬 CG ＋ 微信连环弹窗 ＋ 灵魂暴击印章 ＋ 工期划改卡片）
 * 3. `neon-cat-victory`: 霓虹猫猫胜利结算画面（Gemini 4 Neon 猫猫＋皇冠面瘫灰猫 CG ＋ 《啥啊》风浅蓝网格 UI ＋ SSS+ 胜利结算印章）
 */
export const EndingMiniTheaters: React.FC<EndingMiniTheatersProps> = ({
  kind,
  t,
  frame,
  start,
  end,
  lyricLine,
  lyricOverrideJp,
  lyricOverrideCn,
}) => {
  const lt = Math.max(0, t - start);
  const dur = Math.max(1.0, end - start);
  const u = clamp01(lt / dur);
  const inOp = easeOutExpo(seg(lt, 0, 0.36));
  const outOp = 1 - easeOutCubic(seg(t, end - 0.34, end));
  const masterAlpha = clamp01(inOp * outOp);

  const jpText = lyricOverrideJp ?? lyricLine?.jp;
  const cnText = lyricOverrideCn ?? lyricLine?.cn;

  // =========================================================================
  // THEATER 1: 隔壁大肥龙不停上传下载图片吃我 300GB 流量 (`214.34 – 219.06s`)
  // =========================================================================
  if (kind === 'dragon-300gb') {
    const bgScale = logScale(1.03, 1.11, u);
    const trafficProg = easeOutCubic(seg(lt, 0.38, 2.55));
    const totalGb = lerp(24.8, 307.4, trafficProg);
    const isOverload = totalGb >= 260;
    const pulseRed = isOverload ? 0.5 + 0.5 * Math.sin(t * 14) : 0;

    const checks = [
      { label: '查路由器接口', at: 0.28 },
      { label: '查弱电箱网线', at: 0.56 },
      { label: '查本地代理软件', at: 0.84 },
      { label: '查系统后台进程', at: 1.12 },
      { label: '查运营商账单 (24.8G)', at: 1.40 },
    ];

    const packets = [
      '↑ UP  IMG_4821_REF.PNG   +42.6 MB',
      '↓ DN  ANIME_CG_4K.JPG    +68.4 MB',
      '↑ UP  DRAGON_CACHE.RAW   +94.2 MB',
      '↓ DN  SPRITE_BATCH_9.PNG +51.8 MB',
    ];
    const pktIdx = Math.floor(lt * 4.5) % packets.length;

    const bubbleIn = easeOutBack(seg(lt, 1.55, 2.15), 1.35);
    const stampIn = easeOutBack(seg(lt, 2.48, 2.90), 1.65);

    return (
      <AbsoluteFill style={{ backgroundColor: '#0E172A', overflow: 'hidden' }}>
        <Img
          src={staticFile(MV_ASSETS.theater1DragonCG)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            transform: `scale(${bgScale.toFixed(4)})`,
          }}
        />
        <AbsoluteFill
          style={{
            background:
              'linear-gradient(180deg, rgba(10,18,38,0.42) 0%, rgba(10,18,38,0.06) 38%, rgba(10,18,38,0.12) 80%, rgba(10,18,38,0.48) 100%)',
          }}
        />

        {/* Top-Left Header Pill */}
        <div
          style={{
            position: 'absolute',
            left: 44,
            top: 66,
            padding: '8px 18px',
            borderRadius: 10,
            backgroundColor: 'rgba(13, 24, 52, 0.84)',
            border: '1.5px solid rgba(196, 181, 253, 0.65)',
            boxShadow: '0 8px 24px rgba(4, 10, 28, 0.42)',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            opacity: inOp,
          }}
        >
          <span style={{ fontFamily: UI_FONT_MONO, fontSize: 13, fontWeight: 700, color: '#C4B5FD', letterSpacing: '0.18em' }}>
            EXTRA.01
          </span>
          <span style={{ fontFamily: UI_FONT_SANS, fontSize: 17, fontWeight: 700, color: '#F8FAFC', letterSpacing: '0.08em' }}>
            番外小剧场 · 隔壁大肥龙与 300GB 流量谜案
          </span>
        </div>

        {/* Left Diagnostic Panic Checklist */}
        <div
          style={{
            position: 'absolute',
            left: 44,
            top: 118,
            width: 288,
            padding: '14px 16px',
            borderRadius: 12,
            backgroundColor: 'rgba(13, 22, 44, 0.84)',
            border: '1.5px solid rgba(125, 211, 252, 0.42)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            opacity: easeOutExpo(seg(lt, 0.16, 0.56)),
          }}
        >
          <div style={{ fontFamily: UI_FONT_MONO, fontSize: 12, fontWeight: 700, color: '#7DD3FC', letterSpacing: '0.16em' }}>
            TROUBLESHOOT // 疯狂排查中...
          </div>
          {checks.map((ch, idx) => {
            const k = easeOutExpo(seg(lt, ch.at, ch.at + 0.25));
            if (k < 0.02) return null;
            return (
              <div
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 9,
                  opacity: k,
                  transform: `translateX(${lerp(-14, 0, k).toFixed(1)}px)`,
                  fontFamily: UI_FONT_SANS,
                  fontSize: 14.5,
                  fontWeight: 600,
                  color: '#E2E8F0',
                }}
              >
                <span style={{ color: '#38BDF8', fontFamily: UI_FONT_MONO, fontWeight: 700 }}>[✓]</span>
                <span>{ch.label}</span>
              </div>
            );
          })}
          {stampIn > 0.02 && (
            <div
              style={{
                marginTop: 4,
                padding: '6px 10px',
                borderRadius: 8,
                backgroundColor: 'rgba(239, 68, 68, 0.22)',
                border: '2px solid #F87171',
                color: '#FECACA',
                fontFamily: UI_FONT_SANS,
                fontSize: 15,
                fontWeight: 800,
                textAlign: 'center',
                letterSpacing: '0.08em',
                transform: `scale(${lerp(1.45, 1.0, stampIn).toFixed(3)}) rotate(-2deg)`,
                opacity: clamp01(stampIn),
              }}
            >
              真凶锁定：隔壁大肥龙！
            </div>
          )}
        </div>

        {/* Top-Center Live Network Traffic Overload Monitor */}
        <div
          style={{
            position: 'absolute',
            left: 556,
            top: 66,
            width: 444,
            padding: '14px 20px 16px',
            borderRadius: 14,
            backgroundColor: 'rgba(10, 19, 38, 0.88)',
            border: `2px solid ${isOverload ? `rgba(248, 113, 113, ${(0.65 + pulseRed * 0.35).toFixed(2)})` : 'rgba(96, 165, 250, 0.55)'}`,
            boxShadow: isOverload
              ? `0 0 28px rgba(239, 68, 68, ${(0.28 + pulseRed * 0.28).toFixed(2)})`
              : '0 10px 28px rgba(4, 10, 28, 0.45)',
            backdropFilter: 'blur(10px)',
            opacity: easeOutExpo(seg(lt, 0.22, 0.62)),
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
            <span style={{ fontFamily: UI_FONT_SANS, fontSize: 15, fontWeight: 700, color: '#E2E8F0' }}>
              网络流量实时监控 · NET MONITOR
            </span>
            <span
              style={{
                fontFamily: UI_FONT_MONO,
                fontSize: 12,
                fontWeight: 700,
                padding: '2px 8px',
                borderRadius: 6,
                backgroundColor: isOverload ? '#DC2626' : '#1D4ED8',
                color: '#FFFFFF',
              }}
            >
              {isOverload ? 'ALERT 300GB+' : 'LIVE I/O'}
            </span>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 8 }}>
            <span style={{ fontFamily: UI_FONT_SANS, fontSize: 14, color: '#94A3B8' }}>本月累计消耗流量</span>
            <span
              style={{
                fontFamily: UI_FONT_MONO,
                fontSize: 32,
                fontWeight: 800,
                color: isOverload ? '#FB7185' : '#38BDF8',
                letterSpacing: '0.04em',
              }}
            >
              {`${totalGb.toFixed(1)} GB`}
            </span>
          </div>

          <div style={{ width: '100%', height: 12, borderRadius: 99, backgroundColor: 'rgba(148, 163, 184, 0.22)', overflow: 'hidden', marginBottom: 9 }}>
            <div
              style={{
                width: `${clamp01(totalGb / 315) * 100}%`,
                height: '100%',
                borderRadius: 99,
                background: isOverload
                  ? 'linear-gradient(90deg, #38BDF8 0%, #A855F7 48%, #EF4444 100%)'
                  : 'linear-gradient(90deg, #38BDF8 0%, #6366F1 100%)',
              }}
            />
          </div>

          <div style={{ fontFamily: UI_FONT_MONO, fontSize: 12.5, fontWeight: 700, color: '#BAE6FD', letterSpacing: '0.06em' }}>
            {packets[pktIdx]}
          </div>
        </div>

        {/* Top-Right Adorable Dragon Apology Speech Bubble */}
        {bubbleIn > 0.02 && (
          <div
            style={{
              position: 'absolute',
              right: 42,
              top: 64,
              width: 416,
              padding: '16px 22px',
              borderRadius: 22,
              backgroundColor: 'rgba(253, 250, 255, 0.94)',
              border: '3px solid #A78BFA',
              boxShadow: '0 14px 36px rgba(46, 16, 101, 0.34)',
              transform: `scale(${lerp(0.72, 1.0, bubbleIn).toFixed(3)})`,
              transformOrigin: 'left bottom',
              opacity: clamp01(bubbleIn),
            }}
          >
            <div style={{ fontFamily: UI_FONT_SANS, fontSize: 13.5, fontWeight: 800, color: '#7C3AED', marginBottom: 6, letterSpacing: '0.08em' }}>
              隔壁大肥龙 · 偷偷上传下载中 ♡
            </div>
            <div style={{ fontFamily: UI_FONT_SANS, fontSize: 16.5, fontWeight: 700, lineHeight: 1.62, color: '#1E1B4B' }}>
              {sliceTyped(
                '对不起啦～是我在不停上传下载图片、帮你查资料画图……不知不觉就吃掉 300GB 流量了呀 ♥',
                seg(lt, 1.65, 3.35),
              )}
            </div>
          </div>
        )}

        <TheaterLyricPill jp={jpText} cn={cnText} alpha={masterAlpha} />
      </AbsoluteFill>
    );
  }

  // =========================================================================
  // THEATER 2: 某人定制机箱被对面说“你以为呢，大哥” (`219.06 – 223.78s`)
  // =========================================================================
  if (kind === 'custom-pc') {
    const bgScale = logScale(1.02, 1.10, u);
    // Crisp comic micro-shake right when “你以为呢，大哥。” lands at lt = 2.08s!
    const shakeAge = lt - 2.08;
    const shakeAmp = shakeAge >= 0 && shakeAge < 0.34 ? Math.exp(-shakeAge * 10) * 9 : 0;
    const shakeX = Math.sin(shakeAge * 75) * shakeAmp;
    const shakeY = Math.cos(shakeAge * 62) * shakeAmp * 0.7;

    const msgs = [
      { side: 'right', at: 0.28, text: '后来扭头一想，1~2天算了，我直接全发你这得了，不差这两天' },
      { side: 'right', at: 0.85, text: '。。。。定制个玩意这么折磨人嘛 🥺🥺🥺' },
      { side: 'left', at: 1.50, text: '你以为呢。' },
      { side: 'left', at: 1.98, text: '大哥。' },
      { side: 'left', at: 2.65, text: '定制是需要先设计、抛光、喷漆、晒干、再补漆，不然为啥那么贵嘞。' },
    ];

    const punchIn = easeOutBack(seg(lt, 2.05, 2.48), 1.7);
    const slashP = easeOutExpo(seg(lt, 1.65, 2.15));

    return (
      <AbsoluteFill style={{ backgroundColor: '#121327', overflow: 'hidden' }}>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `translate3d(${shakeX.toFixed(1)}px, ${shakeY.toFixed(1)}px, 0)`,
          }}
        >
          <Img
            src={staticFile(MV_ASSETS.theater2CustomPCCG)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              transform: `scale(${bgScale.toFixed(4)})`,
            }}
          />
          <AbsoluteFill
            style={{
              background:
                'linear-gradient(90deg, rgba(10,12,28,0.46) 0%, rgba(10,12,28,0.08) 42%, rgba(10,12,28,0.08) 72%, rgba(10,12,28,0.34) 100%)',
            }}
          />

          {/* Top-Left Title Pill */}
          <div
            style={{
              position: 'absolute',
              left: 44,
              top: 56,
              padding: '8px 18px',
              borderRadius: 10,
              backgroundColor: 'rgba(15, 20, 44, 0.86)',
              border: '1.5px solid rgba(251, 191, 36, 0.65)',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              opacity: inOp,
            }}
          >
            <span style={{ fontFamily: UI_FONT_MONO, fontSize: 13, fontWeight: 700, color: '#FBBF24', letterSpacing: '0.18em' }}>
              EXTRA.02
            </span>
            <span style={{ fontFamily: UI_FONT_SANS, fontSize: 17, fontWeight: 700, color: '#F8FAFC', letterSpacing: '0.08em' }}>
              番外小剧场 · 定制机箱的灵魂拷问
            </span>
          </div>

          {/* Left Stylized WeChat Chat Feed (Positioned cleanly below sunglasses guy's face!) */}
          <div
            style={{
              position: 'absolute',
              left: 42,
              top: 392,
              width: 536,
              padding: '14px 16px 16px',
              borderRadius: 16,
              backgroundColor: 'rgba(18, 22, 38, 0.86)',
              border: '1.5px solid rgba(148, 163, 184, 0.35)',
              backdropFilter: 'blur(10px)',
              boxShadow: '0 14px 36px rgba(4, 6, 18, 0.52)',
              display: 'flex',
              flexDirection: 'column',
              gap: 9,
              opacity: easeOutExpo(seg(lt, 0.14, 0.50)),
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(148,163,184,0.22)', paddingBottom: 7 }}>
              <span style={{ fontFamily: UI_FONT_SANS, fontSize: 13.5, fontWeight: 700, color: '#CBD5E1' }}>
                机箱定制沟通群 · LIVE CHAT
              </span>
              <span style={{ fontFamily: UI_FONT_MONO, fontSize: 11.5, color: '#94A3B8' }}>
                WECHAT // LOG
              </span>
            </div>

            {msgs.map((m, i) => {
              const mk = easeOutBack(seg(lt, m.at, m.at + 0.30), 1.25);
              if (mk < 0.02) return null;
              const isRight = m.side === 'right';
              const isPunch = m.text === '你以为呢。' || m.text === '大哥。';
              return (
                <div
                  key={i}
                  style={{
                    display: 'flex',
                    justifyContent: isRight ? 'flex-end' : 'flex-start',
                    alignItems: 'flex-start',
                    gap: 8,
                    opacity: clamp01(mk),
                    transform: `translateY(${lerp(10, 0, clamp01(mk)).toFixed(1)}px) scale(${lerp(0.92, 1.0, clamp01(mk)).toFixed(3)})`,
                  }}
                >
                  {!isRight && (
                    <div
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 6,
                        backgroundColor: '#1E293B',
                        border: '1.5px solid #94A3B8',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 14,
                        flexShrink: 0,
                      }}
                    >
                      🕶️
                    </div>
                  )}
                  <div
                    style={{
                      maxWidth: 400,
                      padding: isPunch ? '7px 14px' : '7px 12px',
                      borderRadius: 9,
                      backgroundColor: isRight ? '#95EC69' : isPunch ? '#FEF3C7' : '#FFFFFF',
                      border: isPunch ? '2px solid #EF4444' : 'none',
                      color: isPunch ? '#B91C1C' : '#0F172A',
                      fontFamily: UI_FONT_SANS,
                      fontSize: isPunch ? 17.5 : 14.5,
                      fontWeight: isPunch ? 900 : 600,
                      lineHeight: 1.48,
                    }}
                  >
                    {m.text}
                  </div>
                  {isRight && (
                    <div
                      style={{
                        width: 30,
                        height: 30,
                        borderRadius: 6,
                        background: 'linear-gradient(135deg, #EF4444, #2563EB)',
                        border: '1.5px solid #E2E8F0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: 13,
                        color: '#FFF',
                        fontWeight: 800,
                        flexShrink: 0,
                      }}
                    >
                      某
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Center-Top GIANT COMIC PUNCHLINE STAMP: “你以为呢，大哥。” */}
          {punchIn > 0.02 && (
            <div
              style={{
                position: 'absolute',
                left: 616,
                top: 96,
                padding: '12px 30px',
                borderRadius: 16,
                background: 'linear-gradient(135deg, rgba(254, 242, 242, 0.96) 0%, rgba(254, 243, 199, 0.96) 100%)',
                border: '4px solid #DC2626',
                boxShadow: '0 16px 40px rgba(185, 28, 28, 0.44)',
                transform: `scale(${lerp(1.65, 1.0, punchIn).toFixed(3)}) rotate(-2.8deg)`,
                opacity: clamp01(punchIn),
                textAlign: 'center',
              }}
            >
              <div style={{ fontFamily: UI_FONT_SANS, fontSize: 40, fontWeight: 900, color: '#B91C1C', letterSpacing: '0.1em', lineHeight: 1.15 }}>
                “你以为呢，大哥。”
              </div>
              <div style={{ fontFamily: UI_FONT_MONO, fontSize: 12.5, fontWeight: 700, color: '#991B1B', letterSpacing: '0.2em', marginTop: 4 }}>
                CRITICAL HIT // 定制机箱真香警告
              </div>
            </div>
          )}

          {/* Top-Right Custom PC Schedule Reality Card */}
          <div
            style={{
              position: 'absolute',
              right: 44,
              top: 64,
              width: 392,
              padding: '14px 18px',
              borderRadius: 14,
              backgroundColor: 'rgba(15, 20, 44, 0.86)',
              border: '1.5px solid rgba(167, 139, 250, 0.55)',
              backdropFilter: 'blur(8px)',
              opacity: easeOutExpo(seg(lt, 0.45, 0.92)),
            }}
          >
            <div style={{ fontFamily: UI_FONT_MONO, fontSize: 12, fontWeight: 700, color: '#C4B5FD', letterSpacing: '0.14em', marginBottom: 8 }}>
              BUILD WORKFLOW // 7 步地狱工期
            </div>
            <div style={{ fontFamily: UI_FONT_SANS, fontSize: 13.5, fontWeight: 600, color: '#E2E8F0', lineHeight: 1.65, marginBottom: 10 }}>
              ① 设计 → ② 切割抛光 → ③ 多次调色喷漆 → ④ 晾干等待(不可加速) → ⑤ 返工补漆 → ⑥ 组装走线
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(148,163,184,0.28)', paddingTop: 8 }}>
              <div style={{ position: 'relative', fontFamily: UI_FONT_SANS, fontSize: 16, fontWeight: 700, color: '#94A3B8' }}>
                计划：1~2 天
                <div
                  style={{
                    position: 'absolute',
                    left: -4,
                    top: '50%',
                    height: 3,
                    width: `${(slashP * 108).toFixed(1)}%`,
                    backgroundColor: '#EF4444',
                    transform: 'rotate(-6deg)',
                  }}
                />
              </div>
              <div style={{ fontFamily: UI_FONT_SANS, fontSize: 20, fontWeight: 900, color: '#FBBF24' }}>
                实际：??? 天…！
              </div>
            </div>
          </div>
        </div>

        <TheaterLyricPill jp={jpText} cn={cnText} alpha={masterAlpha} />
      </AbsoluteFill>
    );
  }

  // =========================================================================
  // THEATER 3: 本期视频制作模型「霓虹猫猫」的胜利结算画面 (`223.78 – 228.50s`)
  // Styled after `Gemini 4 Neon 生成的《啥啊》` airy light-blue blueprint aesthetic!
  // =========================================================================
  const bgScale = logScale(1.01, 1.07, u);
  const energy = getAudioEnergy(frame);
  const sealIn = easeOutBack(seg(lt, 1.72, 2.28), 1.55);
  const catSaysIn = easeOutBack(seg(lt, 2.25, 2.75), 1.3);

  const stats = [
    { code: 'CODE & MOTION', label: 'Remotion 程序动效 · 7,962 帧 / 0 闪白', pct: 100, val: '100%', at: 0.42 },
    { code: '3D CEL RENDER', label: 'Blender 5.2 LTS · 4 组实景赛璐璐 3D', pct: 100, val: '100%', at: 0.72 },
    { code: 'AUDIO MASTER', label: 'EBU R128 真峰值限幅 · -1.3 dBTP', pct: 98, val: 'PASS', at: 1.02 },
    { code: 'NEON CAT POWER', label: 'Antigravity × Extra High 满载出击', pct: 100, val: 'MAX ★', at: 1.32 },
  ];

  return (
    <AbsoluteFill style={{ backgroundColor: '#EDF4FC', overflow: 'hidden' }}>
      <Img
        src={staticFile(MV_ASSETS.theater3NeonCatCG)}
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          transform: `scale(${bgScale.toFixed(4)})`,
        }}
      />

      {/* `啥啊`-inspired crisp cobalt-blue architectural drafting grid & geometric `[X]` marks on left half! */}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: inOp * 0.85 }}>
        <defs>
          <pattern id="neonVictoryGrid" width={40} height={40} patternUnits="userSpaceOnUse">
            <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(37, 99, 235, 0.08)" strokeWidth={1} />
          </pattern>
        </defs>
        <rect x={0} y={0} width={1040} height={1080} fill="url(#neonVictoryGrid)" />
        {[
          [86, 98],
          [892, 114],
          [110, 768],
          [840, 810],
        ].map(([bx, by], i) => (
          <g key={i} transform={`translate(${bx}, ${by})`} stroke="#2563EB" strokeWidth={2.2} fill="none" opacity={0.72}>
            <rect x={-13} y={-13} width={26} height={26} />
            <line x1={-13} y1={-13} x2={13} y2={13} />
            <line x1={13} y1={-13} x2={-13} y2={13} />
          </g>
        ))}
        {/* Subtle dashed orbit ring framing the left scoreboard */}
        <circle
          cx={510}
          cy={470}
          r={365}
          fill="none"
          stroke="rgba(37, 99, 235, 0.20)"
          strokeWidth={2}
          strokeDasharray="16 14"
          transform={`rotate(${(lt * 10).toFixed(1)} 510 470)`}
        />
      </svg>

      {/* Left Victory Scoreboard Panel (fits cleanly inside left 52% open studio space!) */}
      <div
        style={{
          position: 'absolute',
          left: 84,
          top: 132,
          width: 824,
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
          opacity: inOp,
        }}
      >
        {/* Top Tag + Giant Victory Header */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ fontFamily: UI_FONT_MONO, fontSize: 14, fontWeight: 700, letterSpacing: '0.26em', color: '#2563EB' }}>
            EXTRA.03 // STAGE CLEAR · ANTIGRAVITY STUDIO
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 20 }}>
            <span
              style={{
                fontFamily: UI_FONT_SANS,
                fontSize: 64,
                fontWeight: 900,
                letterSpacing: '0.08em',
                background: 'linear-gradient(90deg, #1D4ED8 0%, #6366F1 55%, #EC4899 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
              }}
            >
              VICTORY!
            </span>
            <span style={{ fontFamily: UI_FONT_SANS, fontSize: 32, fontWeight: 800, color: '#0F2544', letterSpacing: '0.1em' }}>
              制作胜利结算
            </span>
          </div>
          <div
            style={{
              display: 'inline-flex',
              alignSelf: 'flex-start',
              padding: '5px 16px',
              borderRadius: 999,
              backgroundColor: 'rgba(37, 99, 235, 0.12)',
              border: '1.5px solid rgba(37, 99, 235, 0.36)',
              fontFamily: UI_FONT_SANS,
              fontSize: 16,
              fontWeight: 700,
              color: '#1E3A8A',
            }}
          >
            本期制作模型：Gemini 4 Neon（Extra High）· 霓虹猫猫 ✦
          </div>
        </div>

        {/* 4 Animated Progress Score Bars */}
        <div
          style={{
            padding: '22px 26px',
            borderRadius: 18,
            backgroundColor: 'rgba(255, 255, 255, 0.86)',
            border: '2px solid rgba(37, 99, 235, 0.24)',
            boxShadow: '0 14px 36px rgba(37, 99, 235, 0.12)',
            backdropFilter: 'blur(10px)',
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          {stats.map((st, idx) => {
            const barP = easeOutExpo(seg(lt, st.at, st.at + 0.85));
            return (
              <div key={idx} style={{ display: 'flex', flexDirection: 'column', gap: 6, opacity: clamp01(barP * 1.5) }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                    <span style={{ fontFamily: UI_FONT_MONO, fontSize: 12.5, fontWeight: 800, color: '#2563EB', letterSpacing: '0.12em' }}>
                      {st.code}
                    </span>
                    <span style={{ fontFamily: UI_FONT_SANS, fontSize: 15.5, fontWeight: 700, color: '#0F2544' }}>
                      {st.label}
                    </span>
                  </div>
                  <span style={{ fontFamily: UI_FONT_MONO, fontSize: 15, fontWeight: 800, color: idx === 3 ? '#DB2777' : '#1D4ED8' }}>
                    {st.val}
                  </span>
                </div>
                <div style={{ width: '100%', height: 10, borderRadius: 99, backgroundColor: 'rgba(37, 99, 235, 0.12)', overflow: 'hidden' }}>
                  <div
                    style={{
                      width: `${(st.pct * barP).toFixed(1)}%`,
                      height: '100%',
                      borderRadius: 99,
                      background:
                        idx === 3
                          ? 'linear-gradient(90deg, #38BDF8 0%, #818CF8 50%, #F472B6 100%)'
                          : 'linear-gradient(90deg, #1D4ED8 0%, #38BDF8 100%)',
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Bottom-Left `啥啊`-Style Live Cobalt Audio Equalizer Bar */}
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 7, height: 42, marginTop: 4 }}>
          {Array.from({ length: 24 }, (_, bi) => {
            const hPct = 18 + Math.abs(Math.sin(t * 6.5 + bi * 0.55)) * 75 * (0.45 + energy.rms * 0.9);
            return (
              <div
                key={bi}
                style={{
                  width: 11,
                  height: `${Math.min(100, hPct).toFixed(1)}%`,
                  borderRadius: 2,
                  backgroundColor: bi % 3 === 0 ? '#1D4ED8' : bi % 3 === 1 ? '#60A5FA' : '#818CF8',
                }}
              />
            );
          })}
          <span style={{ marginLeft: 14, fontFamily: UI_FONT_MONO, fontSize: 13, fontWeight: 700, color: '#1E40AF', letterSpacing: '0.16em' }}>
            ALL CINEMA GATES PASSED ✓
          </span>
        </div>
      </div>

      {/* Giant Iridescent `RANK: SSS+` Victory Seal Stamp */}
      {sealIn > 0.02 && (
        <div
          style={{
            position: 'absolute',
            left: 696,
            top: 138,
            width: 214,
            height: 122,
            borderRadius: 18,
            background: 'linear-gradient(135deg, #1D4ED8 0%, #7C3AED 56%, #EC4899 100%)',
            border: '4px solid #FDE047',
            boxShadow: '0 16px 36px rgba(124, 58, 237, 0.38)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            transform: `scale(${lerp(1.75, 1.0, sealIn).toFixed(3)}) rotate(-8deg)`,
            opacity: clamp01(sealIn),
          }}
        >
          <div style={{ fontFamily: UI_FONT_MONO, fontSize: 12, fontWeight: 800, color: '#FEF08A', letterSpacing: '0.26em' }}>
            FINAL RANK
          </div>
          <div style={{ fontFamily: UI_FONT_MONO, fontSize: 52, fontWeight: 900, color: '#FFFFFF', letterSpacing: '0.06em', lineHeight: 1.05 }}>
            SSS+
          </div>
        </div>
      )}

      {/* Deadpan Crowned Grey Cat Speech Tag (`啥啊` tribute: "CAT SAYS:") cleanly on right margin beside crowned grey cat */}
      {catSaysIn > 0.02 && (
        <div
          style={{
            position: 'absolute',
            right: 46,
            top: 742,
            padding: '10px 18px',
            borderRadius: 14,
            backgroundColor: 'rgba(255, 255, 255, 0.94)',
            border: '2px solid #2563EB',
            boxShadow: '0 10px 26px rgba(37, 99, 235, 0.16)',
            transform: `scale(${lerp(0.8, 1.0, catSaysIn).toFixed(3)})`,
            opacity: clamp01(catSaysIn),
          }}
        >
          <div style={{ fontFamily: UI_FONT_MONO, fontSize: 11.5, fontWeight: 800, color: '#2563EB', letterSpacing: '0.16em' }}>
            CAT SAYS:
          </div>
          <div style={{ fontFamily: UI_FONT_SANS, fontSize: 18, fontWeight: 800, color: '#0F2544', marginTop: 2 }}>
            “这次算你过关了喵。”
          </div>
        </div>
      )}

      <TheaterLyricPill jp={jpText} cn={cnText} lightMode={true} alpha={masterAlpha} />
    </AbsoluteFill>
  );
};
