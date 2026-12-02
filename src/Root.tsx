import React from 'react';
import { Composition } from 'remotion';
import { GlassSkyFullMV, MV_FULL_FRAMES } from './GlassSkyFullMV';
import { GlassSkyMV, MV_PART1_DURATION_SEC } from './GlassSkyMV';
import { SmokeTestMV } from './SmokeTestMV';

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="GlassSkyFullMV"
        component={GlassSkyFullMV}
        durationInFrames={MV_FULL_FRAMES}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="GlassSkyV2Preview"
        component={GlassSkyFullMV}
        durationInFrames={48 * 30}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="GlassSkyMV"
        component={GlassSkyMV}
        durationInFrames={MV_PART1_DURATION_SEC * 30}
        fps={30}
        width={1920}
        height={1080}
      />
      <Composition
        id="SmokeTestMV"
        component={SmokeTestMV}
        durationInFrames={60}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
