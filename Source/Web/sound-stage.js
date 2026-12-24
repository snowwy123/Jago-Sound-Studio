// SPDX-License-Identifier: MIT

// A blank sound and generation families use the existing project/undo/export paths.

const SoundStage=(()=>{

 let chosen=null,ideas=[],waveTimer=0,waveTicket=0,ideaAudition=false,resumeArrangement=false,resumePosition=0;

 const originalClose=closeDialog;closeDialog=function(){if(ideaAudition){ideaAudition=false;A.stop();if(resumeArrangement)A.play(C.clone(project),resumePosition).catch(e=>status(e.message))}originalClose()};$('dialogClose').onclick=()=>closeDialog();$('dialog').addEventListener('cancel',()=>{if(ideaAudition){ideaAudition=false;A.stop();if(resumeArrangement)A.play(C.clone(project),resumePosition).catch(e=>status(e.message))}});

 const number=(id,min,max)=>Math.min(max,Math.max(min,Number($(id).value)||0));

 const fresh=document.createElement('button');fresh.id='createCustomSound';fresh.className='primary wide';fresh.textContent='Build from scratch';$('generateSfx').before(fresh);

 fresh.onclick=()=>{editingSoundTrack=null;chosen=null;soundChange(()=>{soundRecipe=CustomSound.blank()});showView('sounds');status('Blank sound ready. Add a tone, noise, impact or recording. Undo restores the previous sound.')};

 const hear=document.createElement('button');hear.id='hearSelectedNote';hear.textContent='Hear selected note';hear.title='Select a placed note or drum hit, then hear it on its own';$('patternAudition').after(hear);hear.onclick=async()=>{const t=current(),n=pattern()?.notes.find(x=>x.id===selectedNote);if(!t||!n)return status('Select a placed note or drum hit first.');try{await A.auditionPlaced(C.clone(t),C.clone(n),project.tempo);status('Listening to selected '+(t.instrument==='drums'?'drum hit':'note')+'.')}catch(e){status(e.message)}};
 const savedRender=renderSound;

 renderSound=function(){savedRender();if($('soundPreviewRepeat'))$('soundPreviewRepeat').checked=!!soundRecipe.loop;const custom=soundRecipe.type==='custom';$('soundsView').classList.toggle('custom-mode',custom);const character=document.querySelector('[data-character]')?.parentElement;if(character)character.hidden=custom;if(custom)renderCustom();else{waveTicket++;clearTimeout(waveTimer)}};

 const previousVariation=$('soundShuffle').onclick;$('soundShuffle').onclick=()=>{if(soundRecipe.type!=='custom')return previousVariation();soundChange(()=>{soundRecipe.seed=crypto.getRandomValues(new Uint32Array(1))[0].toString(36);const r=C.random(soundRecipe.seed);for(const l of soundRecipe.ingredients){if(l.kind==='tone'||l.kind==='impulse')l.frequency=C.clamp(l.frequency*2**((Math.floor(r()*9)-4)/12),20,16000);l.cutoff=C.clamp(l.cutoff*(.65+r()*.7),20,20000)}});status('Varied ingredient pitches and colour. Your timing, recordings and drawn curves are kept.')};

 function timeline(){const s=soundRecipe;return '<div class="ingredient-timeline" aria-label="Sound ingredient timing"><div class="timing-ruler">'+[0,.25,.5,.75,1].map(x=>'<span>'+Number((x*s.duration).toFixed(2))+' s</span>').join('')+'</div>'+s.ingredients.map(l=>'<button data-timeline="'+l.id+'" class="'+(l.id===chosen?'selected ':'')+(l.enabled===false?'muted':'')+'" aria-label="Move '+esc(l.name)+'"><i style="left:'+(l.offset/s.duration*100)+'%;width:'+Math.max(1,Math.min(l.duration,s.duration-l.offset)/s.duration*100)+'%"><em data-resize="start" title="Resize start"></em><span>'+esc(l.name)+'</span><em data-resize="end" title="Resize end"></em></i></button><output data-time-for="'+l.id+'">'+esc(l.name)+' / '+l.offset.toFixed(2)+' s to '+(l.offset+l.duration).toFixed(2)+' s</output>').join('')+'</div>'}
 function graph(l,key,label){const p=l[key];return '<div class="curve-editor"><b>'+label+'</b><svg tabindex="0" role="img" aria-label="'+label+' curve. Drag to draw; use Reset below for the default." data-curve="'+key+'" viewBox="0 0 320 110"><path class="curve-grid" d="M10 55H310 M160 10V100"/><polyline points="'+p.map(p=>(10+p.x*300)+','+(100-p.y*90)).join(' ')+'"/>'+p.map(p=>'<circle cx="'+(10+p.x*300)+'" cy="'+(100-p.y*90)+'" r="4"/>').join('')+'</svg><small>Start → finish · '+(key==='pitchCurve'?'centre is original pitch; ±24 semitones':'bottom is silent; top is full ingredient level')+'</small><button data-reset-curve="'+key+'">Reset '+label.toLowerCase()+'</button></div>'}

 function renderCustom(){

  const s=soundRecipe;s.ingredients=s.ingredients||[];if(!s.ingredients.some(l=>l.id===chosen))chosen=s.ingredients[0]?.id;

  const l=s.ingredients.find(l=>l.id===chosen);$('soundDescription').textContent='Layer up to eight ingredients. Drag a bar to time it, then draw how it gets louder or changes pitch.';

  $('soundSettings').innerHTML='<section class="custom-builder"><div class="custom-top"><label>Sound name<input id="customName" maxlength="80" value="'+esc(s.label||'My custom sound')+'"></label><label>Total seconds<input id="customDuration" type="number" min=".1" max="30" step=".1" value="'+Number(s.duration.toFixed(3))+'"></label><label>Seed<input id="customSeed" maxlength="100" value="'+esc(s.seed)+'"></label><label class="inline"><input id="customNormalize" type="checkbox" '+(s.normalize!==false?'checked':'')+'> Keep it at a useful level</label></div><div class="ingredient-add"><button data-add-ingredient="tone">+ Tone</button><button data-add-ingredient="noise">+ Noise</button><button data-add-ingredient="impulse">+ Impact</button><button id="addRecording">+ Recording…</button><button id="inventSound">Invent sounds…</button><input id="ingredientFile" type="file" accept="audio/*" hidden></div>'+timeline()+'<div class="custom-columns"><section class="ingredient-list"><h3>Ingredients <small>'+s.ingredients.length+' / 8</small></h3>'+s.ingredients.map(x=>'<button class="ingredient-row '+(x.id===chosen?'selected':'')+'" data-choose-ingredient="'+x.id+'"><b>'+esc(x.name)+'</b><small>'+x.kind+(x.enabled===false?' · Muted':'')+'</small></button>').join('')+(!l?'<p class="hint">Your sound starts here. Add a tone for a musical sound, noise for air or texture, an impact for a hit, or your own recording.</p>':'')+'</section><section class="ingredient-inspector">'+(l?inspector(l):'<h2>A sound of your own</h2><p>Try adding a tone, then draw its pitch downwards. Or combine noise with a short impact.</p>')+'</section></div><details><summary>Whole-sound finish</summary><label>Output level<input id="customVolume" type="range" min="0" max="1" step=".01" value="'+s.volume+'"></label><label>Room / space<input id="customSpace" type="range" min="0" max="1" step=".01" value="'+s.space+'"></label></details></section>';

  for(const [id,key]of [['customName','label'],['customSeed','seed']])$(id).onchange=()=>{const value=$(id).value.trim();soundChange(()=>s[key]=value||'My custom sound')};

  $('customDuration').onchange=()=>{const v=number('customDuration',.1,30);soundChange(()=>s.duration=v)};

  for(const [id,key]of [['customNormalize','normalize']])$(id).onchange=()=>{const v=$(id).checked;soundChange(()=>s[key]=v)};

  for(const [id,key]of [['customVolume','volume'],['customSpace','space']])$(id).onchange=()=>{const v=number(id,0,1);soundChange(()=>s[key]=v)};

  document.querySelectorAll('[data-add-ingredient]').forEach(b=>b.onclick=()=>add(b.dataset.addIngredient));

  for(const key of ['chooseIngredient','timeline'])document.querySelectorAll('[data-'+key.replace(/[A-Z]/g,m=>'-'+m.toLowerCase())+']').forEach(b=>b.onclick=()=>{chosen=b.dataset[key];renderSound()});

  $('addRecording').onclick=()=>$('ingredientFile').click();$('ingredientFile').onchange=async()=>{const file=$('ingredientFile').files[0];if(!file)return;try{if(file.size>6000000)throw Error('Choose a recording under 6 MB.');const ctx=new AudioContext();let buffer;try{buffer=await ctx.decodeAudioData(await file.arrayBuffer())}finally{await ctx.close()}if(buffer.duration>30)throw Error('Trim this recording to 30 seconds or less before importing.');const data=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('Recording could not be read.'));reader.readAsDataURL(file)});add('sample',{data,name:file.name,duration:Math.max(.01,buffer.duration),trim:0});status('Recording added as an editable ingredient. Its usage rights still apply.')}catch(e){status(e.message)}};

  $('inventSound').onclick=invent;

  if(l)wireInspector(l);

  $('soundSettings').querySelectorAll('[data-timeline]').forEach(button=>{const part=s.ingredients.find(x=>x.id===button.dataset.timeline);let start=null,next=part.offset,length=part.duration;button.onpointerdown=e=>{if(e.button!==0||!e.target.closest('i'))return;e.preventDefault();start={x:e.clientX,offset:part.offset,duration:part.duration,mode:e.target.dataset.resize||'move'};chosen=part.id;button.classList.add('dragging');button.setPointerCapture(e.pointerId)};button.onpointermove=e=>{if(!start)return;const delta=(e.clientX-start.x)/button.clientWidth*s.duration,end=start.offset+start.duration;if(start.mode==='start'){next=C.clamp(start.offset+delta,0,end-.01);length=end-next}else if(start.mode==='end'){next=start.offset;length=C.clamp(start.duration+delta,.01,Math.max(.01,s.duration-next))}else{next=C.clamp(start.offset+delta,0,Math.max(0,s.duration-start.duration));length=start.duration}next=Math.round(next*100)/100;length=Math.max(.01,Math.round(length*100)/100);const bar=button.querySelector('i');bar.style.left=next/s.duration*100+'%';bar.style.width=Math.max(1,Math.min(length,s.duration-next)/s.duration*100)+'%';button.nextElementSibling.textContent=part.name+' / Starts '+next.toFixed(2)+' s / Ends '+(next+length).toFixed(2)+' s / Length '+length.toFixed(2)+' s';if(l?.id===part.id){$('ingredientOffset').value=next;$('ingredientDuration').value=length}};button.onpointerup=()=>{if(!start)return;start=null;button.classList.remove('dragging');if(next!==part.offset||length!==part.duration)soundChange(()=>{part.offset=next;part.duration=length});else renderSound()};button.onpointercancel=()=>{start=null;renderSound()}});


  const ticket=++waveTicket;clearTimeout(waveTimer);if(!A.soundPlaying){if(!soundBuffer){const canvas=$('soundWave'),ctx=canvas.getContext('2d'),theme=getComputedStyle(canvas);ctx.fillStyle=theme.getPropertyValue('--stage');ctx.fillRect(0,0,canvas.width,canvas.height);ctx.strokeStyle=theme.getPropertyValue('--line');ctx.beginPath();ctx.moveTo(0,canvas.height/2);ctx.lineTo(canvas.width,canvas.height/2);ctx.stroke()}waveTimer=setTimeout(async()=>{try{const b=await A.renderSound(C.clone(s),22050);if(ticket!==waveTicket||soundRecipe.type!=='custom')return;soundBuffer=b;waveform(b)}catch(e){if(ticket===waveTicket)status(e.message)}},180)}

 }

 function add(kind,extra={}){if(soundRecipe.ingredients.length>=8)return status('Use up to eight ingredients.');const l={...CustomSound.ingredient(kind),...extra};chosen=l.id;soundChange(()=>{soundRecipe.ingredients.push(l);soundRecipe.duration=Math.min(30,Math.max(soundRecipe.duration,l.duration+l.offset))})}

 function input(id,label,value,min,max,step='.01'){return '<label>'+label+'<input id="'+id+'" type="number" min="'+min+'" max="'+max+'" step="'+step+'" value="'+Number(value.toFixed(3))+'"></label>'}

 function inspector(l){return '<div class="ingredient-head"><h3>'+esc(l.name)+'</h3><button id="ingredientMute" aria-pressed="'+(l.enabled===false)+'">'+(l.enabled===false?'Unmute':'Mute')+'</button><button id="ingredientDuplicate">Duplicate</button><button id="ingredientRemove">Remove</button></div><label>Name<input id="ingredientName" maxlength="80" value="'+esc(l.name)+'"></label><div class="ingredient-fields">'+input('ingredientOffset','Starts at, seconds',l.offset,0,30)+input('ingredientDuration','Length, seconds',l.duration,.01,30)+input('ingredientLevel','Level',l.level,0,1)+input('ingredientPan','Left to right',l.pan,-1,1)+(l.kind==='tone'||l.kind==='impulse'?input('ingredientFrequency','Pitch, Hz',l.frequency,20,16000,1):'')+(l.kind==='tone'?'<label>Wave<select id="ingredientWave">'+['sine','triangle','square','sawtooth'].map(x=>'<option '+(x===l.wave?'selected':'')+'>'+x+'</option>').join('')+'</select></label>':'')+(l.kind==='noise'?'<label>Noise colour<select id="ingredientColour">'+['white','pink','brown'].map(x=>'<option '+(x===l.colour?'selected':'')+'>'+x+'</option>').join('')+'</select></label>':'')+(l.kind==='sample'?input('ingredientTrim','Recording start, seconds',l.trim||0,0,30):'')+'<label>Filter<select id="ingredientFilter">'+['lowpass','highpass','bandpass'].map(x=>'<option '+(x===l.filter?'selected':'')+'>'+x+'</option>').join('')+'</select></label>'+input('ingredientCutoff','Cutoff, Hz',l.cutoff,20,20000,1)+input('ingredientDrive','Roughness',l.drive,0,1)+'</div><div class="curve-pair">'+graph(l,'volumeCurve','Volume')+(l.kind==='noise'?'':graph(l,'pitchCurve','Pitch'))+'</div>'}

 function wireInspector(l){

  $('ingredientName').onchange=()=>{const v=$('ingredientName').value.trim();soundChange(()=>l.name=v||'Ingredient')};

  for(const [id,key,min,max]of [['Offset','offset',0,30],['Duration','duration',.01,30],['Level','level',0,1],['Pan','pan',-1,1],['Frequency','frequency',20,16000],['Trim','trim',0,30],['Cutoff','cutoff',20,20000],['Drive','drive',0,1]]){const el=$('ingredient'+id);if(el)el.onchange=()=>{const v=number(el.id,min,max);soundChange(()=>l[key]=v)}}

  for(const [id,key]of [['Wave','wave'],['Colour','colour'],['Filter','filter']])if($('ingredient'+id))$('ingredient'+id).onchange=()=>{const v=$('ingredient'+id).value;soundChange(()=>l[key]=v)};

  $('ingredientMute').onclick=()=>soundChange(()=>l.enabled=l.enabled===false);$('ingredientRemove').onclick=()=>soundChange(()=>soundRecipe.ingredients=soundRecipe.ingredients.filter(x=>x.id!==l.id));

  $('ingredientDuplicate').onclick=()=>{if(soundRecipe.ingredients.length>=8)return status('Use up to eight ingredients.');const next={...C.clone(l),id:C.id(),name:l.name+' copy'};chosen=next.id;soundChange(()=>soundRecipe.ingredients.push(next))};

  document.querySelectorAll('[data-reset-curve]').forEach(b=>b.onclick=()=>soundChange(()=>l[b.dataset.resetCurve]=b.dataset.resetCurve==='pitchCurve'?CustomSound.pitchDefault():CustomSound.curveDefault()));

  document.querySelectorAll('[data-curve]').forEach(svg=>{let points=null,index=0;const point=e=>{const rect=svg.getBoundingClientRect();return {x:C.clamp(((e.clientX-rect.left)/rect.width*320-10)/300,0,1),y:C.clamp((100-(e.clientY-rect.top)/rect.height*110)/90,0,1)}};const update=e=>{const p=point(e);if(index===0)p.x=0;else if(index===points.length-1)p.x=1;else p.x=C.clamp(p.x,points[index-1].x+.001,points[index+1].x-.001);points[index]=p;svg.querySelector('polyline').setAttribute('points',points.map(p=>(10+p.x*300)+','+(100-p.y*90)).join(' '));svg.querySelectorAll('circle').forEach((c,i)=>{if(points[i]){c.setAttribute('cx',10+points[i].x*300);c.setAttribute('cy',100-points[i].y*90)}})};

   svg.onpointerdown=e=>{e.preventDefault();points=C.clone(l[svg.dataset.curve]);const p=point(e);index=points.reduce((best,q,i)=>Math.abs(q.x-p.x)<Math.abs(points[best].x-p.x)?i:best,0);if(Math.abs(points[index].x-p.x)>.065&&points.length<32){points.push(p);points.sort((a,b)=>a.x-b.x);index=points.indexOf(p)}svg.setPointerCapture(e.pointerId);update(e)};svg.onpointermove=e=>{if(points)update(e)};svg.onpointerup=e=>{if(!points)return;update(e);const next=points;points=null;soundChange(()=>l[svg.dataset.curve]=next)};svg.onpointercancel=()=>{points=null;renderSound()};

  });

 }

 // Keep simple song generation familiar; advanced approaches are a separate choice.

 $('completeSong').addEventListener('click',()=>{

  const label=document.createElement('label');label.innerHTML='Generation approach<select id="songApproach">'+Object.entries({any:{name:'Any approach'},...GenerationBank.approaches}).map(([k,v])=>'<option value="'+k+'">'+v.name+'</option>').join('')+'</select><small id="approachHint"></small>';$('songMood').closest('label').before(label);$('songApproach').value=project.songRecipe?.approachChoice||project.songRecipe?.approach||'written';const hint=()=>{$('approachHint').textContent=$('songApproach').value==='any'?'The seed chooses between written tune, Jago original, arrangement-led, groove-led, motif-led and ensemble-led.':GenerationBank.approaches[$('songApproach').value].note;if($('approachContrast'))$('approachContrast').hidden=!['arrangement','ensemble'].includes($('songApproach').value)};$('songApproach').onchange=hint;hint();

  const contrast=document.createElement('label');contrast.id='approachContrast';contrast.hidden=!['arrangement','ensemble'].includes($('songApproach').value);contrast.innerHTML='Arrangement contrast<input id="songContrast" type="range" min="0" max="1" step=".05" value="'+(project.songRecipe?.contrast??.65)+'"><small>How much the new approaches grow, drop back and change emphasis.</small>';$('songDepth').append(contrast);

  const compare=document.createElement('button');compare.id='compareSongIdeas';compare.textContent='Explore three alternatives';$('makeSong').parentElement.after(compare);const results=document.createElement('section');results.id='songIdeas';compare.after(results);

  compare.onclick=()=>{try{ideas=GenerationBank.alternatives(options());results.innerHTML='<p>Listen and choose. Your current track stays in the editor until you use an idea.</p>'+ideas.map((p,i)=>'<article class="song-idea"><b>Idea '+(i+1)+' · '+(p.loop?'Repeating loop':'Finished song')+'</b><small>'+esc(C.moods[p.mood].name)+' · '+p.tempo+' BPM · '+clock(C.seconds(p))+' · seed '+esc(p.seed)+'</small><button data-listen-idea="'+i+'">Listen</button><button data-use-idea="'+i+'">Use this idea</button></article>').join('')+'<button id="stopIdeas">Stop listening</button>';results.querySelectorAll('[data-listen-idea]').forEach(b=>b.onclick=async()=>{try{if(!ideaAudition){resumeArrangement=A.playing;resumePosition=A.position;}ideaAudition=true;await A.play(ideas[+b.dataset.listenIdea]);status('Listening to idea '+(+b.dataset.listenIdea+1)+'. Your current track is unchanged.')}catch(e){status(e.message)}});results.querySelectorAll('[data-use-idea]').forEach(b=>b.onclick=()=>installIdea(ideas[+b.dataset.useIdea]));$('stopIdeas').onclick=()=>{ideaAudition=false;A.stop();if(resumeArrangement)A.play(C.clone(project),resumePosition).catch(e=>status(e.message))}}catch(e){status(e.message)}};

 });

 function options(){const fields={mood:'songMood',pace:'songPace',structure:'songStructure',palette:'songPalette',groove:'songGroove',bass:'songBass',melody:'songMelody',harmony:'songHarmony',details:'songDetails'};return {...(typeof RhythmUI!=='undefined'?RhythmUI.options():{}),musicalFit:$('songMusicalFit')?.value||'none',busyness:Number($('songActivity')?.value??project.busyness),...Object.fromEntries(Object.entries(fields).map(([k,id])=>[k,$(id).value])),approach:$('songApproach').value,contrast:+$('songContrast').value,performance:$('songPerformance')?.value||'none',development:+$('phraseDevelopment').value,length:+$('songLength').value,shape:$('songShape').value,seed:$('songSeed').value.trim()||'jago',drums:+$('songDrums').value/100,roles:[...document.querySelectorAll('[data-song-role]:checked')].map(e=>e.dataset.songRole)}}

 function installIdea(p){ideaAudition=false;change(()=>{project=C.clone(p);selected=p.tracks[0]?.id;sectionSelected=p.sections[0].id;selectedNote=null;playPosition=0},{keepPlaying:A.playing,liveArrangement:A.playing});closeDialog();showView('music');status('Chosen idea opened. Undo restores your previous track.')}

 const shape=document.createElement('button');shape.id='sectionMix';shape.className='wide';shape.textContent='Section levels…';$('shapeTransition').after(shape);shape.onclick=()=>{dialog('Shape section levels','<p>Make a verse quieter or a return stronger. These levels affect both playback and exports; notes stay in place.</p>'+project.sections.map(s=>'<label>'+esc(s.name)+'<input data-section-level="'+s.id+'" type="range" min="0" max="1.25" step=".05" value="'+(s.mixLevel??1)+'"><output>'+Math.round((s.mixLevel??1)*100)+'%</output></label>').join(''));document.querySelectorAll('[data-section-level]').forEach(el=>{el.oninput=()=>el.nextElementSibling.textContent=Math.round(el.value*100)+'%';el.onchange=()=>{const value=+el.value;change(()=>project.sections.find(s=>s.id===el.dataset.sectionLevel).mixLevel=value,{keepPlaying:A.playing,liveArrangement:A.playing})}})};

 function invent(){dialog('Invent sounds','<p>Build fresh sounds from ingredients. Results go to My sounds without replacing your current sound.</p><label>Direction<select id="inventFamily"><option value="any">Let the seed choose</option><option value="signal">Signals / playful tones</option><option value="impact">Impacts / short hits</option><option value="air">Air / textured washes</option><option value="rise">Rising / falling cues</option></select></label><label>Seed<input id="inventSeed" maxlength="100" value="'+esc(soundRecipe.seed)+'"></label><label>How many?<select id="inventCount"><option value="1">One sound</option><option value="4">Four related variations</option></select></label><div class="row"><button id="inventGenerate" class="primary">Generate</button><button id="inventSurprise">Surprise me</button></div><section id="inventResults"></section>');const make=shuffle=>{try{if(shuffle)$('inventSeed').value=crypto.getRandomValues(new Uint32Array(1))[0].toString(36);const count=+$('inventCount').value;if(project.library.length+count>100)throw Error('Your sound shelf holds up to 100 recipes.');const base=($('inventSeed').value.trim()||'jago-custom').slice(0,98),selectedFamily=$('inventFamily').value,family=selectedFamily==='any'?CustomSound.generate(base,'any').characterFamily:selectedFamily;const items=Array.from({length:count},(_,i)=>{const recipe=CustomSound.generate(count===1?base:base+'-'+i,family);return {id:C.id(),name:recipe.label+' · '+recipe.seed,favourite:false,generated:true,recipe}});change(()=>project.library.push(...items),{keepPlaying:A.playing||A.soundPlaying});$('inventResults').innerHTML=items.map((x,i)=>'<article class="song-idea"><b>'+esc(x.name)+'</b><small>'+x.recipe.duration.toFixed(2)+' seconds · '+x.recipe.ingredients.length+' editable ingredients</small><button data-invent-listen="'+i+'">Listen</button><button data-invent-edit="'+i+'">Edit</button></article>').join('');document.querySelectorAll('[data-invent-listen]').forEach(b=>b.onclick=()=>A.previewSound(items[+b.dataset.inventListen].recipe,{repeat:items[+b.dataset.inventListen].recipe.loop}).catch(e=>status(e.message)));document.querySelectorAll('[data-invent-edit]').forEach(b=>b.onclick=()=>SfxWorkshop.edit(items[+b.dataset.inventEdit]));status('New sounds saved separately in My sounds. Your current sound is unchanged.')}catch(e){status(e.message)}};$('inventGenerate').onclick=()=>make(false);$('inventSurprise').onclick=()=>make(true)}

 if(soundRecipe.type==='custom')renderSound();


 return {renderCustom,add,options,installIdea,invent};

})();

