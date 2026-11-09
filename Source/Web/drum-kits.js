/* SPDX-License-Identifier: MIT · Original procedural percussion, no samples */
const DrumKits=(()=>{
 const kits={classic:{name:'Original kit',note:'The familiar Jago drums. Neutral controls retain their original synthesis.',tone:.75,tail:1},dry:{name:'Soft & dry',note:'Short rounded kick, restrained snare and light hats. Clear and close.',tone:.52,tail:.65},electronic:{name:'Punchy electronic',note:'Deep swept kick, firm snare and metallic hats. More weight and snap.',tone:.9,tail:1.18},dust:{name:'Dusty & mellow',note:'Darker noise, softened attacks and a lightly grainy finish.',tone:.4,tail:.88},digital:{name:'Crisp digital',note:'Tight pitched hits and bright stepped percussion. Short and precise.',tone:1.12,tail:.68}};
 const sounds={36:'Kick',37:'Rim / side stick',38:'Snare',39:'Clap',42:'Closed hi-hat',45:'Low tom',46:'Open hi-hat',49:'Crash cymbal',54:'Tambourine',56:'Cowbell',70:'Shaker'};
 function settings(value){if(value!==undefined&&(value===null||typeof value!=='object'||Array.isArray(value)))throw Error('Invalid drum settings.');const s=value||{},out={kit:s.kit||'classic'};if(!Object.hasOwn(kits,out.kit))throw Error('Choose a known drum kit.');for(const key of ['weight','brightness','decay']){const v=s[key]??.5;if(!Number.isFinite(v)||v<0||v>1)throw Error('Use drum '+key+' between 0 and 1.');out[key]=v;}return out;}
 const caches=new WeakMap(),openHats=new WeakMap();
 function buffer(ctx,pitch,value){const s=settings(value),key=JSON.stringify([pitch,s]),preset=kits[s.kit];let cache=caches.get(ctx);if(!cache){cache=new Map();caches.set(ctx,cache);}if(cache.has(key))return cache.get(key);
  const base=pitch===36?.33:pitch===38?.21:pitch===39?.24:pitch===46?.38:pitch===49?1.2:pitch===45?.3:pitch===56?.22:pitch===54?.17:pitch===70?.09:pitch===37?.07:.07,duration=Math.min(2,base*preset.tail*(.55+s.decay*.9)),rate=ctx.sampleRate,n=Math.ceil((duration+.012)*rate),b=ctx.createBuffer(1,n,rate),data=b.getChannelData(0),r=Composer.random('jago-drums|'+key),cut=Math.min(rate*.4,(1700+10000*s.brightness)*preset.tone),alpha=1-Math.exp(-2*Math.PI*cut/rate);let low=0,highLow=0,phase=0;
  for(let i=0;i<n;i++){const t=i/rate,u=t/Math.max(.005,duration),noise=r()*2-1;highLow+=.12*(noise-highLow);const high=noise-highLow,env=Math.exp(-u*6),attack=Math.min(1,t/.0015);let x;
   if(pitch===36){const end=58-20*s.weight,start=s.kit==='electronic'?190:135,f=end+(start-end)*Math.exp(-t*42);phase+=2*Math.PI*f/rate;x=Math.sin(phase)*env*(.65+s.weight*.25)+Math.sin(phase*2)*env*.06+high*Math.exp(-t*240)*.1;}
   else if(pitch===38){x=(Math.sin(t*2*Math.PI*(170+s.weight*30))*.24+Math.sin(t*2*Math.PI*330)*.1)*Math.exp(-t*55)+high*env*.62;}
   else if(pitch===39){const e=[0,.012,.026].reduce((sum,start)=>sum+(t>=start?Math.exp(-(t-start)*70):0),0);x=high*(e*.19+env*.2);}
   else if(pitch===45){phase+=2*Math.PI*(82+80*Math.exp(-t*35))/rate;x=Math.sin(phase)*env*.8;}
   else if(pitch===37)x=Math.sin(t*2*Math.PI*1500)*Math.exp(-u*12)*.32+high*env*.17;
   else if(pitch===56)x=(Math.sin(t*2*Math.PI*540)+Math.sin(t*2*Math.PI*845))*.24*env;
   else if(pitch===70)x=high*env*.33;
   else{const metal=[3170,4430,5890].reduce((sum,f)=>sum+Math.sin(t*2*Math.PI*Math.min(f,rate*.38)),0)/3;x=(high*.36+metal*.2)*env*(pitch===49?.8:pitch===54?.65:.65);if(pitch===54)x*=.55+.45*Math.sin(t*2*Math.PI*115)**2;}
   low+=alpha*(x-low);let sample=low*attack;if(s.kit==='electronic')sample=Math.tanh(sample*1.5)*.78;if(s.kit==='dust')sample=Math.round(sample*90)/90*.9;if(s.kit==='digital')sample=Math.round(sample*48)/48;const fade=Math.min(1,(n-1-i)/64);data[i]=Math.max(-.95,Math.min(.95,sample*fade));
  }
  if(cache.size>=96)cache.delete(cache.keys().next().value);cache.set(key,b);return b;
 }
 function note(ctx,dest,pitch,time,velocity,value){const s=settings(value);if(pitch===42){const open=openHats.get(dest);if(open&&open.at<=time&&open.end>time){open.gain.gain.setValueAtTime(open.level,time);open.gain.gain.linearRampToValueAtTime(0,time+.006);open.node.stop(time+.007);openHats.delete(dest);}}if(s.kit==='classic'&&s.weight===.5&&s.brightness===.5&&s.decay===.5&&![37,39,46,54,56,70].includes(pitch))return false;const b=buffer(ctx,pitch,s),source=ctx.createBufferSource(),gain=ctx.createGain();source.buffer=b;const level=velocity*(s.kit==='electronic'?.68:s.kit==='digital'?.58:s.kit==='dust'?.55:.5);gain.gain.value=level;source.connect(gain).connect(dest);if(pitch===46)openHats.set(dest,{node:source,gain,level,at:time,end:time+b.duration});source.start(time);source.onended=()=>{if(openHats.get(dest)?.node===source)openHats.delete(dest);source.disconnect();gain.disconnect();};return true;}
 return{kits,sounds,settings,buffer,note};
})();
