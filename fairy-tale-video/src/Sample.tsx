import React from 'react';
import {AbsoluteFill, Sequence, interpolate, useCurrentFrame} from 'remotion';
import {PaperDefs, PaperOverlay} from './lib/Paper';
import {clamp01, ease, useStepFrame} from './lib/stopmotion';
import {DAWN, NIGHT, mixPalette} from './art/Placeholder';
import {Stage} from './scenes/Stage';

export const CUT = 84; // 컷당 3.5초 @24fps
export const CUTS = 4;
export const TOTAL = CUT * CUTS;

const Caption: React.FC<{text: string}> = ({text}) => {
  const f = useStepFrame();
  const o = clamp01(f / 10) * clamp01((CUT - f) / 8);
  return (
    <div style={{position: 'absolute', bottom: 70, left: 0, right: 0, textAlign: 'center', opacity: o}}>
      <span style={{display: 'inline-block', padding: '14px 34px', background: '#fff8e6', color: '#3a2a1a', fontSize: 54, fontFamily: '"Noto Sans KR","Noto Serif KR",serif', fontWeight: 700, transform: 'rotate(-0.6deg)', boxShadow: '4px 8px 14px rgba(30,20,10,.45)', clipPath: 'polygon(0 6%,3% 0,98% 4%,100% 92%,96% 100%,2% 96%)'}}>
        {text}
      </span>
    </div>
  );
};

// 컷 1: 달밤의 숲 — 천천히 오른쪽으로 패닝
const Cut1: React.FC = () => {
  const f = useStepFrame();
  const t = f / CUT;
  return <Stage p={NIGHT} cam={t * 220} zoom={1.0 + t * 0.04} fox={null} moon={{x: 1450, y: 210}} stars />;
};

// 컷 2: 여우가 왼쪽에서 걸어 들어옴
const Cut2: React.FC = () => {
  const f = useStepFrame();
  const t = f / CUT;
  const x = interpolate(ease.inOut(t), [0, 1], [-150, 780]);
  return <Stage p={NIGHT} cam={t * 140} zoom={1.02} moon={{x: 1450, y: 210}} stars
    fox={{x: x + 140 * t, y: 880, scale: 1.1, step: f * 0.55, tail: Math.sin(f * 0.25) * 8, ear: 0, look: 0}} />;
};

// 컷 3: 클로즈업 — 반딧불이를 발견, 귀가 쫑긋
const Cut3: React.FC = () => {
  const f = useStepFrame();
  const t = f / CUT;
  const fx = 1350 + Math.cos(f * 0.12) * 110, fy = 560 + Math.sin(f * 0.2) * 70;
  const pop = ease.outBack(clamp01((t - 0.2) / 0.25));
  return <Stage p={NIGHT} cam={40} zoom={1.45} moon={{x: 1450, y: 210}} stars
    fox={{x: 900, y: 830, scale: 1.25, step: 0, tail: Math.sin(f * 0.3) * 14, ear: -14 * pop, look: -10 * pop}}
    firefly={{x: fx, y: fy, glow: 0.8 + Math.sin(f * 0.5) * 0.25}} />;
};

// 컷 4: 새벽 — 하늘 색이 따뜻하게 바뀌며 함께 걸어감
const Cut4: React.FC = () => {
  const f = useStepFrame();
  const t = f / CUT;
  const p = mixPalette(NIGHT, DAWN, ease.inOut(clamp01(t * 1.3)));
  const fx = 960 + Math.cos(f * 0.1) * 90, fy = 600 + Math.sin(f * 0.18) * 50;
  return <Stage p={p} cam={t * 260} zoom={1.0} moon={{x: 1500, y: 300 - t * 100}}
    fox={{x: 760 + t * 120, y: 880, scale: 1.1, step: f * 0.55, tail: Math.sin(f * 0.25) * 8, ear: 0, look: 0}}
    firefly={{x: fx + 330, y: fy, glow: 1}} />;
};

const SCRIPT = ['달빛이 내려앉은 조용한 숲', '작은 여우가 길을 나섰어요', '어, 저게 뭐지?', '반딧불이와 함께 아침을 맞았어요'];
const SCENES = [Cut1, Cut2, Cut3, Cut4];

export const Sample: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <PaperDefs />
      {SCENES.map((S, i) => (
        <Sequence key={i} from={i * CUT} durationInFrames={CUT}>
          <S />
          <Caption text={SCRIPT[i]} />
        </Sequence>
      ))}
      <PaperOverlay />
      {/* 컷 전환 순간 짧은 흰 플래시 대신 종이 넘김 느낌의 어두운 깜빡임 */}
      <AbsoluteFill style={{background: '#1a1008', opacity: [0, 1, 2].some((k) => frame >= (k + 1) * CUT && frame < (k + 1) * CUT + 2) ? 0.55 : 0}} />
    </AbsoluteFill>
  );
};
