export const mix = (from: number, to: number, amount: number) =>
  from + (to - from) * amount;

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export function glide(frame: number, start: number, end: number) {
  const t = clamp((frame - start) / (end - start), 0, 1);
  return t ** 3 * (10 + t * (-15 + 6 * t));
}

export type CameraPose = { x: number; y: number; span: number };
export type CameraMove = {
  from: number;
  to: number;
  previous: CameraPose;
  target: CameraPose;
};

export function sampleCamera(
  frame: number,
  moves: CameraMove[],
  opening: CameraPose,
) {
  const move = moves.filter(({ from }) => from <= frame).at(-1);
  if (!move) return opening;
  const progress = glide(frame, move.from, move.to);
  return {
    x: mix(move.previous.x, move.target.x, progress),
    y: mix(move.previous.y, move.target.y, progress),
    span: mix(move.previous.span, move.target.span, progress),
  };
}

export function sampleImpact(frame: number, beat: number, fps: number) {
  const unit = fps / 30;
  const start = beat - 2 * unit;
  const peak = beat + 7 * unit;
  const end = beat + 28 * unit;
  return {
    push: glide(frame, start, peak) * (1 - glide(frame, peak, end)),
    sweep: glide(frame, start, beat + 18 * unit),
  };
}

export function handoffOpacity(progress: number) {
  return {
    outgoing: 1 - glide(progress, 0, 0.6),
    incoming: glide(progress, 0.4, 1),
  };
}
