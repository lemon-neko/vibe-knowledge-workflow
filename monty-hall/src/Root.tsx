import { Composition } from "remotion";
import { MontyHall } from "./Composition";
import timeline from "./timeline.json";

export const RemotionRoot = () => (
  <Composition
    id="MontyHall"
    component={MontyHall}
    durationInFrames={timeline.totalFrames}
    fps={timeline.fps}
    width={timeline.width}
    height={timeline.height}
    defaultProps={{ proofNote: "每种情况都是 1/3" }}
  />
);
