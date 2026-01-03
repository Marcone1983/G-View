import React from 'react';
import { Composition } from 'remotion';
import StoryVideo from './StoryVideo';

export const StoryComposition: React.FC<{
  title: string;
  description: string;
  scenes: Array<{
    text: string;
    duration: number;
    backgroundColor?: string;
  }>;
}> = ({ title, description, scenes }) => {
  const fps = 30;
  const durationInSeconds = scenes.reduce((sum, scene) => sum + scene.duration, 0) + 2;

  return (
    <Composition
      id="StoryComposition"
      component={StoryVideo}
      durationInFrames={durationInSeconds * fps}
      fps={fps}
      width={1920}
      height={1080}
      defaultProps={{
        title,
        description,
        scenes,
      }}
    />
  );
};
