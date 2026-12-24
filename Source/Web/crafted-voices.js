/* SPDX-License-Identifier: MIT · Original instruments, worked out from how strings, bars, air and skins behave. No samples. */
// Tones are drawn once into memory and then played like a sampler. Projects with `voicing: 2` use them;
// earlier projects keep the instruments they were made with.
const CraftedVoices=(()=>{
 'use strict';
 const RATE=44100,TAU=Math.PI*2,random=seed=>Composer.random('crafted|'+seed),hz=p=>440*2**((p-69)/12);
 // Struck and plucked sounds: every partial has its own level and fade.
 // tilt: how fast upper partials weaken. pos: where the string is struck. ring: seconds to fade at middle C. damp: how much faster upper partials fade.
 const struck={
  piano:{count:26,tilt:.13,power:.75,pos:.12,stiff:.00042,ring:7,damp:.17,two:.72,strings:[-.7,.6],knock:.16,knockTone:900,attack:.0012,wide:.5,level:0.753},
  felt:{count:14,tilt:.52,power:.8,pos:.16,stiff:.0003,ring:5.2,damp:.3,two:.7,strings:[-.9,.8],knock:.3,knockTone:420,attack:.005,wide:.45,level:0.548},
  lofi:{count:9,tilt:.6,power:.8,pos:.2,stiff:.0002,ring:4.2,damp:.42,two:.6,strings:[-2.4,2.2],knock:.24,knockTone:500,attack:.004,wide:.35,wow:.0016,hiss:.004,level:0.546},
  pluck:{count:22,tilt:.16,power:.85,pos:.21,stiff:.00006,ring:2.6,damp:.3,strings:[0,.9],knock:.09,knockTone:1800,attack:.0012,wide:.3,level:0.661},
  nylon:{count:18,tilt:.27,power:.8,pos:.29,stiff:.00004,ring:2.3,damp:.4,strings:[0],knock:.17,knockTone:750,attack:.0022,wide:.18,body:[[105,2.2],[210,1.7]],level:0.533},
  steel:{count:30,tilt:.07,power:.85,pos:.14,stiff:.0001,ring:4.2,damp:.17,strings:[-.5,.7],knock:.12,knockTone:2600,attack:.001,wide:.35,body:[[98,1.9],[196,1.6],[390,1.3]],level:0.689},
  harp:{count:18,tilt:.3,power:.95,pos:.42,stiff:.00003,ring:3.8,damp:.26,strings:[0,.5],knock:.06,knockTone:1300,attack:.0018,wide:.5,level:0.403},
  pizz:{count:16,tilt:.22,power:.9,pos:.23,stiff:.00005,ring:.75,damp:.38,strings:[-5,0,5],knock:.12,knockTone:900,attack:.0028,wide:.7,body:[[280,1.8],[470,1.5]],level:0.841},
  bass:{count:16,tilt:.24,power:.9,pos:.17,stiff:.00008,ring:3.6,damp:.24,strings:[0],knock:.1,knockTone:1000,attack:.003,wide:0,level:0.579},
  upright:{count:14,tilt:.33,power:.75,pos:.26,stiff:.0001,ring:1.9,damp:.34,strings:[0],knock:.2,knockTone:650,attack:.005,wide:0,body:[[95,1.6],[170,1.4]],level:0.584},
  marimba:{modes:[[1,1,1],[3.93,.26,.2],[9.24,.07,.07]],ring:1.5,knock:.16,knockTone:850,attack:.0016,wide:.25,level:0.500},
  kalimba:{modes:[[1,1,1],[2.02,.09,.5],[5.42,.2,.24],[11.3,.05,.08]],ring:2,knock:.14,knockTone:1500,attack:.0012,wide:.3,level:0.459},
  musicbox:{modes:[[1,1,1],[2.004,.2,.7],[3.01,.08,.45],[6.27,.24,.32],[12.1,.05,.1]],ring:2.8,knock:.05,knockTone:4200,attack:.0008,wide:.4,level:0.432},
  bell:{modes:[[.5,.12,1.5],[1,1,1],[1.003,.4,1.05],[2,.34,.6],[2.41,.22,.5],[3.01,.18,.4],[4.17,.14,.28],[5.43,.1,.2],[6.8,.05,.12]],ring:4,knock:.03,knockTone:5200,attack:.001,wide:.55,level:0.489},
  glassfm:{modes:[[1,1,1],[2.76,.32,.42],[2.77,.14,.45],[5.4,.16,.2],[8.93,.06,.1]],ring:2.4,knock:.05,knockTone:3800,attack:.001,wide:.45,level:0.477},
  vibes:{modes:[[1,1,1],[3.99,.2,.32],[10.1,.05,.09]],ring:4.6,knock:.07,knockTone:1100,attack:.002,wide:.3,shake:[5.2,.17],level:0.316},
  steelpan:{modes:[[1,1,1],[2.003,.55,.8],[2.99,.25,.5],[4.02,.14,.3],[5.1,.06,.15]],ring:1.9,knock:.1,knockTone:1600,attack:.003,wide:.35,bloom:.045,level:0.623}
 ,
  handpan:{modes:[[.5,.12,.7],[1,1,1],[2,.5,.75],[3,.3,.55],[4.02,.08,.2],[5.6,.05,.1]],ring:3,knock:.12,knockTone:900,attack:.003,wide:.4,level:0.525},
  koto:{count:24,tilt:.13,power:.85,pos:.09,stiff:.00009,ring:2.7,damp:.26,strings:[0,1.4],knock:.18,knockTone:2300,attack:.001,wide:.25,body:[[230,1.7],[520,1.4]],level:0.832},
  harpsi:{count:34,tilt:.035,power:.62,pos:.1,stiff:.00005,ring:2.6,damp:.12,strings:[-.8,.9],knock:.14,knockTone:3600,attack:.0007,wide:.35,level:1.175},
  tubular:{modes:[[.5,.1,.8],[1,1,1],[1.5,.42,.85],[2.01,.5,.7],[2.66,.3,.45],[3.38,.2,.3],[4.18,.12,.2]],ring:5,knock:.08,knockTone:3000,attack:.0015,wide:.5,level:0.507}
 };
 // Blown, bowed and sung sounds: a spread-out spectrum turned into a loop with no seam.
 // spread: how many players, in cents. formants: [centre, width, gain] resonances that stay put as the pitch moves.
 const held={
  strings:{count:46,power:1.05,tilt:.012,spread:26,formants:[[300,160,1.4],[550,260,1.3],[1100,500,1.15],[2700,900,1.2]],attack:.16,release:.38,open:.6,level:0.301},
  pad:{count:26,power:1.3,tilt:.05,spread:38,formants:[],sub:.35,attack:.3,release:.7,open:.5,level:0.338},
  ribbon:{count:34,power:1.05,tilt:.03,spread:52,formants:[[900,700,1.5]],attack:.45,release:1,open:.75,level:0.320},
  choir:{count:44,power:.85,tilt:.01,spread:30,floor:.09,formants:[[640,110,7],[1100,130,4.2],[2550,240,1.5],[3300,300,.9]],attack:.2,release:.45,open:.35,air:.014,level:0.321},
  cello:{count:40,power:1.02,tilt:.018,spread:5,formants:[[220,90,1.8],[430,160,1.6],[900,350,1.2],[2300,700,1.15]],attack:.09,release:.22,open:.45,vibrato:[5.3,11,.35],level:0.370},
  flute:{count:9,power:1.6,tilt:.24,spread:5,even:1.15,formants:[],attack:.055,release:.16,open:.2,vibrato:[4.9,9,.3],air:.026,level:0.425},
  reed:{count:26,power:.95,tilt:.09,spread:4,even:.5,formants:[[1050,420,1.7],[2700,700,1.2]],attack:.045,release:.14,open:.3,vibrato:[5,8,.3],air:.01,level:0.362},
  clarinet:{count:24,power:1,tilt:.07,spread:4,even:.12,formants:[[1500,700,1.4]],attack:.05,release:.14,open:.3,vibrato:[4.6,3,.5],air:.01,level:0.380},
  brass:{count:34,power:.72,tilt:.055,spread:13,formants:[[620,320,1.7],[1300,500,1.3]],attack:.075,release:.22,open:1.5,vibrato:[5,5,.4],level:0.279},
  trumpet:{count:26,power:.5,tilt:.11,spread:4,formants:[[1100,450,1.8],[2300,700,1.2]],attack:.035,release:.13,open:1,vibrato:[5.4,9,.35],level:0.339},
  violin:{count:32,power:.95,tilt:.03,spread:5,formants:[[290,110,1.7],[470,150,1.5],[1000,350,1.2],[2900,800,1.6]],attack:.07,release:.18,open:.35,vibrato:[5.8,13,.3],level:0.331},
  accordion:{count:30,power:.8,tilt:.06,spread:9,even:.85,formants:[[850,500,1.4],[1900,700,1.2]],attack:.04,release:.1,open:.25,air:.008,turn:[6.1,6],level:0.299},
  oboe:{count:28,power:.55,tilt:.085,spread:4,formants:[[1050,300,2.3],[2900,600,1.8]],attack:.04,release:.12,open:.25,vibrato:[5.1,7,.35],level:0.331},
  whistle:{count:6,power:2,tilt:.4,spread:5,formants:[],attack:.045,release:.14,open:.1,vibrato:[5.3,12,.25],air:.03,level:0.316},
  organ:{drawbars:[[.5,.45],[1,1],[1.5,.28],[2,.62],[3,.3],[4,.3],[6,.1],[8,.12]],spread:7,formants:[],attack:.008,release:.07,open:0,turn:[5.9,5],level:0.388}
 };
 // The third drawing, for projects with `voicing: 3`. Longer fades, measured against recorded instruments, and a steady centre to every held note.
 // ring: how much longer it sounds. slope: how gently that shortens up the keyboard. core: how much of a held tone is one steady player.
 const longer={piano:1.75,felt:1.55,lofi:1.5,pluck:1.5,nylon:1.7,steel:1.55,harp:1.45,pizz:1.35,bass:1.6,upright:1.35,koto:1.35,harpsi:1.7,marimba:1.3,kalimba:1.3,musicbox:1.3,bell:1.3,glassfm:1.35,vibes:1.5,steelpan:1.15,handpan:1.5,tubular:1.35,epiano:1.75,tine:1.75};
 const core={strings:.5,pad:.4,ribbon:.25,choir:.45,brass:.7,accordion:.95,organ:.97},paired={accordion:[8,.2],brass:[-7,.16]};
 const power3={piano:[1,.1]},level3={lofi:0.851,felt:0.806,nylon:0.793,pizz:0.867,steel:0.835,piano:0.737,marimba:0.873,pluck:0.831,bass:0.922,bell:0.915,kalimba:0.877,steelpan:0.917,harp:0.888,glassfm:0.868,upright:0.978,harpsi:0.799,handpan:0.837,musicbox:0.886,tubular:0.895,pad:1.029,vibes:0.870,koto:0.793,cello:1.090,ribbon:0.980,strings:1.003,flute:1.143,clarinet:0.808,violin:0.896,choir:1.049,brass:0.924,whistle:0.899,accordion:1.085,reed:0.760,organ:0.933,tine:0.844,trumpet:0.874,oboe:0.855,epiano:0.887};
 const named={
  steel:{name:'Steel-string guitar',family:'Strings',gm:25,note:'Bright picked strings with a wooden body.'},
  pizz:{name:'Plucked section',family:'Strings',gm:45,note:'A small group of strings, plucked short.'},
  vibes:{name:'Vibraphone',family:'Mallets',gm:11,note:'Long metal bars with a slow shimmer.'},
  upright:{name:'Upright bass',family:'Bass',gm:32,note:'Woody plucked bass with a short, round note.'},
  clarinet:{name:'Clarinet',family:'Winds',gm:71,note:'Hollow and smooth, with a gentle breath.'},
  handpan:{name:'Handpan',family:'Mallets',gm:114,note:'A soft steel bowl with a singing octave and fifth.'},
  koto:{name:'Koto',family:'Strings',gm:107,note:'Silk strings picked near the bridge, clear and quick to fade.'},
  harpsi:{name:'Harpsichord',family:'Keys',gm:6,note:'Crisp quilled strings; every note speaks at the same strength.'},
  tubular:{name:'Tubular bells',family:'Mallets',gm:14,note:'Tall church-like bells that ring for a long time.'},
  violin:{name:'Solo violin',family:'Strings',gm:40,note:'One bowed string with a warm, unhurried vibrato.'},
  accordion:{name:'Accordion',family:'Winds',gm:21,note:'Two reeds slightly apart, breathing together.'},
  oboe:{name:'Oboe',family:'Winds',gm:68,note:'Narrow, nasal and clear above other parts.'},
  whistle:{name:'Wooden whistle',family:'Winds',gm:78,note:'Almost pure, with plenty of breath around it.'},
  trumpet:{name:'Mellow trumpet',family:'Winds',gm:56,note:'A clear brass lead that opens as it holds.'}
 };
 for(const [id,v]of Object.entries(named))Composer.voices[id]={name:v.name,family:v.family,gm:v.gm};
 if(typeof SongRecipes!=='undefined')Object.assign(SongRecipes.palettes,{
  chamber:{melody:['clarinet','flute','cello'],harmony:['strings','pizz'],bass:['upright'],texture:['pizz','harp']},
  club:{melody:['trumpet','vibes','clarinet'],harmony:['epiano','piano'],bass:['upright'],texture:['vibes','steel']}});
 if(typeof SongRecipes!=='undefined')Object.assign(SongRecipes.palettes,{
  garden:{melody:['whistle','koto','flute'],harmony:['strings','felt'],bass:['upright'],texture:['handpan','koto']},
  square:{melody:['violin','accordion','oboe'],harmony:['accordion','nylon'],bass:['upright'],texture:['nylon','harpsi']}});
 Object.assign(Composer.moods,{
  garden:{name:'Moss garden',note:'Koto, handpan and a breathy whistle, with room around every note.',tempo:74,scale:'dorian',lead:'koto',bed:'strings',arp:'handpan',bass:'upright',progress:[0,3,0,4],space:.55},
  square:{name:'Market square',note:'Accordion chords, a solo violin and a walking bass.',tempo:112,scale:'minor',lead:'violin',bed:'accordion',arp:'nylon',bass:'upright',progress:[0,3,4,0],space:.28},
  clockwork:{name:'Gilded clockwork',note:'Harpsichord figures, an oboe answering and tall bells on the turn.',tempo:104,scale:'harmonic',lead:'oboe',bed:'harpsi',arp:'harpsi',bass:'cello',progress:[0,3,4,0],space:.4}});
 const tines={epiano:{bite:1.5,bell:.1,level:0.355},tine:{bite:2.4,bell:.17,level:0.364}};
 const live={synth:{level:0.472},sub:{level:0.285}};
 const has=id=>!!(struck[id]||held[id]||tines[id]||live[id]),needed=id=>!!named[id];
 /* ---------- Drawing the tones ---------- */
 function knock(out,r,level,tone,seconds=.05){
  const n=Math.min(out[0].length,Math.round(RATE*seconds)),a=1-Math.exp(-TAU*tone/RATE);
  for(let ch=0;ch<2;ch++){let l=0,l2=0;for(let i=0;i<n;i++){l+=a*(r()*2-1-l);l2+=a*(l-l2);out[ch][i]+=l2*level*3*Math.exp(-i/(RATE*.009))*Math.min(1,i/20)}}
 }
 function finishStruck(out,def,r,attack,tail=.03){
  const n=out[0].length,rise=Math.max(1,Math.round(attack*RATE)),fall=Math.round(tail*RATE);
  for(const d of out)for(let i=0;i<n;i++){if(i<rise)d[i]*=.5-.5*Math.cos(Math.PI*i/rise);if(i>n-fall)d[i]*=(n-i)/fall}
  if(def.hiss){let l=0;for(let i=0;i<n;i++){l+=.3*(r()*2-1-l);const v=l*def.hiss*(1-i/n);out[0][i]+=v;out[1][i]-=v*.6}}
  return out;
 }
 function drawStruck(id,pitch,v=2){
  const def=struck[id],now=v===3,[power,tilt]=now&&power3[id]||[def.power,def.tilt],f=hz(pitch),r=random(id+pitch),ring=def.ring*(now?longer[id]||1:1)*2**(-(pitch-60)/(now?26:def.modes?20:17)),seconds=Math.min(now?7.5:def.modes?5:6.5,Math.max(.5,ring*1.05)),n=Math.round(seconds*RATE),out=[new Float32Array(n),new Float32Array(n)],top=RATE*.42;
  // A sine that fades, worked out from its two previous values.
  const add=(freq,amp,fade,phase,pan)=>{
   if(freq>top||amp<.0004)return;
   const w=TAU*freq/RATE,c=2*Math.cos(w),gl=amp*(1-pan)*Math.SQRT1_2,gr=amp*(1+pan)*Math.SQRT1_2,dec=Math.exp(-6.9/(fade*RATE)),end=Math.min(n,Math.round(fade*RATE*1.25));
   let a=Math.sin(phase-w),b=Math.sin(phase-2*w),e=1;
   for(let i=0;i<end;i++){const s=c*a-b;b=a;a=s;out[0][i]+=s*e*gl;out[1][i]+=s*e*gr;e*=dec}
  };
  let sum=0;
  if(def.modes){for(const [ratio,level,life]of def.modes){const amp=level*(f*ratio>6000?.6:1);sum+=amp;add(f*ratio,amp,ring*life,r()*.4,(r()*2-1)*def.wide*(ratio===1?.25:1))}}
  else{
   const count=Math.min(def.count,Math.floor(top/f)),soft=1+Math.max(0,pitch-60)/40;
   for(let k=1;k<=count;k++){
    let amp=(now?.18+.82*Math.abs(Math.sin(Math.PI*k*def.pos)):Math.abs(Math.sin(Math.PI*k*def.pos)))/k**power*Math.exp(-(k-1)*tilt*soft)+.012/k;
    const freq=f*k*Math.sqrt(1+def.stiff*2**((pitch-60)/14)*k*k);
    for(const [at,gain]of def.body||[])amp*=1+(gain-1)*Math.exp(-(((freq-at)/(at*.35))**2));
    sum+=amp;const life=ring/(1+(k-1)*def.damp);
    for(const [s,cents]of def.strings.entries()){
     const share=amp/def.strings.length,tuned=freq*2**(cents*(1+.15*k*(r()-.5))/1200),pan=(def.strings.length>1?(s/(def.strings.length-1)*2-1):0)*def.wide*(k%2?1:-.7);
     if(def.two){add(tuned,share*def.two,life*.38,r()*.5,pan);add(tuned,share*(1-def.two),life*1.15,r()*.5,-pan*.5)}else add(tuned,share,life,r()*.5,pan);
    }
   }
  }
  if(def.bloom){const m=Math.round(def.bloom*RATE);for(const d of out)for(let i=0;i<m;i++)d[i]*=.55+.45*i/m}
  const scale=1/Math.max(.2,sum);for(const d of out)for(let i=0;i<n;i++)d[i]*=scale;
  knock(out,r,def.knock*(pitch>72?.8:1),def.knockTone*2**((pitch-60)/40));
  if(def.shake){const [rate,depth]=def.shake;for(let i=0;i<n;i++){const m=depth*Math.min(1,i/RATE/.4)*Math.sin(TAU*rate*i/RATE);out[0][i]*=1+m;out[1][i]*=1-m*.6}}
  return{data:finishStruck(out,def,r,def.attack,now&&ring>seconds?.6:.03),loop:false};
 }
 // A tine swinging past a pickup: a bent sine with a short bell on top.
 function drawTine(id,pitch,v=2){
  const def=tines[id],now=v===3,f=hz(pitch),r=random(id+pitch),ring=4.6*(now?longer[id]:1)*2**(-(pitch-60)/(now?30:22)),n=Math.round(Math.min(now?7.5:5.5,ring)*RATE),out=[new Float32Array(n),new Float32Array(n)],w=TAU*f/RATE,wb=TAU*Math.min(RATE*.4,f*(pitch>76?3.98:7.03))/RATE;
  for(let i=0;i<n;i++){
   const t=i/RATE,e=Math.exp(-6.9*t/ring)*(.75+.25*Math.exp(-t*7)),bite=def.bite*(.22+.78*Math.exp(-t*(3.2+pitch/30)))*Math.min(1.1,60/pitch),x=Math.sin(w*i),y=Math.tanh((x+.32)*bite)-Math.tanh(.32*bite),b=Math.sin(wb*i+.4)*def.bell*Math.exp(-t*11),s=(y/Math.max(.8,bite)*1.05+b)*e;
   out[0][i]=s;out[1][i]=s+Math.sin(w*1.0006*i)*.05*e;
  }
  for(const d of out){let l=0;const a=TAU*18/RATE;for(let i=0;i<n;i++){l+=a*(d[i]-l);d[i]=(d[i]-l)*.75}}
  knock(out,r,.07,1400,.03);return{data:finishStruck(out,{},r,.0014,now&&ring>7.5?.6:.03),loop:false};
 }
 function inverse(re,im){
  const n=re.length;
  for(let i=1,j=0;i<n;i++){let bit=n>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(i<j){let t=re[i];re[i]=re[j];re[j]=t;t=im[i];im[i]=im[j];im[j]=t}}
  for(let len=2;len<=n;len<<=1){const half=len>>1,step=TAU/len,cos=new Float64Array(half),sin=new Float64Array(half);for(let k=0;k<half;k++){cos[k]=Math.cos(step*k);sin[k]=Math.sin(step*k)}for(let i=0;i<n;i+=len)for(let k=0;k<half;k++){const a=i+k,b=a+half,x=re[b]*cos[k]-im[b]*sin[k],y=re[b]*sin[k]+im[b]*cos[k];re[b]=re[a]-x;im[b]=im[a]-y;re[a]+=x;im[a]+=y}}
 }
 function drawHeld(id,pitch,v=2){
  const steady=v===3?core[id]??.97:0,lines=[],def=held[id],f=hz(pitch),size=1<<17,bin=RATE/size,amps=new Float64Array(size/2);
  const partials=def.drawbars?[...def.drawbars]:Array.from({length:Math.min(def.count,Math.floor(RATE*.42/f))},(_,i)=>{const k=i+1;return[k,(k%2?1:def.even??1)/k**def.power*Math.exp(-(k-1)*def.tilt*Math.max(.6,2**((pitch-60)/24)))]});
  if(def.sub)partials.push([.5,def.sub]);
  for(const [ratio,base]of partials){
   const freq=f*ratio;let level=base;
   if(def.formants.length){let shape=def.floor??1;for(const [at,width,gain]of def.formants)shape+=(gain-(def.floor?0:1))*Math.exp(-(((freq-at)/width)**2));level*=Math.max(.02,shape)}
   const width=Math.max(bin*1.1,freq*(2**(def.spread/1200)-1)*(1+ratio*.01)),low=Math.max(1,Math.floor((freq-width*3)/bin)),high=Math.min(size/2-1,Math.ceil((freq+width*3)/bin)),shape=[];let power=0;
   for(let i=low;i<=high;i++){const v=Math.exp(-(((i*bin-freq)/width)**2));shape.push(v);power+=v*v}
   const loose=level*Math.sqrt(1-steady);for(let i=low;i<=high;i++)amps[i]=Math.hypot(amps[i],loose*shape[i-low]/Math.sqrt(power||1));
   if(steady)for(const [cents,share]of paired[id]?[[0,1],paired[id]]:[[0,1]])lines.push([Math.round(freq*2**(cents/1200)/bin),level*Math.sqrt(steady)*share]);
  }
  if(def.air)for(let i=Math.round(700/bin);i<Math.round(9000/bin);i++)amps[i]=Math.hypot(amps[i],def.air*Math.sqrt(bin/60)*Math.exp(-((Math.log2(i*bin/2600)/1.1)**2)));
  const data=[0,1].map(ch=>{const r=random(id+pitch+'|'+ch),re=new Float64Array(size),im=new Float64Array(size);for(let i=1;i<size/2;i++)if(amps[i]>1e-7){const a=r()*TAU;re[i]=amps[i]*Math.cos(a);im[i]=amps[i]*Math.sin(a)}const same=random(id+pitch+'|line');for(const [i,level]of lines){const a=same()*TAU;if(i>0&&i<size/2){re[i]+=level*Math.cos(a);im[i]+=level*Math.sin(a)}}inverse(re,im);return Float32Array.from(re)});
  // A solo player sits in the middle; a section spreads out.
  const wide=Math.min(1,def.spread/24);let sum=0;
  for(let i=0;i<size;i++){const a=data[0][i],b=data[1][i],m=(a+b)*Math.SQRT1_2;data[0][i]=a*wide+m*(1-wide);data[1][i]=b*wide+m*(1-wide);sum+=data[0][i]**2+data[1][i]**2}
  const scale=.26/Math.sqrt(sum/size/2);for(const d of data)for(let i=0;i<size;i++)d[i]*=scale;
  return{data,loop:true};
 }
 /* ---------- Drums ---------- */
 const kits={classic:{body:1,snap:1,tone:9500,air:1,drive:1.25},dry:{body:.8,snap:.65,tone:6200,air:.7,drive:1},electronic:{body:1.15,snap:1.1,tone:11500,air:1.05,drive:1.9,electric:true},dust:{body:.9,snap:.75,tone:4200,air:.8,drive:1.6,bits:44},digital:{body:.85,snap:1.25,tone:12500,air:.95,drive:1.3,bits:26,electric:true}};
 const length={36:.42,37:.09,38:.3,39:.32,42:.11,45:.55,46:.62,49:2.6,54:.24,56:.4,70:.11};
 function drawDrum(pitch,s,turn){
  const kit=kits[s.kit]||kits.classic,r=random('drum'+pitch+s.kit+turn),long=.55+s.decay*.9,seconds=Math.min(3.2,(length[pitch]||.12)*long*(DrumKits.kits[s.kit]?.tail||1)),n=Math.round((seconds+.02)*RATE),out=[new Float32Array(n),new Float32Array(n)],bright=.45+s.brightness*1.1,vary=1+(r()-.5)*.025,w=TAU/RATE;
  const both=fn=>{for(let i=0;i<n;i++)out[0][i]=out[1][i]=fn(i/RATE,i)},sides=make=>{for(let ch=0;ch<2;ch++){const fn=make(ch);for(let i=0;i<n;i++)out[ch][i]+=fn(i/RATE,i)}};
  if(pitch===36){
   let phase=0,l=0;const low=(kit.electric?44:52)*(1.14-s.weight*.28),high=(kit.electric?250:180)*vary,sweep=kit.electric?34:46,a=1-Math.exp(-TAU*(1800+bright*2600)/RATE);
   both(t=>{phase+=w*(low+(high-low)*Math.exp(-t*sweep)+90*Math.exp(-t*260));l+=a*(r()*2-1-l);return Math.sin(phase)*Math.min(1,t/.0012)*Math.exp(-t*(kit.electric?6.4:9.5)/long)*(.8+.2*Math.exp(-t*30))*(.8+s.weight*.4)*kit.body+l*Math.exp(-t*190)*.55*kit.snap*bright});
  }else if(pitch===38){
   const f=(kit.electric?176:188)*(1.1-s.weight*.2)*vary,modes=[[1,.75,24],[1.59,.38,30],[2.14,.2,38],[2.65,.12,44]];
   both((t,i)=>{let x=0;for(const [m,g,d]of modes)x+=Math.sin(w*i*f*m*(1+.35*Math.exp(-t*120)))*g*Math.exp(-t*d/long);return x*.62*kit.body*(.7+s.weight*.6)});
   sides(()=>{let h=0,l=0,m=0;const ah=1-Math.exp(-TAU*1300/RATE),al=1-Math.exp(-TAU*Math.min(15000,kit.tone*bright)/RATE);return t=>{const v=r()*2-1;h+=ah*(v-h);l+=al*(v-h-l);m+=.5*(l-m);return(l*.75+m*.25)*(.8*Math.exp(-t*(15/long))+.65*Math.exp(-t*85))*kit.air*.72}});
  }else if(pitch===39)sides(()=>{let h=0,l=0;const hits=[0,.0105,.0215,.0305].map(x=>x+r()*.002);return t=>{const v=r()*2-1;h+=.13*(v-h);l+=.33*bright*(v-h-l);let e=0;for(const x of hits)if(t>=x)e+=Math.exp(-(t-x)*(x>.028?17/long:240));return l*e*1.05}});
  else if(pitch===45){let phase=0;const low=88*(1.12-s.weight*.24)*vary;both(t=>{phase+=w*(low+70*Math.exp(-t*22));return(Math.sin(phase)*Math.exp(-t*7/long)+Math.sin(phase*1.5)*.28*Math.exp(-t*13)+Math.sin(phase*2.13)*.12*Math.exp(-t*20))*kit.body*.8*Math.min(1,t/.0015)});knock(out,r,.24*bright,1500,.03)}
  else if(pitch===37){both((t,i)=>(Math.sin(w*i*1720*vary)*.5*Math.exp(-t*95)+Math.sin(w*i*820*vary)*.6*Math.exp(-t*70)+Math.sin(w*i*425)*.35*Math.exp(-t*60))*.7);knock(out,r,.32*bright,3600,.02)}
  else if(pitch===56){const square=(f,i)=>Math.tanh(3*Math.sin(w*i*f));both((t,i)=>(square(562*vary,i)+square(845*vary,i)*.8)*.26*(Math.exp(-t*34)*.7+Math.exp(-t*8/long)*.5)*Math.min(1,t/.0005))}
  else if(pitch===70||pitch===54){const jingles=pitch===54?[5230,6870,8120,9410,11200]:[];sides(ch=>{let h=0;return(t,i)=>{const v=r()*2-1;h+=.55*(v-h);const e=pitch===70?Math.min(1,t/.012)*Math.exp(-Math.max(0,t-.012)*46/long):Math.exp(-t*70)+(t>.035?.55*Math.exp(-(t-.035)*24/long):0);let x=(v-h)*.75;for(const f of jingles)x+=Math.sin(w*i*f*(1+ch*.004))*.16;return x*e*.5*bright}})}
  else{
   // Hats and cymbals: many clashing metal tones with the lows taken off.
   const crash=pitch===49,open=pitch===46,partials=Array.from({length:crash?34:18},(_,i)=>[Math.min(17500,(crash?620:2600)*(1+i*(crash?.31:.27))*(1+(r()-.5)*.22)),.35+r()*.65,r()*TAU]),rate=crash?1.9/long:open?7.2/long:48/long*(1.2-.4*s.decay),cut=crash?.35:.62,al=1-Math.exp(-TAU*Math.min(17000,kit.tone*1.5*bright)/RATE);
   sides(ch=>{let h=0,h2=0,l=0;const spin=partials.map(([f,g,p])=>[2*Math.cos(w*f),Math.sin(p+ch*1.1-w*f),Math.sin(p+ch*1.1-2*w*f),g]);return t=>{let x=0;for(const o of spin){const v=o[0]*o[1]-o[2];o[2]=o[1];o[1]=v;x+=v*o[3]}x=x/partials.length*1.7+(r()*2-1)*(crash?.62:.72);h+=cut*(x-h);h2+=cut*(x-h-h2);l+=al*(x-h-h2-l);return l*(crash?Math.min(1,t/.004)*(.45*Math.exp(-t*14)+.6*Math.exp(-t*rate))*1.5:Math.min(1,t/.0007)*Math.exp(-t*rate)*(open?.8:1)*1.7)*kit.air}});
  }
  const push=kit.drive,norm=1/Math.tanh(push);
  for(const d of out)for(let i=0;i<n;i++){let x=Math.tanh(d[i]*push)*norm;if(kit.bits)x=x*.6+Math.round(x*kit.bits)/kit.bits*.4;d[i]=x*Math.min(1,(n-1-i)/400)}
  return{data:out,loop:false};
 }
 const drumLevel={36:0.553,37:0.228,38:.4,39:0.303,42:0.482,45:0.323,46:0.331,49:0.262,54:0.283,56:0.222,70:0.345};
 /* ---------- Playing ---------- */
 const cache=new Map(),limit=220;
 function keep(key,make){
  let hit=cache.get(key);if(hit){cache.delete(key);cache.set(key,hit);return hit}
  const tone=make(),buffer=new AudioBuffer({length:tone.data[0].length,numberOfChannels:2,sampleRate:RATE});tone.data.forEach((d,ch)=>buffer.copyToChannel(d,ch));hit={buffer,loop:tone.loop};
  if(cache.size>=limit)cache.delete(cache.keys().next().value);cache.set(key,hit);return hit;
 }
 // One drawing covers three neighbouring notes.
 const root=pitch=>Math.round((pitch-60)/3)*3+60,drawn=id=>!!(struck[id]||held[id]||tines[id]);
 const draw=(id,pitch,v=2)=>struck[id]?drawStruck(id,pitch,v):held[id]?drawHeld(id,pitch,v):drawTine(id,pitch,v);
 const toneKey=(id,pitch,v)=>id+'|'+root(pitch)+'|'+v,tone=(id,pitch,v)=>keep(toneKey(id,pitch,v),()=>draw(id,root(pitch),v));
 const drum=(pitch,s,turn)=>keep('drum|'+pitch+'|'+JSON.stringify(s)+'|'+turn,()=>drawDrum(pitch,s,turn));
 // Repeated hats and snares take turns between three slightly different hits.
 const turning=[42,38,46,70],turnOf=(time,pitch)=>turning.includes(pitch)?Math.abs(Math.round(time*97))%3:0;
 const ringing=['harp','bell','musicbox','glassfm','kalimba','steelpan','vibes','handpan','tubular'];
 const release=id=>held[id]?.release??(ringing.includes(id)?1.1:['marimba','pizz'].includes(id)?.5:.18);
 const chokes=new WeakMap();
 function hit(ctx,dest,pitch,time,velocity,value){
  const s=DrumKits.settings(value);if(!drumLevel[pitch])pitch=42;
  const t=drum(pitch,s,turnOf(time,pitch)),source=ctx.createBufferSource(),gain=ctx.createGain(),filter=ctx.createBiquadFilter(),level=drumLevel[pitch]*velocity**1.25*.62;
  source.buffer=t.buffer;filter.type='lowpass';filter.frequency.value=Math.min(ctx.sampleRate*.45,2200+17000*velocity**1.2);filter.Q.value=.1;gain.gain.value=level;source.connect(filter).connect(gain).connect(dest);
  if(pitch===42||pitch===46){const open=chokes.get(dest);if(open&&open.time<=time&&open.end>time){open.gain.gain.setValueAtTime(open.level,time);open.gain.gain.linearRampToValueAtTime(0,time+.012);chokes.delete(dest)}if(pitch===46)chokes.set(dest,{gain,level,time,end:time+t.buffer.duration})}
  source.start(time);source.onended=()=>{for(const n of [source,filter,gain])n.disconnect()};
 }
 function note(ctx,dest,id,pitch,time,duration,velocity,drumSettings,crafted){
  if(id==='drums'){hit(ctx,dest,pitch,time,velocity,drumSettings);return true}
  if(!has(id))return false;
  const f=hz(pitch),top=ctx.sampleRate*.45,hold=Math.max(.04,duration),rel=release(id),gain=ctx.createGain(),filter=ctx.createBiquadFilter(),nodes=[gain,filter],g=gain.gain;
  filter.type='lowpass';filter.Q.value=.1;filter.connect(gain).connect(dest);
  const swing=(param,speed,depth,from,to,wait=0)=>{const l=ctx.createOscillator(),a=ctx.createGain();l.frequency.value=speed;if(wait){a.gain.setValueAtTime(0,from+wait*.5);a.gain.linearRampToValueAtTime(depth,from+wait+.35)}else a.gain.value=depth;l.connect(a).connect(param);l.start(from);l.stop(to);nodes.push(l,a)};
  if(live[id]){
   const sub=id==='sub',end=time+hold+(sub?.12:.3),level=velocity**1.1*live[id].level*.6;let last;
   g.setValueAtTime(0,time);g.linearRampToValueAtTime(level,time+.008);g.setTargetAtTime(level*(sub?.85:.62),time+.01,.25);g.setTargetAtTime(0,time+hold,sub?.025:.06);
   if(sub)filter.frequency.value=Math.min(top,f*5+120);else{filter.Q.value=1.6;filter.frequency.setValueAtTime(Math.min(top,f*3+900+velocity*5200),time);filter.frequency.setTargetAtTime(Math.min(top,f*2+650),time+.01,.16)}
   for(const [type,ratio,amp,cents]of sub?[['sine',1,1,0],['triangle',1,.28,0],['sine',2,.1,0]]:[['sawtooth',1,.5,-7],['sawtooth',1,.5,6],['square',.5,.2,0]]){last=ctx.createOscillator();const a=ctx.createGain();last.type=type;last.frequency.value=f*ratio;last.detune.value=cents;a.gain.value=amp;last.connect(a).connect(filter);last.start(time);last.stop(end+.2);nodes.push(last,a)}
   last.onended=()=>nodes.forEach(n=>n.disconnect());return true;
  }
  const v=crafted===3?3:2,even=v===3?level3[id]??1:1,t=tone(id,pitch,v),source=ctx.createBufferSource(),rate=2**((pitch-root(pitch))/12),off=time+hold;let end;
  source.buffer=t.buffer;source.playbackRate.value=rate;source.connect(filter);nodes.push(source);
  if(t.loop){
   const def=held[id],attack=Math.min(def.attack*(1.25-velocity*.5),hold*.6),level=def.level*even*velocity**1.15,swell=Math.min(off,time+attack+.25),reach=level*(.86+.14*(swell-time-attack)/.25);
   source.loop=true;g.setValueAtTime(0,time);g.linearRampToValueAtTime(level*.86,time+attack);g.linearRampToValueAtTime(reach,swell);g.setValueAtTime(reach,off);g.setTargetAtTime(0,off,def.release/4);end=off+def.release*1.6;
   const bright=Math.min(top,f*(4+velocity*7)+1400+velocity*3600);
   if(def.open){filter.frequency.setValueAtTime(bright/(1+def.open),time);filter.frequency.linearRampToValueAtTime(bright,time+attack*1.6+.05)}else filter.frequency.value=top;
   if(def.vibrato&&hold>def.vibrato[2]&&source.detune)swing(source.detune,def.vibrato[0]*(1+(pitch*7%5-2)*.02),def.vibrato[1],time,end,def.vibrato[2]);
   if(def.turn&&source.detune)swing(source.detune,...def.turn,time,end);
   source.start(time,(pitch*.37+Math.max(0,time)*.61)%1*(t.buffer.duration-.01));source.stop(end);
  }else{
   const def=struck[id]||tines[id],level=def.level*even*velocity**1.3;end=Math.min(off+rel*1.6,time+t.buffer.duration/rate);
   g.setValueAtTime(level,time);g.setValueAtTime(level,off);g.setTargetAtTime(0,off,rel/4);filter.frequency.value=Math.min(top,f*(2.5+velocity**1.6*15)+700+velocity*2600);
   if(def.wow&&source.detune)swing(source.detune,.7,6,time,end);
   source.start(time);source.stop(end);
  }
  source.onended=()=>nodes.forEach(n=>n.disconnect());return true;
 }
 // The earlier synths that stay as they were, brought up to the level of the rest.
 const trims={resonant:2,roundfm:1.8,widesaw:1.5,acid:2.4,clav:2,chip:.8,crunch:.72},trim=id=>trims[id]??1;
 const uses=(p,id)=>p.voicing>=2||needed(id);
 // Draws what a track will need before it plays, letting the page breathe between tones.
 async function prepare(p){
  const wanted=new Map;
  for(const t of p.tracks){if(t.sound||t.audio||!uses(p,t.instrument))continue;const s=t.instrument==='drums'&&DrumKits.settings(t.drumSettings);
   for(const part of p.sections){if(t.enabled?.[part.id]===false)continue;for(const n of t.patterns?.[part.id]?.notes||[]){
    if(s){const pitch=drumLevel[n.pitch]?n.pitch:42;for(const turn of turning.includes(pitch)?[0,1,2]:[0])wanted.set('drum|'+pitch+'|'+JSON.stringify(s)+'|'+turn,()=>drum(pitch,s,turn))}
    else if(drawn(t.instrument))wanted.set(toneKey(t.instrument,n.pitch,p.voicing===3?3:2),()=>tone(t.instrument,n.pitch,p.voicing===3?3:2))}}}
  let last=performance.now();for(const [key,make]of [...wanted].slice(0,limit)){if(cache.has(key))continue;make();if(performance.now()-last>30){await new Promise(r=>setTimeout(r,0));last=performance.now()}}
 }
 /* ---------- The room ---------- */
 // First echoes off the walls, then a tail that thickens and darkens as it fades. It carries as much energy as the original room.
 function room(ctx,amount){
  const rate=ctx.sampleRate,time=.45+amount*2.9,before=.006+amount*.016,n=Math.ceil((before+time)*rate),b=ctx.createBuffer(2,n,rate),start=Math.round(before*rate);let energy=0;
  for(let ch=0;ch<2;ch++){
   const d=b.getChannelData(ch),r=random('room'+ch);let l=0,l2=0,h=0;
   for(let i=start;i<n;i++){const t=(i-start)/rate,u=t/time,a=1-Math.exp(-TAU*(1300+(7200-amount*1500)*Math.exp(-u*4.2))/rate);l+=a*(r()*2-1-l);l2+=a*(l-l2);h+=.018*(l2-h);d[i]=(l2-h)*Math.min(1,t/(.012+amount*.03))*10**(-3*u)*(u>.92?(1-u)/.08:1)}
   for(let k=0;k<9;k++){const at=start+Math.round((.003+r()*(.02+amount*.045))*rate),g=(.75-k*.06)*(r()<.5?-1:1)*.5;if(at<n-3){d[at]+=g;d[at+1]+=g*.5;d[at+2]+=g*.2}}
   for(const v of d)energy+=v*v;
  }
  const scale=Math.sqrt((.35+amount*2)*rate*2*.45**2/3/(2*(2.5+amount)+1)/energy);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);for(let i=0;i<n;i++)d[i]*=scale}
  return b;
 }
 return{trim,trims,level3,note,prepare,room,has,uses,needed,named,release,draw,drawDrum,struck,held,tines,live,drumLevel};
})();
if(typeof module!=='undefined')module.exports=CraftedVoices;
