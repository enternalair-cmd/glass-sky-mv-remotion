import React from 'react';
import { getAudioEnergy, getBeatPulse, smoothstep } from '../lib/audio';
import { easeInOutQuart, morphTrack } from '../lib/motion';

export interface EmblemMaskZone {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  /** How strong the attenuation is at the center of the subject (0 = fully hidden, 0.12 = subtle ghost). Default 0.08 */
  coreVisibility?: number;
}

export interface MorphEmblemSVGProps {
  frame: number;
  fps: number;
  /** Unique SVG ID suffix per scene instance so mask/gradient IDs never collide during overlaps */
  idSuffix: string;
  /** Scene-level overall opacity multiplier (e.g. 0.34 behind portrait so it stays elegant & uncluttered) */
  opacityScale?: number;
  /** Optional smooth radial subject-clearance zones for baked-illustration scenes where emblem cannot go behind PNG */
  maskZones?: EmblemMaskZone[];
  /** Optional subtle camera parallax offset so the emblem participates in 3D spatial depth */
  offsetX?: number;
  offsetY?: number;
  /** Override theme colors ('auto' follows timeline) */
  tone?: 'auto' | 'light' | 'dark';
  /** Enable full 4m20s timeline keyframes (default false preserves 48s Part I coda lock) */
  fullMode?: boolean;
}

export const MorphEmblemSVG: React.FC<MorphEmblemSVGProps> = ({
  frame,
  fps,
  idSuffix,
  opacityScale = 1,
  maskZones = [],
  offsetX = 0,
  offsetY = 0,
  tone = 'auto',
  fullMode = false,
}) => {
  const t = frame / fps;
  const energy = getAudioEnergy(frame);
  const pulse = getBeatPulse(t, 0.22);

  // Continuous cross-scene coordinates carefully positioned to frame (never fight) the protagonist
  const cxKeys: [number, number][] = fullMode
    ? [
        [0.0, 960], [4.0, 960], [5.5, 1215], [12.5, 1215], [14.2, 960],
        [15.4, 960], [21.4, 960], [22.8, 1378], [29.4, 1378], [31.0, 595],
        [36.2, 595], [37.8, 1305], [43.4, 1305], [45.2, 620], [59.8, 620],
        [61.8, 1340], [75.0, 1340], [77.0, 1280], [90.2, 1280], [92.2, 540],
        [105.0, 540], [107.0, 1340], [120.5, 1340], [123.0, 960], [150.8, 960],
        [153.2, 1320], [181.0, 1320], [183.2, 960], [196.0, 1340], [212.5, 1340],
        [216.5, 960], [260.4, 960],
      ]
    : [
        [0.0, 960], [4.0, 960], [5.5, 1215], [12.5, 1215], [14.2, 960],
        [15.4, 960], [21.4, 960], [22.8, 1378], [29.4, 1378], [31.0, 595],
        [36.2, 595], [37.8, 1305], [43.4, 1305], [44.9, 960], [48.0, 960],
      ];

  const cyKeys: [number, number][] = fullMode
    ? [
        [0.0, 520], [4.0, 520], [5.5, 332], [12.5, 332], [14.2, 540],
        [15.4, 126], [21.4, 126], [22.8, 425], [29.4, 425], [31.0, 765],
        [36.2, 765], [37.8, 455], [43.4, 455], [45.2, 480], [59.8, 480],
        [61.8, 440], [75.0, 440], [77.0, 470], [90.2, 470], [92.2, 420],
        [105.0, 420], [107.0, 430], [120.5, 430], [123.0, 540], [150.8, 540],
        [153.2, 410], [181.0, 410], [183.2, 300], [196.0, 455], [212.5, 455],
        [216.5, 520], [260.4, 520],
      ]
    : [
        [0.0, 520], [4.0, 520], [5.5, 332], [12.5, 332], [14.2, 540],
        [15.4, 126], [21.4, 126], [22.8, 425], [29.4, 425], [31.0, 765],
        [36.2, 765], [37.8, 455], [43.4, 455], [44.9, 526], [48.0, 526],
      ];

  const scaleKeys: [number, number][] = fullMode
    ? [
        [0.0, 1.38], [4.0, 1.38], [5.5, 1.24], [12.5, 1.24], [14.2, 0.56],
        [15.4, 1.44], [21.4, 1.44], [22.8, 1.36], [29.4, 1.36], [31.0, 2.32],
        [36.2, 2.32], [37.8, 1.92], [43.4, 1.92], [45.2, 1.65], [59.8, 1.65],
        [61.8, 1.28], [75.0, 1.28], [77.0, 1.52], [90.2, 1.52], [92.2, 1.48],
        [105.0, 1.48], [107.0, 1.36], [120.5, 1.36], [123.0, 1.05], [150.8, 0.72],
        [153.2, 1.75], [181.0, 1.75], [183.2, 1.48], [196.0, 2.05], [212.5, 2.05],
        [216.5, 1.24], [244.0, 1.24], [250.0, 1.38], [260.4, 1.38],
      ]
    : [
        [0.0, 1.38], [4.0, 1.38], [5.5, 1.24], [12.5, 1.24], [14.2, 0.56],
        [15.4, 1.44], [21.4, 1.44], [22.8, 1.36], [29.4, 1.36], [31.0, 2.32],
        [36.2, 2.32], [37.8, 1.92], [43.4, 1.92], [44.9, 1.12], [48.0, 1.12],
      ];

  const cx = morphTrack(cxKeys, t, easeInOutQuart);
  const cy = morphTrack(cyKeys, t, easeInOutQuart);
  const scaleX = morphTrack(scaleKeys, t, easeInOutQuart);

  // Perspective flatten on water mirror surface in SC.03!
  const scaleYRatio = morphTrack(
    [
      [0.0, 1.0],
      [29.4, 1.0],
      [31.0, 0.21],
      [36.2, 0.21],
      [37.8, 1.0],
      [260.4, 1.0],
    ],
    t,
    easeInOutQuart,
  );

  const useDark = tone === 'auto' ? smoothstep(13.9, 14.5, t) > 0.5 : tone === 'dark';

  const strokeMain = useDark
    ? `rgba(224, 244, 255, ${(0.34 + pulse * 0.1).toFixed(3)})`
    : `rgba(20, 98, 189, ${(0.28 + pulse * 0.08).toFixed(3)})`;
  const strokeAccent = useDark ? '#bae6fd' : '#1a75d2';
  const fadeEnd = fullMode ? 1 - smoothstep(256.5, 260.2, t) : 1 - smoothstep(46.9, 48.0, t);

  // Continuous deliberate celestial rotation (never oscillating!)
  const rotOuter = t * 10;
  const rotMid = -t * 15;
  const rotInner = t * 21;
  const ringExpand = energy.low * 6;

  const hasMask = maskZones.length > 0;
  const maskId = `emblemSubjectMask_${idSuffix}`;

  return (
    <svg
      width={1920}
      height={1080}
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        opacity: fadeEnd * opacityScale,
      }}
    >
      {hasMask && (
        <defs>
          {maskZones.map((z, idx) => {
            const coreGrey = Math.round(Math.max(0, Math.min(1, z.coreVisibility ?? 0.08)) * 255);
            const midGrey = Math.round(Math.min(1, (z.coreVisibility ?? 0.08) + 0.35) * 255);
            return (
              <radialGradient
                key={idx}
                id={`emblemZoneGrad_${idSuffix}_${idx}`}
                cx="50%"
                cy="50%"
                r="50%"
              >
                <stop offset="0%" stopColor={`rgb(${coreGrey},${coreGrey},${coreGrey})`} />
                <stop offset="58%" stopColor={`rgb(${coreGrey},${coreGrey},${coreGrey})`} />
                <stop offset="82%" stopColor={`rgb(${midGrey},${midGrey},${midGrey})`} />
                <stop offset="100%" stopColor="rgb(255,255,255)" />
              </radialGradient>
            );
          })}
          <mask id={maskId}>
            <rect width={1920} height={1080} fill="white" />
            {maskZones.map((z, idx) => (
              <ellipse
                key={idx}
                cx={z.cx}
                cy={z.cy}
                rx={z.rx}
                ry={z.ry}
                fill={`url(#emblemZoneGrad_${idSuffix}_${idx})`}
              />
            ))}
          </mask>
        </defs>
      )}

      <g mask={hasMask ? `url(#${maskId})` : undefined}>
        <g
          transform={`translate(${(cx + offsetX).toFixed(1)}, ${(cy + offsetY).toFixed(1)}) scale(${scaleX.toFixed(3)}, ${(scaleX * scaleYRatio).toFixed(3)})`}
        >
          {/* Outer dashed glass meridian */}
          <g transform={`rotate(${rotOuter.toFixed(2)})`}>
            <circle
              cx={0}
              cy={0}
              r={194 + ringExpand}
              fill="none"
              stroke={strokeMain}
              strokeWidth={1.05}
              strokeDasharray="10 15"
            />
            <circle cx={194 + ringExpand} cy={0} r={3.4} fill={strokeAccent} opacity={0.85} />
            <circle cx={-(194 + ringExpand)} cy={0} r={2.4} fill={strokeMain} />
            <line
              x1={185 + ringExpand}
              y1={0}
              x2={205 + ringExpand}
              y2={0}
              stroke={strokeAccent}
              strokeWidth={1.1}
              opacity={0.85}
            />
          </g>

          {/* Mid broken architectural arc */}
          <g transform={`rotate(${rotMid.toFixed(2)})`}>
            <circle
              cx={0}
              cy={0}
              r={142 + ringExpand * 0.65}
              fill="none"
              stroke={strokeAccent}
              strokeWidth={1.35}
              strokeDasharray="86 26 14 28 46 24"
              opacity={0.72}
            />
          </g>

          {/* Inner precision reticle + cardinal ticks */}
          <g transform={`rotate(${rotInner.toFixed(2)})`}>
            <circle
              cx={0}
              cy={0}
              r={90 + ringExpand * 0.4}
              fill="none"
              stroke={strokeMain}
              strokeWidth={0.95}
              opacity={0.76}
            />
            {[0, 90, 180, 270].map((deg) => (
              <line
                key={deg}
                x1={82}
                y1={0}
                x2={97}
                y2={0}
                stroke={strokeAccent}
                strokeWidth={1.35}
                opacity={0.8}
                transform={`rotate(${deg})`}
              />
            ))}
          </g>
        </g>
      </g>
    </svg>
  );
};
