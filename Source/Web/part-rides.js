// SPDX-License-Identifier: MIT
// Lines that change a part over the song. A part without them is wired and sounds exactly as before.
// Points belong to a section, so they move with it when sections are reordered or resized.
const PartRides=(()=>{
 const kinds={volume:{name:'Level',min:0,max:1,low:0,high:1,base:()=>1},tone:{name:'Brightness',min:0,max:1,low:.12,high:.9,base:t=>t.brightness},space:{name:'Room',min:0,max:1,low:0,high:.85,base:t=>t.space},pan:{name:'Left to right',min:-1,max:1,low:-.8,high:.8,base:t=>t.pan}};
 const has=(t,k)=>!!t.rides?.[k]?.length;
 function validate(r,sections){if(!r||typeof r!=='object'||Array.isArray(r))throw Error('Invalid part lines');const ids=new Set(sections.map(s=>s.id)),out={};for(const [k,d]of Object.entries(kinds)){if(r[k]===undefined)continue;if(!Array.isArray(r[k])||r[k].length>96)throw Error('Invalid part line');const points=r[k].filter(p=>p&&ids.has(p.s)).map(({s,at,v})=>{if(!Number.isFinite(at)||at<0||at>1||!Number.isFinite(v)||v<d.min||v>d.max)throw Error('Invalid part line');return{s,at,v}});if(points.length)out[k]=points}return Object.keys(out).length?out:undefined}
 // The line as moments of the song in seconds, in order.
 function line(p,points){const starts=new Map;let at=0;for(const [i,s]of p.sections.entries()){const length=s.bars*240/p.tempo;starts.set(s.id,[at,length,i]);at+=length}return points.filter(q=>starts.has(q.s)).map(q=>({time:starts.get(q.s)[0]+q.at*starts.get(q.s)[1],v:q.v,i:starts.get(q.s)[2],point:q})).sort((a,b)=>a.time-b.time||a.i-b.i)}
 function value(points,time){let before=null;for(const q of points){if(q.time>time){if(!before)return q.v;return before.v+(q.v-before.v)*(time-before.time)/(q.time-before.time)}before=q}return before?.v}
 function schedule(param,points,map,base,now){
  const from=Math.max(now,base),at=from-base;
  if(base>now){param.setValueAtTime(map(points.at(-1).v),base);param.linearRampToValueAtTime(map(points[0].v),base+.02)}else param.setValueAtTime(map(value(points,at)),from);
  let last=base>now?.02:at;
  for(const [i,q]of points.entries()){if(q.time<=last&&!(i&&q.time===points[i-1].time))continue;const before=points[i-1],steps=before&&before.v!==q.v?Math.min(400,Math.ceil((q.time-last)/.06)):1,start=last;for(let k=1;k<=steps;k++){const t=start+(q.time-start)*k/steps;param.linearRampToValueAtTime(map(k===steps?q.v:value(points,t)),base+Math.max(t,start+.012))}last=Math.max(q.time,start+.012)}
 }
 const shapes={rise:['Rise through the song',(p,k)=>[[0,0,k.low],[-1,1,k.high]]],fall:['Fall through the song',(p,k)=>[[0,0,k.high],[-1,1,k.low]]],in:['Arrive in the first section',(p,k)=>[[0,0,k.low],[0,1,k.high]]],out:['Leave in the last section',(p,k)=>[[-1,0,k.high],[-1,1,k.low]]],swell:['Swell in every section',(p,k)=>p.sections.flatMap((_,i)=>[[i,0,k.low+(k.high-k.low)*.3],[i,.6,k.high],[i,1,k.low+(k.high-k.low)*.3]])],steps:['A step up each section',(p,k)=>p.sections.flatMap((_,i,a)=>{const v=k.low+(k.high-k.low)*(a.length===1?1:.25+.75*i/(a.length-1));return[[i,0,v],[i,1,v]]})]};
 const shape=(p,id,kind)=>shapes[id][1](p,kinds[kind]).map(([i,at,v])=>({s:p.sections.at(i).id,at,v:Math.round(v*1000)/1000}));
 return{kinds,has,validate,line,value,schedule,shapes,shape};
})();
if(typeof module!=='undefined')module.exports=PartRides;
