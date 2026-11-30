import React from 'react';
import {AbsoluteFill} from 'remotion';
import {PaperCut} from '../lib/Paper';
import {Fox, Firefly, Hills, Moon, Palette, Pines, Sky, Stars} from '../art/Placeholder';

export type StageProps = {
  p: Palette;
  cam: number;        // 카메라 가로 이동량(px). 레이어별 배율로 시차 발생
  zoom: number;       // 1 = 기본
  fox: {x: number; y: number; scale: number; step: number; tail: number; ear: number; look: number; flip?: boolean} | null;
  firefly?: {x: number; y: number; glow: number} | null;
  moon?: {x: number; y: number};
  stars?: boolean;
};

/** 깊이별 시차 속도: 멀수록 느리게 */
const PAR = {sky: 0, far: 0.15, mid: 0.4, near: 0.75, fox: 1, fg: 1.5};

export const Stage: React.FC<StageProps> = ({p, cam, zoom, fox, firefly, moon, stars}) => {
  const L = (k: keyof typeof PAR) => ({transform: `translateX(${-cam * PAR[k]}px)`});
  return (
    <AbsoluteFill style={{background: p.skyTop, transform: `scale(${zoom})`, transformOrigin: '50% 70%'}}>
      <PaperCut id={1} depth={0.5} boil={0.5}><Sky p={p} /></PaperCut>
      {stars && <PaperCut id={2} depth={0.3} boil={1}><Stars /></PaperCut>}
      {moon && <PaperCut id={3} depth={1} boil={1.5}><Moon p={p} x={moon.x} y={moon.y} /></PaperCut>}
      <AbsoluteFill style={L('far')}><PaperCut id={4} depth={1.5}><Hills color={p.far} base={700} amp={60} seed={1} /></PaperCut></AbsoluteFill>
      <AbsoluteFill style={L('far')}><PaperCut id={5} depth={1.5}><Pines color={p.far} base={720} size={260} gap={210} seed={2} /></PaperCut></AbsoluteFill>
      <AbsoluteFill style={L('mid')}><PaperCut id={6} depth={2.5}><Hills color={p.mid} base={800} amp={50} seed={4} /></PaperCut></AbsoluteFill>
      <AbsoluteFill style={L('mid')}><PaperCut id={7} depth={2.5}><Pines color={p.mid} base={830} size={380} gap={290} seed={5} /></PaperCut></AbsoluteFill>
      <AbsoluteFill style={L('near')}><PaperCut id={8} depth={3.5}><Hills color={p.near} base={930} amp={40} seed={7} /></PaperCut></AbsoluteFill>
      {fox && (
        <AbsoluteFill style={L('fox')}>
          <PaperCut id={9} depth={4} boil={1.2}><Fox {...fox} ink={p.fg} /></PaperCut>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={L('fg')}><PaperCut id={10} depth={6} boil={1.5}><Pines color={p.fg} base={1180} size={700} gap={620} seed={9} count={8} /></PaperCut></AbsoluteFill>
      {firefly && <AbsoluteFill style={L('fox')}><Firefly x={firefly.x} y={firefly.y} glow={firefly.glow} p={p} /></AbsoluteFill>}
    </AbsoluteFill>
  );
};
