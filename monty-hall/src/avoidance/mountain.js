import timeline from "./timeline.json" with {type:"json"};
export function mountain(f){
 const t=f/24, i=Math.floor(t/3),ink='#12232b',red='#ff5738',sand='#ffe7bd',mint='#9ce7cc'
 const ease=(a,b)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
 const window=(a,b)=>ease(a-.55,a+.15)-ease(b-.5,b+.2)
 const list=(n,fn)=>Array.from({length:n},(_,k)=>fn(k)).join('')
 const dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
 const box=(x,y,w,h,c,r=0)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>`
 const txt=(x,y,s,v,c=sand)=>`<text x="${x}" y="${y}" font-size="${s}" fill="${c}" font-weight="600">${v}</text>`
 const path=(d,c,w=0)=>`<path d="${d}" fill="${w?'none':c}" stroke="${w?c:'none'}" stroke-width="${w}" stroke-linecap="round"/>`
 const group=(x,y,body,extra='')=>`<g transform="translate(${x} ${y}) ${extra}">${body}</g>`
 const fade=(v,s)=>v<=0?'':`<g opacity="${Math.min(v,1)}">${s}</g>`
 const relief=ease(63,73),fear=ease(10,15)-ease(23,26)+ease(30,39)-ease(61,68)
 const height=200+490*(1-ease(1.6,3.5))+130*ease(6,8)+145*ease(9,11)+170*ease(12,14)+90*ease(30,32)-260*relief
 const summit=916-height
 const walk=ease(78,79)-ease(82,83),leg=walk*Math.sin(t*9)
 const person=group(0,-4,
 path(`M-8 -40L${-10+12*leg} -20L${-15+23*leg} 0M8 -40L${11-12*leg} -20L${15-23*leg} 0`,sand,9)+
 group(0,-40,path('M-19 6L-13 -35Q0 -46 14 -35L22 6Z',red)+
 path(`M2 -35Q-27 ${-18+Math.sin(t*4)*8} -66 ${-37+Math.sin(t*4)*7}`,red,8)+
 path(`M7 -28L${17-10*leg} -10L${23+fear*12-9*leg} ${2-22*fear}`,sand,6)+
 dot(3,-53,18,sand)+dot(13,-53,2.8,ink),`rotate(${fear*23+3*leg})`))
 const scene=box(0,0,720,950,'#efb684')+fade(relief,box(0,0,720,950,'#acddcc'))+
 dot(225,369+74*Math.cos(t*.22),147,red)+fade(relief,dot(225,369+74*Math.cos(t*.22),147,sand))+
 list(8,k=>path(`M${(k*143+t*12)%1030-310} ${170+k*61}h${80+k*19}`,sand,2))+
 list(3,k=>path(`M0 ${560+k*92}Q192 ${430+k*96} 402 ${700+k*67}L720 ${438+k*137}V940H0Z`,['#c18a68','#925848','#5a4044'][k]))+
 path(`M-60 930L315 ${summit+height*.42}l42 8L490 ${summit}l42 ${height*.21} 39 6L830 954Z`,'#253f43')+
 path(`M490 ${summit}l42 ${height*.21} 39 6L830 954H246L461 ${summit+height*.36}Z`,ink)+
 list(16,k=>path(`M${488-k*8} ${summit+height*(.045+.027*k)}q-18 ${height*.19} ${-180-k*6} ${height*.53}`,'#436160',1.6))+
 path(`M490 ${summit}v-60`,ink,4)+path(`M490 ${summit-60}l${63+5*Math.sin(5*t)} 9 -${63+5*Math.sin(5*t)} 19Z`,red)+
 fade(window(36,45),list(4,k=>fade(ease(36+k*.65,36.4+k*.65),txt(503,335+94*k,78,'又搞砸了'[k],red))))+
 box(0,916,720,110,ink)+group(171+117*ease(78,83),916,person)
 const phone=ease(18,21.5)-ease(29.5,30.6)+.6*window(42,45)
 const feed=fade(phone,box(0,0,720,969,'#306a87')+group(360,1460-phone*928,
 box(-266,-384,532,793,ink,52)+box(-246,-364,492,750,'#174661',39)+
 list(6,k=>{const y=(k*159+t*212)%954-477;return Math.abs(y)>303?'':group(-210,y,box(0,-64,420,129,k%2?'#408eaa':'#389b93',18)+dot(64,0,38,k%2?sand:mint)+path('M135 -16h221M135 17h123',sand,10))})+
 box(-68,-352,136,16,ink,8),`rotate(${(1-phone)*-13})`))
 const page=window(3,6)+window(15,18)+window(33,36)+window(48,51)+window(70,78)+ease(83.2,84)
 const first='我把每周要手填的报表，',second='改成了自动生成。'
 const n=Math.floor(first.length*ease(72,74.8)),m=Math.floor(second.length*ease(75,77.5))
 const doc=fade(page,box(0,0,720,976,'#38605e')+group(360,557,
 box(-300,-333,600,682,sand,13)+txt(-244,-231,46,'项目经历',ink)+path('M-244 -182H244','#a89c81',2)+
 list(6,k=>path(`M-244 ${-88+k*76}h488`,'#d4c4a6',1.5))+
 txt(-244,-105,33,first.slice(0,n),ink)+txt(-244,-29,33,second.slice(0,m),ink)+
 fade(.18+.82*Math.abs(Math.cos(4*t)),box(-244+33*(t<75?n:m),t<75?-137:-61,4,42,red)),`scale(${.81+.19*page})`))
 const ring=fade(window(45,48)+window(51,63),box(0,0,720,975,ink)+
 `<circle cx="360" cy="519" r="219" fill="none" stroke="#426069" stroke-width="3"/>`+
 list(9,k=>{const a=(t-54)*Math.PI*2/9-1.571-.049*k;return dot(360+219*Math.cos(a),519+219*Math.sin(a),10-k,mint)})+
 list(3,k=>{const a=2.094*k-1.571;return group(360+219*Math.cos(a),519+219*Math.sin(a),dot(0,0,86,k===i%3?red:'#28454c')+txt(-56,10,28,['划开手机','暂时轻松','压力回来'][k]))})+group(360,563,person))
 const words=timeline.captions[i].text.split('\n')
 return `<svg xmlns="http://www.w3.org/2000/svg" width="720" height="1280" viewBox="0 0 720 1280" font-family="PingFang SC,Microsoft YaHei,sans-serif">`+
 box(0,0,720,1280,ink)+scene+feed+doc+ring+
 txt(44,78,21,'人 类 使 用 说 明 书     /     01',phone+page>.4||i===15||i>=17&&i<=20?sand:ink)+
 txt(548,78,23,t<30?'20 : 00':'22 : 00',phone+page>.4||i===15||i>=17&&i<=20?sand:ink)+
 box(0,953,720,327,ink)+box(46,977,628,3,'#345156')+box(46,977,628*f/2159,3,mint)+
 fade(i===29?1:1-ease(i*3+2.84,i*3+3),words.map((s,k)=>txt(46,1068+70*k,Math.min(i===0?59:47,Math.floor(620/s.length)),s,k&&[0,9,17,28,29].includes(i)?mint:sand)).join(''))+'</svg>'
}
