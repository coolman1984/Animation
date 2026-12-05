import React from 'react';
import { Composition } from 'remotion';
import { Proof } from './Proof';
import { BridgeAr } from './videos/bridge-ar/BridgeAr';
import { CUTS, totalOf } from './videos/bridge-ar/remap';
import { SugarHeart, SUGAR_TOTAL } from './videos/sugar-heart/SugarHeart';
import { SketchProof } from './SketchProof';
import { FxShowcase, FX_SHOWCASE_LENGTH } from './factory/fx/FxShowcase';
import { Factory, calculateFactoryMetadata } from './factory/Factory';

// Proof: a lit, ink-dark cube (1080×1920, 30 fps, 3 s). BridgeAr: the Arabic bridge short (upstream picture + our voice/captions).
export const Root: React.FC = () => (
  <>
    <Composition id="Proof" component={Proof} durationInFrames={90} fps={30} width={1080} height={1920} />
    <Composition id="BridgeAr" component={BridgeAr} durationInFrames={totalOf(CUTS.full)} fps={30} width={1080} height={1920} />
    <Composition id="BridgeAr15" component={BridgeAr} defaultProps={{ cut: '15' }} durationInFrames={totalOf(CUTS['15'])} fps={30} width={1080} height={1920} />
    <Composition id="SketchProof" component={SketchProof} durationInFrames={120} fps={30} width={1080} height={1920} />
    {/* THE factory (FACTORY.md): every new episode renders through this one composition, props { episode }. */}
    <Composition id="FxShowcase" component={FxShowcase} durationInFrames={FX_SHOWCASE_LENGTH} fps={30} width={1080} height={1920} />
    <Composition id="Factory" component={Factory} defaultProps={{ episode: 'sugar-heart' }} calculateMetadata={calculateFactoryMetadata} durationInFrames={30} fps={30} width={1080} height={1920} />
    <Composition id="SugarHeart" component={SugarHeart} durationInFrames={SUGAR_TOTAL} fps={30} width={1080} height={1920} />
  </>
);
