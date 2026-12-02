import React from 'react';
import { AbsoluteFill } from 'remotion';
import { clamp01, lerp } from '../lib/audio';
import { easeInOutQuart, easeOutCubic, easeOutExpo, seg } from '../lib/motion';
import { sliceTyped, UI_FONT_MONO, UI_FONT_SANS } from '../lib/uiTheme';

export type AmbientScienceKind = 'atmosphere' | 'crystal-rings' | 'anemone-bio' | 'anemone-chorus' | 'airship-nav';

export interface AmbientScienceHUDProps {
  kind: AmbientScienceKind;
  t: number;
  start: number;
  end: number;
  theme: 'light' | 'dark' | 'sunset';
  /** Optional explicit text contrast override (`'light'` -> dark ultramarine ink on bright sky; `'dark'` -> white ink on dark sky) */
  hudTheme?: 'light' | 'dark';
}

interface BentLeaderSpec {
  tx: number;
  ty: number;
  bx: number;
  by: number;
  px: number;
  py: number;
  tag: string;
}

/**
 * Fully Transparent Corner-Bracket Telemetry Frame:
 * - Background is 100% transparent (`background: transparent`)
 * - Borders are transparent (`border: none`) — ONLY crisp corner marks + tiny typographic symbols
 *   retained at Bottom-Left & Top-Right!
 * - Theme ink: Light background -> Deep Ultramarine `#04479B`; Dark/Sunset background -> Crisp Pure White `#FFFFFF`!
 */
const TransparentBracketBox: React.FC<{
  progress: number;
  direction?: 'right' | 'left' | 'down';
  width: number;
  height: number;
  left?: number;
  right?: number;
  top?: number;
  bottom?: number;
  ink: string;
  halo: string;
  trSymbol: string;
  blSymbol: string;
  children: React.ReactNode;
}> = ({
  progress,
  direction = 'right',
  width,
  height,
  left,
  right,
  top,
  bottom,
  ink,
  halo,
  trSymbol,
  blSymbol,
  children,
}) => {
  const p = clamp01(progress);
  if (p < 0.005) return null;
  const lineK = easeOutExpo(seg(p, 0, 0.36));
  const openK = easeOutExpo(seg(p, 0.26, 1.0));

  const clip =
    direction === 'right'
      ? `inset(0 ${((1 - openK) * 100).toFixed(2)}% 0 0)`
      : direction === 'left'
        ? `inset(0 0 0 ${((1 - openK) * 100).toFixed(2)}%)`
        : `inset(0 0 ${((1 - openK) * 100).toFixed(2)}% 0)`;

  return (
    <div
      style={{
        position: 'absolute',
        left,
        right,
        top,
        bottom,
        width,
        height,
        pointerEvents: 'none',
      }}
    >
      {direction === 'down' ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            height: 2.5,
            width: `${(lineK * 100).toFixed(1)}%`,
            backgroundColor: ink,
            opacity: 0.72,
          }}
        />
      ) : (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: direction === 'right' ? 0 : undefined,
            right: direction === 'left' ? 0 : undefined,
            width: 2.5,
            height: `${(lineK * 100).toFixed(1)}%`,
            backgroundColor: ink,
            opacity: 0.72,
          }}
        />
      )}

      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '100%',
          clipPath: clip,
          opacity: clamp01(openK * 1.4),
        }}
      >
        <svg
          width={width}
          height={height}
          style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}
        >
          <path d={`M ${width - 28} 0 L ${width} 0 L ${width} 26`} fill="none" stroke={ink} strokeWidth={2.5} opacity={0.92} />
          <text
            x={width - 36}
            y={12}
            textAnchor="end"
            fill={ink}
            fontFamily={UI_FONT_MONO}
            fontSize={11.5}
            fontWeight={700}
            letterSpacing="0.16em"
            style={{ filter: `drop-shadow(${halo})` }}
          >
            {trSymbol}
          </text>

          <path d={`M 0 ${height - 26} L 0 ${height} L 28 ${height}`} fill="none" stroke={ink} strokeWidth={2.5} opacity={0.92} />
          <text
            x={36}
            y={height - 4}
            fill={ink}
            fontFamily={UI_FONT_MONO}
            fontSize={11.5}
            fontWeight={700}
            letterSpacing="0.16em"
            style={{ filter: `drop-shadow(${halo})` }}
          >
            {blSymbol}
          </text>
        </svg>

        <div style={{ position: 'absolute', inset: '22px 16px 22px 18px' }}>{children}</div>
      </div>
    </div>
  );
};

/** 2-Segment Bent Leader Lines (`pdoom-video` `00:40`) */
const TransparentLeaders: React.FC<{
  leaders: BentLeaderSpec[];
  lt: number;
  ink: string;
  haloColor: string;
}> = ({ leaders, lt, ink, haloColor }) => (
  <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
    {leaders.map((ld, idx) => {
      const tDelay = idx * 0.14;
      const retIn = easeOutExpo(seg(lt, 0.08 + tDelay, 0.42 + tDelay));
      const lineP = easeOutCubic(seg(lt, 0.22 + tDelay, 0.84 + tDelay));
      if (retIn < 0.01) return null;
      const rScale = lerp(1.38, 1.0, retIn);
      const pathD = `M ${ld.tx} ${ld.ty} L ${ld.bx} ${ld.by} L ${ld.px} ${ld.py}`;

      return (
        <g key={idx}>
          <g transform={`translate(${ld.tx}, ${ld.ty}) scale(${rScale.toFixed(3)})`} opacity={retIn}>
            <circle cx={0} cy={0} r={17} fill="none" stroke={haloColor} strokeWidth={4.5} opacity={0.48} />
            <circle cx={0} cy={0} r={17} fill="none" stroke={ink} strokeWidth={2.4} strokeDasharray="6 5" />
            <circle cx={0} cy={0} r={4.0} fill={ink} />
            <text
              x={23}
              y={4}
              fill={ink}
              fontFamily={UI_FONT_MONO}
              fontSize={12}
              fontWeight={700}
              letterSpacing="0.14em"
              style={{ filter: `drop-shadow(0 1px 6px ${haloColor})` }}
            >
              {ld.tag}
            </text>
          </g>

          <path
            d={pathD}
            fill="none"
            stroke={haloColor}
            strokeWidth={5.2}
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1 - lineP}
            opacity={0.45}
          />
          <path
            d={pathD}
            fill="none"
            stroke={ink}
            strokeWidth={2.5}
            strokeLinejoin="round"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1 - lineP}
          />
          {lineP > 0.94 && <circle cx={ld.px} cy={ld.py} r={3.8} fill={ink} />}
        </g>
      );
    })}
  </svg>
);

/** Crisp Transparent Circular Ring Gauge */
const TransparentRing: React.FC<{
  size: number;
  strokeWidth?: number;
  valuePct: number;
  label: string;
  ink: string;
  halo: string;
}> = ({ size, strokeWidth = 8.5, valuePct, label, ink, halo }) => {
  const r = (size - strokeWidth - 8) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circ = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, valuePct));
  const dashOff = circ * (1 - clamped / 100);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, flexShrink: 0 }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} style={{ filter: `drop-shadow(${halo})` }}>
          <circle cx={cx} cy={cy} r={r} fill="none" stroke={ink} strokeOpacity={0.22} strokeWidth={strokeWidth} />
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={ink}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={dashOff}
            transform={`rotate(-90 ${cx} ${cy})`}
          />
        </svg>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: UI_FONT_MONO,
            fontSize: Math.round(size * 0.24),
            fontWeight: 700,
            color: ink,
            textShadow: halo,
          }}
        >
          {`${Math.round(clamped)}%`}
        </div>
      </div>
      <div style={{ fontFamily: UI_FONT_MONO, fontSize: 11.5, fontWeight: 700, letterSpacing: '0.14em', color: ink, textShadow: halo }}>
        {label}
      </div>
    </div>
  );
};

/**
 * 3 Crisp UNCOLORED Monochrome Line-Art Botanical Sketches (`fill="none"`, pure outline stroke!)
 * for `M06` (`00:52`): Anemone (银莲花), Nemophila (粉蝶花), and Sunflower (太阳花)!
 */
const TrioBotanicalLineArt: React.FC<{ ink: string; halo: string; drawP: number }> = ({ ink, halo, drawP }) => {
  const d1 = easeOutCubic(seg(drawP, 0.0, 0.55));
  const d2 = easeOutCubic(seg(drawP, 0.20, 0.78));
  const d3 = easeOutCubic(seg(drawP, 0.40, 1.0));

  return (
    <svg width={690} height={94} viewBox="0 0 690 94" style={{ filter: `drop-shadow(${halo})`, overflow: 'visible', marginBottom: 14 }}>
      <g transform="translate(88, 38)" fill="none" stroke={ink} strokeLinecap="round" strokeLinejoin="round">
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <path
            key={deg}
            d="M 0 -5 C -11 -13, -14 -27, 0 -32 C 14 -27, 11 -13, 0 -5"
            strokeWidth={2.0}
            transform={`rotate(${deg})`}
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1 - d1}
          />
        ))}
        <circle cx={0} cy={0} r={6.0} strokeWidth={2.0} strokeDasharray="2.5 2.5" opacity={d1} />
        <text x={0} y={50} textAnchor="middle" fill={ink} stroke="none" fontFamily={UI_FONT_SANS} fontSize={13} fontWeight={700} opacity={d1}>
          银莲花 · ANEMONE
        </text>
      </g>

      <text x={208} y={42} textAnchor="middle" fill={ink} fontFamily={UI_FONT_MONO} fontSize={20} fontWeight={700} opacity={d2}>
        +
      </text>

      <g transform="translate(328, 38)" fill="none" stroke={ink} strokeLinecap="round" strokeLinejoin="round">
        {[0, 72, 144, 216, 288].map((deg) => (
          <g key={deg} transform={`rotate(${deg})`}>
            <path
              d="M 0 -5 C -10 -9, -15 -22, -5.5 -29 C -2 -31, 2 -31, 5.5 -29 C 15 -22, 10 -9, 0 -5"
              strokeWidth={2.0}
              pathLength={1}
              strokeDasharray="1 1"
              strokeDashoffset={1 - d2}
            />
            <line x1={0} y1={-8} x2={0} y2={-19} strokeWidth={1.3} opacity={d2 * 0.75} />
          </g>
        ))}
        <circle cx={0} cy={0} r={4.2} strokeWidth={1.8} opacity={d2} />
        <text x={0} y={50} textAnchor="middle" fill={ink} stroke="none" fontFamily={UI_FONT_SANS} fontSize={13} fontWeight={700} opacity={d2}>
          粉蝶花 · NEMOPHILA
        </text>
      </g>

      <text x={448} y={42} textAnchor="middle" fill={ink} fontFamily={UI_FONT_MONO} fontSize={20} fontWeight={700} opacity={d3}>
        +
      </text>

      <g transform="translate(572, 38)" fill="none" stroke={ink} strokeLinecap="round" strokeLinejoin="round">
        {Array.from({ length: 12 }, (_, k) => (
          <path
            key={k}
            d="M -3.5 -12.5 L 0 -31 L 3.5 -12.5"
            strokeWidth={1.9}
            transform={`rotate(${k * 30})`}
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1 - d3}
          />
        ))}
        <circle cx={0} cy={0} r={12} strokeWidth={2.2} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - d3} />
        <path d="M -6.5 -6.5 L 6.5 6.5 M 6.5 -6.5 L -6.5 6.5 M 0 -9 L 0 9 M -9 0 L 9 0" strokeWidth={1.2} opacity={d3 * 0.7} />
        <text x={0} y={50} textAnchor="middle" fill={ink} stroke="none" fontFamily={UI_FONT_SANS} fontSize={13} fontWeight={700} opacity={d3}>
          太阳花 · SUNFLOWER
        </text>
      </g>
    </svg>
  );
};

/**
 * Fresh V11 Uncolored Line-Art Diagram for `M14` (`01:56` Chorus II Anemone — ZERO repetition with `M06`!):
 * Depicts 3-stage Light Refraction & Emotional Bloom Evolution (`雨歇微光 → 棱镜分光 → 晴空虹映`).
 */
const PrismBloomPhaseSketch: React.FC<{ ink: string; halo: string; drawP: number }> = ({ ink, halo, drawP }) => {
  const d1 = easeOutCubic(seg(drawP, 0.0, 0.50));
  const d2 = easeOutCubic(seg(drawP, 0.25, 0.78));
  const d3 = easeOutCubic(seg(drawP, 0.45, 1.0));

  return (
    <svg width={690} height={92} viewBox="0 0 690 92" style={{ filter: `drop-shadow(${halo})`, overflow: 'visible', marginBottom: 12 }}>
      {/* Stage I: Raindrop & Bud */}
      <g transform="translate(88, 36)" fill="none" stroke={ink} strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M 0 -28 C 12 -10, 16 2, 16 10 C 16 20, 9 27, 0 27 C -9 27, -16 20, -16 10 C -16 2, -12 -10, 0 -28 Z"
          strokeWidth={2.0}
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - d1}
        />
        <path d="M -5 12 C -5 6, -2 2, 0 -2" strokeWidth={1.4} opacity={d1 * 0.7} />
        <text x={0} y={48} textAnchor="middle" fill={ink} stroke="none" fontFamily={UI_FONT_SANS} fontSize={13} fontWeight={700} opacity={d1}>
          STAGE I · 雨歇微露
        </text>
      </g>

      <path d="M 164 36 L 236 36 M 228 30 L 236 36 L 228 42" fill="none" stroke={ink} strokeWidth={1.8} opacity={d2} />

      {/* Stage II: Glass Prism Refraction */}
      <g transform="translate(328, 36)" fill="none" stroke={ink} strokeLinecap="round" strokeLinejoin="round">
        <polygon
          points="0,-28 28,22 -28,22"
          strokeWidth={2.1}
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - d2}
        />
        <line x1={-46} y1={-4} x2={-11} y2={-4} strokeWidth={1.6} opacity={d2} />
        <line x1={12} y1={-4} x2={46} y2={-16} strokeWidth={1.5} strokeDasharray="4 3" opacity={d2} />
        <line x1={13} y1={0} x2={48} y2={0} strokeWidth={1.8} opacity={d2} />
        <line x1={12} y1={4} x2={46} y2={16} strokeWidth={1.5} strokeDasharray="4 3" opacity={d2} />
        <text x={0} y={48} textAnchor="middle" fill={ink} stroke="none" fontFamily={UI_FONT_SANS} fontSize={13} fontWeight={700} opacity={d2}>
          STAGE II · 棱镜折射
        </text>
      </g>

      <path d="M 418 36 L 490 36 M 482 30 L 490 36 L 482 42" fill="none" stroke={ink} strokeWidth={1.8} opacity={d3} />

      {/* Stage III: Rainbow Horizon Arc + Radiant Star */}
      <g transform="translate(572, 36)" fill="none" stroke={ink} strokeLinecap="round" strokeLinejoin="round">
        <path d="M -36 16 A 36 36 0 0 1 36 16" strokeWidth={2.0} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - d3} />
        <path d="M -25 16 A 25 25 0 0 1 25 16" strokeWidth={1.5} strokeDasharray="5 4" opacity={d3} />
        <path d="M 0 -26 L 3 -14 L 15 -11 L 3 -8 L 0 4 L -3 -8 L -15 -11 L -3 -14 Z" strokeWidth={1.6} opacity={d3} />
        <line x1={-42} y1={16} x2={42} y2={16} strokeWidth={1.4} opacity={d3 * 0.75} />
        <text x={0} y={48} textAnchor="middle" fill={ink} stroke="none" fontFamily={UI_FONT_SANS} fontSize={13} fontWeight={700} opacity={d3}>
          STAGE III · 虹映晴空
        </text>
      </g>
    </svg>
  );
};

export const AmbientScienceHUD: React.FC<AmbientScienceHUDProps> = ({
  kind,
  t,
  start,
  end,
  theme,
  hudTheme,
}) => {
  const lt = Math.max(0, t - start);
  const dur = Math.max(1.0, end - start);
  const fadeOut = 1 - easeOutCubic(seg(t, end - 0.38, end));
  const alpha = clamp01(fadeOut);
  if (alpha < 0.01) return null;

  const isLight = hudTheme ? hudTheme === 'light' : theme === 'light';
  const ink = isLight ? '#04479B' : '#FFFFFF';
  const haloColor = isLight ? 'rgba(248, 251, 255, 0.96)' : 'rgba(4, 14, 34, 0.88)';
  const textShadow = isLight
    ? '0 1px 8px rgba(248, 251, 255, 0.98), 0 0 18px rgba(248, 251, 255, 0.95)'
    : '0 2px 12px rgba(2, 8, 24, 0.98), 0 0 22px rgba(2, 8, 24, 0.92), 0 1px 4px rgba(2, 8, 24, 0.98)';

  const unfold1 = seg(lt, 0.52, 1.18);
  const unfold2 = seg(lt, 0.72, 1.38);
  const unfold3 = seg(lt, 0.90, 1.56);
  const chartLoad = easeOutCubic(seg(lt, 1.05, 2.35));

  // =========================================================================
  // 1. ATMOSPHERE & WATER MIRROR (`00:32` M03)
  // =========================================================================
  if (kind === 'atmosphere') {
    const hPa = (1013.2 + Math.sin(t * 0.9) * 0.4).toFixed(1);
    const vis = (42.8 + Math.cos(t * 0.6) * 0.5).toFixed(1);
    const leaders: BentLeaderSpec[] = [
      { tx: 1090, ty: 215, bx: 1265, by: 168, px: 1388, py: 168, tag: 'SKY.LAYER' },
      { tx: 1095, ty: 745, bx: 1270, by: 525, px: 1412, py: 525, tag: 'WATER.MIRROR' },
    ];
    // Top-right box over deep azure sky always stays pure crisp white for maximum contrast
    const topInk = '#FFFFFF';
    const topShadow = '0 2px 12px rgba(2, 8, 24, 0.98), 0 0 22px rgba(2, 8, 24, 0.92)';

    return (
      <AbsoluteFill style={{ pointerEvents: 'none', opacity: alpha, zIndex: 72 }}>
        <TransparentLeaders leaders={leaders} lt={lt} ink={topInk} haloColor="rgba(4, 14, 34, 0.88)" />

        <TransparentBracketBox
          progress={unfold1}
          direction="right"
          width={464}
          height={176}
          left={1388}
          top={96}
          ink={topInk}
          halo={topShadow}
          trSymbol="SKY.ATMOS // 01"
          blSymbol="ALT 3,240M"
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <TransparentRing size={96} strokeWidth={8} valuePct={lerp(0, 62, chartLoad)} label="HUMIDITY" ink={topInk} halo={topShadow} />
            <div style={{ flex: 1, fontFamily: UI_FONT_MONO, fontSize: 13.5, fontWeight: 700, lineHeight: 1.85, color: topInk, textShadow: topShadow }}>
              <div>{sliceTyped(`PRESSURE   : ${hPa} hPa`, seg(lt, 0.95, 1.45))}</div>
              <div>{sliceTyped(`VISIBILITY : ${vis} KM`, seg(lt, 1.18, 1.68))}</div>
              <div>{sliceTyped('CUMULUS    : LAYER-II CLEAR', seg(lt, 1.42, 1.95))}</div>
            </div>
          </div>
        </TransparentBracketBox>

        <TransparentBracketBox
          progress={unfold2}
          direction="right"
          width={440}
          height={318}
          left={1412}
          top={312}
          ink={ink}
          halo={textShadow}
          trSymbol="HYDRO.MIRROR // 02"
          blSymbol="SPECULAR 0.94"
        >
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <TransparentRing size={108} strokeWidth={8.5} valuePct={lerp(0, 94, chartLoad)} label="REFLECT" ink={ink} halo={textShadow} />
              <div style={{ flex: 1, fontFamily: UI_FONT_MONO, fontSize: 13.5, fontWeight: 700, lineHeight: 1.85, color: ink, textShadow }}>
                <div>{sliceTyped('SURFACE : GLASSY CALM', seg(lt, 1.15, 1.65))}</div>
                <div>{sliceTyped('RIPPLE  : 0.42 Hz', seg(lt, 1.38, 1.85))}</div>
                <div>{sliceTyped('ALBEDO  : SKY-LOCK 94%', seg(lt, 1.60, 2.10))}</div>
              </div>
            </div>
            <div style={{ fontFamily: UI_FONT_SANS, fontSize: 14, fontWeight: 700, color: ink, textShadow, lineHeight: 1.6 }}>
              {sliceTyped('水面光学镜面率达 94.2%，完整倒映夏日积云与天穹光谱。', seg(lt, 1.72, 2.45))}
            </div>
            <svg width={396} height={64} style={{ filter: `drop-shadow(${textShadow})` }}>
              <line x1={4} y1={32} x2={392} y2={32} stroke={ink} strokeOpacity={0.32} strokeWidth={1.3} strokeDasharray="4 4" />
              <path
                d="M 6 32 Q 52 8, 98 32 T 190 32 T 282 32 T 374 32"
                fill="none"
                stroke={ink}
                strokeWidth={2.6}
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={1 - chartLoad}
              />
            </svg>
          </div>
        </TransparentBracketBox>
      </AbsoluteFill>
    );
  }

  // =========================================================================
  // 2. CRYSTAL & 3-RINGS (`00:47` M05 — Pure Blue & White Crystal!)
  // =========================================================================
  if (kind === 'crystal-rings') {
    const omega = (1.24 + Math.sin(t * 1.4) * 0.06).toFixed(2);
    const fc = (14.8 + Math.cos(t * 1.6) * 0.4).toFixed(1);
    const angMom = (3.42 + Math.sin(t * 1.1) * 0.08).toFixed(2);

    const leaders: BentLeaderSpec[] = [
      { tx: 1055, ty: 385, bx: 1295, by: 285, px: 1410, py: 285, tag: 'CRYSTAL.CORE' },
      { tx: 1045, ty: 615, bx: 1295, by: 825, px: 1410, py: 825, tag: 'CRYSTAL.ELEM' },
      { tx: 665, ty: 655, bx: 590, by: 815, px: 536, py: 815, tag: 'RING.ORBITAL' },
    ];

    return (
      <AbsoluteFill style={{ pointerEvents: 'none', opacity: alpha, zIndex: 72 }}>
        <TransparentLeaders leaders={leaders} lt={lt} ink={ink} haloColor={haloColor} />

        <TransparentBracketBox
          progress={unfold1}
          direction="right"
          width={442}
          height={212}
          left={1410}
          top={198}
          ink={ink}
          halo={textShadow}
          trSymbol="CRYSTAL.GRADE // AAA+"
          blSymbol="PURITY 99.94%"
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <TransparentRing size={108} strokeWidth={8.5} valuePct={lerp(0, 99, chartLoad)} label="CLARITY" ink={ink} halo={textShadow} />
            <div style={{ flex: 1, fontFamily: UI_FONT_MONO, fontSize: 13.5, fontWeight: 700, lineHeight: 1.85, color: ink, textShadow }}>
              <div>{sliceTyped('QUALITY : GRADE AAA+ [FLAWLESS]', seg(lt, 0.85, 1.45))}</div>
              <div>{sliceTyped('INDEX n : 1.624 HIGH-PRISM', seg(lt, 1.10, 1.68))}</div>
              <div>{sliceTyped('LATTICE : HEXAGONAL 6-FACET', seg(lt, 1.35, 1.92))}</div>
            </div>
          </div>
        </TransparentBracketBox>

        <TransparentBracketBox
          progress={unfold2}
          direction="right"
          width={442}
          height={226}
          left={1410}
          bottom={74}
          ink={ink}
          halo={textShadow}
          trSymbol="ELEMENT.SPEC // 02"
          blSymbol="λ 465nm AZURE"
        >
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%' }}>
            <div style={{ fontFamily: UI_FONT_MONO, fontSize: 13.5, fontWeight: 700, lineHeight: 1.82, color: ink, textShadow }}>
              <div>{sliceTyped('ELEMENT  : HYDRO · AETHER · ICE', seg(lt, 1.05, 1.65))}</div>
              <div>{sliceTyped('SPECTRUM : PURE AZURE / WHITE', seg(lt, 1.28, 1.88))}</div>
              <div>{sliceTyped('RESONANCE: 432.0 Hz HARMONIC', seg(lt, 1.50, 2.08))}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'flex-end', gap: 7, height: 52, filter: `drop-shadow(${textShadow})` }}>
              {[42, 68, 92, 100, 88, 64, 48, 76, 94, 82].map((hv, bi) => (
                <div
                  key={bi}
                  style={{
                    flex: 1,
                    height: `${(hv * chartLoad).toFixed(1)}%`,
                    background: bi % 2 === 0 ? '#FFFFFF' : '#7DD3FC',
                    opacity: 0.9,
                  }}
                />
              ))}
            </div>
          </div>
        </TransparentBracketBox>

        <TransparentBracketBox
          progress={unfold3}
          direction="left"
          width={464}
          height={232}
          left={72}
          bottom={74}
          ink={ink}
          halo={textShadow}
          trSymbol="RING.KINEMATICS // 03"
          blSymbol="3-AXIS GIMBAL"
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <TransparentRing size={110} strokeWidth={8.5} valuePct={lerp(0, 91, chartLoad)} label={`ω ${omega}`} ink={ink} halo={textShadow} />
            <div style={{ flex: 1, fontFamily: UI_FONT_MONO, fontSize: 13.5, fontWeight: 700, lineHeight: 1.85, color: ink, textShadow }}>
              <div>{sliceTyped(`CENTRIFUGAL : Fc = ${fc} N`, seg(lt, 1.15, 1.72))}</div>
              <div>{sliceTyped(`ANG.MOMENT  : L = ${angMom} kg·m²/s`, seg(lt, 1.38, 1.98))}</div>
              <div>{sliceTyped(`PRECESSION  : ω = ${omega} rad/s`, seg(lt, 1.62, 2.18))}</div>
              <div style={{ fontFamily: UI_FONT_SANS, fontSize: 13, marginTop: 2 }}>
                {sliceTyped('三轴反向进动角动量守恒，离心张力稳态平衡', seg(lt, 1.82, 2.55))}
              </div>
            </div>
          </div>
        </TransparentBracketBox>
      </AbsoluteFill>
    );
  }

  // =========================================================================
  // 3A. BOTANICAL ANEMONE (`00:52` M06): Science + Literary Trio Line-Art
  // =========================================================================
  if (kind === 'anemone-bio') {
    const bloomPct = Math.round(lerp(0, 100, easeInOutQuart(seg(lt, 0.7, Math.min(3.4, dur - 0.4)))));
    const leaders: BentLeaderSpec[] = [
      { tx: 1228, ty: 485, bx: 780, by: 815, px: 536, py: 815, tag: 'COROLLA.SCI' },
      { tx: 1375, ty: 615, bx: 1410, by: 725, px: 1410, py: 766, tag: 'MOTIF.LITERARY' },
    ];

    return (
      <AbsoluteFill style={{ pointerEvents: 'none', opacity: alpha, zIndex: 72 }}>
        <TransparentLeaders leaders={leaders} lt={lt} ink={ink} haloColor={haloColor} />

        <TransparentBracketBox
          progress={unfold1}
          direction="left"
          width={468}
          height={236}
          left={68}
          bottom={68}
          ink={ink}
          halo={textShadow}
          trSymbol="BOTANICAL.SCI // 科学解析"
          blSymbol={`BLOOM ${bloomPct}%`}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <TransparentRing size={112} strokeWidth={9} valuePct={bloomPct} label="ANEMONE" ink={ink} halo={textShadow} />
            <div style={{ flex: 1, fontFamily: UI_FONT_MONO, fontSize: 13.2, fontWeight: 700, lineHeight: 1.85, color: ink, textShadow }}>
              <div style={{ fontFamily: UI_FONT_SANS, fontSize: 14.5 }}>
                {sliceTyped('种属：Anemone coronaria (银莲花)', seg(lt, 0.85, 1.45))}
              </div>
              <div>{sliceTyped('PIGMENT : 花青素 68% · 单宁 22%', seg(lt, 1.12, 1.72))}</div>
              <div>{sliceTyped('SYMMETRY: 12-PETAL RADIAL', seg(lt, 1.38, 1.95))}</div>
              <div>{sliceTyped('BRACT   : FEATHERED INVOLUCRE', seg(lt, 1.62, 2.15))}</div>
            </div>
          </div>
        </TransparentBracketBox>

        <TransparentBracketBox
          progress={unfold2}
          direction="down"
          width={760}
          height={244}
          right={68}
          bottom={68}
          ink={ink}
          halo={textShadow}
          trSymbol="LITERARY.MOTIF // 文学意象谱系"
          blSymbol="CORE ELEMENTS ⇒ ヰ世界情緒"
        >
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%' }}>
            <div style={{ fontFamily: UI_FONT_SANS, fontSize: 15, fontWeight: 700, lineHeight: 1.6, color: ink, textShadow }}>
              {sliceTyped('文学意象：银莲花（风中期待）、粉蝶花（澄澈天穹）与太阳花（炽热守望）共同构成主角「ヰ世界情緒」的核心灵魂意象。', seg(lt, 0.95, 2.35))}
            </div>
            <TrioBotanicalLineArt ink={ink} halo={textShadow} drawP={seg(lt, 1.15, 2.85)} />
          </div>
        </TransparentBracketBox>
      </AbsoluteFill>
    );
  }

  // =========================================================================
  // 3B. CHORUS II ANEMONE ACOUSTICS & PRISM BLOOM (`01:56` M14 — ZERO repetition with M06!)
  // =========================================================================
  if (kind === 'anemone-chorus') {
    const syncPct = Math.round(lerp(0, 96, easeInOutQuart(seg(lt, 0.65, Math.min(3.2, dur - 0.4)))));
    const freqHz = (432.0 + Math.sin(t * 2.1) * 1.8).toFixed(1);
    const windVel = (2.4 + Math.cos(t * 1.4) * 0.3).toFixed(1);
    const leaders: BentLeaderSpec[] = [
      { tx: 1235, ty: 470, bx: 780, by: 810, px: 536, py: 810, tag: 'ACOUSTIC.RESONANCE' },
      { tx: 1385, ty: 615, bx: 1418, by: 725, px: 1418, py: 766, tag: 'PRISM.EVOLUTION' },
    ];

    return (
      <AbsoluteFill style={{ pointerEvents: 'none', opacity: alpha, zIndex: 72 }}>
        <TransparentLeaders leaders={leaders} lt={lt} ink={ink} haloColor={haloColor} />

        {/* Bottom-Left: Floral Acoustics & Wind-Drift Telemetry (completely distinct from M06!) */}
        <TransparentBracketBox
          progress={unfold1}
          direction="left"
          width={468}
          height={236}
          left={68}
          bottom={68}
          ink={ink}
          halo={textShadow}
          trSymbol="ACOUSTIC.BLOOM // 声学共振"
          blSymbol={`RESONANCE ${freqHz}Hz`}
        >
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
              <TransparentRing size={98} strokeWidth={8.5} valuePct={syncPct} label="HARMONIC" ink={ink} halo={textShadow} />
              <div style={{ flex: 1, fontFamily: UI_FONT_MONO, fontSize: 13.2, fontWeight: 700, lineHeight: 1.82, color: ink, textShadow }}>
                <div>{sliceTyped(`CHORUS.BPM : 123.05 LOCKED`, seg(lt, 0.85, 1.45))}</div>
                <div>{sliceTyped(`WIND SHEAR : ${windVel} m/s NE`, seg(lt, 1.10, 1.68))}</div>
                <div>{sliceTyped(`PETAL LIFT : +18.4° UPFLOW`, seg(lt, 1.35, 1.95))}</div>
              </div>
            </div>
            {/* Live Harmonic Acoustic Wave */}
            <svg width={422} height={44} style={{ filter: `drop-shadow(${textShadow})` }}>
              <line x1={0} y1={22} x2={422} y2={22} stroke={ink} strokeOpacity={0.26} strokeWidth={1.2} strokeDasharray="4 4" />
              <path
                d={`M 0 22 ${Array.from({ length: 44 }, (_, i) => {
                  const x = i * 9.8;
                  const env = Math.sin((i / 43) * Math.PI);
                  const y = 22 + Math.sin(i * 0.62 - t * 4.5) * 14 * env;
                  return `L ${x.toFixed(1)} ${y.toFixed(1)}`;
                }).join(' ')}`}
                fill="none"
                stroke={ink}
                strokeWidth={2.3}
                pathLength={1}
                strokeDasharray="1 1"
                strokeDashoffset={1 - chartLoad}
              />
            </svg>
          </div>
        </TransparentBracketBox>

        {/* Bottom-Right Wider: Emotional Prism Evolution (雨歇微露 -> 棱镜折射 -> 虹映晴空!) */}
        <TransparentBracketBox
          progress={unfold2}
          direction="down"
          width={760}
          height={244}
          right={68}
          bottom={68}
          ink={ink}
          halo={textShadow}
          trSymbol="PHOTON.BLOOM // 晴空意象演进"
          blSymbol="NEMOPHILA ⇒ SUNFLOWER"
        >
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', height: '100%' }}>
            <div style={{ fontFamily: UI_FONT_SANS, fontSize: 15, fontWeight: 700, lineHeight: 1.6, color: ink, textShadow }}>
              {sliceTyped('情绪光变：自「普遍体·Nemophila」的静谧蔚蓝穿越雨后棱镜，随轻盈跃动的笑颜盛放为「普遍体·Sunflower」的澄明晴光。', seg(lt, 0.95, 2.35))}
            </div>
            <PrismBloomPhaseSketch ink={ink} halo={textShadow} drawP={seg(lt, 1.15, 2.85)} />
          </div>
        </TransparentBracketBox>
      </AbsoluteFill>
    );
  }

  // =========================================================================
  // 4. AIRSHIP NAVIGATION & BUOYANCY (`01:59` M15 Day Airship -> DARK INK; `03:15` M25 Night -> WHITE INK!)
  // =========================================================================
  const hdg = Math.round(lerp(68, 84, seg(lt, 0, dur)));
  const liftKn = (418.2 + Math.sin(t * 1.1) * 1.4).toFixed(1);
  const leaders: BentLeaderSpec[] = [
    { tx: 1095, ty: 742, bx: 1280, by: 878, px: 1384, py: 878, tag: 'CABIN.LANTERN' },
  ];

  return (
    <AbsoluteFill style={{ pointerEvents: 'none', opacity: alpha, zIndex: 72 }}>
      <TransparentLeaders leaders={leaders} lt={lt} ink={ink} haloColor={haloColor} />

      <TransparentBracketBox
        progress={unfold1}
        direction="right"
        width={468}
        height={224}
        left={1384}
        bottom={68}
        ink={ink}
        halo={textShadow}
        trSymbol="AIRSHIP.NAV // 飞艇航态"
        blSymbol={`ALT 18,400M · HDG 0${hdg}°`}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <TransparentRing size={108} strokeWidth={8.5} valuePct={lerp(0, 99, chartLoad)} label="BUOYANCY" ink={ink} halo={textShadow} />
          <div style={{ flex: 1, fontFamily: UI_FONT_MONO, fontSize: 13.5, fontWeight: 700, lineHeight: 1.88, color: ink, textShadow }}>
            <div>{sliceTyped(`LIFT FORCE : ${liftKn} kN`, seg(lt, 0.90, 1.48))}</div>
            <div>{sliceTyped(`HEADING    : 0${hdg}° STEADY`, seg(lt, 1.15, 1.72))}</div>
            <div>{sliceTyped('GONDOLA    : 3x CHANDELIER ON', seg(lt, 1.40, 1.98))}</div>
            <div>{sliceTyped('PROP RPM   : 1,240 NOMINAL', seg(lt, 1.65, 2.18))}</div>
          </div>
        </div>
      </TransparentBracketBox>
    </AbsoluteFill>
  );
};
