import React from 'react';
import { AbsoluteFill, interpolate, useCurrentFrame, useVideoConfig, Easing } from 'remotion';
import { ThreeCanvas } from '@remotion/three';

// Everything is a function of the frame (deterministic): never use clocks or requestAnimationFrame in Remotion.
export const Proof: React.FC = () => {
  const frame = useCurrentFrame();
  const { width, height } = useVideoConfig();
  const spin = interpolate(frame, [0, 90], [0, Math.PI * 1.5], { easing: Easing.bezier(0.33, 0, 0.2, 1) });
  const push = interpolate(frame, [0, 90], [7, 5.6]);   // creeping push-in: no hold is static
  return (
    <AbsoluteFill style={{ background: 'linear-gradient(#3e7fd2, #b8d0ec)' }}>
      <ThreeCanvas width={width} height={height} camera={{ fov: 40, position: [0, 0, push] }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[3, 4, 5]} intensity={2.2} />
        <mesh rotation={[0.5, spin, 0]}>
          <boxGeometry args={[1.6, 1.6, 1.6]} />
          <meshStandardMaterial color="#e85648" />
        </mesh>
      </ThreeCanvas>
    </AbsoluteFill>
  );
};
