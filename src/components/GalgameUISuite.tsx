import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { MV_ASSETS } from '../data/assets';
import { LyricLine } from '../data/mvLyrics';
import { clamp01, lerp } from '../lib/audio';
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

export type GalgameUIVariant = 'panorama-4screen';

export interface GalgameUISuiteProps {
  variant: GalgameUIVariant;
  t: number;
  start: number;
  end: number;
  lyricLineL06?: LyricLine;
  lyricLineL07?: LyricLine;
}

/** Smooth cubic Bezier point evaluator for 4-tier Galgame branching orb tracking */
function cubicPt(
  p0: [number, number],
  p1: [number, number],
  p2: [number, number],
  p3: [number, number],
  u: number,
): [number, number] {
  const c = clamp01(u);
  const ic = 1 - c;
  const x =
    ic * ic * ic * p0[0] +
    3 * ic * ic * c * p1[0] +
    3 * ic * c * c * p2[0] +
    c * c * c * p3[0];
  const y =
    ic * ic * ic * p0[1] +
    3 * ic * ic * c * p1[1] +
    3 * ic * c * c * p2[1] +
    c * c * c * p3[1];
  return [x, y];
}

function branchBezier(x0: number, y0: number, x1: number, y1: number) {
  const mx = (x0 + x1) * 0.5;
  return {
    p0: [x0, y0] as [number, number],
    p1: [mx, y0] as [number, number],
    p2: [mx, y1] as [number, number],
    p3: [x1, y1] as [number, number],
    d: `M ${x0} ${y0} C ${mx} ${y0}, ${mx} ${y1}, ${x1} ${y1}`,
  };
}

/** Crisp SVG Node Icons for the 4-Tier Horizontal Decision Mind-Map */
const TreeNodeIcon: React.FC<{ kind: string; lit: boolean }> = ({ kind, lit }) => {
  const col = lit ? '#FFFFFF' : LIGHT_UI.accent;
  return (
    <svg width={26} height={26} viewBox="-14 -14 28 28" style={{ flexShrink: 0 }}>
      {kind === 'sun' && (
        <>
          <circle cx={0} cy={0} r={5} fill={col} />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1={0}
              y1={-7.5}
              x2={0}
              y2={-11}
              stroke={col}
              strokeWidth={2.2}
              strokeLinecap="round"
              transform={`rotate(${deg})`}
            />
          ))}
        </>
      )}
      {kind === 'hand' && (
        <path
          d="M 0 8 C -8 2, -10 -4, -6 -8 C -3 -10, 0 -7, 0 -4 C 0 -7, 3 -10, 6 -8 C 10 -4, 8 2, 0 8 Z"
          fill={lit ? '#FFFFFF' : 'none'}
          stroke={col}
          strokeWidth={2.2}
        />
      )}
      {kind === 'wing' && (
        <path
          d="M -10 6 C -6 -6, 2 -10, 10 -8 C 6 -1, 4 3, -2 6 M -7 9 C -1 4, 4 2, 9 2"
          fill="none"
          stroke={col}
          strokeWidth={2.3}
          strokeLinecap="round"
        />
      )}
      {kind === 'note' && (
        <>
          <path d="M -3 6 L -3 -8 L 8 -10 L 8 3" fill="none" stroke={col} strokeWidth={2.3} strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={-6} cy={6} r={3.2} fill={col} />
          <circle cx={5} cy={3} r={3.2} fill={col} />
        </>
      )}
      {kind === 'star' && (
        <path
          d="M 0 -11 L 3 -3 L 11 0 L 3 3 L 0 11 L -3 3 L -11 0 L -3 -3 Z"
          fill={col}
        />
      )}
      {kind === 'dot' && (
        <circle cx={0} cy={0} r={4.5} fill="none" stroke={col} strokeWidth={2.3} />
      )}
    </svg>
  );
};

/** Radial 5-Sector Polar Chart for Screen 3 (`01:05` Affection & Resonance Panel!) */
const PolarSectorChart: React.FC<{
  size: number;
  values: Array<{ label: string; pct: number; color: string }>;
}> = ({ size, values }) => {
  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.36;
  const n = values.length;
  const step = (Math.PI * 2) / n;

  return (
    <svg width={size} height={size}>
      {/* Concentric calibration rings */}
      {[0.33, 0.66, 1.0].map((fr, idx) => (
        <circle
          key={idx}
          cx={cx}
          cy={cy}
          r={maxR * fr}
          fill="none"
          stroke="rgba(14, 92, 173, 0.16)"
          strokeWidth={1.5}
          strokeDasharray={idx < 2 ? '4 4' : undefined}
        />
      ))}
      {values.map((item, idx) => {
        const a0 = -Math.PI / 2 + idx * step + 0.05;
        const a1 = -Math.PI / 2 + (idx + 1) * step - 0.05;
        const midA = (a0 + a1) * 0.5;
        const r = Math.max(4, maxR * clamp01(item.pct / 100));
        const x0 = cx + Math.cos(a0) * r;
        const y0 = cy + Math.sin(a0) * r;
        const x1 = cx + Math.cos(a1) * r;
        const y1 = cy + Math.sin(a1) * r;
        const lx = cx + Math.cos(midA) * (maxR + 22);
        const ly = cy + Math.sin(midA) * (maxR + 22);

        return (
          <g key={item.label}>
            <line
              x1={cx}
              y1={cy}
              x2={cx + Math.cos(a0) * maxR}
              y2={cy + Math.sin(a0) * maxR}
              stroke="rgba(14, 92, 173, 0.16)"
              strokeWidth={1.2}
            />
            <path
              d={`M ${cx} ${cy} L ${x0.toFixed(1)} ${y0.toFixed(1)} A ${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${x1.toFixed(1)} ${y1.toFixed(1)} Z`}
              fill={item.color}
              fillOpacity={0.78}
              stroke="#FFFFFF"
              strokeWidth={2}
            />
            <text
              x={lx}
              y={ly + 4}
              textAnchor="middle"
              fill={LIGHT_UI.ink}
              fontFamily={UI_FONT_SANS}
              fontSize={12.5}
              fontWeight={700}
            >
              {item.label}
            </text>
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r={14} fill="#F8FBFF" stroke={LIGHT_UI.accent} strokeWidth={2.5} />
    </svg>
  );
};

interface TreeNodeSpec {
  id: string;
  tier: number;
  x: number;
  y: number;
  label: string;
  sub: string;
  icon: string;
  isTrue?: boolean;
  parentId?: string;
}

const BRANCH_NODES: TreeNodeSpec[] = [
  // Origin
  { id: 'T0', tier: 0, x: 5920, y: 500, label: '夏の午後', sub: 'ORIGIN', icon: 'sun', isTrue: true },
  // Branch Tier 1 (3 routes from T0)
  { id: 'T1A', tier: 1, x: 6300, y: 245, label: '窓辺で待つ', sub: 'PASSIVE', icon: 'dot', parentId: 'T0' },
  { id: 'T1B', tier: 1, x: 6300, y: 500, label: '手をとる', sub: 'BRANCH.01', icon: 'hand', isTrue: true, parentId: 'T0' },
  { id: 'T1C', tier: 1, x: 6300, y: 745, label: '振り返る', sub: 'HESITATE', icon: 'dot', parentId: 'T0' },
  // Branch Tier 2 (3 routes from T1B + 1 dead branch from T1C)
  { id: 'T2A', tier: 2, x: 6690, y: 225, label: '校舎へ戻る', sub: 'LOOP', icon: 'dot', parentId: 'T1B' },
  { id: 'T2B', tier: 2, x: 6690, y: 420, label: '風へ駆け出す', sub: 'BRANCH.02', icon: 'wing', isTrue: true, parentId: 'T1B' },
  { id: 'T2C', tier: 2, x: 6690, y: 615, label: '立ち止まる', sub: 'PAUSE', icon: 'dot', parentId: 'T1B' },
  { id: 'T2D', tier: 2, x: 6690, y: 785, label: '静寂の廊下', sub: 'DEAD END', icon: 'dot', parentId: 'T1C' },
  // Branch Tier 3 (3 routes from T2B + 1 dead branch from T2C)
  { id: 'T3A', tier: 3, x: 7080, y: 215, label: '雨宿り', sub: 'SHELTER', icon: 'dot', parentId: 'T2B' },
  { id: 'T3B', tier: 3, x: 7080, y: 380, label: '雲を見送る', sub: 'DRIFT', icon: 'dot', parentId: 'T2B' },
  { id: 'T3C', tier: 3, x: 7080, y: 550, label: '空へ届く声', sub: 'BRANCH.03', icon: 'note', isTrue: true, parentId: 'T2B' },
  { id: 'T3D', tier: 3, x: 7080, y: 740, label: '遠回り', sub: 'FADED', icon: 'dot', parentId: 'T2C' },
  // Branch Tier 4 (2 routes from T3C -> TRUE END!)
  { id: 'T4A', tier: 4, x: 7475, y: 430, label: '虹がかかる空', sub: 'TRUE END', icon: 'star', isTrue: true, parentId: 'T3C' },
  { id: 'T4B', tier: 4, x: 7475, y: 665, label: '夕暮れの別れ', sub: 'NORMAL END', icon: 'dot', parentId: 'T3C' },
];

const NODES_BY_ID: Record<string, TreeNodeSpec> = Object.fromEntries(
  BRANCH_NODES.map((n) => [n.id, n]),
);

const TRUE_CHAIN = ['T0', 'T1B', 'T2B', 'T3C', 'T4A'];
// Arrival local times (lt in 0..20s) for the luminous orb across the 4 branching tiers!
const TIER_TIMES = [13.75, 15.05, 16.35, 17.65, 18.95];

export const GalgameUISuite: React.FC<GalgameUISuiteProps> = ({
  t,
  start,
  end,
  lyricLineL06,
  lyricLineL07,
}) => {
  const rawLt = Math.max(0, t - start);
  const dur = Math.max(1.0, end - start);
  // Proportionally map the expanded 22.85s (`00:52.92 -> 01:15.77`) window cleanly onto the 20-unit choreography clock!
  const lt = rawLt * (20.0 / dur);
  const masterIn = easeOutExpo(seg(rawLt, 0.0, 0.48));
  const masterOut = 1 - easeOutCubic(seg(t, end - 0.36, end));
  const alpha = clamp01(masterIn * masterOut);
  if (alpha < 0.01) return null;

  const cursorBlink = Math.floor(t * 3.4) % 2 === 0 ? 1 : 0.2;

  // =========================================================================
  // 1. COMPUTE LUMINOUS ORB POSITION ALONG 4-TIER TRUE ROUTE (Screen 4: lt 13.75 -> 18.95s)
  // =========================================================================
  let orbX = NODES_BY_ID.T0.x;
  let orbY = NODES_BY_ID.T0.y;
  let orbActiveSeg = -1;
  if (lt >= TIER_TIMES[0]) {
    let segIdx = 0;
    for (let i = 0; i < TRUE_CHAIN.length - 1; i++) {
      if (lt >= TIER_TIMES[i]) segIdx = i;
    }
    orbActiveSeg = segIdx;
    const nA = NODES_BY_ID[TRUE_CHAIN[segIdx]];
    const nB = NODES_BY_ID[TRUE_CHAIN[segIdx + 1]];
    const bz = branchBezier(nA.x, nA.y, nB.x, nB.y);
    const localU = easeInOutQuart(seg(lt, TIER_TIMES[segIdx], TIER_TIMES[segIdx + 1]));
    [orbX, orbY] = cubicPt(bz.p0, bz.p1, bz.p2, bz.p3, localU);
  }

  // =========================================================================
  // 2. CONTINUOUS 4-SCREEN PANORAMA CAMERA TRACK (`bureau.ts` +1/3 focus zoom -> pull back -> pan!)
  // =========================================================================
  // Stamp impact micro-pulses (`MEMORY LOADED`, `AFFINITY UP`, `TRUE ROUTE LOCKED`)
  const pulseLoad = impactPulse(lt, 4.05, 0.14);
  const pulseAff = impactPulse(lt, 12.25, 0.14);
  const pulseTrue = impactPulse(lt, 19.05, 0.16);
  const slamZoomBoost = (pulseLoad + pulseAff + pulseTrue) * 0.035;

  const baseCam: CamState = evalCameraTrack(
    lt,
    { x: 960, y: 540, zoom: 1.0, rot: 0.0 },
    [
      // SCREEN 1A: Zoom +1/3 onto Left Start Menu & Boot Log (full top/left breathing room!)
      { t0: 0.25, t1: 0.85, cam: { x: 565, y: 520, zoom: 1.29, rot: -0.35 }, ease: easeOutExpo },
      // Pull back & glide across Sunflower Heroine -> Zoom +1/3 onto Profile + 3-Slot Save/Load!
      { t0: 1.95, t1: 2.38, cam: { x: 960, y: 530, zoom: 1.03, rot: 0.0 }, ease: easeInOutQuart },
      { t0: 2.38, t1: 2.95, cam: { x: 1365, y: 525, zoom: 1.29, rot: 0.32 }, ease: easeOutExpo },
      // Pull back -> Pan smoothly right into SCREEN 2 (CG Gallery & Dialogue)
      { t0: 4.55, t1: 5.05, cam: { x: 1820, y: 530, zoom: 1.0, rot: 0.0 }, ease: easeInOutQuart },
      { t0: 5.05, t1: 5.70, cam: { x: 2510, y: 445, zoom: 1.30, rot: -0.35 }, ease: easeOutExpo },
      // Pull back slightly -> Focus +1/3 onto Active Galgame Dialogue Box (L06 — 100% zero left/right crop!)
      { t0: 7.10, t1: 7.55, cam: { x: 2880, y: 540, zoom: 1.08, rot: 0.0 }, ease: easeInOutQuart },
      { t0: 7.55, t1: 8.10, cam: { x: 2910, y: 645, zoom: 1.26, rot: 0.22 }, ease: easeOutExpo },
      // Pull back -> Pan smoothly right into SCREEN 3 (Affection & Circular Ring/Sector Panel `01:05`!)
      { t0: 8.95, t1: 9.55, cam: { x: 4200, y: 530, zoom: 1.0, rot: 0.0 }, ease: easeInOutQuart },
      { t0: 9.55, t1: 10.15, cam: { x: 4800, y: 535, zoom: 1.27, rot: -0.25 }, ease: easeOutExpo },
      // Pull back -> Pan right into SCREEN 4 Origin (`T0`)
      { t0: 12.80, t1: 13.55, cam: { x: 5980, y: 505, zoom: 1.30, rot: 0.0 }, ease: easeInOutQuart },
    ],
  );

  // During Screen 4 (lt >= 13.55s): Camera LOCKS smoothly onto the traveling luminous orb across all 4 branching tiers!
  let finalCam: CamState = { ...baseCam };
  if (lt >= 13.55) {
    const trackBlend = easeOutExpo(seg(lt, 13.55, 14.05));
    const endWiden = easeInOutQuart(seg(lt, 18.95, 19.75));
    const targetX = lerp(Math.min(7360, orbX + 115), 7080, endWiden);
    const targetY = lerp(orbY + 15, 485, endWiden);
    const targetZoom = lerp(1.34, 1.08, endWiden);
    finalCam = {
      x: lerp(baseCam.x, targetX, trackBlend),
      y: lerp(baseCam.y, targetY, trackBlend),
      zoom: lerp(baseCam.zoom, targetZoom, trackBlend),
      rot: lerp(baseCam.rot, Math.sin(lt * 0.9) * 0.35 * (1 - endWiden), trackBlend),
    };
  }
  finalCam.zoom += slamZoomBoost;

  // =========================================================================
  // 3. SCREEN-SPECIFIC ANIMATION TIMINGS
  // =========================================================================
  // Screen 1 (0–5.2s)
  const s1MenuPanel = seg(lt, 0.05, 0.72);
  const s1SweepNew = seg(lt, 0.55, 0.95) * (1 - seg(lt, 1.25, 1.55));
  const s1SweepLoad = seg(lt, 1.20, 1.72);
  const s1ProfilePanel = seg(lt, 2.25, 2.92);
  const s1LoadDrawer = seg(lt, 2.65, 3.35);
  const s1SlotSweep = seg(lt, 3.15, 3.70);
  const s1LoadBar = easeInOutQuart(seg(lt, 3.15, 4.02));
  const s1Stamp = seg(lt, 4.05, 4.45);

  const menuItems = [
    { id: 'NEW', label: 'NEW GAME', sub: '最初から始める', sweep: s1SweepNew },
    { id: 'LOAD', label: 'LOAD MEMORY', sub: '記憶を読み込む', sweep: s1SweepLoad },
    { id: 'CG', label: 'CG GALLERY', sub: '追憶アルバム (12/12)', sweep: 0 },
    { id: 'BGM', label: 'SOUND ROOM', sub: '玻璃の空 · 123 BPM', sweep: 0 },
  ];
  const bootLines = [
    '> VN_ENGINE.INIT("HARI_NO_SORA_V9")',
    '> HEROINE_PACK: ISEKAIJOUCHO · SUNFLOWER_SF',
    '> LOADING SLOT.01: SUMMER_CORRIDOR.SCN ...',
    `> MEMORY_SYNC: ${Math.round(s1LoadBar * 100)}% [VERIFIED]`,
  ];
  const saveSlots = [
    { slot: 'SAVE.01', date: '08/14 14:22', chap: 'ACT.01 // 玻璃の空', img: MV_ASSETS.brightGlassSkyCG, active: true },
    { slot: 'SAVE.02', date: '08/14 17:48', chap: 'ACT.06 // 夕暮れ [SF]', img: MV_ASSETS.sunsetGoldenSky, active: false },
    { slot: 'SAVE.03', date: '08/15 05:19', chap: 'ACT.07 // 黎明 [SF]', img: MV_ASSETS.dawnHorizonSFCG, active: false },
  ];

  // Screen 2 (5.2–9.4s): CG Gallery + Active Galgame Dialogue (`L06`)
  const s2GalleryUnfold = seg(lt, 5.15, 5.95);
  const s2CgSweep = seg(lt, 6.05, 6.75);
  const s2DlgUnfold = seg(lt, 7.15, 7.85);
  const s2SpeakerSweep = seg(lt, 7.45, 8.05);
  const s2BtnSweepIdx = lt < 7.85 ? 0 : lt < 8.45 ? 2 : 4;
  const l06Jp = lyricLineL06?.jp ?? '晴れた夏の日の午後 木陰の溜息';
  const l06Cn = lyricLineL06?.cn ?? '晴朗夏日的午后 树荫下的一声轻叹';
  const s2TypedJp = sliceTyped(l06Jp, seg(lt, 5.65, 8.85));
  const s2TypedCn = sliceTyped(l06Cn, seg(lt, 6.15, 9.05));
  const cgCards = [
    { title: '01 · 玻璃の空', tag: 'CH.01', img: MV_ASSETS.brightGlassSkyCG, hi: false },
    { title: '02 · 夕暮れ [SF]', tag: 'NEW · SF', img: MV_ASSETS.sunsetGoldenSky, hi: true },
    { title: '03 · 校舎の風', tag: 'CH.03', img: MV_ASSETS.summerSchoolWindow, hi: false },
    { title: '04 · 虹の彼方', tag: 'CH.04', img: MV_ASSETS.afterRainRainbow, hi: false },
  ];

  // Screen 3 (9.5–13.4s, right across `01:05`!): Circular Ring & Sector Affection Dashboard
  // Stage A (9.5–10.25): Panel frames stretch open
  // Stage B (10.25–11.25): Gauges load smoothly 0 -> base
  // Stage C (11.25–12.65): Active stat increase surge + delta badges + stamp!
  const s3FrameUnfold = seg(lt, 9.45, 10.25);
  const s3LoadBase = easeOutCubic(seg(lt, 10.15, 11.20));
  const s3Surge = easeInOutQuart(seg(lt, 11.25, 12.55));
  const s3DeltaOp = easeOutExpo(seg(lt, 11.35, 11.90));
  const s3Stamp = seg(lt, 12.25, 12.65);

  const affVal = lerp(0, 72, s3LoadBase) + lerp(0, 22, s3Surge); // 0 -> 72 -> 94%
  const skyVal = lerp(0, 68, s3LoadBase) + lerp(0, 28, s3Surge); // 0 -> 68 -> 96%
  const memVal = lerp(0, 54, s3LoadBase) + lerp(0, 24, s3Surge); // 0 -> 54 -> 78%
  const polarValues = [
    { label: '苍穹', pct: lerp(0, 74, s3LoadBase) + lerp(0, 22, s3Surge), color: '#2488E5' },
    { label: '微风', pct: lerp(0, 62, s3LoadBase) + lerp(0, 26, s3Surge), color: '#38BDF8' },
    { label: '鼓动', pct: lerp(0, 66, s3LoadBase) + lerp(0, 28, s3Surge), color: '#F5B81D' },
    { label: '蝉鸣', pct: lerp(0, 58, s3LoadBase) + lerp(0, 20, s3Surge), color: '#5AA9F4' },
    { label: '虹光', pct: lerp(0, 70, s3LoadBase) + lerp(0, 24, s3Surge), color: '#EAB308' },
  ];

  // Screen 4 (13.4–20.0s): 4-Tier Decision Tree Stamp
  const s4TrueStamp = seg(lt, 19.05, 19.45);

  // Viewport-pinned embedded lyric strip (`L06` when off Screen 2 Dialogue, `L07` across Screen 4)
  const showPinnedL06 = t >= 61.0 && t < 68.15 && (lt < 7.25 || lt > 9.15);
  const showPinnedL07 = t >= 68.15;
  const activePinnedLine = showPinnedL07 ? lyricLineL07 : showPinnedL06 ? lyricLineL06 : undefined;
  const pinnedAlpha = showPinnedL07
    ? easeOutExpo(seg(t, 68.15, 68.65))
    : showPinnedL06
      ? easeOutExpo(seg(t, 61.0, 61.45)) * (1 - easeOutCubic(seg(lt, 7.1, 7.45)) + easeOutCubic(seg(lt, 9.0, 9.35)))
      : 0;

  return (
    <AbsoluteFill style={{ backgroundColor: LIGHT_UI.paper, overflow: 'hidden', opacity: alpha }}>
      {/* ===================================================================== */}
      {/* CONTINUOUS 4-SCREEN PANORAMIC WORLD (`7680 x 1080`) DRIVEN BY 2D CAMERA */}
      {/* ===================================================================== */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: 7680,
          height: 1080,
          transformOrigin: '0 0',
          transform: camTransformCSS(finalCam),
          willChange: 'transform',
        }}
      >
        {/* Seamless Soft Watercolor Backdrop Washes across all 4 Screens (Unified Light Paper Feel!) */}
        {[
          { x: 0, img: MV_ASSETS.pavilionAlabaster, op: 0.24 },
          { x: 1920, img: MV_ASSETS.summerSchoolWindow, op: 0.22 },
          { x: 3840, img: MV_ASSETS.afterRainRainbow, op: 0.20 },
          { x: 5760, img: MV_ASSETS.rooftopFenceSky, op: 0.22 },
        ].map((bg, bi) => (
          <div
            key={bi}
            style={{
              position: 'absolute',
              left: bg.x,
              top: 0,
              width: 1920,
              height: 1080,
              overflow: 'hidden',
              WebkitMaskImage:
                'linear-gradient(90deg, rgba(0,0,0,0) 0%, rgba(0,0,0,1) 8%, rgba(0,0,0,1) 92%, rgba(0,0,0,0) 100%)',
            }}
          >
            <Img
              src={staticFile(bg.img)}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                opacity: bg.op,
                filter: 'saturate(0.82) brightness(1.12)',
              }}
            />
          </div>
        ))}

        {/* Continuous Architectural Drafting Blueprint Grid + Perforation Dividers (`bureau.ts` homage!) */}
        <svg width={7680} height={1080} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          <defs>
            <pattern id="galPaperGridV9" width={48} height={48} patternUnits="userSpaceOnUse">
              <path d="M 48 0 L 0 0 0 48" fill="none" stroke="rgba(14, 92, 173, 0.085)" strokeWidth={1.2} />
              <circle cx={0} cy={0} r={1.6} fill="rgba(14, 92, 173, 0.22)" />
            </pattern>
          </defs>
          <rect width={7680} height={1080} fill="url(#galPaperGridV9)" />
          {/* Top & Bottom Continuous Horizontal Drafting Rails spanning all 4 Screens */}
          <line x1={64} y1={108} x2={7616} y2={108} stroke="rgba(14, 92, 173, 0.34)" strokeWidth={2.5} />
          <line x1={64} y1={968} x2={7616} y2={968} stroke="rgba(14, 92, 173, 0.34)" strokeWidth={2.5} />
          {/* Continuous Story Progress Track connecting Screen 1 -> 2 -> 3 -> 4 */}
          <line x1={64} y1={108} x2={lerp(240, 7616, seg(lt, 0, 19.6))} y2={108} stroke={LIGHT_UI.sunBright} strokeWidth={4} />
          {/* Perforation Dividers between Screens */}
          {[1920, 3840, 5760].map((px, idx) => (
            <g key={px}>
              <line x1={px} y1={108} x2={px} y2={968} stroke="rgba(14, 92, 173, 0.26)" strokeWidth={2} strokeDasharray="10 10" />
              <text
                x={px + 18}
                y={144}
                fill={LIGHT_UI.inkSoft}
                fontFamily={UI_FONT_MONO}
                fontSize={13}
                letterSpacing="0.22em"
              >
                {`SECTION 0${idx + 2} // CONTINUOUS PANORAMA`}
              </text>
            </g>
          ))}
        </svg>

        {/* =================================================================== */}
        {/* SCREEN 1 (X = 0..1920): TITLE MENU + SUNFLOWER STANDING + SAVE/LOAD */}
        {/* =================================================================== */}
        <div style={{ position: 'absolute', left: 0, top: 0, width: 1920, height: 1080 }}>
          {/* Center Full-Height Sunflower Heroine Cutout standing cleanly between Menu & Save/Load */}
          <Img
            src={staticFile(MV_ASSETS.charSunflowerStanding)}
            style={{
              position: 'absolute',
              left: 960,
              top: 560,
              height: 820,
              width: 'auto',
              transform: `translate(-50%, -50%) scale(${lerp(0.96, 1.02, seg(lt, 0, 5.0)).toFixed(3)})`,
              filter: 'drop-shadow(0 18px 34px rgba(14, 92, 173, 0.16))',
              opacity: easeOutExpo(seg(lt, 0.12, 0.85)),
            }}
          />

          {/* Left Column: Title Header + Menu Buttons (with Left-to-Right Color Sweep!) + Boot Log */}
          <LineUnfoldPanel
            progress={s1MenuPanel}
            direction="right"
            accentColor={LIGHT_UI.accentGrad}
            style={{ position: 'absolute', left: 108, top: 182, width: 565, height: 710 }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: 15, paddingLeft: 18 }}>
              <div
                style={{
                  padding: '22px 26px',
                  background: LIGHT_UI.surface,
                  border: `1.5px solid ${LIGHT_UI.borderStrong}`,
                  boxShadow: LIGHT_UI.shadow,
                }}
              >
                <div style={{ fontFamily: UI_FONT_MONO, fontSize: 12.5, letterSpacing: '0.26em', color: LIGHT_UI.accent, fontWeight: 700 }}>
                  {t < 55.3 ? "I'LL BE WITH YOU // 我会一直陪伴在你身旁" : 'VISUAL NOVEL SYSTEM // GLASS SKY VER.10'}
                </div>
                <div style={{ fontFamily: UI_FONT_SERIF, fontSize: 58, fontWeight: 700, letterSpacing: '0.22em', color: LIGHT_UI.ink, marginTop: 4 }}>
                  {sliceTyped('玻璃の空', seg(lt, 0.18, 0.72))}
                </div>
                <div style={{ height: 3, width: `${(easeOutExpo(seg(lt, 0.3, 0.85)) * 100).toFixed(1)}%`, background: LIGHT_UI.sunGrad, marginTop: 8 }} />
              </div>

              {/* 4 Animated Menu Rows with Left-to-Right Sweep Highlight */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {menuItems.map((m, idx) => {
                  const rowIn = easeOutExpo(seg(lt, 0.22 + idx * 0.1, 0.65 + idx * 0.1));
                  return (
                    <div key={m.id} style={{ opacity: rowIn, transform: `translateX(${lerp(-24, 0, rowIn).toFixed(1)}px)` }}>
                      <SweepHighlightRow sweepProgress={m.sweep} gradient={LIGHT_UI.accentGrad} padding="14px 22px">
                        {(swept) => (
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                              <span style={{ fontFamily: UI_FONT_MONO, fontSize: 16, fontWeight: 700, color: swept ? '#FDE047' : LIGHT_UI.accent }}>
                                {swept ? '▶' : '·'}
                              </span>
                              <span style={{ fontFamily: UI_FONT_MONO, fontSize: 20, fontWeight: 700, letterSpacing: '0.16em', color: swept ? '#FFFFFF' : LIGHT_UI.ink }}>
                                {m.label}
                              </span>
                            </div>
                            <span style={{ fontFamily: UI_FONT_SANS, fontSize: 15, color: swept ? 'rgba(240,249,255,0.92)' : LIGHT_UI.inkSoft }}>
                              {m.sub}
                            </span>
                          </div>
                        )}
                      </SweepHighlightRow>
                    </div>
                  );
                })}
              </div>

              {/* Light-Theme Typewriter Engine Log */}
              <div
                style={{
                  padding: '14px 18px',
                  background: LIGHT_UI.surfaceTint,
                  border: `1.5px solid ${LIGHT_UI.border}`,
                  borderLeft: `4px solid ${LIGHT_UI.accent}`,
                  fontFamily: UI_FONT_MONO,
                  fontSize: 13.5,
                  lineHeight: 1.75,
                  color: LIGHT_UI.ink,
                }}
              >
                {bootLines.map((ln, idx) => {
                  const p = seg(lt, 0.35 + idx * 0.65, 1.05 + idx * 0.65);
                  if (p <= 0) return null;
                  return (
                    <div key={idx} style={{ color: idx === 3 ? LIGHT_UI.accent : LIGHT_UI.ink, fontWeight: idx === 3 ? 700 : 500 }}>
                      {sliceTyped(ln, p)}
                      {p < 1 && <span style={{ opacity: cursorBlink }}>_</span>}
                    </div>
                  );
                })}
              </div>
            </div>
          </LineUnfoldPanel>

          {/* Right Column: Heroine Profile + 3-Slot Save/Load Drawer */}
          <div style={{ position: 'absolute', right: 98, top: 182, width: 560, display: 'flex', flexDirection: 'column', gap: 15 }}>
            <LineUnfoldPanel progress={s1ProfilePanel} direction="left" accentColor={LIGHT_UI.sunGrad}>
              <div
                style={{
                  padding: '18px 22px',
                  marginRight: 10,
                  background: LIGHT_UI.surface,
                  border: `1.5px solid ${LIGHT_UI.borderStrong}`,
                  boxShadow: LIGHT_UI.shadow,
                  display: 'flex',
                  gap: 18,
                  alignItems: 'center',
                }}
              >
                <div style={{ width: 108, height: 142, background: LIGHT_UI.surfaceTint, border: `2px solid ${LIGHT_UI.accentBright}`, overflow: 'hidden', flexShrink: 0 }}>
                  <Img src={staticFile(MV_ASSETS.vtuberSfCalm)} style={{ width: '100%', height: '108%', objectFit: 'cover', objectPosition: '50% 6%' }} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontFamily: UI_FONT_MONO, fontSize: 12, fontWeight: 700, letterSpacing: '0.24em', color: LIGHT_UI.accent }}>
                    HEROINE PROFILE // NO.04
                  </div>
                  <div style={{ fontFamily: UI_FONT_SERIF, fontSize: 32, fontWeight: 700, letterSpacing: '0.16em', color: LIGHT_UI.ink, marginTop: 2 }}>
                    ヰ世界情緒
                  </div>
                  <div style={{ fontFamily: UI_FONT_SANS, fontSize: 14.5, color: LIGHT_UI.inkSoft, lineHeight: 1.5, marginTop: 4 }}>
                    {sliceTyped('白发 · 蓝闪蝶 / 银莲花 / Sunflower 记忆航线同步中', seg(lt, 2.55, 3.45))}
                  </div>
                  <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                    <span style={{ padding: '2px 10px', background: LIGHT_UI.accentGrad, color: '#FFFFFF', fontFamily: UI_FONT_MONO, fontSize: 11.5, fontWeight: 700 }}>V.W.P</span>
                    <span style={{ padding: '2px 10px', background: LIGHT_UI.sunGrad, color: '#2B1B02', fontFamily: UI_FONT_MONO, fontSize: 11.5, fontWeight: 700 }}>SUNFLOWER SF</span>
                  </div>
                </div>
              </div>
            </LineUnfoldPanel>

            <LineUnfoldPanel progress={s1LoadDrawer} direction="down" accentColor={LIGHT_UI.accentGrad}>
              <div
                style={{
                  padding: '18px 22px',
                  marginRight: 10,
                  background: LIGHT_UI.surface,
                  border: `1.5px solid ${LIGHT_UI.borderStrong}`,
                  boxShadow: LIGHT_UI.shadow,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 11,
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontFamily: UI_FONT_MONO, fontSize: 13.5, fontWeight: 700, letterSpacing: '0.22em', color: LIGHT_UI.accent }}>
                    LOAD MEMORY // SELECT SLOT
                  </span>
                  <span style={{ fontFamily: UI_FONT_MONO, fontSize: 14, fontWeight: 700, color: LIGHT_UI.sun }}>
                    {`${Math.round(s1LoadBar * 100)}%`}
                  </span>
                </div>
                {saveSlots.map((sl, si) => {
                  const sIn = easeOutExpo(seg(lt, 2.85 + si * 0.14, 3.30 + si * 0.14));
                  return (
                    <div key={sl.slot} style={{ opacity: sIn }}>
                      <SweepHighlightRow
                        sweepProgress={sl.active ? s1SlotSweep : 0}
                        gradient={LIGHT_UI.accentGrad}
                        padding="9px 12px"
                      >
                        {(swept) => (
                          <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                            <Img src={staticFile(sl.img)} style={{ width: 112, height: 60, objectFit: 'cover', border: '1.5px solid rgba(255,255,255,0.65)' }} />
                            <div style={{ flex: 1 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: UI_FONT_MONO, fontSize: 12, fontWeight: 700, color: swept ? '#FDE047' : LIGHT_UI.accent }}>
                                <span>{sl.slot}</span>
                                <span>{sl.date}</span>
                              </div>
                              <div style={{ fontFamily: UI_FONT_SANS, fontSize: 16, fontWeight: 700, color: swept ? '#FFFFFF' : LIGHT_UI.ink, marginTop: 3 }}>
                                {sl.chap}
                              </div>
                            </div>
                          </div>
                        )}
                      </SweepHighlightRow>
                    </div>
                  );
                })}
                <div style={{ width: '100%', height: 7, background: LIGHT_UI.surfaceInset, overflow: 'hidden' }}>
                  <div style={{ width: `${(s1LoadBar * 100).toFixed(1)}%`, height: '100%', background: LIGHT_UI.sunGrad }} />
                </div>
              </div>
            </LineUnfoldPanel>
          </div>

          <LightSlantedStamp
            label="MEMORY LOADED ✓"
            sublabel="SLOT.01 · SYNC COMPLETE"
            progress={s1Stamp}
            tone="cerulean"
            x={1520}
            y={715}
            angleDeg={-9}
          />
        </div>

        {/* =================================================================== */}
        {/* SCREEN 2 (X = 1920..3840): CG GALLERY + ACTIVE DIALOGUE BOX (L06!)  */}
        {/* =================================================================== */}
        <div style={{ position: 'absolute', left: 1920, top: 0, width: 1920, height: 1080 }}>
          {/* Top-Left: CG Gallery 2x2 Grid */}
          <LineUnfoldPanel
            progress={s2GalleryUnfold}
            direction="right"
            accentColor={LIGHT_UI.accentGrad}
            style={{ position: 'absolute', left: 112, top: 164, width: 760, height: 470 }}
          >
            <div
              style={{
                padding: '20px 24px',
                marginLeft: 12,
                background: LIGHT_UI.surface,
                border: `1.5px solid ${LIGHT_UI.borderStrong}`,
                boxShadow: LIGHT_UI.shadow,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                <span style={{ fontFamily: UI_FONT_MONO, fontSize: 14, fontWeight: 700, letterSpacing: '0.22em', color: LIGHT_UI.accent }}>
                  CG GALLERY // 追憶アルバム 04 / 12
                </span>
                <span style={{ padding: '2px 10px', background: LIGHT_UI.sunGrad, color: '#2B1B02', fontFamily: UI_FONT_MONO, fontSize: 12, fontWeight: 700 }}>
                  UNLOCKED
                </span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                {cgCards.map((cg, ci) => {
                  const cOpen = easeOutExpo(seg(lt, 5.45 + ci * 0.16, 6.05 + ci * 0.16));
                  return (
                    <div
                      key={cg.title}
                      style={{
                        clipPath: `inset(0 ${((1 - cOpen) * 100).toFixed(1)}% 0 0)`,
                        border: `2px solid ${cg.hi ? LIGHT_UI.sunBright : LIGHT_UI.border}`,
                        background: '#FFFFFF',
                        overflow: 'hidden',
                        boxShadow: cg.hi ? '0 10px 24px rgba(212, 146, 10, 0.24)' : 'none',
                      }}
                    >
                      <div style={{ position: 'relative', height: 144, overflow: 'hidden' }}>
                        <Img src={staticFile(cg.img)} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        {cg.hi && (
                          <div
                            style={{
                              position: 'absolute',
                              inset: 0,
                              width: `${(easeOutExpo(s2CgSweep) * 100).toFixed(1)}%`,
                              background: 'linear-gradient(90deg, rgba(245,184,29,0.28) 0%, rgba(253,224,71,0.06) 100%)',
                              borderRight: s2CgSweep > 0.05 && s2CgSweep < 0.98 ? '3px solid #FDE047' : undefined,
                            }}
                          />
                        )}
                      </div>
                      <div style={{ padding: '7px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: cg.hi ? LIGHT_UI.sunBg : '#FFFFFF' }}>
                        <span style={{ fontFamily: UI_FONT_SANS, fontSize: 14, fontWeight: 700, color: LIGHT_UI.ink }}>{cg.title}</span>
                        <span style={{ fontFamily: UI_FONT_MONO, fontSize: 11.5, fontWeight: 700, color: cg.hi ? LIGHT_UI.sun : LIGHT_UI.accent }}>{cg.tag}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </LineUnfoldPanel>

          {/* Right Companion Portrait Card */}
          <LineUnfoldPanel
            progress={seg(lt, 6.35, 7.10)}
            direction="down"
            accentColor={LIGHT_UI.sunGrad}
            style={{ position: 'absolute', right: 118, top: 164, width: 420, height: 390 }}
          >
            <div
              style={{
                padding: 18,
                background: LIGHT_UI.surface,
                border: `1.5px solid ${LIGHT_UI.borderStrong}`,
                boxShadow: LIGHT_UI.shadow,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', fontFamily: UI_FONT_MONO, fontSize: 12, color: LIGHT_UI.accent, fontWeight: 700, marginBottom: 8 }}>
                <span>SCENE.02 // SUMMER CORRIDOR</span>
                <span>14:22</span>
              </div>
              <Img src={staticFile(MV_ASSETS.vtuberSfHappy)} style={{ height: 292, width: 'auto', objectFit: 'contain' }} />
            </div>
          </LineUnfoldPanel>

          {/* Bottom-Wide Active Galgame Dialogue Box (embeds L06!) */}
          <LineUnfoldPanel
            progress={s2DlgUnfold}
            direction="right"
            accentColor={LIGHT_UI.accentGrad}
            style={{ position: 'absolute', left: 268, right: 204, bottom: 136, height: 296 }}
          >
            <div style={{ paddingLeft: 14, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end' }}>
              {/* Top Speaker Nameplate + Utility Action Strip */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: -2, zIndex: 3 }}>
                <SweepHighlightRow
                  sweepProgress={s2SpeakerSweep}
                  gradient={LIGHT_UI.accentGrad}
                  padding="9px 28px"
                  style={{ borderBottom: 'none' }}
                >
                  {(swept) => (
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 14 }}>
                      <span style={{ fontFamily: UI_FONT_SERIF, fontSize: 25, fontWeight: 700, letterSpacing: '0.16em', color: swept ? '#FFFFFF' : LIGHT_UI.ink }}>
                        ヰ世界情緒
                      </span>
                      <span style={{ fontFamily: UI_FONT_MONO, fontSize: 12.5, letterSpacing: '0.2em', color: swept ? '#FDE047' : LIGHT_UI.accent }}>
                        ISEKAIJOUCHO
                      </span>
                    </div>
                  )}
                </SweepHighlightRow>

                <div style={{ display: 'flex', gap: 6, marginBottom: 4 }}>
                  {['Q.SAVE', 'Q.LOAD', 'AUTO', 'SKIP', 'LOG', 'CONFIG'].map((btn, bi) => {
                    const isLit = bi === s2BtnSweepIdx;
                    return (
                      <SweepHighlightRow
                        key={btn}
                        sweepProgress={isLit ? 1 : 0}
                        gradient={LIGHT_UI.sunGrad}
                        padding="5px 13px"
                      >
                        {(swept) => (
                          <span style={{ fontFamily: UI_FONT_MONO, fontSize: 12, fontWeight: 700, color: swept ? '#2B1B02' : LIGHT_UI.inkSoft }}>
                            {btn}
                          </span>
                        )}
                      </SweepHighlightRow>
                    );
                  })}
                </div>
              </div>

              {/* Unified Light Dialogue Surface */}
              <div
                style={{
                  padding: '28px 38px 24px',
                  background: LIGHT_UI.surface,
                  border: `2px solid ${LIGHT_UI.borderStrong}`,
                  borderTop: `4px solid ${LIGHT_UI.accent}`,
                  boxShadow: LIGHT_UI.shadowLift,
                }}
              >
                <div style={{ fontFamily: UI_FONT_SERIF, fontSize: 42, fontWeight: 700, letterSpacing: '0.14em', color: LIGHT_UI.ink, lineHeight: 1.38 }}>
                  {`「${s2TypedJp}」`}
                  <span style={{ display: 'inline-block', marginLeft: 12, color: LIGHT_UI.sun, opacity: cursorBlink }}>▼</span>
                </div>
                <div style={{ fontFamily: UI_FONT_SANS, fontSize: 21, letterSpacing: '0.18em', color: LIGHT_UI.inkSoft, marginTop: 10 }}>
                  {s2TypedCn}
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14, fontFamily: UI_FONT_MONO, fontSize: 12, color: LIGHT_UI.inkFaint }}>
                  <span>AUTO-PLAY · VOICE SYNC</span>
                  <span>L06 · 01:01.0</span>
                </div>
              </div>
            </div>
          </LineUnfoldPanel>
        </div>

        {/* =================================================================== */}
        {/* SCREEN 3 (X = 3840..5760): AFFECTION & STRATEGY CIRCULAR/SECTOR UI! */}
        {/* =================================================================== */}
        <div style={{ position: 'absolute', left: 3840, top: 0, width: 1920, height: 1080 }}>
          <LineUnfoldPanel
            progress={s3FrameUnfold}
            direction="right"
            accentColor={LIGHT_UI.sunGrad}
            style={{ position: 'absolute', left: 310, top: 152, width: 1300, height: 655 }}
          >
            <div
              style={{
                marginLeft: 14,
                height: '100%',
                padding: '26px 34px',
                background: LIGHT_UI.surface,
                border: `2px solid ${LIGHT_UI.borderStrong}`,
                boxShadow: LIGHT_UI.shadowLift,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              {/* Header Bar */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: `1.5px solid ${LIGHT_UI.border}`, paddingBottom: 14 }}>
                <div>
                  <div style={{ fontFamily: UI_FONT_MONO, fontSize: 13, fontWeight: 700, letterSpacing: '0.24em', color: LIGHT_UI.accent }}>
                    ROUTE TELEMETRY // AFFECTION &amp; STRATEGY MATRIX
                  </div>
                  <div style={{ fontFamily: UI_FONT_SERIF, fontSize: 34, fontWeight: 700, letterSpacing: '0.16em', color: LIGHT_UI.ink, marginTop: 2 }}>
                    好感度 · 攻略进度解析
                  </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontFamily: UI_FONT_MONO, fontSize: 12, color: LIGHT_UI.inkSoft, letterSpacing: '0.18em' }}>ACTIVE ROUTE</div>
                  <div style={{ fontFamily: UI_FONT_MONO, fontSize: 22, fontWeight: 700, color: LIGHT_UI.sun }}>
                    {s3Surge > 0.35 ? 'TRUE_END_SKY [UNLOCKED]' : 'CHAPTER.03 [SYNCING...]'}
                  </div>
                </div>
              </div>

              {/* Center Row: Primary Big Ring + 5-Wedge Polar Sector Chart + Twin Secondary Rings */}
              <div style={{ display: 'grid', gridTemplateColumns: '1.05fr 1.25fr 1fr', gap: 26, alignItems: 'center', flex: 1, padding: '14px 0' }}>
                {/* Card 1: Primary Affinity Ring */}
                <div
                  style={{
                    padding: '22px 18px',
                    background: 'rgba(255, 255, 255, 0.84)',
                    border: `1.5px solid ${LIGHT_UI.border}`,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                  }}
                >
                  <CircularRingGauge
                    size={240}
                    strokeWidth={18}
                    valuePct={affVal}
                    label="AFFINITY // 好感度"
                    sublabel="初始 72% → 羁绊上升"
                    deltaBadge="+22% ↑"
                    deltaOpacity={s3DeltaOp}
                    gradId="galAffRingV9"
                    startColor="#0D56A6"
                    endColor="#F5B81D"
                  />
                </div>

                {/* Card 2: 5-Sector Polar Resonance Pie Chart */}
                <div
                  style={{
                    padding: '16px 18px',
                    background: 'rgba(255, 255, 255, 0.84)',
                    border: `1.5px solid ${LIGHT_UI.border}`,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                  }}
                >
                  <div style={{ fontFamily: UI_FONT_MONO, fontSize: 12.5, fontWeight: 700, letterSpacing: '0.18em', color: LIGHT_UI.accent, marginBottom: 4 }}>
                    RESONANCE SECTORS // 情绪共鸣扇区
                  </div>
                  <PolarSectorChart size={285} values={polarValues} />
                </div>

                {/* Card 3: Twin Secondary Ring Gauges */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                  <div
                    style={{
                      padding: '16px 18px',
                      background: 'rgba(255, 255, 255, 0.84)',
                      border: `1.5px solid ${LIGHT_UI.border}`,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 18,
                    }}
                  >
                    <CircularRingGauge
                      size={128}
                      strokeWidth={12}
                      valuePct={skyVal}
                      label="SKY SYNC"
                      deltaBadge="+28% ↑"
                      deltaOpacity={s3DeltaOp}
                      gradId="galSkyRingV9"
                      startColor="#0D56A6"
                      endColor="#38BDF8"
                    />
                    <div style={{ fontFamily: UI_FONT_SANS, fontSize: 14, color: LIGHT_UI.inkSoft, lineHeight: 1.65 }}>
                      <strong style={{ color: LIGHT_UI.ink }}>晴空同步率</strong>
                      <br />
                      {sliceTyped('蓝闪蝶共鸣波段稳定', seg(lt, 10.6, 11.7))}
                    </div>
                  </div>
                  <div
                    style={{
                      padding: '16px 18px',
                      background: 'rgba(255, 255, 255, 0.84)',
                      border: `1.5px solid ${LIGHT_UI.border}`,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 18,
                    }}
                  >
                    <CircularRingGauge
                      size={128}
                      strokeWidth={12}
                      valuePct={memVal}
                      label="MEMORY"
                      deltaBadge="+24% ↑"
                      deltaOpacity={s3DeltaOp}
                      gradId="galMemRingV9"
                      startColor="#D4920A"
                      endColor="#FDE047"
                    />
                    <div style={{ fontFamily: UI_FONT_SANS, fontSize: 14, color: LIGHT_UI.inkSoft, lineHeight: 1.65 }}>
                      <strong style={{ color: LIGHT_UI.ink }}>攻略进度</strong>
                      <br />
                      {sliceTyped('已回收关键记忆碎片 07/09', seg(lt, 10.9, 12.1))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Footer Status Strip */}
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 12, borderTop: `1.5px solid ${LIGHT_UI.border}`, fontFamily: UI_FONT_MONO, fontSize: 12.5, color: LIGHT_UI.inkSoft }}>
                <span>STAGE.01 FRAME_DRAW → STAGE.02 BASE_LOAD → STAGE.03 SURGE_SYNC</span>
                <span style={{ color: LIGHT_UI.accent, fontWeight: 700 }}>NEXT → 4-TIER DECISION TREE</span>
              </div>
            </div>
          </LineUnfoldPanel>

          <LightSlantedStamp
            label="AFFINITY UP +22% ✓"
            sublabel="TRUE END CONDITION MET"
            progress={s3Stamp}
            tone="sunflower"
            x={1360}
            y={305}
            angleDeg={-8}
          />
        </div>

        {/* =================================================================== */}
        {/* SCREEN 4 (X = 5760..7680): 4-TIER HORIZONTAL DECISION TREE + ORB!   */}
        {/* =================================================================== */}
        <div style={{ position: 'absolute', left: 5760, top: 0, width: 1920, height: 1080 }}>
          {/* Subtle Header Strip anchored cleanly above Tree */}
          <div style={{ position: 'absolute', left: 100, top: 126, display: 'flex', alignItems: 'center', gap: 18 }}>
            <span style={{ padding: '4px 14px', background: LIGHT_UI.accentGrad, color: '#FFFFFF', fontFamily: UI_FONT_MONO, fontSize: 13, fontWeight: 700, letterSpacing: '0.2em' }}>
              DECISION MIND-MAP // 4-TIER EVOLUTION
            </span>
            <span style={{ fontFamily: UI_FONT_SANS, fontSize: 16, fontWeight: 700, color: LIGHT_UI.inkSoft }}>
              选择支演进路径 · 跟随光点锁定真结局航线
            </span>
          </div>

          {/* Vector SVG Layer: All 13 Branch Curves + Glowing Orb Trail + Animated Red Crosses (`✕`)! */}
          <svg
            width={1920}
            height={1080}
            viewBox="5760 0 1920 1080"
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
          >
            <defs>
              <linearGradient id="truePathGradV9" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#0D56A6" />
                <stop offset="55%" stopColor="#2894EC" />
                <stop offset="100%" stopColor="#F5B81D" />
              </linearGradient>
              <radialGradient id="orbHaloV9" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="1" />
                <stop offset="32%" stopColor="#FDE047" stopOpacity="0.95" />
                <stop offset="68%" stopColor="#38BDF8" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#38BDF8" stopOpacity="0" />
              </radialGradient>
            </defs>

            {/* Draw every Branch Edge from Parent -> Child */}
            {BRANCH_NODES.filter((nd) => nd.parentId).map((nd) => {
              const parent = NODES_BY_ID[nd.parentId!];
              const bz = branchBezier(parent.x, parent.y, nd.x, nd.y);
              const tStart = TIER_TIMES[Math.max(0, nd.tier - 1)];
              const tEnd = TIER_TIMES[Math.min(TIER_TIMES.length - 1, nd.tier)];
              const grow = easeInOutQuart(seg(lt, tStart, tEnd));
              if (grow <= 0.005) return null;

              const isTrueEdge = Boolean(parent.isTrue && nd.isTrue);
              // Non-true branches fade down after reaching their dead end (`tEnd + 0.25s`)
              const rejectFade = !isTrueEdge ? easeOutCubic(seg(lt, tEnd + 0.12, tEnd + 0.65)) : 0;
              const edgeOp = isTrueEdge ? 1 : lerp(0.86, 0.24, rejectFade);

              return (
                <g key={`edge_${nd.id}`} opacity={edgeOp}>
                  <path
                    d={bz.d}
                    fill="none"
                    stroke={isTrueEdge ? 'url(#truePathGradV9)' : 'rgba(69, 100, 138, 0.55)'}
                    strokeWidth={isTrueEdge ? 5.5 : 2.8}
                    strokeDasharray={isTrueEdge ? '1 1' : '1 1'}
                    pathLength={1}
                    strokeDashoffset={1 - grow}
                    strokeLinecap="round"
                  />
                </g>
              );
            })}

            {/* Radiant Traveling Orb of Light along the True Route! */}
            {lt >= TIER_TIMES[0] - 0.1 && (
              <g transform={`translate(${orbX.toFixed(1)}, ${orbY.toFixed(1)})`}>
                <circle cx={0} cy={0} r={44} fill="url(#orbHaloV9)" />
                <circle cx={0} cy={0} r={14} fill="#FDE047" opacity={0.92} />
                <circle cx={0} cy={0} r={7.5} fill="#FFFFFF" />
                {/* 4-Point Star Flare rotating gently */}
                <path
                  d="M 0 -24 L 3.5 -3.5 L 24 0 L 3.5 3.5 L 0 24 L -3.5 3.5 L -24 0 L -3.5 -3.5 Z"
                  fill="#FFFFFF"
                  opacity={0.9}
                  transform={`rotate(${((t * 70) % 360).toFixed(1)})`}
                />
              </g>
            )}
          </svg>

          {/* All 14 Decision Nodes across Origin + 4 Branching Tiers */}
          {BRANCH_NODES.map((nd) => {
            const arriveT = TIER_TIMES[Math.min(TIER_TIMES.length - 1, nd.tier)];
            const reveal = easeOutExpo(seg(lt, arriveT - 0.35, arriveT + 0.12));
            if (reveal <= 0.01) return null;

            const isLit = Boolean(nd.isTrue && lt >= arriveT - 0.06);
            const litSweep = isLit ? seg(lt, arriveT - 0.06, arriveT + 0.42) : 0;

            // Dead-end / non-true nodes draw an animated cross (`✕`) and fade!
            const hasChildren = BRANCH_NODES.some((c) => c.parentId === nd.id);
            const isDeadEnd = !nd.isTrue && !hasChildren;
            const crossProg = isDeadEnd ? seg(lt, arriveT + 0.08, arriveT + 0.46) : 0;
            const fadeOutK = !nd.isTrue ? easeOutCubic(seg(lt, arriveT + 0.28, arriveT + 0.85)) : 0;
            const nodeOpacity = reveal * lerp(1.0, 0.28, fadeOutK);

            const localX = nd.x - 5760;
            const localY = nd.y;
            const isFinalTrue = nd.id === 'T4A';
            const cardW = isFinalTrue ? 248 : 212;

            return (
              <div
                key={nd.id}
                style={{
                  position: 'absolute',
                  left: localX,
                  top: localY,
                  width: cardW,
                  transform: `translate(-50%, -50%) scale(${(lerp(0.82, 1.0, reveal) + (isLit ? 0.05 : 0)).toFixed(3)})`,
                  opacity: nodeOpacity,
                  zIndex: isLit ? 20 : 10,
                }}
              >
                <SweepHighlightRow
                  sweepProgress={litSweep}
                  gradient={isFinalTrue ? LIGHT_UI.sunGrad : LIGHT_UI.accentGrad}
                  padding={isFinalTrue ? '14px 18px' : '11px 15px'}
                  activeBorderColor={isFinalTrue ? '#D4920A' : '#0D56A6'}
                  style={{
                    boxShadow: isLit
                      ? isFinalTrue
                        ? '0 0 38px rgba(245, 184, 29, 0.65), 0 14px 32px rgba(15, 37, 68, 0.18)'
                        : '0 0 28px rgba(40, 148, 236, 0.48), 0 12px 26px rgba(15, 37, 68, 0.14)'
                      : '0 6px 16px rgba(15, 37, 68, 0.08)',
                  }}
                >
                  {(swept) => (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 11 }}>
                      <div
                        style={{
                          width: 38,
                          height: 38,
                          borderRadius: '50%',
                          background: swept
                            ? isFinalTrue
                              ? 'rgba(43, 27, 2, 0.18)'
                              : 'rgba(255, 255, 255, 0.22)'
                            : LIGHT_UI.surfaceTint,
                          border: `1.5px solid ${swept ? 'rgba(255,255,255,0.7)' : LIGHT_UI.border}`,
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexShrink: 0,
                        }}
                      >
                        <TreeNodeIcon kind={nd.icon} lit={swept && !isFinalTrue} />
                      </div>
                      <div style={{ minWidth: 0 }}>
                        <div
                          style={{
                            fontFamily: UI_FONT_MONO,
                            fontSize: 10.5,
                            fontWeight: 700,
                            letterSpacing: '0.16em',
                            color: swept ? (isFinalTrue ? '#523404' : '#FDE047') : LIGHT_UI.accent,
                          }}
                        >
                          {nd.sub}
                        </div>
                        <div
                          style={{
                            fontFamily: UI_FONT_SANS,
                            fontSize: isFinalTrue ? 18 : 16,
                            fontWeight: 700,
                            color: swept ? (isFinalTrue ? '#2B1B02' : '#FFFFFF') : LIGHT_UI.ink,
                            whiteSpace: 'nowrap',
                          }}
                        >
                          {nd.label}
                        </div>
                      </div>
                    </div>
                  )}
                </SweepHighlightRow>

                {/* Animated Rose-Crimson Cross (`✕`) over Dead-End Branches! */}
                {isDeadEnd && crossProg > 0.01 && (
                  <svg
                    width={54}
                    height={54}
                    viewBox="0 0 54 54"
                    style={{
                      position: 'absolute',
                      right: -18,
                      top: -18,
                      overflow: 'visible',
                    }}
                  >
                    <circle cx={27} cy={27} r={18} fill="rgba(255, 245, 246, 0.94)" stroke={LIGHT_UI.reject} strokeWidth={2.5} />
                    <line
                      x1={18}
                      y1={18}
                      x2={lerp(18, 36, easeOutCubic(seg(crossProg, 0, 0.5)))}
                      y2={lerp(18, 36, easeOutCubic(seg(crossProg, 0, 0.5)))}
                      stroke={LIGHT_UI.reject}
                      strokeWidth={3.8}
                      strokeLinecap="round"
                    />
                    {crossProg > 0.45 && (
                      <line
                        x1={36}
                        y1={18}
                        x2={lerp(36, 18, easeOutCubic(seg(crossProg, 0.45, 1.0)))}
                        y2={lerp(18, 36, easeOutCubic(seg(crossProg, 0.45, 1.0)))}
                        stroke={LIGHT_UI.reject}
                        strokeWidth={3.8}
                        strokeLinecap="round"
                      />
                    )}
                  </svg>
                )}
              </div>
            );
          })}

          <LightSlantedStamp
            label="TRUE ROUTE LOCKED ✓"
            sublabel="4/4 BRANCHES VERIFIED"
            progress={s4TrueStamp}
            tone="sunflower"
            x={1520}
            y={255}
            angleDeg={-8}
          />
        </div>
      </div>

      {/* ===================================================================== */}
      {/* VIEWPORT-PINNED UNIFIED LIGHT LYRIC LOWER-THIRD (`L06` & `L07`!)      */}
      {/* ===================================================================== */}
      {activePinnedLine && pinnedAlpha > 0.02 && (
        <div
          style={{
            position: 'absolute',
            left: 112,
            right: 112,
            bottom: 42,
            padding: '15px 30px',
            background: LIGHT_UI.surface,
            border: `1.5px solid ${LIGHT_UI.borderStrong}`,
            borderLeft: `6px solid ${showPinnedL07 ? LIGHT_UI.sunBright : LIGHT_UI.accent}`,
            boxShadow: LIGHT_UI.shadow,
            opacity: clamp01(pinnedAlpha),
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            zIndex: 88,
          }}
        >
          <div>
            <div style={{ fontFamily: UI_FONT_SERIF, fontSize: 34, fontWeight: 700, letterSpacing: '0.14em', color: LIGHT_UI.ink }}>
              {activePinnedLine.words.map((wd, idx) => {
                const lit = t >= wd.s - 0.12;
                return (
                  <span
                    key={idx}
                    style={{
                      color: lit ? (wd.highlight ? LIGHT_UI.accent : LIGHT_UI.ink) : LIGHT_UI.inkFaint,
                    }}
                  >
                    {wd.w}
                  </span>
                );
              })}
            </div>
            <div style={{ fontFamily: UI_FONT_SANS, fontSize: 18, letterSpacing: '0.18em', color: LIGHT_UI.inkSoft, marginTop: 4 }}>
              {activePinnedLine.cn}
            </div>
          </div>
          <div style={{ textAlign: 'right', fontFamily: UI_FONT_MONO, fontSize: 12.5, fontWeight: 700, letterSpacing: '0.2em', color: LIGHT_UI.accent }}>
            {showPinnedL07 ? `ROUTE_BRANCH // TIER 0${Math.min(4, Math.max(1, orbActiveSeg + 1))}` : 'GALGAME // SCENE SYNC'}
          </div>
        </div>
      )}
    </AbsoluteFill>
  );
};
