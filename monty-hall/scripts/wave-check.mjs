import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {wave} from "../src/lab/wave-frame.js";

const page=readFileSync(new URL("../studio/wave.html",import.meta.url),"utf8");
assert.ok(page.includes(wave.toString()),"Offline player must use the same SVG function");
const frames=Array.from({length:540},(_,f)=>{
 const svg=wave(f);
 assert.doesNotMatch(svg,/NaN|Infinity|undefined/);
 const points=[...svg.matchAll(/<circle cx="(\d+)" cy="([\d.]+)" r="8" fill="#fbf8e8"/g)].map(m=>[Number(m[1]),Number(m[2])]);
 assert.equal(points.length,25);
 points.forEach(([x,y],i)=>{assert.equal(x,72+24*i);assert.ok(y>=470&&y<=822)});
 assert.ok(svg.includes('<circle cx="360" cy="'+points[12][1]+'" r="15"'));
 return points;
});
for(let f=274;f<=360;f++)assert.ok(frames[f].every(p=>p[1]===frames[f][0][1]));
for(let f=402;f<538;f++)for(let i=0;i<24;i++){
 assert.ok(Math.abs(frames[f][i][1]-frames[f+2][i+1][1])<1e-7);
}
console.log("WaveProof: 540 frames, fixed columns, sync and delay OK");
