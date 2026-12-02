import React from 'react';
import { Img, staticFile } from 'remotion';
import { MV_ASSETS } from '../data/assets';

export interface CloudSpritePlacement {
  asset: 'cloudA' | 'cloudB' | 'cloudC';
  x: number;
  y: number;
  scale: number;
  /** Depth multiplier for camera parallax (0.35 far .. 1.65 foreground passing cloud) */
  depth: number;
  flipX?: boolean;
  opacity?: number;
  blurPx?: number;
}

interface ParallaxCloudFieldProps {
  /** Global or scene time for ultra-slow organic cloud drift */
  t: number;
  clouds: CloudSpritePlacement[];
  camX?: number;
  camY?: number;
  /** Color-script grade matching the scene's sky mood */
  mood?: 'daylight' | 'after-rain' | 'sunset' | 'twilight';
  opacity?: number;
}

const MOOD_FILTERS: Record<NonNullable<ParallaxCloudFieldProps['mood']>, string> = {
  daylight: 'none',
  'after-rain': 'brightness(1.06) saturate(1.04) hue-rotate(-6deg)',
  sunset: 'sepia(0.58) saturate(2.35) hue-rotate(-26deg) brightness(0.98) contrast(1.05)',
  twilight: 'sepia(0.28) saturate(1.5) hue-rotate(190deg) brightness(0.76)',
};

/**
 * Multi-Plane 2.5D Drifting Cumulus Cloud Layer.
 * Uses the 3 despilled transparent RGBA anime cumulus cloud PNGs (`cloud_a/b/c.png`)
 * extracted from the cover-matched cumulus cloud sheet so camera tilts/zooms/pans
 * glide genuinely THROUGH layered sky volume!
 */
export const ParallaxCloudField: React.FC<ParallaxCloudFieldProps> = ({
  t,
  clouds,
  camX = 0,
  camY = 0,
  mood = 'daylight',
  opacity = 1,
}) => {
  const moodFilter = MOOD_FILTERS[mood];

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
      {clouds.map((c, idx) => {
        const naturalDriftX = -t * (6 + c.depth * 11);
        const px = c.x + camX * c.depth + naturalDriftX;
        const py = c.y + camY * c.depth;
        const filters = [
          moodFilter !== 'none' ? moodFilter : '',
          c.blurPx ? `blur(${c.blurPx}px)` : '',
        ]
          .filter(Boolean)
          .join(' ');

        return (
          <Img
            key={idx}
            src={staticFile(MV_ASSETS[c.asset])}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: 520,
              height: 'auto',
              transform: `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) translate(-50%, -50%) scale(${(c.flipX ? -c.scale : c.scale).toFixed(3)}, ${c.scale.toFixed(3)})`,
              opacity: c.opacity ?? 0.92,
              filter: filters || undefined,
            }}
          />
        );
      })}
    </div>
  );
};
