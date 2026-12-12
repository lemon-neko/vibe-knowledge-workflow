import {useCurrentFrame} from "remotion";
import {wave} from "./wave-frame";

export function WaveProof(){
  const frame=useCurrentFrame();
  // Only the local analytic drawing function supplies markup.
  return <div dangerouslySetInnerHTML={{__html:wave(frame)}} />;
}
