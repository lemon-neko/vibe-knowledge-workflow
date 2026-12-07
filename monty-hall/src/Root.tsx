import { Composition } from "remotion";
import { MontyHall } from "./Composition";
import { createLifeStock } from "./life-stock/Composition";
import knowledge from "./timeline.json";
import biography from "./life-stock/timeline.json";
import jensen from "./life-stock/jensen-huang.json";

const LifeStock = createLifeStock(biography, "score-life-stock.wav");
const JensenHuang = createLifeStock(jensen, "score-jensen-huang.wav");

export const RemotionRoot = () => (
  <>
    <Composition
      id="MontyHall"
      component={MontyHall}
      durationInFrames={knowledge.totalFrames}
      fps={knowledge.fps}
      width={knowledge.width}
      height={knowledge.height}
      defaultProps={{ proofNote: "每种情况都是 1/3" }}
    />
    <Composition
      id="LifeStock"
      component={LifeStock}
      durationInFrames={biography.totalFrames}
      fps={biography.fps}
      width={biography.width}
      height={biography.height}
    />
    <Composition
      id="JensenHuang"
      component={JensenHuang}
      durationInFrames={jensen.totalFrames}
      fps={jensen.fps}
      width={jensen.width}
      height={jensen.height}
    />
  </>
);
