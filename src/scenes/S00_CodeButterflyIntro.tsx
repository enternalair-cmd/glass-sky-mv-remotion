import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { mechanicalCalibrateAngle } from '../components/CameraRig';
import { MorphoButterflies } from '../components/MorphoButterflies';
import { ThreeRingsMotif } from '../components/ThreeRingsMotif';
import { MV_ASSETS } from '../data/assets';
import { clamp01, getAudioEnergy, hash01, lerp, smoothstep } from '../lib/audio';
import {
  easeInOutQuart,
  easeOutBack,
  easeOutCubic,
  easeOutExpo,
  logScale,
  seg,
} from '../lib/motion';

interface S00CodeButterflyIntroProps {
  frame: number;
  fps: number;
}

/**
 * V6 Hero Opening Sequence (00:00.00 – 00:14.40) — ZERO character portrait!
 *
 * V6 Upgrades:
 * - Intricate Hero-Exclusive Blue Morpho anatomy: double-scalloped velvet wing border, 14 pearl-cyan
 *   marginal ocelli spots, multi-layered holographic iridescent cyan-cobalt-violet gradients, fine
 *   anatomical wing-vein lattice, stained-glass root facets, glowing pen-tip drawing spark (`✦`),
 *   and persistent jewel fluorescence aura after the exact 7.20s chime ("叮") burst!
 * - 100% C1-CONTINUOUS ZERO-DISCONTINUITY `00:08–00:09` LIFTOFF:
 *   Single unified continuous wingbeat phase & smoothstep-ramped takeoff velocity/heading — ZERO
 *   position teleport, angle snap, or wing-phase jump when transitioning from drawing to flight!
 */

const HERO_WING = {
  // Refined high-detail Morpho right-side wing geometry (curved inner margin + razor-sharp upper apex + scalloped hind tail!)
  foreOuter:
    'M 0 -5 C 6 -20, 22 -34, 49 -36 C 56 -36.5, 58 -33, 55 -27 C 50 -16, 44 -6, 39 1 C 32 5, 16 7, 0 4 Z',
  foreInner:
    'M 1.5 -3.5 C 8 -17, 22 -28.5, 44 -30.5 C 48.5 -31, 49.5 -28.5, 47 -24 C 42.5 -15, 37 -7, 33 -1 C 26 2.5, 13 4, 1.5 2 Z',
  foreIridescentCore:
    'M 3 -2.5 C 10 -13, 21 -22, 36 -23.5 C 39 -23.5, 39.5 -21.5, 37.5 -18 C 33.5 -11, 28 -5.5, 24 -1.5 C 18 1, 9 2, 3 0.5 Z',
  hindOuter:
    'M 0 3 C 14 4.5, 30 6.5, 36 11 C 39 14, 37 21, 32 25 C 29 27.5, 25 26.5, 22 29.5 C 18 33, 13 31, 9 27 C 4 21, 1.5 12, 0 5 Z',
  hindInner:
    'M 1.5 4.5 C 12 6, 25 8, 30 12 C 32.5 14.5, 31 19.5, 26.5 22.5 C 22 25.5, 16 26.5, 11 23 C 6 18.5, 3 11.5, 1.5 6 Z',
  // Intricate anatomical venation lattice
  veinsMain:
    'M 0 -3 C 14 -12, 30 -23, 51 -33 M 0 -1.5 C 16 -8, 34 -16, 51 -24 M 0 0 C 16 -3, 32 -8, 45 -13 M 0 1.5 C 14 0.5, 28 -1.5, 39 -4 M 0 5 C 10 8, 22 12, 33 16 M 0 6.5 C 9 12, 18 19, 27 25 M 0 8 C 6 15, 12 22, 17 28',
  // Delicate stained-glass geometric prism cross-veins
  veinsCross:
    'M 18 -13 L 22 -7 L 19 -1 M 31 -22 L 35 -14 L 31 -6 M 13 9 L 17 16 L 12 22',
  // Pearl-cyan marginal ocelli dots along velvet black border
  marginalDots: [
    [51.5, -31.5, 1.25],
    [49.5, -25.0, 1.15],
    [46.0, -18.5, 1.05],
    [42.2, -12.2, 0.95],
    [38.5, -6.2, 0.9],
    [33.5, 13.5, 1.0],
    [31.0, 19.5, 1.05],
    [25.5, 24.5, 0.95],
    [18.5, 28.0, 0.9],
  ] as const,
};

interface CodeLineSpec {
  beatTime: number;
  num: string;
  tokens: Array<{ text: string; kind: 'kw' | 'fn' | 'str' | 'num' | 'op' | 'cmt' }>;
}

const CODE_LINES: CodeLineSpec[] = [
  {
    beatTime: 0.12,
    num: '01',
    tokens: [{ text: '// HARI_NO_SORA.TS — INIT GLASS SKY CANVAS', kind: 'cmt' }],
  },
  {
    beatTime: 0.53,
    num: '02',
    tokens: [
      { text: 'const ', kind: 'kw' },
      { text: 'canvas', kind: 'op' },
      { text: ' = ', kind: 'op' },
      { text: 'createSkyFrame', kind: 'fn' },
      { text: '(', kind: 'op' },
      { text: '1920', kind: 'num' },
      { text: ', ', kind: 'op' },
      { text: '1080', kind: 'num' },
      { text: ');', kind: 'op' },
    ],
  },
  {
    beatTime: 1.02,
    num: '03',
    tokens: [
      { text: 'const ', kind: 'kw' },
      { text: 'morpho', kind: 'op' },
      { text: ' = ', kind: 'op' },
      { text: 'new ', kind: 'kw' },
      { text: 'MorphoVector', kind: 'fn' },
      { text: '({ ', kind: 'op' },
      { text: 'apex: ', kind: 'op' },
      { text: '"sharp"', kind: 'str' },
      { text: ' });', kind: 'op' },
    ],
  },
  {
    beatTime: 1.55,
    num: '04',
    tokens: [
      { text: 'morpho.', kind: 'op' },
      { text: 'curveInnerWing', kind: 'fn' },
      { text: '([', kind: 'op' },
      { text: '0, -5', kind: 'num' },
      { text: '], [', kind: 'op' },
      { text: '55, -36', kind: 'num' },
      { text: ']);', kind: 'op' },
    ],
  },
  {
    beatTime: 2.35,
    num: '05',
    tokens: [
      { text: 'morpho.', kind: 'op' },
      { text: 'mirrorSymmetry', kind: 'fn' },
      { text: '(', kind: 'op' },
      { text: '"X_AXIS"', kind: 'str' },
      { text: ');', kind: 'op' },
    ],
  },
  {
    beatTime: 3.1,
    num: '06',
    tokens: [
      { text: 'morpho.', kind: 'op' },
      { text: 'traceHindLobe', kind: 'fn' },
      { text: '({ ', kind: 'op' },
      { text: 'ocelli: ', kind: 'op' },
      { text: '18', kind: 'num' },
      { text: ' });', kind: 'op' },
    ],
  },
  {
    beatTime: 3.9,
    num: '07',
    tokens: [
      { text: 'morpho.', kind: 'op' },
      { text: 'weavePrismVeins', kind: 'fn' },
      { text: '(', kind: 'op' },
      { text: '14', kind: 'num' },
      { text: ');', kind: 'op' },
    ],
  },
  {
    beatTime: 5.2,
    num: '08',
    tokens: [
      { text: 'morpho.', kind: 'op' },
      { text: 'iridesceShader', kind: 'fn' },
      { text: '(', kind: 'op' },
      { text: '"#67e8f9 -> #3b82f6"', kind: 'str' },
      { text: ');', kind: 'op' },
    ],
  },
  {
    beatTime: 6.1,
    num: '09',
    tokens: [
      { text: 'calibrateRings', kind: 'fn' },
      { text: '({ ', kind: 'op' },
      { text: 'mode: ', kind: 'op' },
      { text: '"CLOCKWORK"', kind: 'str' },
      { text: ' });', kind: 'op' },
    ],
  },
  {
    beatTime: 7.2,
    num: '10',
    tokens: [
      { text: 'morpho.', kind: 'op' },
      { text: 'awakenFluorescence', kind: 'fn' },
      { text: '(', kind: 'op' },
      { text: '7.20', kind: 'num' },
      { text: '); // DING!', kind: 'cmt' },
    ],
  },
  {
    beatTime: 7.9,
    num: '11',
    tokens: [
      { text: 'emblem.', kind: 'op' },
      { text: 'mountThreeRings', kind: 'fn' },
      { text: '(', kind: 'op' },
      { text: '"ISEKAIJOUCHO"', kind: 'str' },
      { text: ');', kind: 'op' },
    ],
  },
  {
    beatTime: 8.65,
    num: '12',
    tokens: [
      { text: 'world.', kind: 'op' },
      { text: 'execute', kind: 'fn' },
      { text: '(', kind: 'op' },
      { text: '"玻璃の空"', kind: 'str' },
      { text: ');', kind: 'op' },
    ],
  },
];

const TOKEN_COLOR: Record<CodeLineSpec['tokens'][number]['kind'], string> = {
  kw: '#04479B',
  fn: '#0284c7',
  str: '#0f766e',
  num: '#2563eb',
  op: '#1e3a5f',
  cmt: 'rgba(20, 62, 118, 0.52)',
};

const SURROUND_TAGS = [
  { t: 7.45, x: 96, y: 126, text: 'SYS // SKY.CROP #02449A' },
  { t: 7.68, x: 1545, y: 126, text: 'BPM 123.05 · KEY C#m' },
  { t: 7.95, x: 96, y: 924, text: 'WING.ANATOMY :: PRISM_MORPHO' },
  { t: 8.18, x: 1530, y: 924, text: 'CHIME.WAKE :: 00:07.20' },
  { t: 8.45, x: 830, y: 126, text: 'CAL // MECHANICAL_LOCK' },
];

export const S00CodeButterflyIntro: React.FC<S00CodeButterflyIntroProps> = ({ frame, fps }) => {
  const t = frame / fps;
  const energy = getAudioEnergy(frame);

  // --- Phase 1: Fluid Continuous Calligraphy Stroke Drawing (0.0s -> 5.7s) + Iridescent Color Fade-In (5.0s -> 7.15s) ---
  const gridDraw = easeOutExpo(seg(t, 0.12, 1.25));
  const forewingDraw = easeInOutQuart(seg(t, 0.95, 3.35));
  const hindwingDraw = easeInOutQuart(seg(t, 2.35, 4.35));
  const bodyDraw = easeOutExpo(seg(t, 3.65, 4.75));
  const veinDraw = easeInOutQuart(seg(t, 4.05, 5.55));
  const ocelliDraw = easeOutCubic(seg(t, 4.95, 6.05));
  const fillFade = easeInOutQuart(seg(t, 5.05, 7.15));

  // Active pen-tip spark coordinate tracing fluidly along forewing -> hindwing contour during drawing!
  const penActive = t >= 0.95 && t <= 4.35;
  const penU = t <= 3.15 ? forewingDraw : hindwingDraw;
  const penAngle = t <= 3.15 ? lerp(-Math.PI * 0.65, 0.18, penU) : lerp(0.15, Math.PI * 0.58, penU);
  const penR = t <= 3.15 ? lerp(18, 56, Math.sin(penU * Math.PI * 0.72)) : lerp(34, 18, penU);
  const penX = Math.cos(penAngle) * penR;
  const penY = Math.sin(penAngle) * penR;

  // --- Exact 7.20s Chime ("叮") Luminous Fluorescence Awakening Flash + Persistent Jewel Aura! ---
  const chimeAge = Math.max(0, t - 7.18);
  const chimeBurst = t >= 7.18 ? Math.exp(-chimeAge / 0.42) : 0;
  const chimeRingP = easeOutExpo(seg(t, 7.18, 8.55));
  // Lingering jewel fluorescence aura stays alive after awakening!
  const aliveGlow = smoothstep(7.16, 7.55, t);

  // --- Concentric Mechanical HUD Assembly (5.8s -> 8.8s, ZERO radial jitter!) ---
  const innerRingIn = easeOutExpo(seg(t, 5.85, 6.55));
  const midRingIn = easeOutExpo(seg(t, 6.35, 7.05));
  const outerRingIn = easeOutExpo(seg(t, 6.85, 7.55));
  const threeRingIn = easeOutBack(seg(t, 7.45, 8.15), 1.15);
  const captionsIn = easeOutExpo(seg(t, 7.75, 8.55));

  const outerRot = mechanicalCalibrateAngle(t, 13, 1.85, 1);
  const midRot = mechanicalCalibrateAngle(t, 31, 1.35, -1);
  const innerRot = mechanicalCalibrateAngle(t, 53, 1.05, 1);

  // --- Phase 3 (08.65s -> 10.25s): Code Fades Right, Rings Center, Hero Butterfly C1-Continuous Liftoff! ---
  const centerMorph = easeInOutQuart(seg(t, 8.85, 10.25));
  const codeExitX = lerp(0, 320, easeInOutQuart(seg(t, 8.8, 9.8)));
  const codeExitOpacity = 1 - easeOutCubic(seg(t, 8.8, 9.7));

  // --- Phase 4 (13.0s -> 14.4s): Title Fades Out While Concentric Rings Expand Off-Screen! ---
  const ringExpandOut = easeInOutQuart(seg(t, 12.95, 14.4));
  const titleFadeOut = 1 - easeOutCubic(seg(t, 12.95, 14.15));

  const hubX = lerp(1340, 960, centerMorph);
  const hubY = 520;
  const hubScale = lerp(0.95, 1.24, centerMorph) * logScale(1.0, 4.9, ringExpandOut);

  // =========================================================================
  // V6 100% C1-CONTINUOUS ZERO-DISCONTINUITY HERO BUTTERFLY LIFTOFF MATH!
  // Zero position jump, zero heading snap, zero wingbeat phase jump at 00:08–00:09!
  // =========================================================================
  const flyBlend = easeInOutQuart(seg(t, 8.45, 10.15));
  const uFly = Math.max(0, t - 8.45);
  const flightProg = seg(t, 8.45, 14.35);

  const bfX = 1340 + flyBlend * (-420 * easeInOutQuart(flightProg) + Math.sin(uFly * 1.35) * 62);
  const bfY = 520 + flyBlend * (-308 * easeOutCubic(flightProg) - Math.sin(uFly * 1.85) * 28);
  const bfScale = lerp(3.45, 1.85, easeInOutQuart(seg(t, 8.65, 10.85)));
  const bfHeading = flyBlend * (-22 + Math.sin(uFly * 1.35) * 12);

  // Single unified continuous cosine phase: starts cleanly at cos(0)=1.0 on t=7.18, ramps amplitude & frequency smoothly!
  const dtWake = Math.max(0, t - 7.18);
  const freqRamp = smoothstep(8.2, 10.2, t);
  const wingPhase = dtWake * 4.4 + freqRamp * Math.max(0, t - 8.2) * 5.8;
  const wingAmp = 0.16 * smoothstep(7.18, 7.95, t) + 0.56 * smoothstep(8.35, 9.75, t);
  const bfFlap = 1.0 - wingAmp * (0.5 - 0.5 * Math.cos(wingPhase));

  const ribbonIn = easeInOutQuart(seg(t, 8.9, 10.4));

  const titleChars = [
    { ch: '玻', beat: 10.05 },
    { ch: '璃', beat: 10.54 },
    { ch: 'の', beat: 11.03 },
    { ch: '空', beat: 11.49 },
  ];
  const dividerDraw = easeOutExpo(seg(t, 11.45, 12.05));
  const brightExitVeil = easeInOutQuart(seg(t, 13.88, 14.42));

  const renderHeroHalfWing = (dir: 1 | -1) => (
    <g transform={`scale(${(dir * bfFlap).toFixed(4)}, 1)`}>
      {/* Layer A: Deep Velvet Frame + Layered Holographic Iridescent Sapphire/Aqua/Violet Fill */}
      <g opacity={fillFade}>
        <path d={HERO_WING.foreOuter} fill="#07142b" />
        <path d={HERO_WING.foreInner} fill="url(#v6HeroMorphoBase)" />
        <path d={HERO_WING.foreIridescentCore} fill="url(#v6HeroMorphoSheen)" opacity={0.62 + aliveGlow * 0.28} />
        <path d={HERO_WING.hindOuter} fill="#07142b" />
        <path d={HERO_WING.hindInner} fill="url(#v6HeroMorphoBase)" opacity={0.96} />
        {/* Stained-glass iridescent shimmer facet near wing apex */}
        <polygon
          points="14,-14 38,-28 45,-21 26,-7"
          fill="#a5f3fc"
          opacity={0.22 + aliveGlow * 0.24 + Math.sin(t * 3.5) * 0.08}
        />
      </g>

      {/* Layer B: Instant Luminous Neon-Cyan Fluorescence Awakening Flash + Persistent Inner Shimmer */}
      {(chimeBurst > 0.01 || aliveGlow > 0.01) && (
        <g opacity={chimeBurst * 0.92 + aliveGlow * 0.18}>
          <path d={HERO_WING.foreInner} fill="url(#v6HeroFluoroOverlay)" />
          <path d={HERO_WING.hindInner} fill="url(#v6HeroFluoroOverlay)" />
        </g>
      )}

      {/* Layer C: Fluid Calligraphy Vector Contours (`pathLength={1}` for razor-smooth continuous drawing!) */}
      <path
        d={HERO_WING.foreOuter}
        fill="none"
        stroke={fillFade > 0.65 ? '#07142b' : '#04479B'}
        strokeWidth={1.35}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - forewingDraw}
      />
      <path
        d={HERO_WING.foreInner}
        fill="none"
        stroke={chimeBurst > 0.1 || aliveGlow > 0.5 ? '#a5f3fc' : '#38bdf8'}
        strokeWidth={0.95 + chimeBurst * 1.15}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - forewingDraw}
        opacity={0.94}
      />
      <path
        d={HERO_WING.hindOuter}
        fill="none"
        stroke={fillFade > 0.65 ? '#07142b' : '#04479B'}
        strokeWidth={1.25}
        strokeLinecap="round"
        strokeLinejoin="round"
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - hindwingDraw}
      />
      <path
        d={HERO_WING.hindInner}
        fill="none"
        stroke="#7dd3fc"
        strokeWidth={0.8}
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - hindwingDraw}
        opacity={0.85}
      />

      {/* Layer D: Intricate Anatomical Wing Venation & Stained-Glass Cross-Veins */}
      <path
        d={HERO_WING.veinsMain}
        stroke={fillFade > 0.55 ? '#061228' : '#1462bd'}
        strokeWidth={0.82}
        strokeLinecap="round"
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - veinDraw}
        fill="none"
      />
      <path
        d={HERO_WING.veinsCross}
        stroke="#bae6fd"
        strokeWidth={0.55}
        pathLength={1}
        strokeDasharray="1 1"
        strokeDashoffset={1 - veinDraw}
        fill="none"
        opacity={0.78}
      />

      {/* Layer E: 18 Luminous Pearl-Aqua Marginal Ocelli Spots along Velvet Wing Borders */}
      {ocelliDraw > 0.02 && (
        <g opacity={ocelliDraw}>
          {HERO_WING.marginalDots.map(([mx, my, mr], idx) => (
            <circle
              key={idx}
              cx={mx}
              cy={my}
              r={mr * (1 + chimeBurst * 0.45)}
              fill={idx % 2 === 0 ? '#ffffff' : '#a5f3fc'}
            />
          ))}
        </g>
      )}

      {/* Active Calligraphy Pen-Tip Spark during Stroke Drawing (0.95s -> 4.35s) */}
      {penActive && (
        <g transform={`translate(${penX.toFixed(1)}, ${penY.toFixed(1)})`}>
          <circle cx={0} cy={0} r={3.8} fill="#38bdf8" opacity={0.45} />
          <circle cx={0} cy={0} r={1.6} fill="#ffffff" />
        </g>
      )}
    </g>
  );

  return (
    <AbsoluteFill style={{ backgroundColor: '#F6F5F0', overflow: 'hidden' }}>
      {/* Layer 0: Alabaster Porcelain Blueprint Grid + Cover-Sky Diagonal Ribbon */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          clipPath: 'polygon(64% 0%, 92% 0%, 58% 100%, 30% 100%)',
          opacity: (0.08 + ribbonIn * 0.18) * (1 - ringExpandOut * 0.45),
        }}
      >
        <Img
          src={staticFile(MV_ASSETS.skyCoverWide)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'left center',
            transform: `scale(${logScale(1.1, 1.01, ribbonIn).toFixed(4)})`,
          }}
        />
      </div>

      <svg width={1920} height={1080} style={{ position: 'absolute', inset: 0 }}>
        <defs>
          <pattern id="v6IntroDots" width={36} height={36} patternUnits="userSpaceOnUse">
            <circle cx={18} cy={18} r={1.1} fill="rgba(4, 71, 155, 0.14)" />
          </pattern>
          <linearGradient id="v6HeroMorphoBase" x1="0.04" y1="0.05" x2="0.96" y2="0.95">
            <stop offset="0%" stopColor="#e0f9ff" />
            <stop offset="26%" stopColor="#38bdf8" />
            <stop offset="62%" stopColor="#1d4ed8" />
            <stop offset="86%" stopColor="#312e81" />
            <stop offset="100%" stopColor="#071633" />
          </linearGradient>
          <radialGradient id="v6HeroMorphoSheen" cx="35%" cy="32%" r="70%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.92" />
            <stop offset="42%" stopColor="#67e8f9" stopOpacity="0.65" />
            <stop offset="78%" stopColor="#818cf8" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#1e40af" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="v6HeroFluoroOverlay" cx="40%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="55%" stopColor="#67e8f9" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
          </radialGradient>
          <filter id="v6HeroJewelGlow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="5.5" result="bloom" />
            <feMerge>
              <feMergeNode in="bloom" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <rect width={1920} height={1080} fill="url(#v6IntroDots)" />

        {/* Architectural Diagonal Guides */}
        <g opacity={(0.16 + ribbonIn * 0.62) * titleFadeOut}>
          <line x1={1229} y1={0} x2={576} y2={1080} stroke="rgba(2, 68, 154, 0.36)" strokeWidth={1.2} />
          <line x1={1766} y1={0} x2={1114} y2={1080} stroke="rgba(30, 114, 206, 0.28)" strokeWidth={1} />
        </g>

        {/* Right Drafting Coordinate Crosshairs (fades smoothly with flyBlend) */}
        <g transform="translate(1340, 520)" opacity={gridDraw * (1 - flyBlend * 0.9)}>
          <line x1={-300 * gridDraw} y1={0} x2={300 * gridDraw} y2={0} stroke="rgba(4,71,155,0.22)" strokeWidth={1} strokeDasharray="5 7" />
          <line x1={0} y1={-280 * gridDraw} x2={0} y2={280 * gridDraw} stroke="rgba(4,71,155,0.22)" strokeWidth={1} strokeDasharray="5 7" />
          {[
            [-230, -180],
            [230, -180],
            [-230, 180],
            [230, 180],
          ].map(([cx, cy], idx) => (
            <g key={idx} stroke="#1462bd" strokeWidth={1.4} opacity={0.65}>
              <line x1={cx - 10} y1={cy} x2={cx + 10} y2={cy} />
              <line x1={cx} y1={cy - 10} x2={cx} y2={cy + 10} />
            </g>
          ))}
          <text
            x={-224}
            y={-192}
            fill="rgba(4, 71, 155, 0.62)"
            fontSize={11}
            fontFamily='"JetBrains Mono", monospace'
            letterSpacing="0.18em"
          >
            {`CANVAS.VEC // DRAW ${Math.round(clamp01(t / 7.2) * 100)}%`}
          </text>
        </g>

        {/* Exact 7.20s Chime ("叮") Expanding Fluorescent Light Ring + Crisp 4-Point Awakening Star */}
        {chimeBurst > 0.01 && (
          <g transform="translate(1340, 520)">
            <circle
              cx={0}
              cy={0}
              r={lerp(36, 290, chimeRingP)}
              fill="none"
              stroke="#38bdf8"
              strokeWidth={lerp(5.5, 0.8, chimeRingP)}
              opacity={chimeBurst * 0.88}
            />
            <circle
              cx={0}
              cy={0}
              r={lerp(18, 195, chimeRingP)}
              fill="rgba(165, 243, 252, 0.36)"
              opacity={chimeBurst * 0.78}
              filter="url(#v6HeroJewelGlow)"
            />
          </g>
        )}

        {/* Mechanical Calibration Concentric Blue Rings (ZERO radial jump; expands off-screen 13..14.4s!) */}
        {t >= 5.8 && (
          <g
            transform={`translate(${hubX.toFixed(1)}, ${hubY}) scale(${hubScale.toFixed(4)})`}
            opacity={1 - seg(ringExpandOut, 0.78, 1.0)}
          >
            {outerRingIn > 0.01 && (
              <g transform={`rotate(${outerRot.toFixed(2)})`} opacity={outerRingIn * 0.86}>
                <circle
                  cx={0}
                  cy={0}
                  r={224}
                  fill="none"
                  stroke="rgba(20, 98, 189, 0.38)"
                  strokeWidth={1.25}
                  strokeDasharray="10 14"
                />
                <circle cx={224} cy={0} r={3.8} fill="#1a75d2" />
                <circle cx={-224} cy={0} r={2.8} fill="#04479B" />
              </g>
            )}

            {midRingIn > 0.01 && (
              <g transform={`rotate(${midRot.toFixed(2)})`} opacity={midRingIn * 0.88}>
                <circle
                  cx={0}
                  cy={0}
                  r={164}
                  fill="none"
                  stroke="#1a75d2"
                  strokeWidth={1.65}
                  strokeDasharray="92 26 16 28 52 24"
                  strokeDashoffset={380 * (1 - midRingIn)}
                />
              </g>
            )}

            {innerRingIn > 0.01 && (
              <g transform={`rotate(${innerRot.toFixed(2)})`} opacity={innerRingIn * 0.84}>
                <circle cx={0} cy={0} r={104} fill="none" stroke="rgba(4, 71, 155, 0.45)" strokeWidth={1.05} />
                {[0, 90, 180, 270].map((deg) => (
                  <line
                    key={deg}
                    x1={95}
                    y1={0}
                    x2={112}
                    y2={0}
                    stroke="#04479B"
                    strokeWidth={1.6}
                    transform={`rotate(${deg})`}
                  />
                ))}
              </g>
            )}

            {threeRingIn > 0.01 && (
              <g opacity={0.54 * clamp01(threeRingIn) * titleFadeOut}>
                <ThreeRingsMotif
                  cx={0}
                  cy={0}
                  scale={0.92}
                  t={t}
                  pulse={0}
                  mode="vertical"
                  color="rgba(18, 36, 68, 0.42)"
                  accent="#2ea7e0"
                  opacity={clamp01(threeRingIn)}
                />
              </g>
            )}
          </g>
        )}

        {/* Delicate Fluorescent Scale-Dust Trail Shed Behind Hero Butterfly During Continuous Liftoff! */}
        {flyBlend > 0.05 &&
          Array.from({ length: 14 }, (_, k) => {
            const lag = (k + 1) * 0.16;
            const tk = Math.max(8.45, t - lag);
            const fbK = easeInOutQuart(seg(tk, 8.45, 10.15));
            const uK = Math.max(0, tk - 8.45);
            const fpK = seg(tk, 8.45, 14.35);
            const sx =
              1340 + fbK * (-420 * easeInOutQuart(fpK) + Math.sin(uK * 1.35) * 62) + (hash01(k * 7.3) - 0.5) * 46;
            const sy =
              520 + fbK * (-308 * easeOutCubic(fpK) - Math.sin(uK * 1.85) * 28) + (hash01(k * 13.1) - 0.5) * 42;
            const sz = 4.5 + (k % 3) * 2.5;
            const sop = fbK * (1 - k / 15) * 0.72 * (1 - brightExitVeil * 0.7);
            return (
              <path
                key={`sd_${k}`}
                d={`M 0 ${-sz} Q 0 ${-sz * 0.2}, ${sz * 0.2} 0 Q 0 ${sz * 0.2}, 0 ${sz} Q 0 ${sz * 0.2}, ${-sz * 0.2} 0 Q 0 ${-sz * 0.2}, 0 ${-sz} Z`}
                transform={`translate(${sx.toFixed(1)}, ${sy.toFixed(1)})`}
                fill={k % 2 === 0 ? '#38bdf8' : '#0284c7'}
                opacity={sop}
              />
            );
          })}

        {/* Hero Iridescent Jewel Blue Morpho Butterfly (100% Continuous From Drawing -> Liftoff!) */}
        <g
          transform={`translate(${bfX.toFixed(1)}, ${bfY.toFixed(1)}) rotate(${bfHeading.toFixed(2)}) scale(${bfScale.toFixed(3)})`}
          opacity={clamp01(gridDraw * 1.2) * (1 - brightExitVeil * 0.6)}
          filter={aliveGlow > 0.05 ? 'url(#v6HeroJewelGlow)' : undefined}
        >
          {renderHeroHalfWing(-1)}
          {renderHeroHalfWing(1)}
          {/* Sculpted Iridescent Thorax & Curved Antennae */}
          <path d="M 0 -12 L 1.8 -3.5 L 1.2 12 L 0 15.5 L -1.2 12 L -1.8 -3.5 Z" fill="#07142b" opacity={bodyDraw} />
          <ellipse cx={0} cy={-4} rx={1.1} ry={3.2} fill="#67e8f9" opacity={bodyDraw * (0.45 + aliveGlow * 0.4)} />
          <path
            d="M -0.8 -11 Q -5.5 -20, -9 -22.5 M 0.8 -11 Q 5.5 -20, 9 -22.5"
            stroke="#07142b"
            strokeWidth={0.95}
            fill="none"
            strokeLinecap="round"
            pathLength={1}
            strokeDasharray="1 1"
            strokeDashoffset={1 - bodyDraw}
          />
          {bodyDraw > 0.85 && (
            <>
              <circle cx={-9} cy={-22.5} r={1.1} fill="#38bdf8" />
              <circle cx={9} cy={-22.5} r={1.1} fill="#38bdf8" />
            </>
          )}
        </g>
      </svg>

      {/* Layer 1: Airy Translucent Left Code Panel (exits rightward starting ~8.8s) */}
      {codeExitOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: 96,
            top: 176,
            width: 745,
            padding: '24px 30px 26px',
            backgroundColor: 'rgba(255, 255, 255, 0.54)',
            border: '1px solid rgba(4, 71, 155, 0.24)',
            borderLeft: '3.5px solid #04479B',
            boxShadow: '0 16px 46px rgba(4, 71, 155, 0.08)',
            backdropFilter: 'blur(10px)',
            opacity: codeExitOpacity,
            transform: `translateX(${codeExitX.toFixed(1)}px)`,
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingBottom: 12,
              marginBottom: 14,
              borderBottom: '1px solid rgba(4, 71, 155, 0.14)',
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 12,
              letterSpacing: '0.2em',
              color: '#04479B',
            }}
          >
            <span>EXEC // GLASS_SKY_INIT.TS</span>
            <span style={{ color: 'rgba(16, 32, 58, 0.54)' }}>
              {`ENERGY ${String(Math.round(energy.rms * 100)).padStart(2, '0')}% · DROP -${Math.max(0, 14.4 - t).toFixed(2)}s`}
            </span>
          </div>

          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: 9,
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 17.5,
              lineHeight: 1.54,
            }}
          >
            {CODE_LINES.map((ln, idx) => {
              if (t < ln.beatTime) return null;
              const fullStr = ln.tokens.map((tk) => tk.text).join('');
              const typedChars = Math.min(
                fullStr.length,
                Math.floor(((t - ln.beatTime) / 0.44) * fullStr.length) + 1,
              );
              const isCurrent = idx === CODE_LINES.length - 1 || t < CODE_LINES[idx + 1].beatTime;

              let consumed = 0;
              return (
                <div
                  key={ln.num}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 16,
                    backgroundColor: isCurrent ? 'rgba(4, 71, 155, 0.06)' : 'transparent',
                    padding: '1px 6px',
                  }}
                >
                  <span style={{ color: 'rgba(4, 71, 155, 0.36)', fontSize: 13.5, minWidth: 24 }}>{ln.num}</span>
                  <div style={{ whiteSpace: 'pre' }}>
                    {ln.tokens.map((tk, tIdx) => {
                      const startC = consumed;
                      consumed += tk.text.length;
                      const visibleLen = Math.max(0, Math.min(tk.text.length, typedChars - startC));
                      if (visibleLen <= 0) return null;
                      return (
                        <span key={tIdx} style={{ color: TOKEN_COLOR[tk.kind] }}>
                          {tk.text.slice(0, visibleLen)}
                        </span>
                      );
                    })}
                    {isCurrent && (
                      <span
                        style={{
                          display: 'inline-block',
                          width: 8,
                          height: 17,
                          backgroundColor: '#04479B',
                          marginLeft: 3,
                          verticalAlign: 'middle',
                        }}
                      />
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Layer 2: Peripheral Surround Metadata Tags */}
      {SURROUND_TAGS.map((tag, idx) => {
        const tagIn = easeOutExpo(seg(t, tag.t, tag.t + 0.28));
        const tagOut = 1 - easeOutCubic(seg(t, 10.6, 11.4));
        const alpha = tagIn * tagOut;
        if (alpha < 0.01) return null;
        return (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: tag.x,
              top: tag.y,
              padding: '5px 12px',
              border: '1px solid rgba(4, 71, 155, 0.28)',
              backgroundColor: 'rgba(255, 255, 255, 0.62)',
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 11.5,
              letterSpacing: '0.2em',
              color: '#04479B',
              opacity: alpha,
              transform: `translateY(${lerp(12, 0, tagIn).toFixed(1)}px)`,
            }}
          >
            {tag.text}
          </div>
        );
      })}

      {/* Layer 2.5: Cover-Sky Swatch */}
      {ribbonIn > 0.02 && (
        <div
          style={{
            position: 'absolute',
            right: 146,
            top: 214,
            width: 94,
            opacity: ribbonIn * titleFadeOut,
            transform: `translateY(${lerp(24, 0, ribbonIn).toFixed(1)}px)`,
          }}
        >
          <div
            style={{
              width: 94,
              height: 350,
              overflow: 'hidden',
              border: '1px solid rgba(2, 68, 154, 0.42)',
              padding: 4,
              backgroundColor: 'rgba(255, 255, 255, 0.78)',
              boxShadow: '0 14px 36px rgba(2, 68, 154, 0.14)',
            }}
          >
            <Img
              src={staticFile(MV_ASSETS.coverSkyCrop)}
              style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'center 25%' }}
            />
          </div>
          <div
            style={{
              marginTop: 8,
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 9.5,
              letterSpacing: '0.18em',
              color: '#04479B',
              fontWeight: 700,
            }}
          >
            SKY.CROP · #02449A
          </div>
        </div>
      )}

      {/* Layer 3: Gliding Captions & Title `玻 璃 の 空` */}
      {captionsIn > 0.01 && titleFadeOut > 0.01 && (
        <div
          style={{
            position: 'absolute',
            left: hubX,
            top: hubY,
            transform: 'translate(-50%, -50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            pointerEvents: 'none',
            opacity: titleFadeOut,
          }}
        >
          <div
            style={{
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 15,
              letterSpacing: '0.44em',
              color: '#1462bd',
              opacity: captionsIn,
              marginBottom: lerp(46, 20, centerMorph),
              whiteSpace: 'nowrap',
            }}
          >
            NO.01 // GLASS SKY MOTION MV
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: lerp(210, 142, centerMorph),
              gap: 32,
            }}
          >
            {titleChars.map(({ ch, beat }, idx) => {
              const k = easeOutBack(seg(t, beat, beat + 0.34), 1.25);
              if (t < beat) {
                return (
                  <span key={idx} style={{ width: 118, height: 118, display: 'inline-block', opacity: 0 }}>
                    {ch}
                  </span>
                );
              }
              return (
                <span
                  key={idx}
                  style={{
                    display: 'inline-block',
                    fontFamily: '"Yu Mincho", "Noto Serif SC", serif',
                    fontSize: 122,
                    fontWeight: 700,
                    color: '#10203a',
                    opacity: clamp01(k * 1.35),
                    transform: `translateY(${lerp(28, 0, clamp01(k)).toFixed(1)}px)`,
                    textShadow: '0 6px 24px rgba(4, 71, 155, 0.14)',
                  }}
                >
                  {ch}
                </span>
              );
            })}
          </div>

          <div
            style={{
              width: `${(dividerDraw * 380).toFixed(1)}px`,
              height: 1.5,
              background:
                'linear-gradient(90deg, rgba(20,98,189,0) 0%, #1462bd 50%, rgba(20,98,189,0) 100%)',
              marginTop: 14,
              marginBottom: 16,
            }}
          />

          <div
            style={{
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 16,
              letterSpacing: '0.32em',
              color: 'rgba(16, 32, 58, 0.72)',
              opacity: captionsIn,
              whiteSpace: 'nowrap',
            }}
          >
            HARI NO SORA · STARRING ヰ世界情緒
          </div>

          <div
            style={{
              marginTop: 10,
              fontFamily: '"Noto Sans SC", sans-serif',
              fontSize: 14.5,
              fontWeight: 700,
              letterSpacing: '0.2em',
              color: '#04479B',
              opacity: captionsIn * 0.92,
              whiteSpace: 'nowrap',
            }}
          >
            B站 EpiscopalChurch · 小红书 Amiens伊甸
          </div>
        </div>
      )}

      {/* Layer 4: Companion Flock Entering Smoothly After Hero Butterfly Takes Flight */}
      {t >= 9.0 && (
        <MorphoButterflies
          t={t}
          count={11}
          seedOffset={12}
          theme="light"
          opacity={easeOutCubic(seg(t, 9.0, 10.6)) * (1 - brightExitVeil * 0.5)}
        />
      )}

      {/* Luminous Porcelain-Sky Veil Bridging Seamlessly Into Bright Act 01 */}
      {brightExitVeil > 0.001 && (
        <AbsoluteFill style={{ backgroundColor: '#EEF6FF', opacity: brightExitVeil }} />
      )}
    </AbsoluteFill>
  );
};
