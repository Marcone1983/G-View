import React from 'react';
import { useVideoConfig, AbsoluteFill, Sequence, interpolate, useCurrentFrame } from 'remotion';

interface Scene {
  text: string;
  duration: number;
  backgroundColor?: string;
}

interface StoryVideoProps {
  title: string;
  description: string;
  scenes: Scene[];
}

const SceneComponent: React.FC<{
  scene: Scene;
  sceneIndex: number;
}> = ({ scene, sceneIndex }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const sceneDuration = scene.duration * fps;
  const sceneStart = 0;

  const opacity = interpolate(
    frame,
    [sceneStart, sceneStart + fps * 0.5, sceneStart + sceneDuration - fps * 0.5, sceneStart + sceneDuration],
    [0, 1, 1, 0],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  const scale = interpolate(
    frame,
    [sceneStart, sceneStart + fps * 0.5, sceneStart + sceneDuration - fps * 0.5, sceneStart + sceneDuration],
    [0.8, 1, 1, 1.2],
    { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }
  );

  return (
    <AbsoluteFill
      style={{
        backgroundColor: scene.backgroundColor || '#1a1a2e',
        opacity,
        transform: `scale(${scale})`,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '60px',
      }}
    >
      <div
        style={{
          textAlign: 'center',
          color: 'white',
          fontSize: '64px',
          fontWeight: 'bold',
          lineHeight: '1.4',
          textShadow: '0 4px 20px rgba(0,0,0,0.5)',
          maxWidth: '90%',
        }}
      >
        {scene.text}
      </div>
    </AbsoluteFill>
  );
};

const StoryVideo: React.FC<StoryVideoProps> = ({ title, description, scenes }) => {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();

  let currentFrame = 0;
  let activeSceneIndex = 0;

  for (let i = 0; i < scenes.length; i++) {
    const sceneDuration = scenes[i].duration * fps;
    if (frame >= currentFrame && frame < currentFrame + sceneDuration) {
      activeSceneIndex = i;
      break;
    }
    currentFrame += sceneDuration;
  }

  return (
    <AbsoluteFill style={{ backgroundColor: '#0f0f1e' }}>
      {/* Intro */}
      <Sequence from={0} durationInFrames={fps * 2}>
        <AbsoluteFill
          style={{
            backgroundColor: '#16213e',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: interpolate(frame, [0, fps], [1, 0], { extrapolateRight: 'clamp' }),
          }}
        >
          <h1 style={{ color: 'white', fontSize: '80px', margin: 0, textShadow: '0 4px 20px rgba(0,0,0,0.5)' }}>
            {title}
          </h1>
          <p style={{ color: '#aaa', fontSize: '32px', marginTop: '20px' }}>
            {description}
          </p>
        </AbsoluteFill>
      </Sequence>

      {/* Scenes */}
      {scenes.map((scene, index) => {
        const sceneStart = fps * 2 + scenes.slice(0, index).reduce((sum, s) => sum + s.duration * fps, 0);
        const sceneDuration = scene.duration * fps;

        return (
          <Sequence key={index} from={sceneStart} durationInFrames={sceneDuration}>
            <SceneComponent scene={scene} sceneIndex={index} />
          </Sequence>
        );
      })}

      {/* Outro */}
      <Sequence
        from={fps * 2 + scenes.reduce((sum, s) => sum + s.duration * fps, 0)}
        durationInFrames={fps * 2}
      >
        <AbsoluteFill
          style={{
            backgroundColor: '#0f0f1e',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            opacity: interpolate(
              frame,
              [fps * 2 + scenes.reduce((sum, s) => sum + s.duration * fps, 0), fps * 2 + scenes.reduce((sum, s) => sum + s.duration * fps, 0) + fps],
              [0, 1],
              { extrapolateLeft: 'clamp' }
            ),
          }}
        >
          <h2 style={{ color: 'white', fontSize: '60px', textShadow: '0 4px 20px rgba(0,0,0,0.5)' }}>
            Fine
          </h2>
        </AbsoluteFill>
      </Sequence>
    </AbsoluteFill>
  );
};

export default StoryVideo;
