import React from 'react';
import { AbsoluteFill } from 'remotion';
import { clamp01, lerp } from '../lib/audio';
import { easeOutCubic, easeOutExpo, seg } from '../lib/motion';

export const PRE_ROLL_SEC = 5.0;
export const PRE_ROLL_FRAMES = Math.round(PRE_ROLL_SEC * 30); // 150 frames @ 30fps

const FONT_MONO = '"JetBrains Mono", "Consolas", monospace';
const FONT_SERIF = '"Yu Mincho", "Noto Serif SC", serif';
const FONT_SANS = '"Noto Sans SC", "Hiragino Sans", sans-serif';

const NOTICE_ITEMS = [
  {
    code: '01',
    title: '非商业二次创作',
    body: '本片为个人非商业二次创作作品（无盈利 / 无商单），仅供技术交流、视觉实验、学习分享与情感致敬。',
  },
  {
    code: '02',
    title: '原作与形象归属',
    body: '原曲《玻璃の空》（小清水亜美 / Sound Online）、角色「ヰ世界情緒」（普遍体·Nemophila / 普遍体·Sunflower）及 V.W.P / KAMITSUBAKI STUDIO 客串形象与相关权利均归原著作权方及所属事务所所有。',
  },
  {
    code: '03',
    title: 'AI 协同制作说明',
    body: '本片由 Gemini 4 Neon（Extra High）在 Antigravity 平台上协同完成程序动效、UI 交互与整体制作编排，并结合 Blender 5.2.2 LTS 3D 渲染与生成式图像/视频模型辅助生成部分底图、立绘与动态镜头，经人工筛选精修。如对 AI 辅助内容介意，请理性划走。',
  },
  {
    code: '04',
    title: '观影与互动提示',
    body: '本片含部分节奏切换与光效动画，建议在明亮环境佩戴耳机观看；若遇不适请随时暂停。欢迎友好交流与指正，感谢每一份包容与观看。',
  },
];

/**
 * 5.0-Second Pre-Roll Viewing Notice & Disclaimer (`00:00.00 – 00:05.00`).
 * Uses identical `#F6F5F0` porcelain blueprint paper as `S00_CodeButterflyIntro` so transition into
 * the song at `00:05.00` has ZERO brightness flash!
 */
export const SPreRollNotice: React.FC<{ frame: number; fps: number }> = ({ frame, fps }) => {
  const t = frame / fps;
  const inK = easeOutExpo(seg(t, 0.05, 0.65));
  const outK = 1 - easeOutCubic(seg(t, PRE_ROLL_SEC - 0.55, PRE_ROLL_SEC - 0.04));
  const contentOp = clamp01(inK * outK);
  const progress = clamp01(t / PRE_ROLL_SEC);

  return (
    <AbsoluteFill style={{ backgroundColor: '#F6F5F0', overflow: 'hidden' }}>
      {/* Subtle porcelain drafting dot-grid seamlessly matching S00_CodeButterflyIntro */}
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <defs>
          <pattern id="preRollDotsV11" width={36} height={36} patternUnits="userSpaceOnUse">
            <circle cx={18} cy={18} r={1.3} fill="rgba(4, 71, 155, 0.13)" />
          </pattern>
        </defs>
        <rect width={1920} height={1080} fill="url(#preRollDotsV11)" />
        {/* Delicate corner bracket framing */}
        <g stroke="#04479B" strokeWidth={2.5} fill="none" opacity={contentOp * 0.65}>
          <path d="M 140 120 L 140 94 L 176 94" />
          <path d="M 1780 120 L 1780 94 L 1744 94" />
          <path d="M 140 960 L 140 986 L 176 986" />
          <path d="M 1780 960 L 1780 986 L 1744 986" />
        </g>
      </svg>

      <AbsoluteFill
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          opacity: contentOp,
          transform: `translateY(${lerp(14, 0, inK).toFixed(1)}px)`,
        }}
      >
        <div style={{ width: 1420, display: 'flex', flexDirection: 'column', gap: 28 }}>
          {/* Header Lockup (V11: Removed 开源 / 同人 / 手书 from headings; Credit: Amiens伊甸 / Gemini 4 Neon) */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', borderBottom: '2px solid rgba(4, 71, 155, 0.35)', paddingBottom: 18 }}>
            <div>
              <div style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 700, letterSpacing: '0.32em', color: '#04479B' }}>
                PRE-ROLL NOTICE // 观前提示与免责声明
              </div>
              <div style={{ fontFamily: FONT_SERIF, fontSize: 38, fontWeight: 700, letterSpacing: '0.14em', color: '#0F2544', marginTop: 6, whiteSpace: 'nowrap' }}>
                《玻璃の空》× ヰ世界情緒 · MV
              </div>
            </div>
            <div style={{ textAlign: 'right' }}>
              <div style={{ fontFamily: FONT_MONO, fontSize: 13, letterSpacing: '0.2em', color: 'rgba(15, 37, 68, 0.58)' }}>
                NON-COMMERCIAL CREATIVE PROJECT
              </div>
              <div style={{ fontFamily: FONT_SANS, fontSize: 19, fontWeight: 700, letterSpacing: '0.1em', color: '#04479B', marginTop: 4 }}>
                制作：Amiens伊甸 / Gemini 4 Neon
              </div>
            </div>
          </div>

          {/* 4 Clean Notice Clauses */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px 44px' }}>
            {NOTICE_ITEMS.map((item, idx) => {
              const rowK = easeOutExpo(seg(t, 0.14 + idx * 0.11, 0.62 + idx * 0.11));
              return (
                <div
                  key={item.code}
                  style={{
                    opacity: rowK,
                    transform: `translateY(${lerp(12, 0, rowK).toFixed(1)}px)`,
                    paddingLeft: 18,
                    borderLeft: '3.5px solid #04479B',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 8,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
                    <span style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 700, color: '#04479B', letterSpacing: '0.14em' }}>
                      {`[${item.code}]`}
                    </span>
                    <span style={{ fontFamily: FONT_SANS, fontSize: 21, fontWeight: 700, letterSpacing: '0.12em', color: '#0F2544' }}>
                      {item.title}
                    </span>
                  </div>
                  <div style={{ fontFamily: FONT_SANS, fontSize: 17.5, lineHeight: 1.72, color: 'rgba(15, 37, 68, 0.82)' }}>
                    {item.body}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer Countdown Track */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 10 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: FONT_MONO, fontSize: 13.5, letterSpacing: '0.2em', color: 'rgba(15, 37, 68, 0.65)' }}>
              <span>FULL CREDITS &amp; ATTRIBUTION AT 03:53+ // 完整借物表与权利说明见片尾滚动字幕</span>
              <span style={{ color: '#04479B', fontWeight: 700 }}>
                {`STARTING IN ${Math.max(0, PRE_ROLL_SEC - t).toFixed(1)}s`}
              </span>
            </div>
            <div style={{ width: '100%', height: 3, backgroundColor: 'rgba(4, 71, 155, 0.14)' }}>
              <div style={{ width: `${(progress * 100).toFixed(1)}%`, height: '100%', backgroundColor: '#04479B' }} />
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
