export const mix = (from: number, to: number, amount: number) =>
  from + (to - from) * amount;

const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export function turnProgress(
  elapsed: number,
  duration: number,
  falling: boolean,
) {
  const time = clamp(elapsed / duration, 0, 1);
  const firstMove = falling ? 0.57 : 0.28;
  if (time <= 0.4) return firstMove * (1 - (1 - time / 0.4) ** 3);
  const followThrough = (time - 0.4) / 0.6;
  return mix(firstMove, 1, followThrough ** 2 * (3 - 2 * followThrough));
}

export function ageWindow(
  age: number,
  followAge: number,
  lastAge: number,
  span: number,
  historyShare: number,
) {
  const left = Math.max(followAge - span * historyShare, age - span * 0.9);
  const from = clamp(left, -1, Math.max(-1, lastAge + 4 - span));
  return { from, to: from + span };
}

export function scoreWindow(
  value: number,
  floor: number,
  ceiling: number,
  focus: number,
) {
  const span = Math.min(ceiling - floor, mix(152, 93, focus));
  const center = mix(mix(floor, ceiling, 0.5), value, mix(0.48, 0.94, focus));
  const from = clamp(center - span / 2, floor, ceiling - span);
  return { from, to: from + span };
}
