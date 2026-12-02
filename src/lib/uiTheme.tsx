import React from 'react';
import { clamp01, lerp } from './audio';
import { easeInOutQuart, easeOutCubic, easeOutExpo, seg } from './motion';

/**
 * V9 Unified Light Architectural UI Design System (`bureau.ts` & `shoggoth.ts` motion craft):
 * - Single harmonious daylight porcelain/ice-mist glass base across ALL UI modules (Galgame, VTuber, Callout Telemetry).
 * - Restrained 2-accent gradient harmony: Glass-Sky Cerulean (`#0D56A6 -> #38BDF8`) + Sunflower Amber-Gold (`#D9960A -> #FACC15`).
 * - Shared `pdoom-video` camera focus/zoom/whip-pan blender + left-to-right color sweep + line-to-panel unfold primitives.
 */

export const UI_FONT_MONO = '"JetBrains Mono", "Consolas", monospace';
export const UI_FONT_SERIF = '"Yu Mincho", "Noto Serif SC", serif';
export const UI_FONT_SANS = '"Noto Sans SC", "Hiragino Sans", sans-serif';

export const LIGHT_UI = {
  paper: '#F4F8FD',
  surface: 'linear-gradient(145deg, rgba(253, 254, 255, 0.95) 0%, rgba(235, 245, 255, 0.91) 100%)',
  surfaceSolid: '#F8FBFF',
  surfaceTint: 'rgba(226, 239, 253, 0.78)',
  surfaceInset: 'rgba(216, 233, 252, 0.56)',
  ink: '#0F2544',
  inkSoft: '#45648A',
  inkFaint: 'rgba(15, 37, 68, 0.42)',
  border: 'rgba(14, 92, 173, 0.28)',
  borderStrong: 'rgba(14, 92, 173, 0.58)',
  accent: '#0E5CAD',
  accentBright: '#2994EC',
  accentGrad: 'linear-gradient(90deg, #0D56A6 0%, #2488E5 58%, #38BDF8 100%)',
  accentGradSoft: 'linear-gradient(90deg, rgba(13, 86, 166, 0.14) 0%, rgba(56, 189, 248, 0.06) 100%)',
  sun: '#D4920A',
  sunBright: '#F5B81D',
  sunGrad: 'linear-gradient(90deg, #D4920A 0%, #F2B51A 60%, #FDE047 100%)',
  sunBg: 'linear-gradient(135deg, rgba(254, 249, 224, 0.96) 0%, rgba(254, 240, 186, 0.86) 100%)',
  reject: '#C94A5A',
  shadow: '0 18px 46px rgba(15, 37, 68, 0.14), 0 3px 12px rgba(14, 92, 173, 0.08)',
  shadowLift: '0 24px 60px rgba(15, 37, 68, 0.18), 0 4px 16px rgba(14, 92, 173, 0.12)',
} as const;

export interface CamState {
  /** World X coordinate locked to viewport center (960) */
  x: number;
  /** World Y coordinate locked to viewport center (540) */
  y: number;
  /** Zoom factor (`1.0` = full 1920x1080 overview; `1.33` = +1/3 focus zoom) */
  zoom: number;
  /** Subtle camera roll in degrees */
  rot: number;
}

export function lerpCam(a: CamState, b: CamState, k: number): CamState {
  const c = clamp01(k);
  return {
    x: lerp(a.x, b.x, c),
    y: lerp(a.y, b.y, c),
    zoom: lerp(a.zoom, b.zoom, c),
    rot: lerp(a.rot, b.rot, c),
  };
}

/**
 * Exact `bureau.ts` layered camera evaluator: starts at `keyframes[0]` and smoothly blends
 * through timed transitions (`[tStart, tEnd, targetCam, easing]`).
 */
export function evalCameraTrack(
  lt: number,
  initial: CamState,
  steps: Array<{ t0: number; t1: number; cam: CamState; ease?: (x: number) => number }>,
): CamState {
  let cur = { ...initial };
  for (const st of steps) {
    if (lt >= st.t0) {
      const fn = st.ease ?? easeInOutQuart;
      const p = fn(seg(lt, st.t0, st.t1));
      cur = lerpCam(cur, st.cam, p);
    }
  }
  return cur;
}

export function camTransformCSS(cam: CamState): string {
  return `translate3d(960px, 540px, 0) rotate(${cam.rot.toFixed(3)}deg) scale(${cam.zoom.toFixed(4)}) translate3d(${(-cam.x).toFixed(1)}px, ${(-cam.y).toFixed(1)}px, 0)`;
}

/** Exponential event decay (`bureau.ts` stamp-slam pulse & micro recoil) */
export function impactPulse(lt: number, t0: number, halfLife = 0.16): number {
  if (lt < t0) return 0;
  return Math.pow(0.5, (lt - t0) / Math.max(0.02, halfLife));
}

export function sliceTyped(text: string, prog: number): string {
  const arr = Array.from(text);
  const count = Math.max(0, Math.min(arr.length, Math.floor(arr.length * clamp01(prog))));
  return arr.slice(0, count).join('');
}

/**
 * Line-to-Panel Unfold Wrapper (`00:40` / `01:11` architectural drafting reveal):
 * Stage 1 (`0..0.38`): crisp accent hairline spine grows `0% -> 100%`.
 * Stage 2 (`0.32..1.0`): light-theme panel stretches open out of the spine via `clipPath`.
 */
export const LineUnfoldPanel: React.FC<{
  progress: number;
  direction?: 'right' | 'left' | 'down';
  accentColor?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ progress, direction = 'right', accentColor = LIGHT_UI.accent, style, children }) => {
  const p = clamp01(progress);
  if (p < 0.005) return null;
  const lineK = easeOutExpo(seg(p, 0, 0.38));
  const openK = easeOutExpo(seg(p, 0.28, 1.0));

  const clip =
    direction === 'right'
      ? `inset(0 ${((1 - openK) * 100).toFixed(2)}% 0 0)`
      : direction === 'left'
        ? `inset(0 0 0 ${((1 - openK) * 100).toFixed(2)}%)`
        : `inset(0 0 ${((1 - openK) * 100).toFixed(2)}% 0)`;

  return (
    <div style={{ position: 'relative', ...style }}>
      {/* Unfolded Panel Body */}
      <div
        style={{
          width: '100%',
          height: '100%',
          clipPath: clip,
          opacity: clamp01(openK * 1.4),
        }}
      >
        {children}
      </div>

      {/* Leading Hairline Spine (grows first, then settles as crisp edge bar!) */}
      {direction === 'down' ? (
        <div
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            height: 4,
            width: `${(lineK * 100).toFixed(1)}%`,
            background: accentColor,
            pointerEvents: 'none',
          }}
        />
      ) : (
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: direction === 'right' ? 0 : undefined,
            right: direction === 'left' ? 0 : undefined,
            width: 4.5,
            height: `${(lineK * 100).toFixed(1)}%`,
            background: accentColor,
            pointerEvents: 'none',
          }}
        />
      )}
    </div>
  );
};

/**
 * Left-to-Right Color Sweep Selection Row:
 * Instead of snapping background color abruptly, pushes the new cerulean/sunflower gradient smoothly
 * from left (0%) to right (100%) across the button/row!
 */
export const SweepHighlightRow: React.FC<{
  sweepProgress: number;
  gradient?: string;
  baseBg?: string;
  borderColor?: string;
  activeBorderColor?: string;
  padding?: string;
  style?: React.CSSProperties;
  children: (isSwept: boolean) => React.ReactNode;
}> = ({
  sweepProgress,
  gradient = LIGHT_UI.accentGrad,
  baseBg = 'rgba(255, 255, 255, 0.88)',
  borderColor = LIGHT_UI.border,
  activeBorderColor = LIGHT_UI.accentBright,
  padding = '13px 20px',
  style,
  children,
}) => {
  const sp = easeOutExpo(clamp01(sweepProgress));
  const isSwept = sp > 0.42;
  return (
    <div
      style={{
        position: 'relative',
        overflow: 'hidden',
        padding,
        background: baseBg,
        border: `1.5px solid ${isSwept ? activeBorderColor : borderColor}`,
        boxShadow: isSwept ? '0 10px 26px rgba(14, 92, 173, 0.22)' : '0 2px 8px rgba(15, 37, 68, 0.05)',
        ...style,
      }}
    >
      {/* Left-to-Right Sweeping Active Color Fill */}
      {sp > 0.005 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            width: `${(sp * 100).toFixed(2)}%`,
            background: gradient,
            pointerEvents: 'none',
          }}
        />
      )}
      <div style={{ position: 'relative', zIndex: 2 }}>{children(isSwept)}</div>
    </div>
  );
};

/** Harmonious Light-Theme Slanted Electronic Confirmation Stamp (`bureau.ts` slam impact!) */
export const LightSlantedStamp: React.FC<{
  label: string;
  sublabel?: string;
  progress: number;
  tone?: 'cerulean' | 'sunflower';
  x: number;
  y: number;
  angleDeg?: number;
}> = ({ label, sublabel, progress, tone = 'cerulean', x, y, angleDeg = -10 }) => {
  const p = clamp01(progress);
  if (p < 0.01) return null;
  const slam = easeOutExpo(p);
  const scale = lerp(2.15, 1.0, slam) + Math.sin(p * Math.PI) * 0.05;
  const op = easeOutCubic(clamp01(p * 2.2));
  const col = tone === 'sunflower' ? '#B97804' : '#0B53A0';
  const bg = tone === 'sunflower' ? 'rgba(255, 250, 232, 0.94)' : 'rgba(244, 250, 255, 0.94)';

  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y,
        transform: `translate(-50%, -50%) rotate(${angleDeg}deg) scale(${scale.toFixed(3)})`,
        opacity: op,
        pointerEvents: 'none',
        zIndex: 92,
      }}
    >
      <div
        style={{
          padding: '9px 22px',
          border: `3.5px solid ${col}`,
          outline: `1.5px solid ${col}`,
          outlineOffset: 4,
          background: bg,
          boxShadow: `0 12px 30px ${col}33`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 2,
        }}
      >
        <div
          style={{
            fontFamily: UI_FONT_MONO,
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: '0.18em',
            color: col,
            whiteSpace: 'nowrap',
          }}
        >
          {label}
        </div>
        {sublabel && (
          <div
            style={{
              fontFamily: UI_FONT_MONO,
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: '0.24em',
              color: LIGHT_UI.inkSoft,
              whiteSpace: 'nowrap',
            }}
          >
            {sublabel}
          </div>
        )}
      </div>
    </div>
  );
};

/** Reusable Animated SVG Circular Ring Gauge (loads from 0 -> base -> surge!) */
export const CircularRingGauge: React.FC<{
  size: number;
  strokeWidth: number;
  valuePct: number;
  label: string;
  sublabel?: string;
  deltaBadge?: string;
  deltaOpacity?: number;
  gradId: string;
  startColor?: string;
  endColor?: string;
}> = ({
  size,
  strokeWidth,
  valuePct,
  label,
  sublabel,
  deltaBadge,
  deltaOpacity = 0,
  gradId,
  startColor = '#0D56A6',
  endColor = '#38BDF8',
}) => {
  const r = (size - strokeWidth - 10) / 2;
  const cx = size / 2;
  const cy = size / 2;
  const circ = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(100, valuePct));
  const dashOff = circ * (1 - clamped / 100);

  return (
    <div style={{ position: 'relative', width: size, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size}>
          <defs>
            <linearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={startColor} />
              <stop offset="100%" stopColor={endColor} />
            </linearGradient>
          </defs>
          {/* Outer delicate calibration tick ring */}
          <circle
            cx={cx}
            cy={cy}
            r={r + strokeWidth * 0.65}
            fill="none"
            stroke="rgba(14, 92, 173, 0.18)"
            strokeWidth={1.5}
            strokeDasharray="3 6"
          />
          {/* Base track */}
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke="rgba(14, 92, 173, 0.12)"
            strokeWidth={strokeWidth}
          />
          {/* Animated gradient progress arc */}
          <circle
            cx={cx}
            cy={cy}
            r={r}
            fill="none"
            stroke={`url(#${gradId})`}
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circ}
            strokeDashoffset={dashOff}
            transform={`rotate(-90 ${cx} ${cy})`}
          />
        </svg>
        {/* Center Numerical Readout */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              fontFamily: UI_FONT_MONO,
              fontSize: Math.round(size * 0.24),
              fontWeight: 700,
              color: LIGHT_UI.ink,
              lineHeight: 1,
            }}
          >
            {`${Math.round(clamped)}%`}
          </div>
          {deltaBadge && deltaOpacity > 0.02 && (
            <div
              style={{
                marginTop: 4,
                padding: '1px 7px',
                background: LIGHT_UI.sunGrad,
                color: '#2B1B02',
                fontFamily: UI_FONT_MONO,
                fontSize: Math.max(10.5, Math.round(size * 0.095)),
                fontWeight: 700,
                opacity: clamp01(deltaOpacity),
                transform: `translateY(${lerp(8, 0, clamp01(deltaOpacity)).toFixed(1)}px)`,
              }}
            >
              {deltaBadge}
            </div>
          )}
        </div>
      </div>
      <div style={{ textAlign: 'center' }}>
        <div style={{ fontFamily: UI_FONT_MONO, fontSize: 12.5, fontWeight: 700, letterSpacing: '0.14em', color: LIGHT_UI.ink }}>
          {label}
        </div>
        {sublabel && (
          <div style={{ fontFamily: UI_FONT_SANS, fontSize: 12, color: LIGHT_UI.inkSoft, marginTop: 1 }}>
            {sublabel}
          </div>
        )}
      </div>
    </div>
  );
};
