import React from 'react';
import { Composition } from 'remotion';
import { KnowledgeE } from './KnowledgeE';

// 30fps × 30초 = 900프레임
export const Root: React.FC = () => {
  return (
    <Composition
      id="KnowledgeE"
      component={KnowledgeE}
      durationInFrames={900}
      fps={30}
      width={1080}
      height={1920}
    />
  );
};
