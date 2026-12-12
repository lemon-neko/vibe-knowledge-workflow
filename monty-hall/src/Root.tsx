import {Avoidance} from "./avoidance/Composition";
import { WaveProof } from "./lab/WaveProof";
import { Composition, Folder } from "remotion";
import { MontyHall } from "./Composition";
import { motionStudies } from "./lab/Studies";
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
    <Composition id="Avoidance" component={Avoidance} durationInFrames={2160} width={720} height={1280} fps={24}/>
    <Composition id="AvoidanceReview" component={Avoidance} durationInFrames={720} width={720} height={1280} fps={24}/>
    <Folder name="Motion-Lab">
      <Composition id="WaveProof" component={WaveProof} width={720} height={1280} fps={30} durationInFrames={540} />
      {motionStudies.map(({ id, component }) => (
        <Composition
          key={id}
          id={id}
          component={component}
          durationInFrames={252}
          fps={60}
          width={720}
          height={960}
        />
      ))}
    </Folder>
  </>
);
