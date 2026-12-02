import React from 'react';
import { AbsoluteFill } from 'remotion';
import { clamp01, lerp } from '../lib/audio';
import { easeOutCubic, easeOutExpo, seg } from '../lib/motion';

const FONT_MONO = '"JetBrains Mono", "Consolas", monospace';
const FONT_SERIF = '"Yu Mincho", "Noto Serif SC", serif';
const FONT_SANS = '"Noto Sans SC", "Hiragino Sans", sans-serif';

interface CreditSection {
  tag: string;
  heading: string;
  lines: string[];
}

const SIDE_ROLL_SECTIONS: CreditSection[] = [
  {
    tag: '01 // PRODUCTION & AUTHOR',
    heading: '制作署名与核心协同',
    lines: [
      '策划 / 导演 / 审校：B站 EpiscopalChurch · 小红书 Amiens伊甸',
      '核心制作模型与运行平台：Gemini 4 Neon（Extra High）@ Antigravity',
      '性质：个人非商业二次创作作品（无任何盈利及商业用途）',
    ],
  },
  {
    tag: '02 // MUSIC & CAST RIGHTS',
    heading: '音乐原作与角色权利最终归属',
    lines: [
      '原曲：《玻璃の空》 — 歌：小清水亜美 / 制作：Sound Online',
      '核心角色：ヰ世界情緒（普遍体·Nemophila / 普遍体·Sunflower）',
      '友情客串致敬：理芽 RIM · 花譜 KAF · 存流 ARU（2024 毕业纪念）· 明透 ASU',
      '所有曲目、角色设定及世界观相关知识产权最终归属',
      'Sound Online / KAMITSUBAKI STUDIO（神椿工作室）/ THINKR 及原权利方。',
    ],
  },
  {
    tag: '03 // REFERENCES & INSPIRATION',
    heading: '参考作品与视觉借物致敬表',
    lines: [
      '歌词动效与节拍参考：《残光》（B站 BV1P7aJ6LEJ1）',
      '镜头聚焦与引导线参考：mexicat / pdoom-video（B站 BV18ta86EEHb）',
      '程序动效美学参考：HuJK / world-execute-me-mv',
      '主播界面致敬：ARIA - ISEKAIJOUCHO / 拡声の会 官方视觉概念',
    ],
  },
  {
    tag: '04 // SOFTWARE & PIPELINE',
    heading: '工具链与制作技术栈',
    lines: [
      'AI 协同编排平台：Antigravity ＋ Gemini 4 Neon（Extra High）',
      '程序化视频引擎：Remotion（React + TypeScript + SVG/CSS）',
      '3D 建模与赛璐璐渲染：Blender 5.2.2 LTS（EEVEE + Freestyle）',
      '原创 3D 场景：纸飞机编队 / 纯蓝白水晶三连环 / 昼夜实景内舱飞艇',
      '音频限幅与后处理：FFmpeg（EBU R128 真峰值限幅）· Python · ImageMagick',
    ],
  },
  {
    tag: '05 // AI GENERATION DISCLOSURE',
    heading: 'AI 协同与生成式模型使用说明',
    lines: [
      '核心导演、程序动效编写、UI 交互架构、3D 脚本生成与工程调优：',
      '全程由 Gemini 4 Neon（Extra High）运行于 Antigravity 平台协同完成。',
      '视觉与动态素材辅助：Google Vertex AI（Gemini Image / Omni 1.2 Flash）',
      '用于生成部分场景底图、多表情立绘、番外小剧场 CG 与副歌动态镜头，',
      '所有生成素材均经人工筛选、抠图精修与程序化二次合成。',
    ],
  },
  {
    tag: '06 // DISCLAIMER & CONTACT',
    heading: '完整免责与权益说明',
    lines: [
      '1. 本视频及配套工程仅供非商业学习、技术交流与粉丝纪念，',
      '   严禁任何形式的商业化使用、付费分发或损害原权利方声誉之行为。',
      '2. 若原著作权方认为存在任何权益疑虑，请通过 B站（EpiscopalChurch）',
      '   或小红书（Amiens伊甸）私信联系，作者将第一时间配合处理或下架。',
      '3. 感谢一路陪伴的神椿观测者与每一位看到最后的你——愿天空永澄澈。',
    ],
  },
];

/**
 * V11 Frosted Semi-Opaque Right-Edge Rolling Credits & Disclaimer (`03:48.50 – 04:06.74` song = `03:53.50 – 04:11.74` video):
 * - Lower transparency (`rgba(246, 250, 255, 0.88)` + `blur(14px)`) prevents ANY background clash over M31/M32!
 * - Height capped cleanly at `top: 74, height: 676` (bottom edge `y = 750px`), staying 100px+ ABOVE bottom lyrics (`L28`)!
 * - Combined with left-aligned `L29` on `M32`, guarantees ZERO background/lyric interference at `03:59`, `04:06` & `04:08`!
 */
export const EndingCreditsRoll: React.FC<{ mvTime: number }> = ({ mvTime }) => {
  const rollStart = 228.5; // Exact `03:48.50` song (`03:53.50` video) right after Mini-Theater 3 ends!
  const rollEnd = 246.74;  // Clean handoff directly into `M33` Centered Finale Lockup!
  if (mvTime < rollStart || mvTime > rollEnd) return null;

  const lt = mvTime - rollStart;
  const dur = rollEnd - rollStart; // 18.24s smooth leisurely scroll
  const u = clamp01(lt / dur);

  const fadeIn = easeOutExpo(seg(mvTime, rollStart, rollStart + 0.85));
  const fadeOut = 1 - easeOutCubic(seg(mvTime, rollEnd - 0.85, rollEnd));
  const alpha = clamp01(fadeIn * fadeOut);
  if (alpha < 0.01) return null;

  const ink = '#04479B';
  const bodyInk = '#0A1E3D';

  // Smooth full roll from bottom edge through top edge across 18.24s inside the 676px frosted viewport
  const scrollY = lerp(610, -1180, u);

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', zIndex: 138, opacity: alpha }}>
      {/* Frosted Semi-Opaque Porcelain Card (Lower Transparency -> Zero background clash, Zero bottom lyric overlap!) */}
      <div
        style={{
          position: 'absolute',
          right: 46,
          top: 74,
          width: 522,
          height: 676,
          background: 'linear-gradient(180deg, rgba(248, 251, 255, 0.90) 0%, rgba(240, 246, 254, 0.88) 100%)',
          backdropFilter: 'blur(14px)',
          border: '1px solid rgba(4, 71, 155, 0.18)',
          boxShadow: '0 14px 40px rgba(4, 34, 88, 0.16)',
        }}
      >
        {/* Minimal Corner Brackets + Tiny Symbols at Top-Right & Bottom-Left */}
        <svg width={522} height={676} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          <path d="M 490 0 L 522 0 L 522 30" fill="none" stroke={ink} strokeWidth={2.6} />
          <text x={482} y={16} textAnchor="end" fill={ink} fontFamily={FONT_MONO} fontSize={11.5} fontWeight={700} letterSpacing="0.16em">
            CREDITS &amp; DISCLAIMER // 03:53
          </text>
          <path d="M 0 646 L 0 676 L 32 676" fill="none" stroke={ink} strokeWidth={2.6} />
          <text x={40} y={671} fill={ink} fontFamily={FONT_MONO} fontSize={11.5} fontWeight={700} letterSpacing="0.14em">
            AMIENS伊甸 / GEMINI 4 NEON @ ANTIGRAVITY
          </text>
        </svg>

        {/* Soft top/bottom feathered clip mask inside frosted card */}
        <div
          style={{
            position: 'absolute',
            inset: '28px 18px 28px 22px',
            overflow: 'hidden',
            WebkitMaskImage: 'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 10%, rgba(0,0,0,1) 90%, rgba(0,0,0,0) 100%)',
          }}
        >
          <div
            style={{
              transform: `translate3d(0, ${scrollY.toFixed(1)}px, 0)`,
              display: 'flex',
              flexDirection: 'column',
              gap: 28,
            }}
          >
            {SIDE_ROLL_SECTIONS.map((sec) => (
              <div key={sec.tag} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div
                  style={{
                    fontFamily: FONT_MONO,
                    fontSize: 12.5,
                    fontWeight: 700,
                    letterSpacing: '0.18em',
                    color: ink,
                  }}
                >
                  {sec.tag}
                </div>
                <div
                  style={{
                    fontFamily: FONT_SERIF,
                    fontSize: 22,
                    fontWeight: 700,
                    letterSpacing: '0.12em',
                    color: bodyInk,
                    borderBottom: '1.5px solid rgba(4, 71, 155, 0.30)',
                    paddingBottom: 5,
                    marginBottom: 2,
                  }}
                >
                  {sec.heading}
                </div>
                {sec.lines.map((ln, li) => (
                  <div
                    key={li}
                    style={{
                      fontFamily: FONT_SANS,
                      fontSize: 15,
                      fontWeight: 600,
                      lineHeight: 1.66,
                      color: bodyInk,
                    }}
                  >
                    {ln}
                  </div>
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};
