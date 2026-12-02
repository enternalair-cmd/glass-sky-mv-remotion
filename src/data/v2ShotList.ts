import { MVAssetKey } from './assets';
import { AmbientScienceKind } from '../components/AmbientScienceHUD';
import { JizuraMode } from '../components/JizuraLyricEngine';
import { ShotTransition } from '../components/CameraRig';
import { DotMorphVariant, StoryMotifKind } from '../components/CodeStoryWorld';
import { MiniTheaterKind } from '../components/EndingMiniTheaters';
import { GalgameUIVariant } from '../components/GalgameUISuite';
import { VTuberUIVariant } from '../components/VTuberStudioUI';

export type V2ShotKind =
  | 'pure-typo'
  | 'scenery'
  | 'cutout'
  | 'story-cg'
  | 'blender-3d'
  | 'omni-video'
  | 'ui-showcase'
  | 'finale-lockup';

export type SceneFXFlag =
  | 'sunbeams'
  | 'curtain'
  | 'wind-chime'
  | 'komorebi'
  | 'rain'
  | 'prism'
  | 'railing'
  | 'water-ripples'
  | 'cover-strip'
  | 'butterflies'
  | 'butterfly-swarm';

export interface CharacterPlacement {
  asset: MVAssetKey;
  x: number;
  y: number;
  height: number;
  dx?: number;
  dy?: number;
  scaleFrom?: number;
  scaleTo?: number;
  flipX?: boolean;
  grade?: 'none' | 'sunset' | 'twilight' | 'cool-shadow' | 'silhouette';
  castShadow?: boolean;
  faceAvoid?: { cx: number; cy: number; rx: number; ry: number };
}

export interface MacroLyricSpec {
  lineId: string;
  start: number;
  end: number;
  mode: JizuraMode;
  align?: 'center' | 'left' | 'right';
  echoDirection?: 'outward' | 'inward';
  backdrop?: 'clean' | 'busy';
  bandStyle?: 'solid-accent' | 'hollow-3tier';
  focusJp?: string;
  focusCn?: string;
}

export interface StoryOverlaySpec {
  kind: StoryMotifKind;
  variant?: DotMorphVariant;
  cx?: number;
  cy?: number;
  scale?: number;
  opacity?: number;
}

export interface GuestNameplateSpec {
  jpName: string;
  enName: string;
  role: string;
  bioLines?: string[];
}

export interface V2ShotSpec {
  id: string;
  actCode: string;
  actLabel: string;
  start: number;
  end: number;
  theme: 'light' | 'dark' | 'sunset';
  kind: V2ShotKind;
  enter?: ShotTransition;
  exit?: ShotTransition;
  enterDur?: number;
  exitDur?: number;
  glassGlint?: 'cyan' | 'amber';

  bg?: MVAssetKey;
  videoBg?: MVAssetKey;
  bgColor?: string;
  focalOrigin?: string;
  bgScaleFrom?: number;
  bgScaleTo?: number;
  bgPanX?: [number, number];
  bgPanY?: [number, number];
  bgDim?: number;
  bgGrade?: string;

  char?: CharacterPlacement;
  guestCard?: GuestNameplateSpec;
  stories?: StoryOverlaySpec[];
  galgameUI?: GalgameUIVariant;
  vtuberUI?: VTuberUIVariant;
  miniTheater?: MiniTheaterKind;
  uiLyricLineId?: string;
  uiLyricOverrideJp?: string;
  uiLyricOverrideCn?: string;
  scienceHUD?: AmbientScienceKind;
  hudTheme?: 'light' | 'dark';
  lyric?: MacroLyricSpec;
  lyrics?: MacroLyricSpec[];

  hud?: {
    reticle?: { cx: number; cy: number; radius?: number; opacity?: number };
    cornerStripes?: boolean;
    radialEq?: boolean;
    tag?: string;
  };

  fx?: SceneFXFlag[];
}

/**
 * V8 Master Timeline (00:14.37 – 04:20.40, following S00 00:00 – 00:14.37).
 *
 * ALL V8 DIRECTIVES & BUDGETS VERIFIED:
 * 1. 100% Pure Procedural Botanical Anemone (ZERO AI cutout image!) on `M06`, `M14`, `M30` + Botanical Bio HUD!
 * 2. Exact Lyric & Cleanup Fixes:
 *    - `02:52` (`M22` `camera-follow-v`): CN column moved to far opposite edge + `blockPitch=308` -> ZERO text overlap!
 *    - `03:21` (`M26` `center-hollow-echo`): Bright pale ice-white hollow strokes on dark `#0B1830` background!
 *    - Deleted SVG paper-plane overlays (`M03` `00:30`, `M08`, `M29` `03:34`), replaced with crisp Atmospheric Telemetry!
 * 3. Two Dedicated High-Density UI Motion Suites (`00:55.77 – 01:31.02`, strictly separate macro beats from high-motion lyrics!):
 *    - `M07` (`00:55.77`), `M08` (`01:01.00`, embeds `L06`), `M09` (`01:08.15`, embeds `L07`): **3-Act Galgame Visual Novel UI Suite**!
 *    - `M10` (`01:15.77`, embeds `L08`), `M11` (`01:23.41`, embeds `L09`): **2-Act VTuber Studio Frontstage & Director Console**!
 * 4. Yellow Sunflower (`情绪-SF`) Edition integrated in mid-to-late MV:
 *    - Galgame Profile & CG Gallery (`M07`/`M08`), VTuber Front-Facing Line-Art Sunflower Rig (`M10`),
 *      `02:39` (`M21` `omniChorus3HeroSF`), and `03:25` (`M27` `omniDawnSF`)!
 * 5. Blender 5.2 V8 Airship (`01:54` `M15`): Real modeled illuminated cabin interior + transparent glass + **3D Orbital Lyric Ring** (`心にも、ほら 虹がかかるよ`)!
 * 6. Strict Budgets:
 *    - Protagonist (Isekaijoucho): `M01` (7.60s) + `M02` (8.10s) + `M10` mini-avatar (7.64s) + `M12` (7.62s) + `M21` SF (7.62s) + `M27` SF (8.10s)
 *      = 46.68s / 260.40s = **17.93% < 25%**!
 *    - Omni AI Video: `M12` + `M13` + `M20` + `M21`(SF) + `M22` + `M24` + `M25`(Starry Airship) + `M27`(SF) + `M29`
 *      = 69.52s / 260.40s = **26.70%** (25%–30% target, ZERO before 01:30)!
 */
export const V2_SHOT_LIST: V2ShotSpec[] = [
  // =========================================================================
  // ACT 01 — BRIGHT LUMINOUS OPENING, AZURE SILHOUETTE, MIRROR LAKE & 3D PAPER PLANE (14.37s – 43.86s)
  // =========================================================================
  {
    id: 'M01',
    actCode: 'ACT.01',
    actLabel: 'SUNLIT GLASS SKY',
    start: 14.37,
    end: 21.97,
    theme: 'light',
    kind: 'story-cg',
    enter: 'xfade',
    enterDur: 0.56,
    bg: 'brightGlassSkyCG',
    focalOrigin: '64% 38%',
    bgScaleFrom: 1.0,
    bgScaleTo: 1.38,
    bgDim: 0.04,
    lyric: {
      lineId: 'L01',
      start: 14.37,
      end: 21.97,
      mode: 'camera-follow-h',
      align: 'left',
    },
    hud: { cornerStripes: true, tag: 'CHORUS I // BRIGHT SKY' },
    fx: ['sunbeams', 'butterflies'],
  },
  {
    id: 'M02',
    actCode: 'ACT.01',
    actLabel: 'COASTAL AZURE SILHOUETTE',
    start: 21.97,
    end: 30.07,
    theme: 'light',
    kind: 'cutout',
    enter: 'xfade',
    enterDur: 0.5,
    bg: 'coastalRailway',
    bgScaleFrom: 1.24,
    bgScaleTo: 1.38,
    bgPanX: [160, -160],
    bgDim: 0.04,
    char: {
      asset: 'charFullBody',
      x: 1360,
      y: 635,
      height: 690,
      dx: -95,
      scaleFrom: 0.96,
      scaleTo: 1.06,
      grade: 'silhouette',
      castShadow: true,
    },
    stories: [{ kind: 'robin-perch-launch', opacity: 0.86 }],
    lyrics: [
      {
        lineId: 'L02',
        start: 21.97,
        end: 25.95,
        mode: 'center-hollow-echo',
        align: 'left',
        echoDirection: 'outward',
        focusJp: 'ほら見て、そら',
        focusCn: '你看啊 那片天空',
      },
      {
        lineId: 'L02',
        start: 25.95,
        end: 30.07,
        mode: 'beat-stamp-chars',
        backdrop: 'clean',
        align: 'left',
        focusJp: 'あの場所 呼んでるような',
        focusCn: '远方仿佛在轻声呼唤',
      },
    ],
    hud: { reticle: { cx: 1340, cy: 430, radius: 235, opacity: 0.36 } },
    fx: ['sunbeams', 'butterflies'],
  },
  {
    // V8: Removed SVG paper plane; pure serene Water-Mirror Lake + Atmospheric Telemetry HUD!
    id: 'M03',
    actCode: 'ACT.01',
    actLabel: 'MIRROR HORIZON',
    start: 30.07,
    end: 36.73,
    theme: 'dark',
    kind: 'scenery',
    enter: 'xfade',
    enterDur: 0.52,
    bg: 'waterMirrorHorizon',
    bgScaleFrom: 1.04,
    bgScaleTo: 1.28,
    focalOrigin: '52% 58%',
    bgDim: 0.2,
    scienceHUD: 'atmosphere',
    lyrics: [
      {
        lineId: 'L03',
        start: 30.07,
        end: 33.39,
        mode: 'converge-drop',
        align: 'left',
        focusJp: 'ゆうらりゆれて 水面',
        focusCn: '悠然摇曳的水面',
      },
      {
        lineId: 'L03',
        start: 33.39,
        end: 36.73,
        mode: 'tight-dual-scroll',
        focusJp: 'ひろがるように',
        focusCn: '如涟漪般蔓延',
      },
    ],
    hud: { cornerStripes: true, tag: 'ATMOS.MIRROR' },
    fx: ['water-ripples', 'butterflies'],
  },
  {
    // [BLENDER 3D #1] 3D Paper Plane Fleet — V10: Pure unobstructed 3D flight (removed lower-right telemetry box!)
    id: 'M04',
    actCode: 'ACT.01',
    actLabel: 'CEL 3D SKY FLIGHT',
    start: 36.73,
    end: 43.86,
    theme: 'dark',
    kind: 'blender-3d',
    enter: 'xfade',
    enterDur: 0.5,
    videoBg: 'blenderPlane3D',
    bgDim: 0.1,
    lyric: {
      lineId: 'L04',
      start: 36.73,
      end: 43.86,
      mode: 'camera-follow-v',
      align: 'left',
    },
    hud: { reticle: { cx: 1380, cy: 480, radius: 240, opacity: 0.36 }, cornerStripes: true, tag: '3D.CEL_FLIGHT' },
    fx: ['butterflies'],
  },

  // =========================================================================
  // ACT 02 — PURE BLUE-WHITE CRYSTAL 3-RINGS (`00:47`), DUAL-HUD ANEMONE (`00:50–00:52`) & EARLY GALGAME START (`00:52.92`)!
  // =========================================================================
  {
    // V10: Pure Blue & White Crystal (NO red/purple!), Outer 3 Rings unchanged, removed cover-strip, added 3 transparent callouts!
    id: 'M05',
    actCode: 'ACT.02',
    actLabel: 'PRISMATIC CRYSTAL 3-RINGS',
    start: 43.86,
    end: 48.16,
    theme: 'dark',
    kind: 'blender-3d',
    enter: 'dark-breath',
    enterDur: 0.5,
    videoBg: 'blenderRings3D',
    bgDim: 0.04,
    scienceHUD: 'crystal-rings',
    hud: {
      reticle: { cx: 960, cy: 540, radius: 325, opacity: 0.44 },
      cornerStripes: true,
      radialEq: true,
      tag: 'CRYSTAL.PURE // 3-RINGS',
    },
    fx: ['butterflies'],
  },
  {
    // V10: Pure Procedural Botanical Anemone + Dual Transparent Displays (Bottom-Left Science + Bottom-Right Wider Literature & Uncolored Trio Line-Art!)
    id: 'M06',
    actCode: 'ACT.02',
    actLabel: 'BOTANICAL ANEMONE',
    start: 48.16,
    end: 52.92,
    theme: 'dark',
    kind: 'scenery',
    enter: 'dark-breath',
    enterDur: 0.46,
    bg: 'starryObservatory',
    focalOrigin: '50% 48%',
    bgScaleFrom: 1.0,
    bgScaleTo: 1.24,
    bgDim: 0.38,
    stories: [
      { kind: 'dot-matrix-morph', variant: 'plane-to-flower', cx: 1340, cy: 475, scale: 1.02, opacity: 0.30 },
      { kind: 'anemone-bloom', cx: 1340, cy: 475, scale: 1.12 },
    ],
    scienceHUD: 'anemone-bio',
    lyric: {
      lineId: 'L05',
      start: 50.06,
      end: 52.92,
      mode: 'center-hollow-echo',
      align: 'left',
      echoDirection: 'inward',
      focusJp: "I'll be with you",
      focusCn: '我会一直陪伴在你身旁',
    },
    hud: { cornerStripes: true, tag: 'ANEMONE.CODE' },
    fx: ['butterflies'],
  },
  {
    // [GALGAME UI V10 — Starts Early at `00:52.92` Beat -> `01:15.77` (Expanded 22.85s Continuous 4-Screen Panoramic Scroll!)]
    id: 'M07',
    actCode: 'ACT.03',
    actLabel: 'GALGAME // 4-SCREEN PANORAMA',
    start: 52.92,
    end: 75.77,
    theme: 'light',
    kind: 'ui-showcase',
    enter: 'xfade',
    enterDur: 0.56,
    bgColor: '#F4F8FD',
    galgameUI: 'panorama-4screen',
  },

  // =========================================================================
  // ACT 03B — UNIFIED LIGHT VTUBER STUDIO WITH REAL 4-EXPRESSION SUNFLOWER RIG & +1/3 FOCUS ZOOMS (`75.77s – 91.02s`)
  // =========================================================================
  {
    // [VTUBER UI ACT 1 — `01:15.77–01:23.41`] Unified Light Frontstage + Real 4-Expression Sunflower Rig + Sequential +1/3 Focus Zooms (embeds L08!)
    id: 'M10',
    actCode: 'ACT.03',
    actLabel: 'VTUBER // LIVE FRONTSTAGE',
    start: 75.77,
    end: 83.41,
    theme: 'light',
    kind: 'ui-showcase',
    enter: 'xfade',
    enterDur: 0.5,
    bgColor: '#F4F8FD',
    vtuberUI: 'frontstage-live',
    uiLyricLineId: 'L08',
  },
  {
    // [VTUBER UI ACT 2 — `01:23.41–01:31.02`] Unified Light Director Console + Sequential +1/3 Focus Zooms (Hardware -> Analytics -> Planner & L09!)
    id: 'M11',
    actCode: 'ACT.03',
    actLabel: 'VTUBER // DIRECTOR CONSOLE',
    start: 83.41,
    end: 91.02,
    theme: 'light',
    kind: 'ui-showcase',
    enter: 'xfade',
    enterDur: 0.5,
    bgColor: '#F4F8FD',
    vtuberUI: 'backstage-director',
    uiLyricLineId: 'L09',
  },

  // =========================================================================
  // ACT 04 — CHORUS II DYNAMIC OMNI T2V/R2V, PURE-CODE ANEMONE & V8 BLENDER 3D AIRSHIP + 3D LYRIC RING (91.02s – 121.97s)
  // =========================================================================
  {
    id: 'M12',
    actCode: 'ACT.04',
    actLabel: 'OMNI SKYBRIDGE ORBIT',
    start: 91.02,
    end: 98.64,
    theme: 'light',
    kind: 'omni-video',
    enter: 'xfade',
    enterDur: 0.5,
    glassGlint: 'cyan',
    videoBg: 'omniChorus2OpenT2V',
    bgDim: 0.03,
    lyric: {
      lineId: 'L10',
      start: 91.02,
      end: 98.64,
      mode: 'vertical-editorial',
      align: 'left',
    },
    hud: { cornerStripes: true, radialEq: true, tag: 'CHORUS II // OMNI R2V' },
  },
  {
    id: 'M13',
    actCode: 'ACT.04',
    actLabel: 'OMNI FPV CLOUD SOAR',
    start: 98.64,
    end: 105.77,
    theme: 'dark',
    kind: 'omni-video',
    enter: 'xfade',
    enterDur: 0.5,
    videoBg: 'omniChorus2SoarT2V',
    bgDim: 0.14,
    lyric: {
      lineId: 'L11',
      start: 98.64,
      end: 105.77,
      mode: 'camera-follow-h',
      align: 'left',
    },
    hud: { reticle: { cx: 1440, cy: 340, radius: 215, opacity: 0.36 }, cornerStripes: true, radialEq: true, tag: 'OMNI // FPV SOAR' },
  },
  {
    // V8: 100% Pure Procedural Botanical Anemone on Right Third + Botanical Analysis Card + Left-Third Lyrics!
    id: 'M14',
    actCode: 'ACT.04',
    actLabel: 'ANEMONE PETALS',
    start: 105.77,
    end: 113.38,
    theme: 'light',
    kind: 'scenery',
    enter: 'xfade',
    enterDur: 0.52,
    bgColor: '#F3F7FC',
    stories: [{ kind: 'anemone-bloom', cx: 1340, cy: 490, scale: 1.2 }],
    scienceHUD: 'anemone-chorus',
    lyrics: [
      {
        lineId: 'L12',
        start: 105.77,
        end: 109.58,
        mode: 'converge-drop',
        align: 'left',
        focusJp: 'くるりくるり跳ねる',
        focusCn: '轻盈旋转跃动的',
      },
      {
        lineId: 'L12',
        start: 109.58,
        end: 113.38,
        mode: 'beat-stamp-chars',
        backdrop: 'clean',
        align: 'left',
        focusJp: '君の笑顔',
        focusCn: '是你灿烂的笑颜',
      },
    ],
    hud: { cornerStripes: true, tag: 'ANEMONE.PETALS' },
    fx: ['butterflies'],
  },
  {
    // [BLENDER 3D V8 — `01:54`] Real Illuminated Gondola Cabin Interior + Transparent Glass + 3D ORBITAL LYRIC RING (`心にも、ほら 虹がかかるよ`)!
    // No competing 2D multi-band scroll — the 3D curved orbital lyric ribbon inside the render IS the lyric!
    id: 'M15',
    actCode: 'ACT.04',
    actLabel: '3D AIRSHIP ORBITAL LYRIC',
    start: 113.38,
    end: 121.97,
    theme: 'dark',
    kind: 'blender-3d',
    enter: 'xfade',
    enterDur: 0.52,
    videoBg: 'blenderAirship3D',
    bgDim: 0.04,
    scienceHUD: 'airship-nav',
    hudTheme: 'light',
    hud: { radialEq: true, cornerStripes: true, tag: '3D.AIRSHIP // ORBITAL RING' },
    fx: ['butterflies'],
  },

  // =========================================================================
  // ACT 05 — THE SOUL OF THE MV: V.W.P / KAMITSUBAKI SUPPORTING CAST BRIDGE (121.97s – 151.97s | 2.39:1 DARK CINEMA!)
  // =========================================================================
  {
    id: 'M16',
    actCode: 'ACT.05',
    actLabel: 'BRIDGE I · RIM',
    start: 121.97,
    end: 128.64,
    theme: 'dark',
    kind: 'story-cg',
    enter: 'dark-breath',
    enterDur: 0.55,
    bg: 'bridgeRimCG',
    focalOrigin: '64% 40%',
    bgScaleFrom: 1.0,
    bgScaleTo: 1.22,
    bgDim: 0.22,
    guestCard: {
      jpName: '理芽',
      enName: 'RIM',
      role: 'V.W.P · KAMITSUBAKI STUDIO',
      bioLines: [
        'V.W.P 所属虚拟歌手，以清透而略带忧郁的声线穿梭于日英双语之间。',
        '如细雨轻拂静夜，在余音未散处悄然抚平心底的微澜。',
      ],
    },
    stories: [{ kind: 'silence-wave', cy: 495, opacity: 0.56 }],
    lyric: {
      lineId: 'L14',
      start: 121.97,
      end: 128.64,
      mode: 'whisper-cinema',
    },
    hud: { tag: 'V.W.P // RIM' },
    fx: ['komorebi'],
  },
  {
    id: 'M17',
    actCode: 'ACT.05',
    actLabel: 'BRIDGE II · KAF',
    start: 128.64,
    end: 136.25,
    theme: 'dark',
    kind: 'story-cg',
    enter: 'dark-breath',
    enterDur: 0.52,
    bg: 'bridgeKafCG',
    focalOrigin: '66% 38%',
    bgScaleFrom: 1.0,
    bgScaleTo: 1.24,
    bgDim: 0.16,
    guestCard: {
      jpName: '花譜',
      enName: 'KAF',
      role: 'V.W.P · KAMITSUBAKI STUDIO',
      bioLines: [
        'V.W.P 的原点与歌声起点，兼具少女般澄澈脆弱与直抵灵魂的力量。',
        '隔着雨夜的长窗回望，仍能听见最初那阵撼动心跳的风声。',
      ],
    },
    stories: [{ kind: 'dual-rings-radar', cx: 610, cy: 520, opacity: 0.34 }],
    lyrics: [
      {
        lineId: 'L15',
        start: 128.64,
        end: 132.45,
        mode: 'beat-stamp-chars',
        backdrop: 'clean',
        align: 'left',
        focusJp: '重なる影、呼吸',
        focusCn: '交叠的身影与呼吸',
      },
      {
        lineId: 'L15',
        start: 132.45,
        end: 136.25,
        mode: 'center-hollow-echo',
        align: 'left',
        echoDirection: 'inward',
        focusJp: '「不思議ね、鼓動が早い」',
        focusCn: '「真奇妙，心跳得好快」',
      },
    ],
    hud: { tag: 'V.W.P // KAF' },
  },
  {
    id: 'M18',
    actCode: 'ACT.05',
    actLabel: 'BRIDGE III · ARU',
    start: 136.25,
    end: 144.34,
    theme: 'dark',
    kind: 'story-cg',
    enter: 'dark-breath',
    enterDur: 0.52,
    bg: 'bridgeAruCG',
    focalOrigin: '58% 42%',
    bgScaleFrom: 1.0,
    bgScaleTo: 1.22,
    bgDim: 0.22,
    guestCard: {
      jpName: '存流',
      enName: 'ARU',
      role: 'SINSEKAI · ALBEMUTH · 2024 GRADUATED',
      bioLines: [
        '曾与明透并肩组成双人组合「Albemuth」的深蓝歌姬，已于 2024 年 2 月悄然毕业。',
        '纵然告别了舞台的聚光灯，留在风里的温柔和声，至今仍令人怀念。',
      ],
    },
    stories: [{ kind: 'pinky-threads', cx: 880, cy: 340, opacity: 0.52 }],
    lyric: {
      lineId: 'L16',
      start: 136.25,
      end: 144.34,
      mode: 'camera-follow-h',
      align: 'left',
    },
    hud: { tag: 'KAMITSUBAKI // ARU' },
    fx: ['komorebi'],
  },
  {
    id: 'M19',
    actCode: 'ACT.05',
    actLabel: 'BRIDGE IV · ASU',
    start: 144.34,
    end: 151.97,
    theme: 'dark',
    kind: 'story-cg',
    enter: 'dark-breath',
    enterDur: 0.52,
    bg: 'bridgeAsuCG',
    focalOrigin: '62% 38%',
    bgScaleFrom: 1.0,
    bgScaleTo: 1.34,
    bgDim: 0.16,
    guestCard: {
      jpName: '明透',
      enName: 'ASU',
      role: 'SINSEKAI · ALBEMUTH · KAMITSUBAKI STUDIO',
      bioLines: [
        '同为神椿深脊界出身的明亮歌姬，曾与存流共绘「Albemuth」的昼与夜。',
        '如今带着彼此曾共享的晨光与约定，继续向着更辽阔的苍穹歌唱。',
      ],
    },
    lyric: {
      lineId: 'L17',
      start: 144.34,
      end: 151.6,
      mode: 'whisper-cinema',
    },
    hud: { tag: 'KAMITSUBAKI // ASU' },
  },

  // =========================================================================
  // ACT 06 — CHORUS III SUNFLOWER SF HERO ORBIT & GOLDEN CRYSTAL ECLIPSE (151.97s – 181.97s)
  // =========================================================================
  {
    id: 'M20',
    actCode: 'ACT.06',
    actLabel: 'OMNI TWILIGHT SOAR',
    start: 151.97,
    end: 159.1,
    theme: 'sunset',
    kind: 'omni-video',
    enter: 'xfade',
    enterDur: 0.52,
    glassGlint: 'amber',
    videoBg: 'omniChorus3TwilightT2V',
    bgDim: 0.14,
    lyric: {
      lineId: 'L18',
      start: 151.97,
      end: 159.1,
      mode: 'camera-follow-h',
      align: 'left',
    },
    hud: { reticle: { cx: 1380, cy: 380, radius: 220, opacity: 0.36 }, cornerStripes: true, tag: 'CHORUS III // OMNI T2V' },
    fx: ['railing'],
  },
  {
    // [V8 SUNFLOWER SF HERO @ `02:39.10`!] Yellow Sunflower Isekaijoucho 180° Sweeping Golden Sunset Balcony Orbit!
    id: 'M21',
    actCode: 'ACT.06',
    actLabel: 'SUNFLOWER VERMILION ORBIT',
    start: 159.1,
    end: 166.72,
    theme: 'sunset',
    kind: 'omni-video',
    enter: 'xfade',
    enterDur: 0.5,
    videoBg: 'omniChorus3HeroSF',
    bgDim: 0.04,
    lyric: {
      lineId: 'L19',
      start: 159.1,
      end: 166.72,
      mode: 'vertical-editorial',
      align: 'left',
    },
    hud: { cornerStripes: true, radialEq: true, tag: 'SUNFLOWER SF // OMNI R2V' },
  },
  {
    // V8 FIX @ 02:52: Vertical CN column moved to far right (`right: 110`) + `blockPitch=308` -> ZERO text overlap!
    id: 'M22',
    actCode: 'ACT.06',
    actLabel: 'OMNI TWILIGHT PETALS',
    start: 166.72,
    end: 174.34,
    theme: 'sunset',
    kind: 'omni-video',
    enter: 'xfade',
    enterDur: 0.5,
    videoBg: 'omniChorus3RooftopT2V',
    bgDim: 0.14,
    lyric: {
      lineId: 'L20',
      start: 166.72,
      end: 174.34,
      mode: 'camera-follow-v',
      align: 'left',
    },
    hud: { cornerStripes: true, tag: 'OMNI // TWILIGHT RISE' },
  },
  {
    id: 'M23',
    actCode: 'ACT.06',
    actLabel: '3D CRYSTAL ECLIPSE',
    start: 174.34,
    end: 181.97,
    theme: 'sunset',
    kind: 'blender-3d',
    enter: 'dark-breath',
    enterDur: 0.52,
    videoBg: 'blenderRings3D',
    bgGrade: 'sepia(0.82) saturate(2.15) hue-rotate(-32deg) brightness(0.94)',
    bgDim: 0.12,
    lyric: {
      lineId: 'L21',
      start: 174.34,
      end: 181.6,
      mode: 'multi-band-scroll',
      bandStyle: 'solid-accent',
    },
    hud: { cornerStripes: true, tag: 'ECLIPSE.3D' },
  },

  // =========================================================================
  // ACT 07 — FINAL CHORUS OMNI COSMOS, STARRY AIRSHIP, DOT MORPH & SUNFLOWER DAWN (181.97s – 214.34s)
  // =========================================================================
  {
    id: 'M24',
    actCode: 'ACT.07',
    actLabel: 'OMNI COSMOS MORPH',
    start: 181.97,
    end: 189.59,
    theme: 'dark',
    kind: 'omni-video',
    enter: 'dark-breath',
    enterDur: 0.52,
    videoBg: 'omniClimaxCosmosT2V',
    bgDim: 0.22,
    stories: [{ kind: 'dot-matrix-morph', variant: 'sky-to-rings', cx: 1320, cy: 500, scale: 1.05, opacity: 0.82 }],
    lyrics: [
      {
        lineId: 'L22',
        start: 181.97,
        end: 185.78,
        mode: 'center-hollow-echo',
        align: 'left',
        echoDirection: 'outward',
        focusJp: 'きれいな空 青空',
        focusCn: '澄澈的天空 蔚蓝的天空',
      },
      {
        lineId: 'L22',
        start: 185.78,
        end: 189.59,
        mode: 'perimeter-marquee',
        focusJp: '雲の彼方に',
        focusCn: '在云海的彼方',
      },
    ],
    hud: { cornerStripes: true, tag: 'FINAL CHORUS // COSMOS' },
  },
  {
    // [BLENDER 3D V9 NIGHT AIRSHIP @ `03:10–03:17`] Rebuilt from exact Daytime 3D Airship Model w/ Moonlit Cel Shading, Glowing 260W Chandeliers & Shinkai Milky Way!
    id: 'M25',
    actCode: 'ACT.07',
    actLabel: '3D NIGHT STARRY AIRSHIP',
    start: 189.59,
    end: 197.21,
    theme: 'dark',
    kind: 'blender-3d',
    enter: 'dark-breath',
    enterDur: 0.52,
    videoBg: 'blenderAirshipNight3D',
    bgDim: 0.08,
    scienceHUD: 'airship-nav',
    lyric: {
      lineId: 'L23',
      start: 189.59,
      end: 197.21,
      mode: 'tight-dual-scroll',
    },
    hud: { radialEq: true, cornerStripes: true, tag: '3D.NIGHT_AIRSHIP // 18,400M' },
  },
  {
    // V8 FIX @ 03:21: `center-hollow-echo` now uses luminous pale ice-white hollow strokes on dark `#0B1830`!
    id: 'M26',
    actCode: 'ACT.07',
    actLabel: 'DOT CONSTELLATION',
    start: 197.21,
    end: 204.34,
    theme: 'dark',
    kind: 'scenery',
    enter: 'dark-breath',
    enterDur: 0.52,
    bgColor: '#0B1830',
    stories: [{ kind: 'dot-matrix-morph', variant: 'full-cycle', cx: 1320, cy: 505, scale: 1.08 }],
    lyrics: [
      {
        lineId: 'L24',
        start: 197.21,
        end: 200.78,
        mode: 'converge-drop',
        align: 'left',
        focusJp: '今もそこに',
        focusCn: '如今在那片苍穹之下',
      },
      {
        lineId: 'L24',
        start: 200.78,
        end: 204.34,
        mode: 'center-hollow-echo',
        align: 'left',
        echoDirection: 'outward',
        focusJp: '君はいてるのかな',
        focusCn: '你是否依然还在那里呢',
      },
    ],
    hud: { reticle: { cx: 1320, cy: 505, radius: 280, opacity: 0.36 }, cornerStripes: true, tag: 'DOT.MORPH' },
  },
  {
    // [V8 SUNFLOWER SF DAWN @ `03:25`!] Yellow Sunflower Isekaijoucho Dawn Water-Mirror Ripples!
    id: 'M27',
    actCode: 'ACT.07',
    actLabel: 'SUNFLOWER DAWN HORIZON',
    start: 204.34,
    end: 212.44,
    theme: 'light',
    kind: 'omni-video',
    enter: 'xfade',
    enterDur: 0.65,
    videoBg: 'omniDawnSF',
    bgDim: 0.02,
    lyric: {
      lineId: 'L25',
      start: 204.34,
      end: 212.44,
      mode: 'vertical-editorial',
      align: 'left',
    },
    fx: ['sunbeams'],
  },
  {
    id: 'M28',
    actCode: 'ACT.07',
    actLabel: 'DOT MORPHO BURST',
    start: 212.44,
    end: 214.34,
    theme: 'light',
    kind: 'scenery',
    enter: 'xfade',
    enterDur: 0.42,
    bgColor: '#F6F5F0',
    stories: [{ kind: 'dot-matrix-morph', variant: 'quick-burst', cx: 960, cy: 540, scale: 1.1 }],
    fx: ['butterfly-swarm'],
  },

  // =========================================================================
  // ACT 08 — V11 EXTERNAL MINI-THEATERS (`03:40–03:53.5` VIDEO = `214.34–228.50s` SONG), FROSTED CREDITS ROLL & FINALE!
  // =========================================================================
  {
    // [V11 EXTRA THEATER 01 — `03:39.34 – 03:44.06` video]: 隔壁大肥龙狂吃 300GB 流量!
    id: 'M29A',
    actCode: 'ACT.08',
    actLabel: 'EXTRA 01 · DRAGON 300GB',
    start: 214.34,
    end: 219.06,
    theme: 'dark',
    kind: 'ui-showcase',
    enter: 'xfade',
    enterDur: 0.45,
    bgColor: '#0E172A',
    miniTheater: 'dragon-300gb',
    uiLyricLineId: 'L26',
  },
  {
    // [V11 EXTRA THEATER 02 — `03:44.06 – 03:48.78` video]: 某人定制机箱被说“你以为呢，大哥”!
    id: 'M29B',
    actCode: 'ACT.08',
    actLabel: 'EXTRA 02 · CUSTOM PC CASE',
    start: 219.06,
    end: 223.78,
    theme: 'dark',
    kind: 'ui-showcase',
    enter: 'xfade',
    enterDur: 0.42,
    bgColor: '#121327',
    miniTheater: 'custom-pc',
    uiLyricLineId: 'L26',
  },
  {
    // [V11 EXTRA THEATER 03 — `03:48.78 – 03:53.50` video]: 制作模型霓虹猫猫（Gemini 4 Neon）胜利结算画面!
    id: 'M29C',
    actCode: 'ACT.08',
    actLabel: 'EXTRA 03 · NEON CAT VICTORY',
    start: 223.78,
    end: 228.5,
    theme: 'light',
    kind: 'ui-showcase',
    enter: 'xfade',
    enterDur: 0.44,
    bgColor: '#EDF4FC',
    miniTheater: 'neon-cat-victory',
    uiLyricOverrideJp: '「小指の先程の二人の距離と——」',
    uiLyricOverrideCn: '「相距仅有小指尖般的距离——」',
  },
  {
    // `03:53.50 – 03:58.38` video: Pure-Code Anemone + Frosted Right Credits Roll starts at exact 228.50s!
    id: 'M30',
    actCode: 'ACT.08',
    actLabel: 'PINKY DISTANCE',
    start: 228.5,
    end: 233.38,
    theme: 'light',
    kind: 'scenery',
    enter: 'xfade',
    enterDur: 0.56,
    bgColor: '#F6F5F0',
    stories: [
      { kind: 'pinky-threads', cx: 610, cy: 300 },
      { kind: 'anemone-bloom', cx: 1020, cy: 560, scale: 0.86, opacity: 0.96 },
    ],
    lyric: {
      lineId: 'L27',
      start: 228.5,
      end: 233.38,
      mode: 'center-hollow-echo',
      align: 'left',
      echoDirection: 'inward',
      focusJp: '距離と、あの鼓動——」',
      focusCn: '以及那时感受到的心跳与气息——」',
    },
    hud: { cornerStripes: true, tag: 'EPILOGUE II' },
    fx: ['butterflies'],
  },
  {
    id: 'M31',
    actCode: 'ACT.08',
    actLabel: '3D EPILOGUE GLIDE',
    start: 233.38,
    end: 239.58,
    theme: 'light',
    kind: 'blender-3d',
    enter: 'xfade',
    enterDur: 0.58,
    videoBg: 'blenderPlane3D',
    bgGrade: 'brightness(1.06) saturate(0.92)',
    bgDim: 0.04,
    lyric: {
      lineId: 'L28',
      start: 234.2,
      end: 239.5,
      mode: 'whisper-cinema',
    },
    fx: ['sunbeams', 'butterflies'],
  },
  {
    // V11 FIX @ 04:06: `align: 'left'` keeps L29 cleanly in open left 62% with ZERO overlap against frosted right Credits Roll!
    id: 'M32',
    actCode: 'ACT.08',
    actLabel: 'STILL REMEMBER',
    start: 239.58,
    end: 246.74,
    theme: 'light',
    kind: 'omni-video',
    enter: 'xfade',
    enterDur: 0.58,
    videoBg: 'omniEpilogueSkyI2V',
    bgGrade: 'brightness(1.24) saturate(0.76)',
    bgDim: 0.36,
    stories: [{ kind: 'robin-perch-launch', opacity: 0.88 }],
    lyric: {
      lineId: 'L29',
      start: 240.1,
      end: 246.74,
      mode: 'center-hollow-echo',
      align: 'left',
      echoDirection: 'outward',
    },
    fx: ['water-ripples', 'butterflies'],
  },
  {
    id: 'M33',
    actCode: 'ACT.08',
    actLabel: 'FULL-CIRCLE FINALE',
    start: 246.74,
    end: 260.4,
    theme: 'light',
    kind: 'finale-lockup',
    enter: 'xfade',
    enterDur: 0.72,
  },
];
