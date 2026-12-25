// SPDX-License-Identifier: MIT
const CustomSound=(()=>{
 const C=Composer,decoded=new WeakMap(),drawn=new Map(),basic=['tone','noise','impulse','sample'],matter=kind=>SoundMatter.kinds[kind],waveforms=['sine','triangle','square','sawtooth'];
 const curveDefault=()=>[{x:0,y:0},{x:.06,y:1},{x:.65,y:.6},{x:1,y:0}],pitchDefault=()=>[{x:0,y:.5},{x:1,y:.5}];
 function blank(){return {...C.sound('custom','new-sound'),label:'My custom sound',duration:2,space:0,texture:0,ingredients:[]}}
 function ingredient(kind='tone',id=C.id()) {const m=matter(kind);return {id,name:m?m.name:kind==='tone'?'Tone':kind==='noise'?'Noise':kind==='impulse'?'Impact':'Recording',...(m?{matter:SoundMatter.defaults(kind)}:{}),kind,enabled:true,offset:0,duration:m?m.length:1,level:.7,pan:0,frequency:m?.pitch||220,wave:'sine',colour:'white',cutoff:m?20000:12000,filter:'lowpass',drive:0,pitch:0,volumeCurve:m?[{x:0,y:1},{x:.9,y:1},{x:1,y:0}]:curveDefault(),pitchCurve:pitchDefault()}}
 // [label, min, max, step, start], or a list to choose from.
 const extras={wobble:{to:['Moves the',[['pitch','Pitch'],['level','Level'],['tone','Tone']],'pitch'],rate:['Times a second',.1,40,.1,6],depth:['How far',0,1,.01,.3],wave:['Shape',[['sine','Smooth'],['triangle','Even'],['square','Stepped'],['sawtooth','Falling']],'sine']},repeat:{count:['Times',2,32,1,4],gap:['Gap, seconds',.02,4,.01,.18],fade:['Gets quieter',0,1,.01,.3],climb:['Climbs, semitones each time',-12,12,.1,0],loose:['Looseness',0,1,.01,0]},echo:{time:['Gap, seconds',.02,1.5,.01,.25],back:['How many',0,.9,.01,.4],mix:['Level',0,1,.01,.35]}};
 const extra=name=>Object.fromEntries(Object.entries(extras[name]).map(([k,s])=>[k,Array.isArray(s[1])?s[2]:s[4]]));
 function validate(s){
  const parts=s.ingredients||[];if(!Array.isArray(parts)||parts.length>8)throw Error('Use up to eight sound ingredients.');
  const ids=new Set(),num=(n,a,b)=>Number.isFinite(n)&&n>=a&&n<=b;
  for(const l of parts){
   if(!l||!(basic.includes(l.kind)||matter(l.kind))||typeof l.id!=='string'||ids.has(l.id))throw Error('Invalid sound ingredient.');ids.add(l.id);
   for(const [k,a,b]of [['offset',0,30],['duration',.01,30],['level',0,1],['pan',-1,1],['frequency',20,16000],['cutoff',20,20000],['drive',0,1],['pitch',-24,24]])if(!num(l[k],a,b))throw Error('Invalid ingredient '+k+'.');
   if(!waveforms.includes(l.wave)||!['white','pink','brown'].includes(l.colour)||!['lowpass','highpass','bandpass'].includes(l.filter))throw Error('Unknown ingredient sound setting.');
   if(matter(l.kind))SoundMatter.validate(l.kind,l.matter);
   // Movement, repeats and echo are absent until they are used, so earlier sounds stay as they were.
   for(const [k,a,b]of [['resonance',0,1],['copies',1,7],['spread',0,1]])if(l[k]!==undefined&&!num(l[k],a,b))throw Error('Invalid ingredient '+k+'.');
   if(l.reverse!==undefined&&typeof l.reverse!=='boolean')throw Error('Invalid ingredient reverse.');
   for(const [name,fields]of Object.entries(extras)){const v=l[name];if(v===undefined)continue;if(!v||typeof v!=='object')throw Error('Invalid ingredient '+name+'.');for(const [k,s]of Object.entries(fields))if(Array.isArray(s[1])?!s[1].some(([x])=>x===v[k]):!num(v[k],s[1],s[2]))throw Error('Invalid ingredient '+name+'.')}
   for(const k of ['volumeCurve','pitchCurve',...(l.toneCurve?['toneCurve']:[])]){const points=l[k];if(!Array.isArray(points)||points.length<2||points.length>32||points[0].x!==0||points.at(-1).x!==1)throw Error('Invalid '+k+'.');let prev=-1;for(const p of points){if(!num(p.x,0,1)||!num(p.y,0,1)||p.x<=prev)throw Error('Invalid curve point.');prev=p.x}}
   if((l.kind==='sample'||l.kind==='cloud'&&l.data!==undefined)&&(typeof l.data!=='string'||!/^data:audio\/[a-zA-Z0-9.+-]+;base64,/.test(l.data)||l.data.length>8000000||!num(l.trim||0,0,30)))throw Error('Choose an audio recording under 6 MB and 30 seconds.');
  }return s;
 }
 async function prepare(ctx,s){const parts=s.ingredients||[],map=new Map();for(const l of parts.filter(x=>x.data&&x.enabled!==false)){const data=Uint8Array.from(atob(l.data.split(',')[1]),c=>c.charCodeAt(0));map.set(l.id,await ctx.decodeAudioData(data.buffer))}decoded.set(ctx,map)}
 const level=(points,x)=>{for(let i=1;i<points.length;i++)if(x<=points[i].x){const a=points[i-1],b=points[i];return a.y+(b.y-a.y)*(x-a.x)/(b.x-a.x)}return points.at(-1).y};
 // Drawn ingredients are kept, so changing the level or the filter does not draw them again.
 function matterBuffer(ctx,l,length,seed,shift=0){const rec=l.data?decoded.get(ctx)?.get(l.id):null,key=JSON.stringify([l.kind,l.matter,l.frequency,l.pitch+shift,l.pitchCurve,Math.round(length*1000),seed,ctx.sampleRate,l.data?l.data.length+l.data.slice(-60):0]);let data=drawn.get(key);if(!data){data=SoundMatter.make(l.kind,l.matter,{rate:ctx.sampleRate,length,seed,hz:l.frequency,bend:t=>2**((l.pitch+shift+(level(l.pitchCurve,t)-.5)*48)/12),recording:rec?{data:rec.getChannelData(0),rate:rec.sampleRate}:null});if(drawn.size>=40)drawn.delete(drawn.keys().next().value);drawn.set(key,data)}const b=ctx.createBuffer(1,data.length,ctx.sampleRate);b.getChannelData(0).set(data);return b}
 function backwards(ctx,b){const out=ctx.createBuffer(b.numberOfChannels,b.length,b.sampleRate);for(let c=0;c<b.numberOfChannels;c++){const from=b.getChannelData(c),to=out.getChannelData(c);for(let i=0;i<from.length;i++)to[i]=from[from.length-1-i]}return out}
 function drawCurve(param,points,start,length,map,even=false){param.setValueAtTime(map(points[0].y),start);for(const p of points.slice(1))param[even?'exponentialRampToValueAtTime':'linearRampToValueAtTime'](map(p.y),start+p.x*length)}
 function render(ctx,dest,s,time=0,duration=s.duration){
  validate(s);const bus=ctx.createGain();bus.gain.value=.5;bus.connect(dest);
  for(const l of (s.ingredients||[]).filter(x=>x.enabled!==false)){
   const again=l.repeat,r=C.random(s.seed+'|again|'+l.id);
   let out=bus;if(l.echo){const line=ctx.createDelay(2),back=ctx.createGain(),wet=ctx.createGain(),dark=ctx.createBiquadFilter();line.delayTime.value=l.echo.time;back.gain.value=l.echo.back;wet.gain.value=l.echo.mix;dark.frequency.value=4200;out=ctx.createGain();out.connect(bus);out.connect(line);line.connect(dark).connect(back).connect(line);dark.connect(wet).connect(bus)}
   for(let n=0;n<(again?again.count:1);n++)one(ctx,out,s,l,time,l.offset+(again?n*again.gap+(n?(r()-.5)*again.gap*.6*again.loose:0):0),duration,again?n*again.climb+(r()-.5)*again.loose*1.5:0,again?(1-again.fade*.75)**n*(1-r()*.4*again.loose):1,n)}
 }
 function one(ctx,bus,s,l,time,offset,duration,shift,power,turn){
   offset=Math.max(0,offset);const length=Math.min(l.duration,duration-offset);if(length<=0)return;
   const start=time+offset,g=ctx.createGain(),pan=ctx.createStereoPanner(),f=ctx.createBiquadFilter(),drive=ctx.createWaveShaper(),semis=l.pitch+shift;
   f.type=l.filter;f.frequency.value=Math.min(l.cutoff,ctx.sampleRate*.45);f.Q.value=l.resonance===undefined?.5:.5+l.resonance*l.resonance*(l.filter==='bandpass'?24:20);pan.pan.value=l.pan;
   if(l.toneCurve)drawCurve(f.frequency,l.toneCurve,start,length,y=>C.clamp(l.cutoff*2**((y-.5)*8),20,ctx.sampleRate*.45),true);
   if(l.drive){const c=new Float32Array(256),d=1+l.drive*8;for(let i=0;i<c.length;i++){const x=i/127.5-1;c[i]=Math.tanh(x*d)/Math.tanh(d)}drive.curve=c}
   let after=g;if(l.wobble?.to==='level'){after=ctx.createGain();g.connect(after)}
   after.connect(drive).connect(f).connect(pan).connect(bus);drawCurve(g.gain,l.volumeCurve,start,length,y=>y*l.level*power);
   const sway=(param,amount,centre)=>{const o=ctx.createOscillator(),a=ctx.createGain();o.type=l.wobble.wave;o.frequency.value=l.wobble.rate;a.gain.value=amount;if(centre!==undefined)param.setValueAtTime(centre,start);o.connect(a).connect(param);o.start(start);o.stop(start+length)};
   if(l.wobble?.to==='level')sway(after.gain,l.wobble.depth*.5,1-l.wobble.depth*.5);if(l.wobble?.to==='tone')sway(f.detune,l.wobble.depth*3600);
   const play=(source,trim)=>{if(l.wobble?.to==='pitch')sway(source.detune,l.wobble.depth*l.wobble.depth*1200);source.connect(g);if(trim!==undefined)source.start(start,trim);else source.start(start);source.stop(start+length)};
   if(l.kind==='tone'||l.kind==='impulse'){
    const copies=l.kind==='tone'?l.copies||1:1;for(let c=0;c<copies;c++){const source=ctx.createOscillator();source.type=l.kind==='impulse'?'sine':l.wave;if(copies>1)source.detune.value=(c/(copies-1)-.5)*2*(l.spread??.3)*70;drawCurve(source.frequency,l.pitchCurve,start,length,y=>C.clamp(l.frequency*2**((semis+(y-.5)*48)/12),20,ctx.sampleRate*.45));if(l.kind==='impulse')source.frequency.exponentialRampToValueAtTime(30,start+Math.min(.18,length*.8));if(copies>1){const quiet=ctx.createGain();quiet.gain.value=1/Math.sqrt(copies);if(l.wobble?.to==='pitch')sway(source.detune,l.wobble.depth*l.wobble.depth*1200);source.connect(quiet).connect(g);source.start(start);source.stop(start+length)}else play(source)}
    return;
   }
   const source=ctx.createBufferSource();
   if(l.kind==='sample'){let b=decoded.get(ctx)?.get(l.id);if(!b)return;if(l.reverse)b=backwards(ctx,b);source.buffer=b;drawCurve(source.playbackRate,l.pitchCurve,start,length,y=>2**((semis+(y-.5)*48)/12));play(source,Math.min(l.trim||0,b.duration));return}
   if(matter(l.kind)){let b=matterBuffer(ctx,l,length,s.seed+'|'+l.id+(turn?'|'+turn:''),shift);if(l.reverse)b=backwards(ctx,b);source.buffer=b;play(source);return}
   const b=ctx.createBuffer(1,ctx.sampleRate,ctx.sampleRate),d=b.getChannelData(0),r=C.random(s.seed+'|'+l.id);let last=0;for(let i=0;i<d.length;i++){const white=r()*2-1;last=l.colour==='brown'?(last+.02*white)/1.02:l.colour==='pink'?last*.85+white*.15:white;d[i]=l.colour==='brown'?last*3.5:l.colour==='pink'?last*2:last}source.buffer=b;source.loop=true;play(source);
 }
 // A sound a part can play as its instrument.
 C.voices.own={name:'A sound of my own',family:'Made by you',gm:11};
 function playable(v){if(!v||typeof v!=='object'||!v.recipe||!Number.isFinite(v.root)||v.root<0||v.root>127||!Number.isFinite(v.tune||0)||Math.abs(v.tune||0)>24)throw Error('Invalid instrument sound.');C.validateSound(v.recipe);return v}
 C.soundTypes.custom={name:'Custom sound',group:'Your sound design',duration:2,loop:false};
 function generate(seed='jago-custom',character='any'){
  seed=String(seed).slice(0,100);const r=C.random(seed),s=blank(),family=character==='any'?['signal','impact','air','rise'][Math.floor(r()*4)]:character;s.seed=seed;s.characterFamily=family;s.label={signal:'Invented signal',impact:'Invented impact',air:'Invented air texture',rise:'Invented rising cue'}[family]||'Invented sound';s.duration=family==='signal'?.4+r()*1.2:family==='impact'?.3+r()*1.7:1+r()*4;
  const count=family==='impact'?3:2+Math.floor(r()*2);for(let i=0;i<count;i++){const kind=family==='signal'?'tone':family==='impact'?(i===0?'impulse':'noise'):family==='air'?'noise':i===0?'tone':'noise',l=ingredient(kind,'invented-'+i);l.name=l.name+' '+(i+1);l.duration=s.duration*(.6+r()*.4);l.frequency=family==='signal'?220*2**Math.floor(r()*4):family==='impact'?60+r()*180:120+r()*600;l.cutoff=family==='impact'?400+r()*3500:1000+r()*12000;l.wave=['sine','triangle','square'][Math.floor(r()*3)];l.colour=['white','pink','brown'][Math.floor(r()*3)];l.pan=(r()-.5)*.6;l.level=.3+r()*.45;l.drive=family==='impact'?r()*.5:0;if(family==='rise')l.pitchCurve=[{x:0,y:.15},{x:.8,y:.85},{x:1,y:.7}];if(family==='air')l.volumeCurve=[{x:0,y:0},{x:.25,y:.5},{x:.7,y:1},{x:1,y:0}];if(family==='impact')l.volumeCurve=[{x:0,y:0},{x:.01,y:1},{x:.2,y:.15},{x:1,y:0}];s.ingredients.push(l)}return validate(s);
 }
 function studies(){
  const make=(label,duration,parts,space=0)=>({...blank(),label,seed:label.toLowerCase().replace(/[^a-z]/g,'-'),duration,space,ingredients:parts.map((part,i)=>({...ingredient(part.kind,'study-'+i),...part}))}),hit=[{x:0,y:0},{x:.01,y:1},{x:.2,y:.18},{x:1,y:0}];
  return [make('Three-note confirmation',1,[660,880,1100].map((frequency,i)=>({kind:'tone',name:'Note '+(i+1),frequency,offset:i*.2,duration:.25,wave:'sine',level:.65})),.08),make('Soft air sweep',1.6,[{kind:'noise',name:'Air',colour:'pink',filter:'bandpass',cutoff:2200,duration:1.6,volumeCurve:[{x:0,y:0},{x:.2,y:.2},{x:.7,y:1},{x:1,y:0}]},{kind:'tone',name:'Low movement',frequency:90,wave:'triangle',offset:.15,duration:1.2,level:.25,pitchCurve:[{x:0,y:.8},{x:1,y:.3}]}]),make('Layered low impact',1,[{kind:'impulse',name:'Body',frequency:160,duration:.5,volumeCurve:hit},{kind:'noise',name:'Texture',colour:'brown',cutoff:1800,duration:.45,volumeCurve:hit},{kind:'noise',name:'Contact',filter:'highpass',cutoff:3000,duration:.08,level:.3,volumeCurve:hit}],.12),make('Glass-like descending signal',2,[{kind:'tone',name:'Bell body',frequency:880,duration:1.8,level:.55,volumeCurve:[{x:0,y:0},{x:.005,y:1},{x:.3,y:.2},{x:1,y:0}],pitchCurve:[{x:0,y:.5},{x:.5,y:.45},{x:1,y:.4}]},{kind:'tone',name:'Overtone',frequency:1760,duration:1.3,level:.2,volumeCurve:hit}],.25)];
 }
 // The same sound, another time: a new take of everything random and a small natural drift.
 function vary(input,turn,amount=.35){const s=C.clone(input);if(!turn)return s;s.seed=(String(s.seed).slice(0,90)+'~'+turn);const r=C.random(s.seed+'|vary'),near=far=>1+(r()-.5)*far*amount;if(s.type!=='custom'){for(const k of ['size','tone','texture'])s[k]=C.clamp(s[k]+(r()-.5)*.35*amount,0,1);return s}for(const l of s.ingredients||[]){if(l.kind!=='noise')l.frequency=C.clamp(l.frequency*2**((r()-.5)*5*amount/12),20,16000);l.cutoff=C.clamp(l.cutoff*near(.5),20,20000);l.level=C.clamp(l.level*near(.4),0,1);l.offset=Math.max(0,l.offset*near(.25))}return validate(s)}
 return {playable,vary,extras,extra,basic,blank,ingredient,validate,prepare,render,generate,studies,curveDefault,pitchDefault};
})();
