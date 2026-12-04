import React from 'react';
import { Composition } from 'remotion';
import { Proof } from './Proof';

// Proof composition: a lit, ink-dark cube in a three.js scene, vertical Short geometry (1080×1920, 30 fps, 3 s).
export const Root: React.FC = () => (
  <Composition id="Proof" component={Proof} durationInFrames={90} fps={30} width={1080} height={1920} />
);
