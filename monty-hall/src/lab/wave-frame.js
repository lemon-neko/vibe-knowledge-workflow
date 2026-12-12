export function wave(f){
 const beats=[["它在往右跑吗？","看这列波，再看黄色的点。"],["猜一猜。","三秒后，它会在哪一列？"],["还是第 13 列。","它只在上下动，其他点也一样。"],["如果一起动呢？","每颗点都在动，波峰却不再往右走。"],["右边慢两帧。","从左到右，依次推迟起伏。"],["向右走的是波峰。","每颗点，都留在自己的列里。"]]
 const step=Math.floor(f/90)
 const ease=(a,b)=>{const t=Math.min(1,Math.max(0,(f-a)/(b-a)));return t*t*(3-2*t)}
 const delay=1-ease(237,274)+ease(360,400)
 const tracks=ease(102,139)-ease(486,535),solo=ease(88,110)-ease(175,195)
 const color="#eaff52",teal="#50e5d0",ink="#091317",white="#fbf8e8"
 const x=i=>72+24*i,y=(i,t=f)=>646-176*Math.cos((t-2*(i-12)*delay)*Math.PI/30)
 const list=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join("")
 const text=(x,y,size,body,fill=white,weight=500)=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${fill}">${body}</text>`
 const point=(a,b,r,fill)=>`<circle cx="${a}" cy="${b}" r="${r}" fill="${fill}"/>`
 const crest=360+(f-480)*12
 return `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280" font-family="Helvetica Neue,Arial,PingFang SC,Microsoft Yahei,sans-serif">
 <rect width="720" height="1280" fill="${ink}"/>
 ${text(54,85,19,"M O T I O N   /   F O U N D R Y",teal,700)}${text(565,85,19,`0${step+1}  /  06`,teal)}
 <path d="M54 114H666M54 1005H666" stroke="#355054"/>
 <g opacity="${1-ease(step*90+83,step*90+90)}" transform="translate(0 ${10*(1-ease(step*90,step*90+8))})">
 ${text(50,224,54,beats[step][0],white,750)}${text(54,290,29,beats[step][1],teal)}</g>
 <path d="M54 470H666M54 646H666M54 822H666" stroke="#355054" stroke-dasharray="3 8"/>
 ${list(25,i=>`<path d="M${x(i)} 432v428" stroke="${i===12?color:teal}" opacity="${tracks*(i===12?.8:.24)}" stroke-width="${i===12?2:1}"/>`)}
 ${list(18,k=>`<polyline points="${list(25,i=>`${x(i)},${(y(i,f-k*1.45)+k*6).toFixed(2)} `)}" stroke="${teal}" stroke-width="${k===0?3:1.6}" opacity="${(1-k/18)*(.15+.61*(1-tracks))*(1-solo)}" fill="none"/>`)}
 <g opacity="${1-.86*solo}">${list(25,i=>point(x(i),y(i),8,white))}</g>
 ${point(360,y(12),36,color+"18")}${point(360,y(12),15,color)}
 <circle cx="360" cy="${y(12)}" r="${25+solo*6}" fill="none" stroke="${color}" stroke-width="2"/>
 ${step===1?text(344,402,47,String(Math.ceil((180-f)/30)),color,700):""}
 ${f>=457&&f<=503?`<g opacity="${ease(457,463)-ease(497,503)}">${text(crest-24,402,24,"波峰")}<path d="M${crest-11} 416h22l-11 14Z" fill="${white}"/></g>`:""}
 ${point(64,1070,8,color)}${text(89,1078,25,"第 13 列")}
 <path d="M246 1070H666" stroke="#355054"/>
 <polyline points="${list(91,i=>`${246+i*420/90},${(1070+(y(12,f-90+i)-646)*.19).toFixed(2)} `)}" fill="none" stroke="${color}" stroke-width="2.6"/>
 ${point(666,1070+(y(12)-646)*.19,5,color)}
 ${list(6,i=>`<rect x="${54+104*i}" y="1174" width="92" height="4" fill="${step>=i?teal:"#355054"}"/>`)}
 </svg>`
}
