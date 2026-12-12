import {useCurrentFrame} from "remotion";
import {mountain} from "./mountain";
export function Avoidance(){
 const frame=useCurrentFrame();
 return <div dangerouslySetInnerHTML={{__html:mountain(frame)}}/>
}
