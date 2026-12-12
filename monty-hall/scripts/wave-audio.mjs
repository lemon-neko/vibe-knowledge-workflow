// Original mono score, aligned to the six three-second movements.
import {writeFileSync,mkdirSync} from "node:fs";
const rate=48000, samples=18*rate;
const bytes=Buffer.alloc(44+2*samples);
bytes.write("RIFF");bytes.writeUInt32LE(bytes.length-8,4);bytes.write("WAVEfmt ",8);
bytes.writeUInt32LE(16,16);bytes.writeUInt16LE(1,20);bytes.writeUInt16LE(1,22);
bytes.writeUInt32LE(rate,24);bytes.writeUInt32LE(rate*2,28);
bytes.writeUInt16LE(2,32);bytes.writeUInt16LE(16,34);
bytes.write("data",36);bytes.writeUInt32LE(samples*2,40);
for(let i=0;i<samples;i++){
 const t=i/rate, beat=Math.floor(t);
 const freq=[220,329.63,440,293.66,246.94,329.63][Math.floor(t/3)];
 const ring=(age,hz,decay)=>Math.min(1,age/.018)*Math.exp(-age*decay)*Math.sin(2*Math.PI*hz*age);
 const base=[.5,1,1.5].reduce((s,r)=>s+ring(t%3,freq*r,3.7),0);
 const bell=beat%3?ring(t%1,freq*2,12):0;
 bytes.writeInt16LE(Math.round((base*.145+bell*.105)*32767*Math.min(1,(18-t)*20)),44+i*2);
}
mkdirSync("renders",{recursive:true});
writeFileSync("renders/wave-score.wav",bytes);
