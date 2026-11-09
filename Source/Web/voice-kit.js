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
  roundfm:{name:'Rubber bass',family:'Bass',gm:38,note:'Low FM body with a rounded plucky front.',attack:.005,release:.16}
 };
 for(const [id,v]of Object.entries(voices))Composer.voices[id]={name:v.name,family:v.family,gm:v.gm};
 Object.assign(SongRecipes.palettes,{tactile:{melody:['nylon','tine','reed'],harmony:['felt','strings','ribbon'],bass:['bass','roundfm'],texture:['nylon','marimba']},luminous:{melody:['glassfm','tine','bell'],harmony:['ribbon','pad'],bass:['roundfm','sub'],texture:['glassfm','harp']},kinetic:{melody:['resonant','brass','synth'],harmony:['organ','brass'],bass:['roundfm','sub'],texture:['resonant','nylon']},organic:{melody:['reed','nylon','flute'],harmony:['strings','felt'],bass:['bass'],texture:['marimba','nylon']}});
 function note(ctx,dest,id,pitch,time,duration,velocity){const v=voices[id],f=440*2**((pitch-69)/12),hold=Math.max(.04,duration),attack=Math.min(v.attack,hold*.5),end=time+hold+v.release+.01,g=ctx.createGain(),filter=ctx.createBiquadFilter();g.connect(dest);filter.connect(g);filter.type='lowpass';filter.Q.value=id==='resonant'?3:.45;filter.frequency.setValueAtTime(Math.min(ctx.sampleRate*.4,f*(id==='resonant'?12:9)+700),time);filter.frequency.exponentialRampToValueAtTime(Math.min(ctx.sampleRate*.4,Math.max(200,f*(id==='resonant'?2:5))),time+Math.max(.06,hold*.65));const level=Math.max(.0001,velocity*.19);g.gain.setValueAtTime(0,time);g.gain.linearRampToValueAtTime(level,time+attack);const sustain=['ribbon','reed','brass'].includes(id)?.65:.17;g.gain.exponentialRampToValueAtTime(Math.max(.00001,level*sustain),time+Math.max(attack+.01,hold*.7));g.gain.setValueAtTime(Math.max(.00001,level*sustain),time+hold);g.gain.exponentialRampToValueAtTime(.00001,end);
  const nodes=[g,filter];const osc=(type,ratio=1,level=1,detune=0)=>{const o=ctx.createOscillator(),gain=ctx.createGain();o.type=type;o.frequency.setValueAtTime(f*ratio,time);o.detune.value=detune;gain.gain.value=level;o.connect(gain).connect(filter);o.start(time);o.stop(end);nodes.push(o,gain);return o;};
  if(['tine','glassfm','roundfm'].includes(id)){const carrier=osc('sine'),mod=ctx.createOscillator(),mg=ctx.createGain();mod.frequency.value=f*(id==='glassfm'?3.01:id==='roundfm'?1:2);mg.gain.setValueAtTime(f*(id==='glassfm'?1.5:id==='roundfm'?.65:.9),time);mg.gain.exponentialRampToValueAtTime(f*.015,time+Math.min(hold,.8));mod.connect(mg).connect(carrier.frequency);mod.start(time);mod.stop(end);nodes.push(mod,mg);}
  else if(id==='nylon'){osc('triangle',1,.8);osc('sine',2,.17);osc('sine',3,.06);}
  else if(id==='reed'){const o=osc('triangle',1,.85),lfo=ctx.createOscillator(),amount=ctx.createGain();osc('sine',3,.1);lfo.frequency.value=4.8;amount.gain.value=3;lfo.connect(amount).connect(o.detune);lfo.start(time);lfo.stop(end);nodes.push(lfo,amount);}
  else if(id==='ribbon'){osc('sawtooth',1,.27,-7);osc('sawtooth',1,.27,7);osc('sine',2,.2);}
  else if(id==='brass'){osc('sawtooth',1,.4,-4);osc('sawtooth',1,.4,4);}
  else{osc('sawtooth',1,.6);osc('sine',1,.2);}
  // Audio time, not a wall-clock timer, owns voice cleanup in realtime and offline renders.
  const sentinel=ctx.createOscillator(),silent=ctx.createGain();silent.gain.value=0;sentinel.connect(silent).connect(dest);sentinel.start(time);sentinel.stop(end+.01);sentinel.onended=()=>{for(const n of [...nodes,sentinel,silent])try{n.disconnect();}catch{}};
 }
 const release=id=>voices[id]?.release??(['bell','musicbox','harp'].includes(id)?1.2:['strings','pad','choir','organ','bass','sub','synth','chip','flute'].includes(id)?.3:.45);
 return{voices,note,has:id=>!!voices[id],release};
})();
