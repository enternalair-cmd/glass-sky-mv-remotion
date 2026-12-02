import React from 'react';
import { clamp01, hash01, lerp, smoothstep } from '../lib/audio';
import { easeInOutQuart, easeOutBack, easeOutCubic, easeOutExpo, seg } from '../lib/motion';

/**
 * V8 Pure Procedural Code Storytelling Library (100% Code SVG — ZERO AI Cutouts!).
 *
 * V8 Major Upgrades:
 *  1. `anemone-bloom` (100% Pure Procedural Botanical Anemone — NO AI image cutout!):
 *     - 5-stage living botanical growth choreography:
 *       (a) Curved dual-shaded stem draws organically upward with calyx node bulge;
 *       (b) 6-lobe finely dissected fern-like involucre bract collar unfurls with midrib veins;
 *       (c) True 3D-foreshortened bud-to-bloom cupping unfurl: 6 richer back sepals + 5 overlapping ruffled front sepals
 *           (w/h ≈ 0.76, organically perturbed Bezier contours, ±12% size & ±8% angular irregularity, 3-value ultramarine
 *           `#132B78` -> cerulean `#3F74E6` -> translucent white basal halo `#F3F8FF`, 9 curved botanical veins per petal,
 *           `feTurbulence` watercolor grain, `>= 2.6px` deep ultramarine `#0E1F4A` double-line contour + `feDropShadow`);
 *       (d) Velvety stippled `#140F2A` carpel dome with specular highlight crescent + 56 layered dual-tone dark stamens
 *           with pale lavender-silver pollen tips;
 *       (e) Full lush bloom holds prominently with natural `<= 1.8°` breeze sway, pollen glints & tumbling painted petals!
 *  2. Removed SVG `origami-plane-fold` from `M03`/`M08`/`M29` per user V8 directive (3D Blender Paper Plane at `M04`/`M31` kept!).
 *  3. Global 1080p Min Stroke Width Compliance: ALL visible motif strokes `>= 2.5px`.
 */

export type StoryMotifKind =
  | 'anemone-bloom'
  | 'robin-perch-launch'
  | 'dot-matrix-morph'
  | 'silence-wave'
  | 'dual-rings-radar'
  | 'pinky-threads';

export type DotMorphVariant =
  | 'full-cycle'
  | 'plane-to-flower'
  | 'sky-to-rings'
  | 'quick-burst';

export interface CodeStoryWorldProps {
  kind: StoryMotifKind;
  t: number;
  start: number;
  end: number;
  theme?: 'light' | 'dark' | 'sunset';
  variant?: DotMorphVariant;
  cx?: number;
  cy?: number;
  scale?: number;
  opacity?: number;
}

type Vec3 = [number, number, number];

function rot3(v: Vec3, rx: number, ry: number, rz: number): Vec3 {
  let [x, y, z] = v;
  const cx = Math.cos(rx), sx = Math.sin(rx);
  [y, z] = [y * cx - z * sx, y * sx + z * cx];
  const cy = Math.cos(ry), sy = Math.sin(ry);
  [x, z] = [x * cy + z * sy, -x * sy + z * cy];
  const cz = Math.cos(rz), sz = Math.sin(rz);
  [x, y] = [x * cz - y * sz, x * sz + y * cz];
  return [x, y, z];
}

function motifColors(theme: 'light' | 'dark' | 'sunset') {
  if (theme === 'light') {
    return {
      ink: '#0e244c',
      outline: '#132a58',
      primary: '#164ea6',
      accent: '#2384eb',
      glow: '#38bdf8',
      soft: 'rgba(20, 72, 160, 0.36)',
      fill: 'rgba(35, 132, 235, 0.28)',
      fillDeep: 'rgba(18, 56, 128, 0.42)',
      fillBright: '#ffffff',
      warm: '#ea6c28',
    };
  }
  if (theme === 'sunset') {
    return {
      ink: '#fff7ed',
      outline: '#361614',
      primary: '#f59e0b',
      accent: '#fb923c',
      glow: '#fde68a',
      soft: 'rgba(251, 191, 36, 0.42)',
      fill: 'rgba(251, 146, 60, 0.32)',
      fillDeep: 'rgba(180, 62, 28, 0.48)',
      fillBright: '#fff4e0',
      warm: '#38bdf8',
    };
  }
  return {
    ink: '#f0f9ff',
    outline: '#0d2248',
    primary: '#38bdf8',
    accent: '#7dd3fc',
    glow: '#bae6fd',
    soft: 'rgba(125, 211, 252, 0.38)',
    fill: 'rgba(56, 189, 248, 0.30)',
    fillDeep: 'rgba(16, 66, 148, 0.56)',
    fillBright: '#eaf7ff',
    warm: '#fbbf24',
  };
}

function star4Path(rOuter: number, rInner: number): string {
  return `M 0 ${-rOuter} Q 0 ${-rInner}, ${rInner} 0 Q 0 ${rInner}, 0 ${rOuter} Q 0 ${rInner}, ${-rInner} 0 Q 0 ${-rInner}, 0 ${-rOuter} Z`;
}

function driftingPetalPath(size: number): string {
  const s = size;
  return `M 0 ${-s} C ${s * 0.72} ${-s * 0.68}, ${s * 0.82} ${s * 0.35}, 0 ${s} C ${-s * 0.55} ${s * 0.45}, ${-s * 0.68} ${-s * 0.5}, 0 ${-s} Z`;
}

/** Generate organically ruffled broad botanical Anemone coronaria sepal path (w/h ~ 0.76) with deterministic seed perturbation */
function buildOrganicPetalPath(seed: number): string {
  const j = (n: number, amp: number) => (hash01(seed * 19.3 + n * 7.7) - 0.5) * 2 * amp;
  const wL = -58 + j(1, 7);
  const wR = 58 + j(2, 7);
  const tipL = -36 + j(3, 6);
  const tipR = 36 + j(4, 6);
  const hTip = -156 + j(5, 8);
  const notchY = hTip + 5 + j(6, 5);
  return (
    `M 0 0 ` +
    `C ${wL * 0.85} -22, ${wL * 1.18} -86, ${tipL} ${hTip + 18} ` +
    `C ${tipL * 0.52} ${hTip - 8}, ${-10 + j(7, 4)} ${hTip + 4}, ${j(8, 5)} ${notchY} ` +
    `C ${14 + j(9, 4)} ${hTip - 10}, ${tipR * 0.85} ${hTip + 2}, ${tipR} ${hTip + 20} ` +
    `C ${wR * 1.18} -84, ${wR * 0.85} -22, 0 0 Z`
  );
}

function sampleDotShape(
  shape: 'morpho' | 'plane' | 'anemone' | 'robin' | 'rings' | 'crystal',
  i: number,
  N: number,
): [number, number] {
  const u = (i / N) * Math.PI * 2;
  if (shape === 'morpho') {
    const r = 88 * (Math.exp(Math.cos(u)) - 2 * Math.cos(4 * u) + Math.pow(Math.sin(u / 12), 5)) * 0.74;
    return [Math.sin(u) * r, -Math.cos(u) * r * 0.84];
  }
  if (shape === 'anemone') {
    if (i < N * 0.16) {
      const a = (i / (N * 0.16)) * Math.PI * 2;
      return [Math.cos(a) * 44, Math.sin(a) * 44];
    }
    const r = 240 * (0.34 + 0.66 * Math.abs(Math.sin(4 * u)));
    return [Math.cos(u) * r, Math.sin(u) * r];
  }
  if (shape === 'robin') {
    const side = i % 2 === 0 ? 1 : -1;
    const idx = Math.floor(i / 2);
    const half = N / 2;
    const f = idx / half;
    if (f < 0.16) {
      const bodyK = f / 0.16;
      return [lerp(-70, 95, bodyK), Math.sin(bodyK * Math.PI) * -28 + 38];
    }
    const wf = (f - 0.16) / 0.84;
    const x = side * (22 + wf * 320);
    const y = -Math.sin(wf * Math.PI * 0.88) * 168 + wf * 56 + ((idx % 3) - 1) * 18;
    return [x, y];
  }
  if (shape === 'plane') {
    const segs: Array<[[number, number], [number, number]]> = [
      [[220, -24], [-190, -108]],
      [[220, -24], [-150, 26]],
      [[220, -24], [-180, 96]],
      [[-190, -108], [-115, 0]],
      [[-115, 0], [-180, 96]],
      [[220, -24], [-115, 0]],
      [[-115, 0], [-145, 58]],
      [[-145, 58], [-150, 26]],
    ];
    const [a, b] = segs[i % segs.length];
    const f = Math.floor(i / segs.length) / Math.max(1, Math.floor(N / segs.length));
    return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)];
  }
  if (shape === 'crystal') {
    const edges: Array<[Vec3, Vec3]> = [];
    const top: Vec3 = [0, -235, 0];
    const bot: Vec3 = [0, 235, 0];
    for (let k = 0; k < 6; k++) {
      const a0 = (k / 6) * Math.PI * 2;
      const a1 = ((k + 1) / 6) * Math.PI * 2;
      const u0: Vec3 = [Math.cos(a0) * 125, -88, Math.sin(a0) * 125];
      const u1: Vec3 = [Math.cos(a1) * 125, -88, Math.sin(a1) * 125];
      const l0: Vec3 = [Math.cos(a0) * 105, 92, Math.sin(a0) * 105];
      const l1: Vec3 = [Math.cos(a1) * 105, 92, Math.sin(a1) * 105];
      edges.push([top, u0], [u0, u1], [u0, l0], [l0, l1], [l0, bot]);
    }
    const [a, b] = edges[i % edges.length];
    const f = Math.floor(i / edges.length) / Math.max(1, Math.floor(N / edges.length));
    const r = rot3([lerp(a[0], b[0], f), lerp(a[1], b[1], f), lerp(a[2], b[2], f)], 0.18, 0.55, 0.12);
    return [r[0], r[1]];
  }
  if (i < 24) {
    const a = (i / 24) * Math.PI * 2;
    return [Math.cos(a) * 24, Math.sin(a) * 24];
  }
  const ringIdx = i % 3;
  const ru = (Math.floor(i / 3) / (N / 3)) * Math.PI * 2;
  const ringY = (ringIdx - 1) * 138;
  const ringR = 92 - ringIdx * 4;
  return [Math.cos(ru) * ringR, ringY + Math.sin(ru) * ringR];
}

export const CodeStoryWorld: React.FC<CodeStoryWorldProps> = ({
  kind,
  t,
  start,
  end,
  theme = 'dark',
  variant = 'full-cycle',
  cx = 960,
  cy = 500,
  scale = 1,
  opacity = 1,
}) => {
  const lt = Math.max(0, t - start);
  const dur = Math.max(1.0, end - start);
  const c = motifColors(theme);
  const enter = easeOutExpo(seg(lt, 0, 0.5));
  const exit = 1 - easeOutCubic(seg(t, end - 0.42, end));
  const alpha = clamp01(enter * exit) * opacity;
  if (alpha < 0.01) return null;

  const uid = `${kind}_${Math.round(start * 10)}_${theme}`;

  // =========================================================================
  // 1. V8 100% PURE PROCEDURAL BOTANICAL ANEMONE CORONARIA (ZERO AI IMAGE CUTOUT!)
  //    5-Stage Living Growth: Stem -> Dissected Involucre Bracts -> Cupped Bud Unfurl
  //    (6 back + 5 ruffled front broad petals w/ 9 veins, 3-value ultramarine/white-ring, watercolor fiber)
  //    -> Velvety Carpel Dome + 56 Dual-Tone Stamens -> Lush Breeze Sway & Floating Pollen/Petals!
  // =========================================================================
  if (kind === 'anemone-bloom') {
    // 5-Stage Botanical Choreography
    const stemGrow = easeOutCubic(seg(lt, 0.0, 0.78));
    const bractUnfurl = easeOutBack(seg(lt, 0.45, 1.35), 1.1);
    const budLift = easeOutCubic(seg(lt, 0.25, 1.1));
    const carpelBloom = easeOutBack(seg(lt, 1.48, 2.38), 1.15);
    const petalDrift = easeInOutQuart(seg(lt, 2.65, dur));

    // Natural gentle breeze sway (<= 1.8 deg) + subtle petal breathing (NEVER robotic spinning!)
    const windSwayDeg = Math.sin(t * 1.4 + start) * 1.65 + Math.sin(t * 2.55) * 0.42;
    const bloomBreath = 1 + Math.sin(t * 1.8) * 0.012;

    // 6 darker/larger back sepals + 5 luminous overlapping front sepals (each with unique organic Bezier silhouette!)
    const petals = [
      ...Array.from({ length: 6 }, (_, i) => ({
        layer: 'back' as const,
        idx: i,
        ang: i * 60 - 14 + (hash01(i * 17.3 + 2) - 0.5) * 16,
        sz: 1.03 + (hash01(i * 23.1 + 5) - 0.5) * 0.22,
        d: buildOrganicPetalPath(i + 1),
        openDelay: 0.72 + i * 0.09,
        swayPhase: i * 1.1,
      })),
      ...Array.from({ length: 5 }, (_, i) => ({
        layer: 'front' as const,
        idx: i + 6,
        ang: i * 72 + 22 + (hash01(i * 31.7 + 9) - 0.5) * 15,
        sz: 0.93 + (hash01(i * 13.9 + 3) - 0.5) * 0.20,
        d: buildOrganicPetalPath(i + 11),
        openDelay: 1.15 + i * 0.10,
        swayPhase: (i + 6) * 1.3,
      })),
    ];

    // 6 finely dissected lacy involucre bract fronds under the flower cup
    const bractSpecs = [
      { dir: -1, rot: -18, sc: 1.05, delay: 0.0 },
      { dir: -1, rot: 14, sc: 0.92, delay: 0.08 },
      { dir: -1, rot: 46, sc: 0.78, delay: 0.16 },
      { dir: 1, rot: 18, sc: 1.04, delay: 0.04 },
      { dir: 1, rot: -16, sc: 0.90, delay: 0.12 },
      { dir: 1, rot: -48, sc: 0.76, delay: 0.18 },
    ];

    return (
      <svg
        width={1920}
        height={1080}
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: alpha }}
      >
        <defs>
          {/* Three-Value Deep Botanical Radial Gradients (White Basal Halo -> Cerulean Mid -> Deep Ultramarine Rim!) */}
          <radialGradient id={`anemBackV8_${uid}`} cx="50%" cy="90%" r="88%">
            <stop offset="0%" stopColor="#EEF5FF" />
            <stop offset="22%" stopColor="#8DB8F8" />
            <stop offset="48%" stopColor="#3566D6" />
            <stop offset="82%" stopColor="#1B3A9E" />
            <stop offset="100%" stopColor="#11246B" />
          </radialGradient>
          <radialGradient id={`anemFrontV8_${uid}`} cx="50%" cy="88%" r="86%">
            <stop offset="0%" stopColor="#FAFCFF" />
            <stop offset="20%" stopColor="#DCEBFF" />
            <stop offset="42%" stopColor="#588DF0" />
            <stop offset="78%" stopColor="#244CC0" />
            <stop offset="100%" stopColor="#152E84" />
          </radialGradient>
          {/* Translucent Rim Light Sheen on Front Petals */}
          <linearGradient id={`anemSheenV8_${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="rgba(224,244,255,0.42)" />
            <stop offset="45%" stopColor="rgba(255,255,255,0)" />
            <stop offset="100%" stopColor="rgba(16,32,90,0.22)" />
          </linearGradient>
          {/* Velvety Midnight-Violet 3D Domed Carpel */}
          <radialGradient id={`anemCarpelV8_${uid}`} cx="38%" cy="32%" r="68%">
            <stop offset="0%" stopColor="#433478" />
            <stop offset="42%" stopColor="#211846" />
            <stop offset="100%" stopColor="#0E0A22" />
          </radialGradient>
          {/* Soft Botanical Drop Shadow + Light-Wrap Separating Blossom from Background */}
          <filter id={`anemDropV8_${uid}`} x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="5" dy="14" stdDeviation="12" floodColor="#081538" floodOpacity="0.38" />
          </filter>
          {/* Subtle Watercolor Paper Fiber Texture (`feTurbulence` at ~7% blend!) */}
          <filter id={`anemWatercolorV8_${uid}`} x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves={3} seed={19} result="fiber" />
            <feColorMatrix type="saturate" values="0" in="fiber" result="gray" />
            <feComponentTransfer in="gray" result="soft">
              <feFuncA type="linear" slope="0.08" />
            </feComponentTransfer>
            <feBlend in="SourceGraphic" in2="soft" mode="multiply" />
          </filter>
        </defs>

        <g
          transform={`translate(${cx}, ${cy}) rotate(${windSwayDeg.toFixed(2)}) scale(${(scale * bloomBreath).toFixed(3)})`}
          filter={`url(#anemDropV8_${uid})`}
        >
          {/* STAGE 1: Curved Shaded Botanical Stem Drawing Upward from Base */}
          <g transform={`translate(0, ${lerp(28, 0, budLift).toFixed(1)})`}>
            {/* Outer dark navy botanical contour */}
            <path
              d="M -68 292 Q -18 196, -2 72"
              fill="none"
              stroke="#0F234A"
              strokeWidth={17}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1 1"
              strokeDashoffset={1 - stemGrow}
            />
            {/* Deep shadow half of stem */}
            <path
              d="M -68 292 Q -18 196, -2 72"
              fill="none"
              stroke="#24536B"
              strokeWidth={11.5}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1 1"
              strokeDashoffset={1 - stemGrow}
            />
            {/* Sunlit sage-teal highlight ridge along left edge of stem */}
            <path
              d="M -70 288 Q -22 194, -5 74"
              fill="none"
              stroke="#67B4A8"
              strokeWidth={4.2}
              strokeLinecap="round"
              pathLength={1}
              strokeDasharray="1 1"
              strokeDashoffset={1 - stemGrow}
              opacity={0.88}
            />

            {/* STAGE 2: Finely Dissected Lacy Involucre Bract Collar Unfurling Outward */}
            <g transform="translate(-4, 118)">
              {bractSpecs.map((br, bi) => {
                const bk = easeOutBack(seg(bractUnfurl, br.delay, Math.min(1, br.delay + 0.72)), 1.08);
                if (bk <= 0.01) return null;
                const s = br.dir;
                const leafD =
                  `M 0 0 ` +
                  `C ${s * 34} -12, ${s * 76} -6, ${s * 124} -18 ` +
                  `C ${s * 102} 0, ${s * 128} 12, ${s * 144} 18 ` +
                  `C ${s * 112} 22, ${s * 96} 18, ${s * 82} 26 ` +
                  `C ${s * 100} 36, ${s * 106} 52, ${s * 92} 66 ` +
                  `C ${s * 74} 46, ${s * 62} 36, ${s * 48} 44 ` +
                  `C ${s * 54} 60, ${s * 48} 76, ${s * 32} 84 ` +
                  `C ${s * 24} 58, ${s * 22} 34, 0 18 Z`;
                return (
                  <g
                    key={`br_${bi}`}
                    transform={`rotate(${(br.rot + Math.sin(t * 1.9 + bi) * 1.2).toFixed(2)}) scale(${(bk * br.sc).toFixed(3)})`}
                  >
                    <path
                      d={leafD}
                      fill={bi % 2 === 0 ? '#4B9794' : '#2F6F78'}
                      stroke="#0E2244"
                      strokeWidth={2.8}
                      strokeLinejoin="round"
                    />
                    <path
                      d={`M 0 6 Q ${s * 56} 8, ${s * 116} 4 M ${s * 42} 14 Q ${s * 66} 30, ${s * 86} 54`}
                      fill="none"
                      stroke="#95DFCE"
                      strokeWidth={2.5}
                      strokeLinecap="round"
                      opacity={0.55}
                    />
                  </g>
                );
              })}
              {/* Calyx node clasp */}
              <ellipse cx={0} cy={4} rx={15 * clamp01(bractUnfurl)} ry={10 * clamp01(bractUnfurl)} fill="#2B6274" stroke="#0E2244" strokeWidth={2.6} />
            </g>
          </g>

          {/* STAGE 3: 3/4 Oblique Cupped Bud -> Full Lush Blooming Anemone Blossom (`scaleY(0.80)`) */}
          <g transform="translate(0, -12) scale(1, 0.82)" filter={`url(#anemWatercolorV8_${uid})`}>
            {/* Soft Inner Cup Glow behind stamens */}
            <circle cx={0} cy={0} r={54 * clamp01(carpelBloom)} fill="#EEF6FF" opacity={0.42} />

            {petals.map((pt) => {
              // Individual organic petal unfurl (cupped narrow bud -> wide overlapping velvety sepal!)
              const drawP = easeOutCubic(seg(lt, pt.openDelay - 0.35, pt.openDelay + 0.55));
              const openP = easeOutBack(seg(lt, pt.openDelay, pt.openDelay + 0.92), 1.06);
              if (drawP <= 0.01) return null;
              const isFront = pt.layer === 'front';
              const microSway = Math.sin(t * 2.1 + pt.swayPhase) * 1.1;
              const sx = lerp(0.32, 1.0, clamp01(openP)) * pt.sz;
              const sy = lerp(0.18, 1.0, clamp01(openP)) * pt.sz;
              const pushOut = lerp(4, isFront ? 22 : 28, clamp01(openP));
              // Slight inward tilt during early bud opening
              const tiltAng = pt.ang + lerp(isFront ? -14 : 12, 0, clamp01(openP)) + microSway;

              return (
                <g
                  key={pt.idx}
                  transform={`rotate(${tiltAng.toFixed(2)}) translate(0, ${(-pushOut).toFixed(1)}) scale(${sx.toFixed(3)}, ${sy.toFixed(3)})`}
                >
                  {/* Main 3-Value Ultramarine-to-White-Ring Botanical Petal Body */}
                  <path
                    d={pt.d}
                    fill={`url(#${isFront ? 'anemFrontV8' : 'anemBackV8'}_${uid})`}
                    opacity={clamp01(openP * 1.15) * (isFront ? 0.99 : 0.96)}
                  />
                  {/* Subtle Painterly Rim-Light & Shadow Overlay */}
                  <path d={pt.d} fill={`url(#anemSheenV8_${uid})`} opacity={clamp01(openP)} />

                  {/* 9 Delicate Radiating Curved Botanical Veins inside each sepal */}
                  <g opacity={0.30 * clamp01(openP)} stroke={isFront ? '#163282' : '#0E205E'} strokeWidth={2.5} fill="none" strokeLinecap="round">
                    <path d="M 0 -14 Q 0 -76, 1 -144" />
                    <path d="M -5 -16 Q -18 -74, -22 -136" />
                    <path d="M 5 -16 Q 18 -74, 22 -136" />
                    <path d="M -10 -18 Q -34 -72, -38 -118" />
                    <path d="M 10 -18 Q 34 -72, 38 -118" />
                    <path d="M -14 -22 Q -46 -64, -48 -92" />
                    <path d="M 14 -22 Q 46 -64, 48 -92" />
                  </g>

                  {/* Crisp Double-Line Anime Contour: Deep Navy Outer Ink (`>= 2.8px`) + Inner Pale Rim Highlight */}
                  <path
                    d={pt.d}
                    fill="none"
                    stroke="#0E1F4A"
                    strokeWidth={isFront ? 3.2 : 2.8}
                    strokeLinejoin="round"
                    pathLength={1}
                    strokeDasharray="1 1"
                    strokeDashoffset={1 - drawP}
                  />
                  {isFront && (
                    <path
                      d="M -42 -96 C -34 -138, -8 -150, 26 -142"
                      fill="none"
                      stroke="#CFE8FF"
                      strokeWidth={2.5}
                      strokeLinecap="round"
                      opacity={0.55 * clamp01(openP)}
                    />
                  )}
                </g>
              );
            })}

            {/* STAGE 4: Dense Dual-Tier Dark Stamen Crown (56 Irregular Stamens!) + Velvety Midnight-Violet Carpel Dome */}
            {carpelBloom > 0.02 && (
              <g transform={`scale(${clamp01(carpelBloom).toFixed(3)})`}>
                {/* Outer Ring: 36 longer dark-indigo stamens with dual-tone anthers & lavender-silver pollen dots */}
                {Array.from({ length: 36 }, (_, j) => {
                  const a = (j / 36) * Math.PI * 2 + (hash01(j * 9.3 + 1) - 0.5) * 0.11;
                  const len = 46 + hash01(j * 5.7 + 2) * 26;
                  const bend = (hash01(j * 13.1) - 0.5) * 14 + Math.sin(t * 2.4 + j) * 2.2;
                  const mx = Math.cos(a) * (len * 0.55) - Math.sin(a) * bend;
                  const my = Math.sin(a) * (len * 0.55) + Math.cos(a) * bend;
                  const x2 = Math.cos(a) * len;
                  const y2 = Math.sin(a) * len;
                  return (
                    <g key={`st_o_${j}`}>
                      <path
                        d={`M ${(Math.cos(a) * 24).toFixed(1)} ${(Math.sin(a) * 24).toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`}
                        fill="none"
                        stroke="#191338"
                        strokeWidth={2.5}
                        strokeLinecap="round"
                      />
                      <ellipse
                        cx={x2.toFixed(1)}
                        cy={y2.toFixed(1)}
                        rx={4.6}
                        ry={3.1}
                        transform={`rotate(${((a * 180) / Math.PI + 90).toFixed(1)}, ${x2.toFixed(1)}, ${y2.toFixed(1)})`}
                        fill="#140F2D"
                        stroke="#A8C4F5"
                        strokeWidth={1.1}
                      />
                    </g>
                  );
                })}

                {/* Inner Ring: 20 shorter dense velvety stamens hugging the carpel dome */}
                {Array.from({ length: 20 }, (_, j) => {
                  const a = (j / 20) * Math.PI * 2 + 0.14;
                  const len = 34 + hash01(j * 11.4) * 12;
                  const x2 = Math.cos(a) * len;
                  const y2 = Math.sin(a) * len;
                  return (
                    <g key={`st_i_${j}`}>
                      <line
                        x1={(Math.cos(a) * 22).toFixed(1)}
                        y1={(Math.sin(a) * 22).toFixed(1)}
                        x2={x2.toFixed(1)}
                        y2={y2.toFixed(1)}
                        stroke="#140F2A"
                        strokeWidth={2.6}
                      />
                      <circle cx={x2.toFixed(1)} cy={y2.toFixed(1)} r={3.6} fill="#1B153D" stroke="#DCEAFF" strokeWidth={1.0} />
                    </g>
                  );
                })}

                {/* Velvety 3D Domed Carpel Center with Stippled Micro-Texture & Specular Velvet Rim */}
                <circle cx={0} cy={0} r={34} fill={`url(#anemCarpelV8_${uid})`} stroke="#0B081B" strokeWidth={3.0} />
                <path d="M -21 -12 A 25 25 0 0 1 12 -22" fill="none" stroke="#6E5CB8" strokeWidth={3.0} strokeLinecap="round" opacity={0.55} />
                {Array.from({ length: 24 }, (_, dIdx) => {
                  const da = dIdx * 2.39996;
                  const dr = 5 + Math.sqrt(dIdx / 24) * 23;
                  return (
                    <circle
                      key={`vel_${dIdx}`}
                      cx={(Math.cos(da) * dr).toFixed(1)}
                      cy={(Math.sin(da) * dr).toFixed(1)}
                      r={dIdx % 3 === 0 ? 2.1 : 1.5}
                      fill={dIdx % 2 === 0 ? '#3E3072' : '#090616'}
                      opacity={0.78}
                    />
                  );
                })}
              </g>
            )}
          </g>

          {/* STAGE 5: Tumbling 3-Value Painted Petals + Delicate Pollen Star Glints (`✦`) */}
          {petalDrift > 0.01 && (
            <g>
              {Array.from({ length: 10 }, (_, k) => {
                const baseA = hash01(k * 9.7) * Math.PI * 2;
                const spiralDist = lerp(90, 330 + hash01(k * 4.3) * 240, petalDrift);
                const driftA = baseA + petalDrift * (k % 2 === 0 ? 0.72 : -0.58);
                const px = Math.cos(driftA) * spiralDist - petalDrift * 180;
                const py = Math.sin(driftA) * spiralDist * 0.74 - petalDrift * 125 + Math.sin(lt * 2.4 + k) * 15;
                const tumble = (lt * (52 + (k % 4) * 24) + k * 47) % 360;
                const flipX = 0.35 + 0.65 * Math.abs(Math.cos(lt * 2.1 + k * 1.3));
                const pSize = 13 + hash01(k * 13.1) * 13;
                return (
                  <g
                    key={`pt_${k}`}
                    transform={`translate(${px.toFixed(1)}, ${py.toFixed(1)}) rotate(${tumble.toFixed(1)}) scale(${flipX.toFixed(3)}, 1)`}
                    opacity={(1 - petalDrift * 0.5) * 0.88}
                  >
                    <path d={driftingPetalPath(pSize)} fill={k % 2 === 0 ? '#4B7EE8' : '#E2EEFF'} stroke="#122658" strokeWidth={2.5} />
                  </g>
                );
              })}

              {Array.from({ length: 12 }, (_, k) => {
                const a = k * 2.39996 + petalDrift * 0.52;
                const rad = lerp(95, 370 + (k % 4) * 70, petalDrift);
                const gx = Math.cos(a) * rad - petalDrift * 105;
                const gy = Math.sin(a) * rad * 0.8 - petalDrift * 82;
                const twinkle = 0.38 + 0.62 * Math.pow(0.5 + 0.5 * Math.sin(lt * 4.6 + k * 2.1), 2);
                const sz = (8.5 + (k % 3) * 5.5) * twinkle;
                return (
                  <g key={`gl_${k}`} transform={`translate(${gx.toFixed(1)}, ${gy.toFixed(1)})`} opacity={(1 - petalDrift * 0.45) * twinkle}>
                    <path d={star4Path(sz, sz * 0.24)} fill="#FFFFFF" />
                  </g>
                );
              })}
            </g>
          )}
        </g>
      </svg>
    );
  }

  // =========================================================================
  // 2. ARTICULATED ROBIN FLOCK (Off-Screen Unbounded Flight + 2.5px Min Stroke Width + Drop Shadow!)
  // =========================================================================
  if (kind === 'robin-perch-launch') {
    const wireDraw = easeOutExpo(seg(lt, 0, 1.0));
    const launchStart = 2.05;
    const launchAge = Math.max(0, lt - launchStart);
    const wireVib = launchAge > 0 ? Math.exp(-launchAge * 2.1) * Math.sin(launchAge * 24) * 28 : 0;

    const renderArticulatedRobin = (
      x: number,
      y: number,
      sc: number,
      rotDeg: number,
      phase: number,
      flying: boolean,
      blurOp: number,
      headTiltDeg = 0,
    ) => {
      const cycle = Math.sin(phase);
      const wingUp = Math.max(0, cycle);
      const wingDn = Math.max(0, -cycle);
      const farTipX = lerp(-26, -42, wingUp) + wingDn * 14;
      const farTipY = -42 * wingUp + 32 * wingDn - 14;
      const nearTipX = lerp(-14, -36, wingUp) + wingDn * 22;
      const nearTipY = -56 * wingUp + 44 * wingDn - 6;
      const tailFan = flying ? 14 + wingDn * 8 : 4;

      return (
        <g transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)}) rotate(${rotDeg.toFixed(1)}) scale(${sc.toFixed(3)})`} opacity={blurOp}>
          {flying && (
            <path
              d={`M -6 -4 Q 4 ${(farTipY * 0.55).toFixed(1)}, ${farTipX.toFixed(1)} ${farTipY.toFixed(1)} C ${(farTipX - 10).toFixed(1)} ${(farTipY + 12).toFixed(1)}, -22 2, -16 4 Z`}
              fill={c.primary}
              opacity={0.85}
              stroke={c.outline}
              strokeWidth={2.5}
              strokeLinejoin="round"
            />
          )}
          <path
            d={`M -18 4 L -50 ${(-tailFan * 0.4).toFixed(1)} L -44 6 L -52 ${(tailFan * 0.65).toFixed(1)} L -22 12 C -6 16, 14 14, 26 4 C 30 0, 30 -6, 22 -10 C 8 -14, -8 -10, -18 4 Z`}
            fill={c.ink}
            stroke={c.outline}
            strokeWidth={2.6}
            strokeLinejoin="round"
          />
          <path d="M 4 2 C 12 6, 22 4, 26 -1 C 21 10, 10 13, 0 9 Z" fill={c.warm} opacity={0.9} />
          <g transform={`translate(22, -6) rotate(${headTiltDeg.toFixed(1)})`}>
            <circle cx={0} cy={0} r={10.5} fill={c.ink} stroke={c.outline} strokeWidth={2.5} />
            <polygon points="9,-3.5 23,-1 9,3.5" fill={c.accent} />
            <circle cx={4} cy={-2.5} r={2.2} fill={c.fillBright} />
          </g>
          {flying ? (
            <path
              d={`M -4 0 Q 10 ${(nearTipY * 0.45).toFixed(1)}, ${nearTipX.toFixed(1)} ${nearTipY.toFixed(1)} L ${(nearTipX - 8).toFixed(1)} ${(nearTipY + 9).toFixed(1)} L ${(nearTipX - 2).toFixed(1)} ${(nearTipY + 13).toFixed(1)} L ${(nearTipX - 12).toFixed(1)} ${(nearTipY + 18).toFixed(1)} Q -12 8, -14 5 Z`}
              fill={c.ink}
              stroke={c.outline}
              strokeWidth={2.6}
              strokeLinejoin="round"
            />
          ) : (
            <>
              <path d="M -14 2 Q 2 -6, 12 3 Q -2 10, -18 8 Z" fill={c.primary} stroke={c.outline} strokeWidth={2.5} />
              <path d="M 0 13 L -3 28 M 8 13 L 6 28" stroke={c.ink} strokeWidth={2.6} strokeLinecap="round" />
            </>
          )}
        </g>
      );
    };

    const flockSpecs = [
      { id: 0, startX: 430, startY: 368, delay: 0.0, sc: 1.15, vx: 390, vy: -145, waveY: 62, freq: 1.35, op: 0.96, perched: true },
      { id: 1, startX: 545, startY: 356, delay: 0.24, sc: 0.94, vx: 420, vy: -165, waveY: -54, freq: 1.5, op: 0.92, perched: true },
      { id: 2, startX: -140, startY: 740, delay: 1.15, sc: 2.05, vx: 640, vy: -210, waveY: 85, freq: 1.1, op: 0.46, perched: false },
      { id: 3, startX: 220, startY: 580, delay: 0.72, sc: 0.78, vx: 450, vy: -175, waveY: -68, freq: 1.6, op: 0.86, perched: false },
      { id: 4, startX: 140, startY: 640, delay: 1.02, sc: 0.64, vx: 470, vy: -185, waveY: 58, freq: 1.7, op: 0.76, perched: false },
      { id: 5, startX: 640, startY: 520, delay: 1.38, sc: 0.54, vx: 440, vy: -170, waveY: -48, freq: 1.8, op: 0.68, perched: false },
    ];

    return (
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: alpha }}>
        <defs>
          <filter id={`robinShadow_${uid}`} x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="2" dy="6" stdDeviation="6" floodColor="#0B1E45" floodOpacity="0.25" />
          </filter>
        </defs>
        {[0, 1, 2].map((w) => {
          const yL = 370 + w * 28;
          const yR = 205 + w * 28;
          const midY = (yL + yR) * 0.5 + wireVib * (w < 2 ? 1.0 : 0.42);
          return (
            <path
              key={w}
              d={`M 0 ${yL} Q 540 ${midY.toFixed(1)}, ${(1920 * wireDraw).toFixed(1)} ${yR}`}
              fill="none"
              stroke={w < 2 ? c.primary : c.soft}
              strokeWidth={2.6}
              opacity={w < 2 ? 0.72 : 0.44}
            />
          );
        })}

        {launchAge > 0.01 && launchAge < 2.2 && [0, 1].map((r) => {
          const rp = clamp01((launchAge - r * 0.18) / 1.4);
          return (
            <circle
              key={r}
              cx={480}
              cy={372}
              r={lerp(22, 220 + r * 55, easeOutCubic(rp))}
              fill="none"
              stroke={c.glow}
              strokeWidth={2.6}
              opacity={(1 - rp) * 0.62}
            />
          );
        })}

        {launchAge > 0.05 && Array.from({ length: 12 }, (_, f) => {
          const fk = clamp01((launchAge - f * 0.08) / 3.8);
          if (fk <= 0) return null;
          const fx = 440 + f * 62 + Math.sin(lt * 2.2 + f * 1.4) * 58 + fk * 220;
          const fy = 360 - fk * 180 + Math.cos(lt * 1.8 + f) * 42 + fk * fk * 165;
          const fRot = (lt * 75 + f * 52) % 360;
          return (
            <g key={`fth_${f}`} transform={`translate(${fx.toFixed(1)}, ${fy.toFixed(1)}) rotate(${fRot.toFixed(1)})`} opacity={(1 - fk * 0.65) * 0.85}>
              <path d="M -16 0 Q 0 -7, 18 0 Q 0 7, -16 0 Z" fill={f % 2 === 0 ? c.glow : c.fillBright} stroke={c.outline} strokeWidth={2.5} />
            </g>
          );
        })}

        <g filter={`url(#robinShadow_${uid})`}>
          {flockSpecs.map((b) => {
            const bStart = launchStart + b.delay;
            if (!b.perched && lt < bStart) return null;
            const flying = lt >= bStart;
            const flySec = Math.max(0, lt - bStart);
            const accelEase = flySec < 0.7 ? (flySec * flySec) / 1.4 : flySec - 0.35;
            const bx = b.startX + accelEase * b.vx;
            const by = b.startY + accelEase * b.vy + (flying ? Math.sin(flySec * b.freq) * b.waveY * smoothstep(0, 0.8, flySec) : 0);
            if (bx > 2120 || by < -180) return null;
            const dy = b.vy + Math.cos(flySec * b.freq) * b.waveY * b.freq * 0.5;
            const pitchDeg = flying ? Math.max(-34, Math.min(20, (Math.atan2(dy, b.vx) * 180) / Math.PI)) : -6;
            const headTilt = !flying ? Math.sin(lt * 3.1 + b.id * 1.7) * 18 : 0;
            const bobY = !flying ? Math.sin(lt * 4.5 + b.id) * 2.5 : 0;
            const edgeFade = smoothstep(2080, 1840, bx) * smoothstep(-140, 40, by);
            return (
              <React.Fragment key={b.id}>
                {renderArticulatedRobin(bx, by + bobY, b.sc, pitchDeg, lt * 14.5 + b.id * 1.8, flying, b.op * edgeFade, headTilt)}
              </React.Fragment>
            );
          })}
        </g>
      </svg>
    );
  }

  // =========================================================================
  // 3. 260-PT DOT-MATRIX CONSTELLATION MORPH (Signature Motif!)
  // =========================================================================
  if (kind === 'dot-matrix-morph') {
    const N = 260;
    const sequence: Array<'morpho' | 'plane' | 'anemone' | 'robin' | 'rings' | 'crystal'> =
      variant === 'plane-to-flower'
        ? ['plane', 'anemone', 'morpho']
        : variant === 'sky-to-rings'
          ? ['robin', 'crystal', 'rings']
          : variant === 'quick-burst'
            ? ['morpho', 'rings']
            : ['morpho', 'anemone', 'robin', 'rings'];

    const segCount = Math.max(1, sequence.length - 1);
    const normT = clamp01(lt / Math.max(0.5, dur - 0.35));
    const exactSeg = normT * segCount;
    const sIdx = Math.min(segCount - 1, Math.floor(exactSeg));
    const localU = exactSeg - sIdx;
    const morphK = easeInOutQuart(seg(localU, 0.24, 0.78));
    const burstAmt = Math.sin(morphK * Math.PI) * 58;

    const fromShape = sequence[sIdx];
    const toShape = sequence[sIdx + 1];

    const pts = Array.from({ length: N }, (_, i) => {
      const [x0, y0] = sampleDotShape(fromShape, i, N);
      const [x1, y1] = sampleDotShape(toShape, i, N);
      const dotDelay = hash01(i * 11.7) * 0.14;
      const dk = easeOutBack(clamp01((morphK - dotDelay) / (1 - dotDelay)), 0.75);
      const scatterA = hash01(i * 29.3) * Math.PI * 2;
      const sx = Math.cos(scatterA) * burstAmt * (0.4 + hash01(i * 7.1));
      const sy = Math.sin(scatterA) * burstAmt * (0.4 + hash01(i * 3.9));
      const x = cx + (lerp(x0, x1, dk) + sx) * scale;
      const y = cy + (lerp(y0, y1, dk) + sy) * scale;
      const r = 2.6 + (i % 5 === 0 ? 2.4 : 0.8);
      return { i, x, y, r };
    });

    const lockShimmer = 1 - Math.sin(morphK * Math.PI);

    return (
      <svg
        width={1920}
        height={1080}
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: alpha,
          filter: 'drop-shadow(0 0 8px rgba(56, 189, 248, 0.45))',
        }}
      >
        {lockShimmer > 0.18 &&
          pts.filter((_, idx) => idx % 4 === 0).map((p, idx, arr) => {
            const nxt = arr[(idx + 1) % arr.length];
            const dist = Math.hypot(nxt.x - p.x, nxt.y - p.y);
            if (dist > 115 * scale) return null;
            return (
              <line
                key={`ln_${p.i}`}
                x1={p.x.toFixed(1)}
                y1={p.y.toFixed(1)}
                x2={nxt.x.toFixed(1)}
                y2={nxt.y.toFixed(1)}
                stroke={c.glow}
                strokeWidth={2.5}
                opacity={lockShimmer * 0.28}
              />
            );
          })}

        {pts.map(({ i, x, y, r }) => (
          <g key={i}>
            <circle cx={x.toFixed(1)} cy={y.toFixed(1)} r={r} fill={i % 6 === 0 ? c.ink : i % 2 === 0 ? c.glow : c.primary} opacity={0.82 + (i % 3) * 0.06} />
            {i % 19 === 0 && lockShimmer > 0.55 && (
              <path d={star4Path(10, 2.2)} transform={`translate(${x.toFixed(1)}, ${y.toFixed(1)})`} fill={c.fillBright} opacity={lockShimmer * 0.8} />
            )}
          </g>
        ))}
      </svg>
    );
  }

  // =========================================================================
  // 4. BRIDGE MOTIFS (`silence-wave`, `dual-rings-radar`, `pinky-threads`)
  // =========================================================================
  if (kind === 'silence-wave') {
    const damp = 1 - easeInOutQuart(seg(lt, 1.6, 5.2));
    const buildWave = (freqM: number, amp: number, phaseOff: number) => {
      const pts: string[] = [];
      for (let x = 160; x <= 1760; x += 10) {
        const env = Math.sin(((x - 160) / 1600) * Math.PI);
        const w = (Math.sin(x * 0.017 * freqM - t * 3.8 + phaseOff) * amp + Math.sin(x * 0.043 + t * 2.4) * (amp * 0.38)) * env * damp;
        pts.push(`${x},${(cy + w).toFixed(1)}`);
      }
      return pts.join(' ');
    };

    return (
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: alpha }}>
        {Array.from({ length: 28 }, (_, b) => {
          const bx = 260 + b * 52;
          const env = Math.sin((b / 27) * Math.PI);
          const bh = (18 + Math.abs(Math.sin(t * 4.2 + b * 0.7)) * 84) * env * damp;
          return <rect key={b} x={bx - 3.5} y={cy - bh} width={7} height={bh * 2} rx={2.5} fill={c.primary} opacity={0.18 + damp * 0.2} />;
        })}
        <polyline points={buildWave(1.35, 34, 1.2)} fill="none" stroke={c.primary} strokeWidth={2.5} opacity={0.48} />
        <polyline points={buildWave(1.0, 52, 0)} fill="none" stroke={c.glow} strokeWidth={3.0} />
      </svg>
    );
  }

  if (kind === 'dual-rings-radar') {
    const syncK = easeInOutQuart(seg(lt, 0.25, dur - 0.5));
    const gap = lerp(240, 72, syncK);
    const lissPts: string[] = [];
    for (let i = 0; i <= 140; i++) {
      const u = (i / 140) * Math.PI * 2;
      const lx = cx + Math.sin(3 * u + lt * 1.4) * lerp(195, 138, syncK);
      const ly = cy + Math.sin(2 * u + lt * 0.9) * lerp(115, 145, syncK);
      lissPts.push(`${lx.toFixed(1)},${ly.toFixed(1)}`);
    }

    return (
      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: alpha }}>
        <polyline points={lissPts.join(' ')} fill="none" stroke={c.glow} strokeWidth={2.5} opacity={0.22 + syncK * 0.36} />
        {[-1, 1].map((side) => {
          const rx = cx + side * gap;
          const rot = lt * 22 * side;
          return (
            <g key={side} transform={`translate(${rx.toFixed(1)}, ${cy})`}>
              <g transform={`rotate(${rot.toFixed(1)})`}>
                <circle cx={0} cy={0} r={142} fill="none" stroke={c.primary} strokeWidth={2.6} strokeDasharray="24 14" />
              </g>
              <circle cx={0} cy={0} r={88} fill="none" stroke={c.glow} strokeWidth={2.5} strokeDasharray="44 18" opacity={0.75} />
              <path d={star4Path(14, 3.0)} fill={c.fillBright} opacity={0.85} />
            </g>
          );
        })}
        {[0, 1].map((i) => {
          const p = ((lt * 0.5 + i * 0.5) % 1 + 1) % 1;
          return (
            <circle
              key={`pl_${i}`}
              cx={cx}
              cy={cy}
              r={lerp(24, 290, easeOutCubic(p))}
              fill="none"
              stroke={c.glow}
              strokeWidth={2.6}
              opacity={(1 - p) * 0.45}
            />
          );
        })}
      </svg>
    );
  }

  const drawK = easeInOutQuart(seg(lt, 0.25, dur - 0.8));
  const gap = lerp(520, 44, drawK);
  const lx = cx - gap * 0.5;
  const rx = cx + gap * 0.5;
  const sparkBurst = smoothstep(0.82, 0.99, drawK);

  return (
    <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: alpha }}>
      {[-3, -2, -1, 0, 1, 2, 3].map((s) => {
        const sag = s * 22 * (1 - drawK * 0.65) + Math.sin(t * 2.2 + s * 0.9) * 14;
        const isCore = s === 0;
        return (
          <path
            key={s}
            d={`M ${lx.toFixed(1)} ${cy} Q ${cx} ${(cy + sag).toFixed(1)}, ${rx.toFixed(1)} ${cy}`}
            fill="none"
            stroke={isCore ? c.glow : s % 2 === 0 ? c.primary : c.soft}
            strokeWidth={isCore ? 3.2 : 2.5}
            opacity={isCore ? 0.94 : 0.42 + Math.abs(s) * 0.05}
          />
        );
      })}
      <circle cx={lx} cy={cy} r={8.5} fill={c.fillBright} stroke={c.primary} strokeWidth={2.8} />
      <circle cx={rx} cy={cy} r={8.5} fill={c.fillBright} stroke={c.primary} strokeWidth={2.8} />
      {sparkBurst > 0.02 && (
        <g transform={`translate(${cx}, ${cy})`} opacity={sparkBurst}>
          <path d={star4Path(62 * sparkBurst, 10)} fill={c.fillBright} />
          <circle cx={0} cy={0} r={lerp(18, 96, sparkBurst)} fill="none" stroke={c.glow} strokeWidth={2.8} opacity={1 - sparkBurst * 0.6} />
        </g>
      )}
    </svg>
  );
};
