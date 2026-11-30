import React from 'react';
import {AbsoluteFill} from 'remotion';
import {useBoil} from './stopmotion';

/** 종이 질감 + 섬유 노이즈 필터 정의 (한 번만 마운트) */
export const PaperDefs: React.FC = () => (
  <svg width="0" height="0" style={{position: 'absolute'}}>
    <defs>
      <filter id="paper-grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="4" result="n" />
        <feColorMatrix type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.28  0 0 0 0 0.2  0 0 0 0.55 0" />
        <feComposite in2="SourceGraphic" operator="in" />
      </filter>
      {/* 가장자리를 살짝 울퉁불퉁하게 → 가위로 오린 느낌 */}
      <filter id="cut-edge" x="-5%" y="-5%" width="110%" height="110%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="9" result="w" />
        <feDisplacementMap in="SourceGraphic" in2="w" scale="7" />
      </filter>
    </defs>
  </svg>
);

/**
 * 종이 한 장: 가장자리 오림 + 드롭섀도(레이어 높이 depth에 비례) + 매 프레임 미세 떨림.
 */
export const PaperCut: React.FC<{
  id: number;
  depth?: number; // 1~6, 클수록 그림자 길게(앞쪽 레이어)
  boil?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({id, depth = 2, boil = 2, style, children}) => {
  const b = useBoil(id, boil, 0.3);
  return (
    <AbsoluteFill
      style={{
        transform: `translate(${b.x}px, ${b.y}px) rotate(${b.r}deg)`,
        filter: `drop-shadow(${depth * 1.5}px ${depth * 3}px ${depth * 2}px rgba(30,20,10,0.45))`,
        ...style,
      }}
    >
      <AbsoluteFill style={{filter: 'url(#cut-edge)'}}>{children}</AbsoluteFill>
    </AbsoluteFill>
  );
};

/** 전체에 덮는 종이 결 + 비네트 */
export const PaperOverlay: React.FC = () => (
  <>
    <AbsoluteFill style={{mixBlendMode: 'multiply', opacity: 0.5, pointerEvents: 'none'}}>
      <svg width="100%" height="100%">
        <rect width="100%" height="100%" fill="#fff" filter="url(#paper-grain)" />
      </svg>
    </AbsoluteFill>
    <AbsoluteFill
      style={{background: 'radial-gradient(ellipse at center, transparent 55%, rgba(30,15,5,0.45) 100%)'}}
    />
  </>
);
