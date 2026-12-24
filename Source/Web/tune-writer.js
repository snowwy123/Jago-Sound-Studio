// SPDX-License-Identifier: MIT
// Writes a tune, its chords and its bass as one idea. A theme is stated, answered, taken somewhere else and brought home.
const TuneWriter=(()=>{
 'use strict';
 // How each mood phrases a bar: [step, length] in sixteenths. The first list is the calmest.
 const manners={
  gentle:{cells:[[[0,8],[8,8]],[[0,6],[6,2],[8,8]],[[0,4],[4,4],[8,8]],[[0,6],[6,2],[8,4],[12,4]]],answer:[[[0,12],[12,4]],[[4,4],[8,8]],[[0,4],[4,2],[6,2],[8,8]]],touch:1,bass:'long',chords:'held'},
  flowing:{cells:[[[0,8],[8,4],[12,4]],[[0,6],[6,2],[8,4],[12,4]],[[0,4],[4,2],[6,2],[8,6],[14,2]],[[0,3],[3,1],[4,4],[8,4],[12,2],[14,2]]],answer:[[[0,8],[8,6],[14,2]],[[0,4],[4,4],[8,2],[10,2],[12,4]],[[2,2],[4,4],[8,4],[12,4]]],touch:.97,bass:'walk',chords:'broken'},
  bouncy:{cells:[[[0,4],[6,2],[8,6]],[[0,3],[3,3],[6,2],[8,6]],[[0,2],[2,2],[4,3],[7,3],[12,4]],[[0,3],[3,3],[6,2],[8,2],[10,2],[12,2],[14,2]]],answer:[[[2,2],[4,2],[6,4],[12,4]],[[0,2],[3,2],[6,2],[8,3],[11,5]],[[0,2],[2,2],[4,4],[8,4],[14,2]]],touch:.72,bass:'bounce',chords:'offbeat'},
  driving:{cells:[[[0,6],[6,6],[12,4]],[[0,3],[3,3],[6,2],[8,3],[11,5]],[[0,2],[2,2],[4,2],[6,4],[12,2],[14,2]],[[0,2],[2,1],[3,1],[4,2],[6,2],[8,3],[11,3],[14,2]]],answer:[[[0,4],[4,4],[8,8]],[[2,2],[4,2],[6,2],[8,6]],[[0,2],[2,2],[4,2],[6,2],[8,4],[12,4]]],touch:.82,bass:'drive',chords:'pushed'},
  laid:{cells:[[[2,6],[10,6]],[[0,3],[3,7],[12,4]],[[2,2],[4,3],[7,5],[14,2]],[[0,2],[2,1],[3,5],[10,2],[12,4]]],answer:[[[4,3],[7,9]],[[2,2],[4,2],[6,8]],[[0,3],[3,3],[6,6]]],touch:.93,bass:'loose',chords:'seventh'},
  dark:{cells:[[[0,14]],[[0,10],[12,4]],[[0,6],[8,2],[10,6]],[[0,4],[6,2],[8,6],[14,2]]],answer:[[[6,2],[8,8]],[[4,10]],[[0,2],[2,2],[4,10]]],touch:1,bass:'long',chords:'held',low:true}
 };
 const manner={cosy:'gentle',calm:'gentle',garden:'gentle',floating:'gentle',wonder:'gentle',journey:'flowing',cinematic:'flowing',chamber:'flowing',square:'flowing',upbeat:'bouncy',cute:'bouncy',spark:'bouncy',island:'bouncy',clockshop:'bouncy',action:'driving',crunch:'driving',neon:'driving',dancefloor:'driving',clockwork:'driving',lofi:'laid',city:'laid',shadow:'dark'};
 const plucked=new Set(['pluck','harp','piano','felt','nylon','steel','harpsi','koto','epiano','tine','lofi','marimba','vibes','kalimba','musicbox','handpan','glassfm']);
 const pick=(r,a)=>a[Math.floor(r()*a.length)],mod=(a,b)=>((a%b)+b)%b;
 // How far a tune may move, in scale steps. Neighbours are free, thirds are easy, anything larger has to earn its place.
 const reach=[1.1,0,.75,1.7,2.1,2.8,5,2.9];
 // Each theme has one leap of its own, always in the same place, so that it can be recognised.
 // Finds the best path through every note of a phrase at once, looking two notes back so that a leap turns round.
 function trace(notes,p,low,high,chance){
  const C=Composer,ds=Array.from({length:high-low+1},(_,i)=>low+i),pitch=ds.map(d=>C.degree(d,p.key,p.scale,4)),n=ds.length;
  const own=(q,i)=>{
   const d=ds[i],tone=mod(d-q.chord,7),inside=tone===0||tone===2||tone===4,strong=q.step%8===0||q.length>=4;
   return Math.abs(d-q.aim)*.34+(strong&&!inside?tone===6&&q.seventh?1:4.2:0)+(q.like!==undefined?Math.abs(d-q.like)*.95:0)+(q.home?mod(d,7)===0?0:mod(d,7)===2?1:4:0)+chance(q.index,d)*.9;
  };
  const move=(q,a,b)=>{
   const steps=Math.abs(ds[b]-ds[a]),tone=mod(ds[b]-q.chord,7),inside=tone===0||tone===2||tone===4;
   return(q.leap?steps>1&&steps<6?-.9:1.3:reach[steps]??20)+(Math.abs(pitch[b]-pitch[a])===6?3:0)+(!inside&&steps>1?2.6:0);
  };
  if(!notes.length)return[];
  let costs=new Map,paths=[];
  if(notes.length===1){let best=0;for(let i=1;i<n;i++)if(own(notes[0],i)<own(notes[0],best))best=i;return[ds[best]]}
  for(let a=0;a<n;a++)for(let b=0;b<n;b++)costs.set(a*n+b,own(notes[0],a)+own(notes[1],b)+move(notes[1],a,b));
  for(let k=2;k<notes.length;k++){
   const next=new Map,from=new Map,q=notes[k],cost=ds.map((_,i)=>own(q,i));
   for(let b=0;b<n;b++)for(let c=0;c<n;c++){
    let best=Infinity,at=0;
    for(let a=0;a<n;a++){const first=ds[b]-ds[a],then=ds[c]-ds[b];let v=costs.get(a*n+b);if(Math.abs(first)>=3)v+=first*then>0?2.8:Math.abs(then)<=2&&then?-.6:.4;if(!first&&!then)v+=1.6;if(first&&then===-first&&k>2)v+=.35;if(v<best){best=v;at=a}}
    next.set(b*n+c,best+cost[c]+move(q,b,c));from.set(b*n+c,at);
   }
   costs=next;paths.push(from);
  }
  let best=Infinity,state=0;for(const [k,v]of costs)if(v<best){best=v;state=k}
  const out=[state%n,Math.floor(state/n)];for(let k=paths.length-1;k>=0;k--){out.push(paths[k].get(out.at(-1)*n+out.at(-2)))}
  return out.reverse().map(i=>ds[i]);
 }
 function write(p,options={}){
  const C=Composer,m=C.moods[p.mood],name=manner[p.mood]||(p.tempo>=118?'driving':p.tempo>=92?'flowing':'gentle'),style=manners[name],turn=p.tracks.reduce((a,t)=>Math.max(a,t.locked?0:t.variation||0),0),r=C.random(p.seed+'|tune'+turn),busy=C.clamp(Number(p.busyness??.5),0,1);
  const free=t=>t&&!t.locked&&!t.sound&&!t.audio,part=role=>p.tracks.filter(t=>t.role===role&&free(t)),chosen=k=>options[k]&&options[k]!=='natural';
  const place=Math.min(3,Math.max(0,Math.round(busy*3+(r()-.5)*1.3))),theme=style.cells[place],turns=[pick(r,style.answer),pick(r,style.answer)],lift=r()<.5?1:2,hook=theme.length>2?1+Math.floor(r()*Math.min(3,theme.length-1)):1;
  const luck=new Map,chance=(i,d)=>{const k=i+'|'+d;if(!luck.has(k))luck.set(k,C.random(p.seed+'|tune'+turn+'|'+k)());return luck.get(k)};
  // Patterns hold eight bars at most, so a longer ending is split and the tune comes home once, at the very end.
  const tail=p.sections.at(-1);
  if(!p.loop&&tail.phase!==undefined&&tail.bars>8&&p.sections.length<12&&p.tracks.every(free)){
   const extra={...tail,id:tail.id+'-close',bars:4+tail.bars%4};tail.bars-=extra.bars;p.sections.push(extra);
   for(const t of p.tracks){t.patterns[extra.id]=C.clone?C.clone(t.patterns[tail.id]):JSON.parse(JSON.stringify(t.patterns[tail.id]));t.enabled[extra.id]=t.enabled[tail.id]}
  }
  const top=Math.max(...p.sections.map(s=>s.energy)),last=p.sections.length-1;
  for(const [index,s]of p.sections.entries()){
   const song=s.phase!==undefined,contrast=song?/view|verse|space|breakdown|turning/i.test(s.name):index===2,shift=contrast?1:0,ending=index===last&&!p.loop,opening=index===0&&p.sections.length>2,high=s.energy>=top*.92&&s.energy>.9;
   const chords=p.chords||m.progress,chord=b=>ending&&b===bars-1?0:chords[(b+shift)%4];
   const bars=ending?Math.min(8,s.bars):s.bars>=8&&s.bars%8===0?8:4,end=bars*16;
   const put=(t,notes)=>{t.patterns[s.id]={...t.patterns[s.id],bars,notes:notes.filter(n=>n.step>=0&&n.step<end&&n.length>0).map((n,i)=>({id:'tune-'+i,step:n.step,pitch:C.clamp(Math.round(n.pitch),24,96),length:Math.round(Math.min(n.length,end-n.step)*100)/100,velocity:Math.round(C.clamp(n.velocity,.05,1)*1000)/1000}))}};
   // ---- the tune
   for(const t of chosen('melody')?[]:part('melody')){
    const plan=[];
    for(let b=0;b<bars;b++){
     const place=ending&&b===bars-1?3:b%4,late=b>=4,closing=place===3;
     let cell=place<2?theme:place===2?turns[(late?1:0)^(contrast?1:0)]:ending&&b===bars-1?[[0,14]]:name==='driving'||name==='bouncy'?[[0,4],[4,2],[6,8]]:[[0,4],[4,10]];
     if(contrast&&place===1)cell=turns[1];
     if(opening){const calm=cell.filter(([step,length])=>step%8===0||length>=6);cell=calm.length?calm:cell.slice(0,1)}
     const arch=[2.6,3.8,5.2,1.6][place]+(late?.8:0)+(high?lift:0)+(contrast?-1:0)-(style.low?2.4:0)-(opening?.6:0);
     cell.forEach(([step,length],j)=>plan.push({leap:place<2&&j===hook,step:b*16+step,length,chord:chord(b),aim:arch+(j%2?.5:-.2),bar:b,j,index:(place<2?0:place)*20+j,seventh:style.chords==='seventh',home:closing&&step+length>=8&&(ending||late||bars===4&&(high||p.loop))}));
    }
    // The second bar repeats the first a little higher or lower. The second half of a long phrase recalls the first half.
    const low=style.low?-4:-2,up=high?10:8,run=notes=>trace(notes,p,low,up,chance);
    const first=plan.filter(n=>n.bar===0),said=run(first);
    if(!contrast)for(const n of plan)if(!n.home&&n.bar%4<2&&n.j<said.length&&theme.length===cellSize(plan,n.bar)){
     const c0=chord(0),fits=[-2,-1,0,1,2].map(k=>[k,first.reduce((a,q,j)=>{const tone=mod(said[j]+k-chord(n.bar),7);return a+((q.step%8===0||q.length>=4)&&![0,2,4].includes(tone)?2:0)},0)+Math.abs(k)*.3+(k===0&&chord(n.bar)!==c0?.4:0)]).sort((a,b)=>a[1]-b[1])[0][0];
     n.like=said[n.j]+fits;
    }
    const line=run(plan),peak=Math.max(...line);
    put(t,plan.map((n,i)=>{const start=mod(n.step,16),strong=start===0?.1:start===8?.05:start%4===0?0:-.07;return{step:n.step,pitch:C.degree(line[i],p.key,p.scale,4),length:n.length>=6?n.length*.96:n.length*style.touch,velocity:.68+strong+(line[i]===peak?.08:0)+(plan[i+1]?0:-.08)+(line[i]-3)*.008+(chance(900+i,0)-.5)*.05}}));
   }
   // ---- chords: every voice goes to the nearest note of the next chord
   for(const t of chosen('harmony')?[]:part('harmony')){
    const notes=[];let before=null;const rich=style.chords==='seventh'||p.mood==='chamber',can=plucked.has(t.instrument);
    for(let b=0;b<bars;b++){
     const c=chord(b),want=(rich?[0,2,4,6]:[0,2,4]).map(k=>mod(C.degree(c+k,p.key,p.scale,0),12)),options=[];
     for(let floor=49;floor<=62;floor++){const v=[];let at=floor;const order=want.map(x=>floor+mod(x-floor,12)).sort((a,b)=>a-b);for(const x of order)v.push(x);if(v.at(-1)>75)continue;const mean=v.reduce((a,x)=>a+x,0)/v.length;options.push([v,(before?v.reduce((a,x,i)=>a+Math.abs(x-(before[i]??x)),0):0)+Math.abs(mean-60)*(before?.35:1)])}
     const voice=options.sort((a,b)=>a[1]-b[1])[0][0];before=voice;
     const say=(step,length,v)=>voice.forEach((x,i)=>notes.push({step:b*16+step,pitch:x,length,velocity:v-(i===0?0:.03)+(chance(700+b,i)-.5)*.04})),quiet=opening||ending&&b===bars-1;
     if(quiet||style.chords==='held'||!can&&style.chords==='broken')say(0,15.5,.5);
     else if(style.chords==='broken'){const order=voice.length>3?[0,2,3,1]:[0,1,2,1];for(let k=0;k<8;k+=busy>.6?1:2)notes.push({step:b*16+k*2,pitch:voice[order[(busy>.6?k:k/2)%order.length]],length:k?5:14,velocity:k?.42:.54})}
     else if(style.chords==='seventh'){say(0,6,.5);say(b%2?7:10,b%2?7:5,.42)}
     else if(style.chords==='offbeat'){if(can){for(const step of b%2?[2,6,10,14]:[2,6,10])say(step,1.4,.46)}else{say(0,5.5,.48);say(6,8,.42)}}
     else{say(0,can?2.5:5.5,.54);say(6,can?2.5:5.5,.47);say(12,can?2:3.6,.45)}
    }
    put(t,notes);
   }
   // ---- bass: the root on the beat, then a way towards the next chord
   for(const t of chosen('bass')?[]:part('bass')){
    const notes=[],near=d=>{let x=C.degree(d,p.key,p.scale,2);while(x>50)x-=12;while(x<28)x+=12;return x};
    for(let b=0;b<bars;b++){
     const c=chord(b),next=chord((b+1)%bars),root=near(c),fifth=near(c+4),to=near(next),lead=to===root?fifth:C.degree(scaleStep(to,p)+(to>root?-1:1),p.key,p.scale,0),add=(step,pitch,length,velocity)=>notes.push({step:b*16+step,pitch,length,velocity:velocity+(chance(800+b,step)-.5)*.05});
     if(ending&&b===bars-1){add(0,near(0),14,.76);continue}
     if(opening||style.bass==='long'){add(0,root,busy>.45&&!opening?9.5:15,.76);if(busy>.45&&!opening)add(10,b%2?fifth:lead,5.5,.6)}
     else if(style.bass==='walk'){add(0,root,3.8,.78);add(4,near(c+2),3.6,.6);add(8,fifth,3.8,.68);add(12,lead,3.6,.62)}
     else if(style.bass==='bounce'){add(0,root,2.6,.8);add(6,root+(root<40?12:0),1.4,.58);add(8,fifth,2.6,.7);if(b%2||busy>.5)add(14,lead,1.7,.6)}
     else if(style.bass==='drive'){for(let step=0;step<16;step+=2)add(step,step===14?lead:step===6||step===10?root+(root<40&&busy>.5?12:0):root,1.5,step%8===0?.82:step%4===0?.66:.58)}
     else{add(0,root,5.4,.78);add(7,b%2?fifth:root,2.6,.58);add(10,fifth,3.4,.62);if(b%2)add(14,lead,1.8,.55)}
    }
    put(t,notes);
   }
  }
  return p;
 }
 const cellSize=(plan,bar)=>plan.filter(n=>n.bar===bar).length;
 // Which scale step a pitch is, counted from the lowest octave.
 function scaleStep(pitch,p){for(let d=0;d<80;d++)if(Composer.degree(d,p.key,p.scale,0)>=pitch)return d;return 0}
 return{write,manners,manner,trace};
})();
if(typeof module!=='undefined')module.exports=TuneWriter;
