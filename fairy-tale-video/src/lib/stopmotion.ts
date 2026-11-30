import {useCurrentFrame} from 'remotion';

export const FPS = 24;
export const STEP = 2; // 24fps / 2 = 12fps 스톱모션 느낌

/** 12fps로 끊긴 프레임 번호 */
export const useStepFrame = (step = STEP) => {
  const f = useCurrentFrame();
  return Math.floor(f / step) * step;
};

/** 시드 기반 결정적 난수(-1~1). 같은 프레임이면 항상 같은 값 → 렌더 재현성 */
export const noise = (seed: number) => {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
};

/** 스톱모션 특유의 미세한 떨림(px, deg) */
export const useBoil = (id: number, amp = 2, rot = 0.4) => {
  const f = useStepFrame();
  const k = f / STEP;
  return {
    x: noise(id * 13 + k) * amp,
    y: noise(id * 29 + k * 1.7) * amp,
    r: noise(id * 41 + k * 2.3) * rot,
  };
};

export const ease = {
  outBack: (t: number) => {
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
  inOut: (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2),
  out: (t: number) => 1 - Math.pow(1 - t, 3),
};
export const clamp01 = (t: number) => Math.min(1, Math.max(0, t));
