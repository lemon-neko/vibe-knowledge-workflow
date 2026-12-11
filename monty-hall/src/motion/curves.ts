import { Easing, interpolate } from "remotion";

export function rise(frame: number, start: number, span = 15) {
  return interpolate(frame, [start, start + span], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.out(Easing.cubic),
  });
}
