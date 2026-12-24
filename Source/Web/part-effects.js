// SPDX-License-Identifier: MIT
// Effects for one part, and the loudness of a finished track. A part without effects plays exactly as before.
const PartEffects=(()=>{
 const times={eighth:['Half beat',.5],dotted:['Dotted',.75],beat:['One beat',1],triplet:['Triplet',1/3],half:['Two beats',2]};
 const fields=[['drive','Drive'],['lowcut','Cut the lows'],['chorus','Widen'],['echo','Echo'],['pump','Pump to the kick']];
 // What the pump listens to. The kick is the usual choice; the others work without one.
 const listens={kick:'The kick',backbeat:'The snare and clap',beats:'Every beat',melody:'The melody, making room for it'};
 const on=fx=>!!fx&&fields.some(([k])=>fx[k]>0);
 function validate(fx){if(!fx||typeof fx!=='object'||Array.isArray(fx))throw Error('Invalid part effects');const out={};for(const [k]of fields){const v=fx[k]??0;if(typeof v!=='number'||!Number.isFinite(v)||v<0||v>1)throw Error('Invalid part effect: '+k);if(v)out[k]=v}const t=fx.echoTime??'dotted';if(!Object.hasOwn(times,t))throw Error('Invalid echo time');if(out.echo)out.echoTime=t;const l=fx.pumpFrom??'kick';if(!Object.hasOwn(listens,l))throw Error('Invalid pump source');if(out.pump&&l!=='kick')out.pumpFrom=l;return out}
 const curves=new Map();
 function curve(amount){const key=amount.toFixed(2);if(!curves.has(key)){const k=1+amount*14,n=Math.tanh(k);curves.set(key,Float32Array.from({length:2049},(_,i)=>Math.tanh((i/1024-1)*k)/n*(1-amount*.25)))}return curves.get(key)}
 // Wires input to output through the chosen effects. Returns everything made, plus the pump.
 function connect(ctx,input,output,fx,tempo,origin=0){
  if(!on(fx)){input.connect(output);return{nodes:[],duck:null}}
  const nodes=[],add=n=>(nodes.push(n),n);let at=input;const beat=60/tempo;
  if(fx.lowcut){const f=add(ctx.createBiquadFilter());f.type='highpass';f.frequency.value=40*2**(fx.lowcut*4.3);f.Q.value=.6;at.connect(f);at=f}
  if(fx.drive){const push=add(ctx.createGain()),shape=add(ctx.createWaveShaper());push.gain.value=1+fx.drive*1.5;shape.curve=curve(fx.drive);shape.oversample='2x';at.connect(push).connect(shape);at=shape}
  if(fx.chorus){const mix=add(ctx.createGain()),merge=add(ctx.createChannelMerger(2)),wet=add(ctx.createGain());mix.gain.value=1;wet.gain.value=fx.chorus*.75;at.connect(mix);const mono=add(ctx.createGain());mono.channelCount=1;mono.channelCountMode='explicit';at.connect(mono);[[.013,.43],[.019,.61]].forEach(([time,rate],ch)=>{const d=add(ctx.createDelay(.1)),o=add(ctx.createOscillator()),g=add(ctx.createGain());d.delayTime.value=time;o.frequency.value=rate;g.gain.value=.0015+fx.chorus*.0035;o.connect(g).connect(d.delayTime);o.start();mono.connect(d);d.connect(merge,0,ch)});merge.connect(wet).connect(mix);at=mix}
  let duck=null;
  if(fx.pump){const g=add(ctx.createGain()),low=1-fx.pump*.92;at.connect(g);at=g;const from=fx.pumpFrom||'kick',dip=t=>{t=Math.max(0,t);g.gain.setTargetAtTime(low,t,.005);g.gain.setTargetAtTime(1,t+.045,Math.min(.22,beat*.24))};
   if(from==='beats'){
    // The same dip drawn once per beat and looped, so it keeps time wherever playback begins.
    const n=Math.round(beat*8*ctx.sampleRate),b=ctx.createBuffer(1,n,ctx.sampleRate),d=b.getChannelData(0),fall=Math.min(.22,beat*.24);for(let i=0;i<n;i++){const t=i/ctx.sampleRate%beat,at=1+(low-1)*(1-Math.exp(-.045/.005));d[i]=t<.045?1+(low-1)*(1-Math.exp(-t/.005)):1+(at-1)*Math.exp(-(t-.045)/fall)}
    const s=add(ctx.createBufferSource()),now=ctx.currentTime,phase=Math.max(0,now-origin)%(beat*8);s.buffer=b;s.loop=true;g.gain.value=0;s.connect(g.gain);s.start(Math.max(now,origin),phase)}
   else duck=(t,e)=>{const drum=!e||e.role==='rhythm'&&!e.sound&&!e.audio;if(from==='kick'){if(drum&&(!e||e.pitch===36))dip(t)}else if(from==='backbeat'){if(drum&&(e?.pitch===38||e?.pitch===39))dip(t)}else if(e?.role==='melody'&&!e.sound&&!e.audio){t=Math.max(0,t);g.gain.setTargetAtTime(1-fx.pump*.75,t,.04);g.gain.setTargetAtTime(1,t+Math.max(.08,e.duration),.16)}}}
  at.connect(output);
  if(fx.echo){const time=Math.min(2.8,beat*times[fx.echoTime||'dotted'][1]),send=add(ctx.createGain()),left=add(ctx.createDelay(3)),right=add(ctx.createDelay(3)),back=add(ctx.createGain()),dull=add(ctx.createBiquadFilter()),merge=add(ctx.createChannelMerger(2)),mono=add(ctx.createGain());mono.channelCount=1;mono.channelCountMode='explicit';send.gain.value=fx.echo*.6;back.gain.value=.25+fx.echo*.4;dull.type='lowpass';dull.frequency.value=3600;left.delayTime.value=right.delayTime.value=time;at.connect(send).connect(mono).connect(left);left.connect(merge,0,0);left.connect(right);right.connect(merge,0,1);right.connect(dull).connect(back).connect(left);merge.connect(output)}
  return{nodes,duck};
 }
 /* ---------- The whole mix ---------- */
 const shapes=[['low','Low end',-1],['air','Air',-1],['warm','Warmth',0],['glue','Glue',0],['width','Width',-1]];
 const looks={warm:['Warm tape',{low:.25,air:-.3,warm:.55,glue:.35}],open:['Open and bright',{low:.1,air:.5,width:.35}],deep:['Wide and deep',{low:.45,air:.15,width:.55,glue:.2}],club:['Club',{low:.5,air:.3,warm:.3,glue:.7,width:.2}],small:['Small radio',{low:-.9,air:-.6,warm:.7,width:-1}]};
 function validateShape(s){if(!s||typeof s!=='object'||Array.isArray(s))throw Error('Invalid mix shape');const out={};for(const [k,,low]of shapes){const v=s[k]??0;if(typeof v!=='number'||!Number.isFinite(v)||v<low||v>1)throw Error('Invalid mix shape: '+k);if(v)out[k]=v}return out}
 const shaped=s=>!!s&&shapes.some(([k])=>s[k]);
 // Tone, warmth and glue go in before the level control; width comes last. An untouched mix is wired exactly as before.
 function shapeMix(ctx,input,output,s){
  if(!shaped(s)){input.connect(output);return[]}const nodes=[],add=n=>(nodes.push(n),n);let at=input;const next=n=>{at.connect(n);at=n};
  if(s.low){const f=add(ctx.createBiquadFilter());f.type='lowshelf';f.frequency.value=s.low<0?220:110;f.gain.value=s.low*(s.low<0?14:6);next(f)}
  if(s.air){const f=add(ctx.createBiquadFilter());f.type='highshelf';f.frequency.value=s.air<0?5200:8500;f.gain.value=s.air*(s.air<0?12:7);next(f)}
  if(s.warm){const w=add(ctx.createWaveShaper()),k=.4+s.warm*2.4;w.curve=Float32Array.from({length:4097},(_,i)=>{const x=i/2048-1;return Math.tanh(x*k+x*x*s.warm*.12)*.25/Math.tanh(k*.25)});w.oversample='4x';next(w)}
  if(s.glue){const c=add(ctx.createDynamicsCompressor());c.threshold.value=-12-s.glue*16;c.ratio.value=1.8+s.glue*2;c.knee.value=16;c.attack.value=.02;c.release.value=.22;next(c);const g=add(ctx.createGain());g.gain.value=10**(-s.glue*5.5/20);next(g)}
  if(s.width){const split=add(ctx.createChannelSplitter(2)),merge=add(ctx.createChannelMerger(2)),k=s.width<0?1+s.width:1+s.width*.9;next(split);for(const [from,to,v]of [[0,0,1+k],[1,0,1-k],[1,1,1+k],[0,1,1-k]]){const g=add(ctx.createGain());g.gain.value=v/2;split.connect(g,from);g.connect(merge,0,to)}at=merge}
  at.connect(output);return nodes;
 }
 const tail=(p,only)=>Math.max(0,...p.tracks.filter(t=>t.fx?.echo&&(!only||t.id===only)).map(t=>Math.min(6,60/p.tempo*times[t.fx.echoTime||'dotted'][1]*2*(2+t.fx.echo*5))));
 /* ---------- Loudness, after ITU-R BS.1770 ---------- */
 const filters=rate=>{const shelf=()=>{const f=1681.974450955533,g=3.999843853973347,q=.7071752369554196,k=Math.tan(Math.PI*f/rate),vh=10**(g/20),vb=vh**.4996667741545416,a=1+k/q+k*k;return[(vh+vb*k/q+k*k)/a,2*(k*k-vh)/a,(vh-vb*k/q+k*k)/a,2*(k*k-1)/a,(1-k/q+k*k)/a]},high=()=>{const f=38.13547087602444,q=.5003270373238773,k=Math.tan(Math.PI*f/rate),a=1+k/q+k*k;return[1,-2,1,2*(k*k-1)/a,(1-k/q+k*k)/a]};return[shelf(),high()]};
 function loudness(channels,rate){
  const n=channels[0].length,hop=Math.round(rate*.1),power=new Float64Array(Math.ceil(n/hop));
  for(const d of channels){let x1=0,x2=0,y1=0,y2=0,u1=0,u2=0,v1=0,v2=0;const [a,b]=filters(rate);for(let i=0;i<n;i++){const x=d[i],y=a[0]*x+a[1]*x1+a[2]*x2-a[3]*y1-a[4]*y2;x2=x1;x1=x;y2=y1;y1=y;const v=b[0]*y+b[1]*u1+b[2]*u2-b[3]*v1-b[4]*v2;u2=u1;u1=y;v2=v1;v1=v;power[i/hop|0]+=v*v}}
  const blocks=[];if(power.length<4)blocks.push(power.reduce((s,v)=>s+v,0)/n);else for(let i=0;i+3<power.length;i++){const size=Math.min(n-i*hop,hop*4);blocks.push((power[i]+power[i+1]+power[i+2]+power[i+3])/size)}
  const level=v=>-.691+10*Math.log10(v),mean=a=>a.reduce((s,v)=>s+v,0)/a.length,loud=blocks.filter(v=>v>0&&level(v)>-70);if(!loud.length)return -Infinity;const gate=level(mean(loud))-10,kept=loud.filter(v=>level(v)>gate);return level(mean(kept.length?kept:loud));
 }
 // Holds peaks under the ceiling by turning down just before them, never by clipping.
 function limit(channels,rate,gain,ceiling){
  const n=channels[0].length,ahead=Math.max(1,Math.round(rate*.004)),need=new Float32Array(n);for(let i=0;i<n;i++){let p=0;for(const d of channels)p=Math.max(p,Math.abs(d[i]));p*=gain;need[i]=p>ceiling?ceiling/p:1}
  const least=new Float32Array(n),queue=new Int32Array(n);let head=0,end=0;for(let i=0,j=0;i<n;i++){while(j<n&&j<=i+ahead){while(end>head&&need[queue[end-1]]>=need[j])end--;queue[end++]=j++}while(queue[head]<i)head++;least[i]=need[queue[head]]}
  const release=1-Math.exp(-1/(rate*.09)),attack=1-Math.exp(-4/ahead);let g=1;const hold=new Float32Array(n);for(let i=0;i<n;i++){g+=(least[i]-g)*(least[i]<g?attack:release);hold[i]=Math.min(g,need[i])}
  for(const d of channels)for(let i=0;i<n;i++)d[i]*=gain*hold[i];
 }
 function finish(channels,rate,target,ceiling=.891){let now=loudness(channels,rate);if(!Number.isFinite(now))return now;const source=channels.map(d=>d.slice());let gain=10**((target-now)/20);for(let pass=0;pass<4;pass++){channels.forEach((d,i)=>d.set(source[i]));limit(channels,rate,gain,ceiling);now=loudness(channels,rate);if(Math.abs(target-now)<.15)break;gain=Math.min(40,gain*10**((target-now)/20))}return now}
 // Where each kind of part should sit against the melody, in decibels.
 const seats={melody:0,sound:-3,audio:-1,rhythm:.5,bass:-1,harmony:-5,texture:-7};
 // New volumes from measured loudness. Parts of the same kind share their seat; quiet or silent parts are left alone.
 function balance(parts){const heard=parts.filter(p=>Number.isFinite(p.level)&&p.level>-65&&p.volume>.005);if(heard.length<2)return null;const crowd={};for(const p of heard)crowd[p.role]=(crowd[p.role]||0)+1;const wants=heard.map(p=>({id:p.id,gain:(seats[p.role]??-3)-3*Math.log2(crowd[p.role])-(p.level-20*Math.log10(p.volume))}));const top=Math.max(...wants.map(w=>w.gain));return Object.fromEntries(wants.map(w=>[w.id,Math.round(Math.max(.02,Math.min(.9,.9*10**((w.gain-top)/20)))*100)/100]))}
 return{listens,shapes,looks,validateShape,shaped,shapeMix,seats,balance,times,fields,on,validate,connect,tail,loudness,limit,finish};
})();
if(typeof module!=='undefined')module.exports=PartEffects;
