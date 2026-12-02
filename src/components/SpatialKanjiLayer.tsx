import React from 'react';
import { easeOutExpo, seg } from '../lib/motion';

export interface SpatialGlyphSpec {
  char: string;
  x: number;
  y: number;
  size: number;
  /** Depth multiplier: < 1 = distant background, 1 = midplane, > 1 = foreground */
  depth: number;
  /** Delay in seconds relative to scene start for staggered easeOutExpo entrance */
  delay?: number;
  /** 'solid' = crisp Mincho fill, 'hollow' = architectural outline, 'mono' = JetBrains Mono English/code */
  variant?: 'solid' | 'hollow' | 'mono';
  opacity?: number;
  color?: string;
  strokeColor?: string;
  rotateDeg?: number;
}

interface SpatialKanjiLayerProps {
  /** Local elapsed time in seconds within the current scene */
  lt: number;
  glyphs: SpatialGlyphSpec[];
  /** Virtual camera translation in pixels; each glyph scales this by its depth! */
  camX?: number;
  camY?: number;
  /** Scene-level master opacity */
  opacity?: number;
}

/**
 * Single-Character Spatial Art Typography Engine.
 * Splits Japanese kanji/kana, Chinese, or English tokens into individual architectural
 * glyphs floating across distinct 2.5D parallax depth planes (inspired by 《玻璃の空》
 * album cover calligraphy & high-craft anime MV kinetic typography).
 */
export const SpatialKanjiLayer: React.FC<SpatialKanjiLayerProps> = ({
  lt,
  glyphs,
  camX = 0,
  camY = 0,
  opacity = 1,
}) => {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        opacity,
      }}
    >
      {glyphs.map((g, idx) => {
        const delay = g.delay ?? idx * 0.08;
        const enter = easeOutExpo(seg(lt, delay, delay + 1.05));
        const px = g.x + camX * g.depth;
        const py = g.y + camY * g.depth + (1 - enter) * 34 * Math.min(1.3, g.depth);
        const variant = g.variant ?? 'solid';
        const isMono = variant === 'mono';
        const isHollow = variant === 'hollow';
        const alpha = (g.opacity ?? (isHollow ? 0.28 : 0.85)) * enter;
        if (alpha < 0.01) return null;

        return (
          <div
            key={`${g.char}_${idx}`}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              transform: `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%) rotate(${g.rotateDeg ?? 0}deg)`,
              fontFamily: isMono
                ? '"JetBrains Mono", monospace'
                : '"Yu Mincho", "Noto Serif SC", serif',
              fontSize: g.size,
              fontWeight: 700,
              lineHeight: 1,
              letterSpacing: isMono ? '0.24em' : '0.04em',
              color: isHollow ? 'transparent' : g.color ?? '#ffffff',
              WebkitTextStroke: isHollow
                ? `1.4px ${g.strokeColor ?? g.color ?? 'rgba(255,255,255,0.65)'}`
                : undefined,
              textShadow:
                !isHollow && (g.opacity ?? 0.85) > 0.45
                  ? '0 8px 28px rgba(3, 24, 66, 0.28)'
                  : undefined,
              opacity: alpha,
              userSelect: 'none',
              whiteSpace: 'nowrap',
            }}
          >
            {g.char}
          </div>
        );
      })}
    </div>
  );
};

interface CoverWallTypographyProps {
  /** Local elapsed seconds */
  lt: number;
  /** Vertical dive parallax shift */
  camY?: number;
  camX?: number;
  /** Split opening progress (0 = compact album-cover wall, 1 = parted gracefully left & right) */
  splitProgress?: number;
  opacity?: number;
}

/**
 * Direct visual homage to the original 《玻璃の空》 album cover:
 * Repeating vertical Mincho calligraphy matrix ("空 玻 璃 の" shifted per column)
 * that glides and parts smoothly across 2.5D depth planes!
 */
export const CoverWallTypography: React.FC<CoverWallTypographyProps> = ({
  lt,
  camY = 0,
  camX = 0,
  splitProgress = 0,
  opacity = 1,
}) => {
  const cols = [
    ['空', '玻', '璃', 'の'],
    ['の', '空', '玻', '璃'],
    ['璃', 'の', '空', '玻'],
    ['玻', '璃', 'の', '空'],
  ];

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        opacity,
      }}
    >
      {cols.map((col, ci) => {
        // Columns 0..1 drift slightly right, 2..3 drift slightly left as they part
        const sideDir = ci < 2 ? 1 : -1;
        const colDepth = 0.85 + ci * 0.14;
        const baseX = 1150 + (3 - ci) * 165;
        const spreadX = sideDir * splitProgress * (120 + ci * 36);

        return col.map((ch, ri) => {
          const delay = ci * 0.08 + ri * 0.07;
          const enter = easeOutExpo(seg(lt, delay, delay + 0.95));
          const x = baseX + spreadX + camX * colDepth;
          const y = 188 + ri * 176 + camY * colDepth + (1 - enter) * 42;
          const isHighlight = (ci + ri) % 3 === 0;
          return (
            <div
              key={`${ci}_${ri}`}
              style={{
                position: 'absolute',
                left: 0,
                top: 0,
                transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`,
                fontFamily: '"Yu Mincho", "Noto Serif SC", serif',
                fontSize: 112,
                fontWeight: 700,
                color: isHighlight ? '#FFFFFF' : 'rgba(244, 249, 255, 0.82)',
                textShadow: '0 6px 26px rgba(2, 34, 88, 0.36)',
                opacity: enter * (1 - splitProgress * 0.45),
                userSelect: 'none',
              }}
            >
              {ch}
            </div>
          );
        });
      })}

      {/* Vertical boxed "H A R I  N O  S O R A" seal right below the rightmost column (cover hallmark!) */}
      <div
        style={{
          position: 'absolute',
          left: 1646 + camX * 1.15 + splitProgress * 140,
          top: 790 + camY * 1.15,
          transform: 'translate(-50%, -50%)',
          display: 'flex',
          flexDirection: 'column',
          gap: 3,
          opacity: easeOutExpo(seg(lt, 0.4, 1.3)) * (1 - splitProgress * 0.5),
        }}
      >
        {'HARINOSORA'.split('').map((c, idx) => (
          <div
            key={idx}
            style={{
              width: 24,
              height: 22,
              backgroundColor: 'rgba(255, 255, 255, 0.92)',
              color: '#04479B',
              fontFamily: '"JetBrains Mono", monospace',
              fontSize: 13,
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: idx === 3 || idx === 5 ? 8 : 0,
            }}
          >
            {c}
          </div>
        ))}
      </div>
    </div>
  );
};
