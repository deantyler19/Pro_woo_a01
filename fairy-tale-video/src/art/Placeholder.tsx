import React from 'react';
import {AbsoluteFill} from 'remotion';

/**
 * 임시(placeholder) 종이 컷아웃 소재. 실제 그림이 준비되면
 * 각 컴포넌트를 <Img src={staticFile('...png')}/> 레이어로 교체하면 된다.
 */
export type Palette = {
  skyTop: string; skyBot: string; far: string; mid: string; near: string; fg: string; light: string;
};

export const NIGHT: Palette = {skyTop: '#1f2a5a', skyBot: '#5b6fa8', far: '#3a4a82', mid: '#2c3a6b', near: '#1f2c52', fg: '#141c38', light: '#fff4c2'};
export const DAWN: Palette = {skyTop: '#f4a7a0', skyBot: '#ffe2b0', far: '#e58f8a', mid: '#c46f77', near: '#8c5266', fg: '#5a3552', light: '#fff0a8'};

export const lerpColor = (a: string, b: string, t: number) => {
  const p = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('');
};
export const mixPalette = (a: Palette, b: Palette, t: number): Palette =>
  Object.fromEntries(Object.keys(a).map((k) => [k, lerpColor((a as any)[k], (b as any)[k], t)])) as Palette;

const Full: React.FC<{children: React.ReactNode; w?: number}> = ({children, w = 1920}) => (
  <AbsoluteFill>
    <svg width={w} height={1080} viewBox={`0 0 ${w} 1080`} style={{overflow: 'visible'}}>{children}</svg>
  </AbsoluteFill>
);

export const Sky: React.FC<{p: Palette}> = ({p}) => (
  <Full>
    <defs>
      <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={p.skyTop} /><stop offset="1" stopColor={p.skyBot} />
      </linearGradient>
    </defs>
    <rect x="-200" y="-200" width="2320" height="1500" fill="url(#sky)" />
  </Full>
);

export const Moon: React.FC<{p: Palette; x: number; y: number; r?: number}> = ({p, x, y, r = 90}) => (
  <Full>
    <circle cx={x} cy={y} r={r * 1.6} fill={p.light} opacity={0.18} />
    <circle cx={x} cy={y} r={r} fill={p.light} />
    <circle cx={x - r * 0.3} cy={y - r * 0.2} r={r * 0.18} fill="#e8d9a0" />
    <circle cx={x + r * 0.35} cy={y + r * 0.3} r={r * 0.12} fill="#e8d9a0" />
  </Full>
);

export const Stars: React.FC = () => (
  <Full>
    {Array.from({length: 40}, (_, i) => {
      const x = (i * 197) % 1900, y = (i * 83) % 520, s = 4 + (i % 3) * 3;
      return <path key={i} d={`M${x} ${y - s} L${x + s / 3} ${y - s / 3} L${x + s} ${y} L${x + s / 3} ${y + s / 3} L${x} ${y + s} L${x - s / 3} ${y + s / 3} L${x - s} ${y} L${x - s / 3} ${y - s / 3}Z`} fill="#fff7d0" opacity={0.85} />;
    })}
  </Full>
);

export const Hills: React.FC<{color: string; base: number; amp: number; seed?: number}> = ({color, base, amp, seed = 0}) => {
  const pts = Array.from({length: 13}, (_, i) => `${-120 + i * 190},${base - Math.sin(i * 0.9 + seed) * amp - Math.cos(i * 0.4 + seed) * amp * 0.5}`);
  return (
    <Full w={2400}>
      <polygon points={`-200,1200 ${pts.join(' ')} 2400,1200`} fill={color} />
    </Full>
  );
};

export const Pines: React.FC<{color: string; base: number; size: number; gap: number; seed?: number; count?: number}> = ({color, base, size, gap, seed = 0, count = 14}) => (
  <Full w={2800}>
    {Array.from({length: count}, (_, i) => {
      const x = -100 + i * gap + ((i * 53 + seed * 31) % 70);
      const s = size * (0.8 + ((i * 37 + seed) % 5) / 12);
      return (
        <g key={i} transform={`translate(${x} ${base})`}>
          <rect x={-s * 0.06} y={-s * 0.1} width={s * 0.12} height={s * 0.16} fill={color} />
          {[0, 1, 2].map((k) => (
            <polygon key={k} points={`${-s * (0.34 - k * 0.07)},${-s * (0.1 + k * 0.28)} 0,${-s * (0.62 + k * 0.28)} ${s * (0.34 - k * 0.07)},${-s * (0.1 + k * 0.28)}`} fill={color} />
          ))}
        </g>
      );
    })}
  </Full>
);

/** 여우: 몸·머리·귀·꼬리·다리를 분리해 관절식 움직임을 줄 수 있다 */
export const Fox: React.FC<{
  x: number; y: number; scale?: number; step?: number; // step: 걸음 위상
  tail?: number; ear?: number; look?: number; flip?: boolean; ink: string;
}> = ({x, y, scale = 1, step = 0, tail = 0, ear = 0, look = 0, flip = false, ink}) => {
  const bob = Math.abs(Math.sin(step)) * -10;
  const leg = (ph: number, dx: number) => (
    <g transform={`translate(${dx} 0) rotate(${Math.sin(step + ph) * 22} 0 -10)`}>
      <polygon points="-9,-12 9,-12 7,60 -11,60" fill="#d9692b" />
      <polygon points="-11,48 7,48 12,62 -14,62" fill={ink} />
    </g>
  );
  return (
    <Full>
      <g transform={`translate(${x} ${y + bob}) scale(${(flip ? -1 : 1) * scale} ${scale})`}>
        {/* 꼬리 */}
        <g transform={`rotate(${tail} -78 -30)`}>
          <path d="M-70 -30 C-150 -80 -200 -10 -165 30 C-135 50 -95 20 -70 -5Z" fill="#e8782f" />
          <path d="M-165 30 C-135 50 -120 35 -135 12 C-150 -5 -175 5 -165 30Z" fill="#fff6e6" />
        </g>
        {leg(Math.PI, -50)}{leg(0, -30)}
        {/* 몸 */}
        <ellipse cx="0" cy="-35" rx="82" ry="48" fill="#e8782f" />
        <ellipse cx="22" cy="-18" rx="40" ry="26" fill="#fff6e6" />
        {leg(0, 38)}{leg(Math.PI, 58)}
        {/* 머리 */}
        <g transform={`translate(78 -78) rotate(${look} 0 20)`}>
          <g transform={`rotate(${ear} -14 -26)`}>
            <polygon points="-34,-24 -22,-78 -2,-30" fill="#e8782f" />
            <polygon points="-27,-30 -22,-62 -12,-33" fill="#f6b7a0" />
          </g>
          <g transform={`rotate(${-ear} 16 -26)`}>
            <polygon points="2,-30 24,-78 38,-22" fill="#e8782f" />
            <polygon points="10,-33 24,-62 30,-30" fill="#f6b7a0" />
          </g>
          <ellipse cx="0" cy="0" rx="50" ry="40" fill="#e8782f" />
          <polygon points="-10,12 56,16 70,22 20,46 -10,34" fill="#fff6e6" />
          <ellipse cx="68" cy="20" rx="8" ry="6" fill={ink} />
          <ellipse cx="18" cy="-6" rx="6" ry="8" fill={ink} />
          <circle cx="20" cy="-9" r="2.2" fill="#fff" />
        </g>
      </g>
    </Full>
  );
};

export const Firefly: React.FC<{x: number; y: number; glow: number; p: Palette}> = ({x, y, glow, p}) => (
  <Full>
    <circle cx={x} cy={y} r={46 * glow} fill={p.light} opacity={0.25} />
    <circle cx={x} cy={y} r={24 * glow} fill={p.light} opacity={0.5} />
    <circle cx={x} cy={y} r={9} fill="#fffdf0" />
  </Full>
);
