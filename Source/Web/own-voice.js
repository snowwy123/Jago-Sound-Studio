// SPDX-License-Identifier: MIT
// Any sound made in Make sounds, played as an instrument. Sounds built from ingredients are drawn again for the
// notes in use, so low notes stay as long as high ones; recordings and ready-made sounds are played faster or slower.
const OwnVoice=(()=>{
 const RATE=44100,cache=new Map(),working=new Map(),level=.6,hz=p=>440*2**((p-69)/12),near=(p,root)=>root+Math.round((p-root)/4)*4;
 const usual=()=>({recipe:{...CustomSound.blank(),label:'Glass',seed:'own-glass',duration:2,ingredients:[Object.assign(CustomSound.ingredient('struck','glass'),{frequency:523,duration:2,matter:{...SoundMatter.defaults('struck'),material:'glass',ring:.8}})]},root:72,tune:0,ring:true});
 const settings=own=>own?.recipe?own:usual();
 const pitched=l=>l.enabled!==false&&(l.kind==='tone'||l.kind==='impulse'||SoundMatter.kinds[l.kind]?.pitched);
 // Drawn afresh only when everything in the sound can follow the note.
 const redraws=s=>s.type==='custom'&&s.ingredients.some(pitched)&&!s.ingredients.some(l=>l.data);
 function at(own,pitch){const s=C.clone(own.recipe),from=own.root;s.space=0;s.normalize=true;s.volume=.65;if(redraws(s)){const by=2**((pitch-from)/12);for(const l of s.ingredients)if(pitched(l))l.frequency=C.clamp(l.frequency*by,20,16000)}return s}
 const anchor=(own,pitch)=>redraws(own.recipe)?near(pitch,own.root):own.root,keyOf=(own,a)=>JSON.stringify(own.recipe)+'|'+own.root+'|'+a;
 function ready(own,pitch){own=settings(own);const a=anchor(own,pitch),key=keyOf(own,a);if(cache.has(key))return Promise.resolve(cache.get(key));if(!working.has(key))working.set(key,A.renderSound(at(own,a),RATE).then(b=>{const hit={buffer:b,anchor:a};if(cache.size>=90)cache.delete(cache.keys().next().value);cache.set(key,hit);return hit}).finally(()=>working.delete(key)));return working.get(key)}
 async function prepare(p){const wanted=new Map;for(const t of p.tracks){if(t.instrument!=='own'||t.sound||t.audio)continue;const own=settings(t.own);for(const [id,part]of Object.entries(t.patterns||{}))if(t.enabled?.[id]!==false)for(const n of part.notes){const pitch=n.pitch+(own.tune||0);wanted.set(keyOf(own,anchor(own,pitch)),[own,pitch])}}for(const [own,pitch]of [...wanted.values()].slice(0,80))await ready(own,pitch)}
 function play(ctx,dest,own,hit,pitch,time,duration,velocity){
  const source=ctx.createBufferSource(),gain=ctx.createGain(),filter=ctx.createBiquadFilter(),rate=2**((pitch-hit.anchor)/12),loop=!!own.recipe.loop,long=hit.buffer.duration/rate,hold=Math.max(.04,duration),end=loop?time+hold+.5:own.ring?time+long:Math.min(time+long,time+hold+.6),loud=velocity**1.2*level;
  source.buffer=hit.buffer;source.loop=loop;source.playbackRate.value=rate;filter.type='lowpass';filter.Q.value=.1;filter.frequency.value=Math.min(ctx.sampleRate*.45,2500+17000*velocity**1.2);
  gain.gain.setValueAtTime(loop?0:loud,time);if(loop)gain.gain.linearRampToValueAtTime(loud,time+.02);if(loop||!own.ring){gain.gain.setValueAtTime(loud,time+hold);gain.gain.setTargetAtTime(0,time+hold,.09)}
  source.connect(filter).connect(gain).connect(dest);source.start(time);source.stop(end);source.onended=()=>{for(const n of [source,filter,gain])n.disconnect()};
 }
 function note(ctx,dest,own,pitch,time,duration,velocity){own=settings(own);pitch+=own.tune||0;const hit=cache.get(keyOf(own,anchor(own,pitch)));if(hit)return play(ctx,dest,own,hit,pitch,time,duration,velocity);if(ctx.startRendering)return;ready(own,pitch).then(h=>{const late=Math.max(0,ctx.currentTime-time);if(late<1.5)play(ctx,dest,own,h,pitch,Math.max(time,ctx.currentTime+.005),duration,velocity)}).catch(()=>{})}
 // The note a sound already has. Bells and the like have no plain repeat to measure, so an ingredient's own pitch is trusted first.
 async function listen(recipe){
  if(redraws(recipe)){const best=recipe.ingredients.filter(pitched).sort((a,b)=>b.level*b.duration-a.level*a.duration)[0],bend=best.pitchCurve.reduce((n,p)=>n+p.y,0)/best.pitchCurve.length;return{root:Math.round(69+12*Math.log2(best.frequency/440)+best.pitch+(bend-.5)*48),sure:true}}
  const s=C.clone(recipe);s.space=0;const b=await A.renderSound(s,22050),d=b.getChannelData(0),n=2048;let from=0,most=0;for(let i=0;i+n*2<d.length;i+=512){let e=0;for(let k=0;k<n;k+=4)e+=d[i+k]**2;if(e>most){most=e;from=i}}
  // Shortest repeat that is nearly as good as the best.
  const score=[];let sum=0;for(let lag=1;lag<=600&&from+n+lag<d.length;lag++){let diff=0;for(let k=0;k<n;k+=2)diff+=(d[from+k]-d[from+k+lag])**2;sum+=diff;score[lag]=sum?diff*lag/sum:1}
  for(let lag=16;lag<score.length-1;lag++)if(score[lag]<.18&&score[lag]<=score[lag+1])return{root:C.clamp(Math.round((69+12*Math.log2(22050/lag/440))*100)/100,12,108),sure:true};
  return{root:60,sure:false};
 }
 const names=['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'],nameOf=p=>names[(Math.round(p)%12+12)%12]+(Math.floor(Math.round(p)/12)-1);
 const label=recipe=>recipe.label||recipe.characterName||C.soundTypes[recipe.type].name;
 const keysHtml='<div class="own-keys" role="group" aria-label="Try some notes">'+Array.from({length:25},(_,i)=>'<button type="button" class="'+([1,3,6,8,10].includes(i%12)?'black':'white')+'" data-own-key="'+i+'" aria-label="'+names[i%12]+'"></button>').join('')+'</div>';
 function wireKeys(get){for(const b of document.querySelectorAll('[data-own-key]'))b.onclick=()=>{const own=get(),base=C.clamp(12*Math.round((own.root+(own.tune||0)-6)/12),24,84),t={...C.makeTrack('melody','own','Try'),own,volume:.75,space:.1};A.hold({...project,voicing:project.voicing||3},t,base+ +b.dataset.ownKey,.75).then(stop=>setTimeout(stop,own.recipe.loop?700:260)).catch(e=>status(e.message))}}
 // From Make sounds: hear it on keys, then add it to the music.
 async function open(recipe=soundRecipe){
  recipe=C.clone(recipe);if(recipe.type==='custom'&&!recipe.ingredients.length)return status('Add an ingredient first, then play it as an instrument.');
  try{status('Finding its note…');const found=await listen(recipe);status('Ready to play.');const own={recipe,root:found.root,tune:0,ring:!recipe.loop},t=current(),swap=t&&!t.sound&&!t.audio&&t.instrument!=='drums';
  dialog('Play it as an instrument','<p>'+(found.sure?'<strong>'+esc(label(recipe))+'</strong> sounds like '+nameOf(found.root)+', so every key plays in tune.':'<strong>'+esc(label(recipe))+'</strong> has no clear note of its own, so it is placed at middle C. It still makes good rhythms.')+' Try a few keys.</p>'+keysHtml+'<div class="ingredient-fields"><label>Tuning, semitones<input id="ownTune" type="number" min="-24" max="24" step=".1" value="0"></label><label class="inline"><input id="ownRing" type="checkbox" '+(own.ring?'checked':'')+'> Let every note ring out</label></div><div class="row"><button id="ownNew" class="primary">Add as a new part</button>'+(swap?'<button id="ownSwap">Use it for '+esc(t.name)+'</button>':'')+'</div><p class="hint">A new part starts with a tune in the key of your music. Change the notes as you like.</p>');
  const read=()=>({...own,tune:C.clamp(+$('ownTune').value||0,-24,24),ring:$('ownRing').checked});wireKeys(read);
  $('ownNew').onclick=()=>{if(project.tracks.length>=12)return status('Up to 12 parts in this version.');const v=read();change(()=>{const part=C.makeTrack('melody','own',label(recipe).slice(0,60));part.own=v;for(const s of project.sections){part.enabled[s.id]=true;part.patterns[s.id]=C.generatePattern(project,part,s)}project.tracks.push(part);selected=part.id;selectedNote=null});closeDialog();document.querySelector('#tasks [data-task=part]').click();status('Added to your music. Undo removes it.')};
  if($('ownSwap'))$('ownSwap').onclick=()=>{const v=read();change(()=>{const part=current();part.instrument='own';part.own=v});closeDialog();document.querySelector('#tasks [data-task=part]').click();status('Same notes, new sound. Undo restores the previous instrument.')};
  }catch(e){status(e.message)}
 }
 // From a part: choose which sound it plays.
 function choose(){const list=[...(soundRecipe.type!=='custom'||soundRecipe.ingredients.length?[['On the Make sounds desk',soundRecipe]]:[]),...project.library.map(l=>[l.name,l.recipe]),...SoundStarters.all.map(x=>[x.name,null,x])];
  dialog('Choose the sound to play','<p>Your saved sounds come first, then the ready-made ones.</p><input id="ownFind" type="search" placeholder="Find a sound…" aria-label="Find a sound"><div class="own-list">'+list.map(([name],i)=>'<button type="button" data-own-pick="'+i+'">'+esc(name)+'</button>').join('')+'</div>');
  $('ownFind').oninput=()=>{const q=$('ownFind').value.toLowerCase();for(const b of document.querySelectorAll('[data-own-pick]'))b.hidden=!b.textContent.toLowerCase().includes(q)};
  for(const b of document.querySelectorAll('[data-own-pick]'))b.onclick=()=>{const [,recipe,starter]=list[+b.dataset.ownPick];open(recipe||starter.recipe())}}
 const drawPart=renderPart;renderPart=function(){drawPart();const t=current();if(!t||t.instrument!=='own'||t.audio||t.sound)return;$('sdBrowseInstruments')?.setAttribute('hidden','');const own=settings(t.own),box=document.createElement('div');box.className='own-part';box.innerHTML='<button id="ownChoose" class="wide">Sound · '+esc(label(own.recipe))+'…</button><button id="ownEdit" class="wide">Open it in Make sounds</button><label>Tuning, semitones<input id="ownPartTune" type="number" min="-24" max="24" step=".1" value="'+(own.tune||0)+'"></label><label class="inline"><input id="ownPartRing" type="checkbox" '+(own.ring?'checked':'')+'> Let every note ring out</label>';
  $('instrument').closest('label').after(box);const set=(k,v)=>change(()=>current().own={...C.clone(own),[k]:v},{keepPlaying:A.playing,liveArrangement:A.playing});
  $('ownChoose').onclick=choose;$('ownEdit').onclick=()=>{soundChange(()=>{soundRecipe=C.clone(own.recipe)});showView('sounds')};$('ownPartTune').onchange=()=>set('tune',C.clamp(+$('ownPartTune').value||0,-24,24));$('ownPartRing').onchange=()=>set('ring',$('ownPartRing').checked)};
 const button=document.createElement('button');button.id='soundPlayable';button.textContent='Play it as an instrument…';$('soundAdd').after(button);button.onclick=()=>open();
 return{note,prepare,ready,listen,open,choose,settings,usual,redraws};
})();
