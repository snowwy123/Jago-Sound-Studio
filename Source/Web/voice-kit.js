/* SPDX-License-Identifier: MIT · Original locally synthesised instruments */
const VoiceKit=(()=>{
 const voices={
  tine:{name:'Velvet tine',family:'Keys',gm:4,note:'Rounded FM keys with a bright strike and soft body.',attack:.005,release:.35},
  nylon:{name:'Nylon thread',family:'Strings',gm:24,note:'Dry, rounded plucked harmonics; useful for clear little patterns.',attack:.004,release:.22},
  reed:{name:'Amber reed',family:'Winds',gm:71,note:'Warm hollow lead with gentle vibrato and a held breath.',attack:.045,release:.2},
  brass:{name:'Soft brass swell',family:'Synths',gm:62,note:'Filtered twin saws with a swelling tone; broad chords or lead lines.',attack:.07,release:.28},
  glassfm:{name:'Prism mallet',family:'Mallets',gm:11,note:'Clear FM strike with a short glassy shimmer.',attack:.003,release:.65},
  ribbon:{name:'Ribbon atmosphere',family:'Atmospheres',gm:89,note:'Slow detuned layers that open gently and leave space.',attack:.25,release:.8},
  resonant:{name:'Resonant pulse',family:'Synths',gm:81,note:'Short filter-envelope saw pulse; rhythmic and sculpted.',attack:.004,release:.14},
  kalimba:{name:'Thumb piano',family:'Mallets',gm:108,note:'Woody metal tines with a quick, warm fade.',attack:.003,release:.5},
  cello:{name:'Bowed cello',family:'Strings',gm:42,note:'A single bowed line with a slow start and gentle vibrato.',attack:.09,release:.25},
  clav:{name:'Snappy clav',family:'Keys',gm:7,note:'Bright, short and funky; made for off-beats.',attack:.002,release:.08},
  steelpan:{name:'Steel pan',family:'Mallets',gm:114,note:'Sunny ringing metal with a sweet octave.',attack:.004,release:.6},
  widesaw:{name:'Wide saws',family:'Synths',gm:81,note:'Seven spread saws for big chords and choruses.',attack:.01,release:.25},
  acid:{name:'Squelch bass',family:'Bass',gm:38,note:'A saw through a sharp closing filter; try it with Drive.',attack:.003,release:.08},
  roundfm:{name:'Rubber bass',family:'Bass',gm:38,note:'Low FM body with a rounded plucky front.',attack:.005,release:.16}
 };
 for(const [id,v]of Object.entries(voices))Composer.voices[id]={name:v.name,family:v.family,gm:v.gm};
 Object.assign(SongRecipes.palettes,{tactile:{melody:['nylon','tine','reed'],harmony:['felt','strings','ribbon'],bass:['bass','roundfm'],texture:['nylon','marimba']},luminous:{melody:['glassfm','tine','bell'],harmony:['ribbon','pad'],bass:['roundfm','sub'],texture:['glassfm','harp']},kinetic:{melody:['resonant','brass','synth'],harmony:['organ','brass'],bass:['roundfm','sub'],texture:['resonant','nylon']},organic:{melody:['reed','nylon','flute'],harmony:['strings','felt'],bass:['bass'],texture:['marimba','nylon']}});
 // Feelings written for these instruments. `fx` gives a role its starting effects.
 Object.assign(Composer.moods,{neon:{name:'Neon drive',note:'Wide saws, a pumping bass line and echoing leads on an empty road.',tempo:100,scale:'minor',lead:'resonant',bed:'widesaw',arp:'synth',bass:'acid',progress:[0,5,2,6],space:.45,fx:{harmony:{pump:.6,chorus:.4},bass:{pump:.45},melody:{echo:.45,echoTime:'dotted'}}},dancefloor:{name:'Glitter floor',note:'Four to the floor, pumping chords and a hook that keeps coming back.',tempo:124,scale:'dorian',lead:'clav',bed:'widesaw',arp:'glassfm',bass:'roundfm',progress:[0,3,5,4],space:.3,fx:{harmony:{pump:.75},texture:{echo:.35,echoTime:'eighth'},bass:{pump:.4}}},island:{name:'Harbour carnival',note:'Steel pans, rounded bass and sunny, skipping replies.',tempo:108,scale:'major',lead:'steelpan',bed:'nylon',arp:'kalimba',bass:'bass',progress:[0,3,4,0],space:.25},chamber:{name:'Candlelit chamber',note:'A bowed cello over soft keys, unhurried and close.',tempo:68,scale:'minor',lead:'cello',bed:'felt',arp:'harp',bass:'bass',progress:[0,3,4,5],space:.5},clockshop:{name:'Little clock shop',note:'Thumb piano, dry strings and small patterns that fit together.',tempo:96,scale:'major',lead:'kalimba',bed:'nylon',arp:'marimba',bass:'bass',progress:[0,2,5,3],space:.22}});
 function note(ctx,dest,id,pitch,time,duration,velocity){const v=voices[id],f=440*2**((pitch-69)/12),hold=Math.max(.04,duration),attack=Math.min(v.attack,hold*.5),end=time+hold+v.release+.01,g=ctx.createGain(),filter=ctx.createBiquadFilter();g.connect(dest);filter.connect(g);filter.type='lowpass';filter.Q.value=id==='resonant'?3:.45;filter.frequency.setValueAtTime(Math.min(ctx.sampleRate*.4,f*(id==='resonant'?12:9)+700),time);filter.frequency.exponentialRampToValueAtTime(Math.min(ctx.sampleRate*.4,Math.max(200,f*(id==='resonant'?2:5))),time+Math.max(.06,hold*.65));const level=Math.max(.0001,velocity*.19);g.gain.setValueAtTime(0,time);g.gain.linearRampToValueAtTime(level,time+attack);const sustain=['ribbon','reed','brass','cello','widesaw'].includes(id)?.65:.17;g.gain.exponentialRampToValueAtTime(Math.max(.00001,level*sustain),time+Math.max(attack+.01,hold*.7));g.gain.setValueAtTime(Math.max(.00001,level*sustain),time+hold);g.gain.exponentialRampToValueAtTime(.00001,end);
  const nodes=[g,filter];const osc=(type,ratio=1,level=1,detune=0)=>{const o=ctx.createOscillator(),gain=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f*ratio,time);o.detune.value=detune;gain.gain.value=level;o.connect(gain).connect(filter);o.start(time);o.stop(end);nodes.push(o,gain);return o;};
  if(['tine','glassfm','roundfm'].includes(id)){const carrier=osc('sine'),mod=ctx.createOscillator(),mg=ctx.createGain();mod.frequency.value=f*(id==='glassfm'?3.01:id==='roundfm'?1:2);mg.gain.setValueAtTime(f*(id==='glassfm'?1.5:id==='roundfm'?.65:.9),time);mg.gain.exponentialRampToValueAtTime(f*.015,time+Math.min(hold,.8));mod.connect(mg).connect(carrier.frequency);mod.start(time);mod.stop(end);nodes.push(mod,mg);}
  else if(id==='nylon'){osc('triangle',1,.8);osc('sine',2,.17);osc('sine',3,.06);}
  else if(id==='reed'){const o=osc('triangle',1,.85),lfo=ctx.createOscillator(),amount=ctx.createGain();osc('sine',3,.1);lfo.frequency.value=4.8;amount.gain.value=3;lfo.connect(amount).connect(o.detune);lfo.start(time);lfo.stop(end);nodes.push(lfo,amount);}
  else if(id==='ribbon'){osc('sawtooth',1,.27,-7);osc('sawtooth',1,.27,7);osc('sine',2,.2);}
  else if(id==='brass'){osc('sawtooth',1,.4,-4);osc('sawtooth',1,.4,4);}
  else if(id==='kalimba'){osc('sine',1,.9);osc('triangle',2.01,.16);osc('sine',5.4,.09);}
  else if(id==='cello'){const o=osc('sawtooth',1,.5),o2=osc('sawtooth',1,.22,6),lfo=ctx.createOscillator(),amount=ctx.createGain();osc('triangle',2,.12);lfo.frequency.value=5.2;amount.gain.setValueAtTime(0,time);amount.gain.linearRampToValueAtTime(9,time+.5);lfo.connect(amount);amount.connect(o.detune);amount.connect(o2.detune);lfo.start(time);lfo.stop(end);nodes.push(lfo,amount);filter.frequency.cancelScheduledValues(time);filter.frequency.setValueAtTime(Math.min(4200,f*6+500),time);}
  else if(id==='clav'){osc('square',1,.95);osc('sawtooth',2,.45);filter.type='bandpass';filter.Q.value=.6;}
  else if(id==='steelpan'){osc('sine',1,.8);osc('sine',2,.4,4);osc('sine',3.01,.12);osc('triangle',4.1,.05);}
  else if(id==='widesaw'){for(const [d,l]of [[-22,.18],[-13,.21],[-5,.24],[0,.28],[6,.24],[14,.21],[23,.18]])osc('sawtooth',1,l,d);}
  else if(id==='acid'){osc('sawtooth',1,.75);filter.Q.value=11;filter.frequency.cancelScheduledValues(time);filter.frequency.setValueAtTime(Math.min(5200,900+velocity*velocity*4800),time);filter.frequency.exponentialRampToValueAtTime(Math.max(120,f*1.6),time+.22);}
  else{osc('sawtooth',1,.6);osc('sine',1,.2);}
  // Audio time, not a wall-clock timer, owns voice cleanup in realtime and offline renders.
  const sentinel=ctx.createOscillator(),silent=ctx.createGain();silent.gain.value=0;sentinel.connect(silent).connect(dest);sentinel.start(time);sentinel.stop(end+.01);sentinel.onended=()=>{for(const n of [...nodes,sentinel,silent])try{n.disconnect();}catch{}};
 }
 const release=id=>(typeof CraftedVoices!=='undefined'&&CraftedVoices.has(id)&&(CraftedVoices.needed(id)||typeof project!=='undefined'&&project.voicing===2)?CraftedVoices.release(id):undefined)??voices[id]?.release??(['bell','musicbox','harp'].includes(id)?1.2:['strings','pad','choir','organ','bass','sub','synth','chip','flute'].includes(id)?.3:.45);
 return{voices,note,has:id=>!!voices[id],release};
})();
