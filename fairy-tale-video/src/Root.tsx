import React from 'react';
import {Composition} from 'remotion';
import {Sample, TOTAL} from './Sample';
import {FPS} from './lib/stopmotion';

export const Root: React.FC = () => (
  <Composition id="Sample" component={Sample} durationInFrames={TOTAL} fps={FPS} width={1920} height={1080} />
);
