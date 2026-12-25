// SPDX-License-Identifier: MIT
// Chords you can see and choose, sections that build or fade, and a small file for sharing.
const SongChords=(()=>{
 const wrap=n=>((n%7)+7)%7,near=n=>{n=wrap(n);return n>3?n-7:n};
 const moves={sunny:['Sunny',[0,4,5,3]],wistful:['Wistful',[5,3,0,4]],homeward:['Coming home',[0,3,4,0]],fifties:['Slow dance',[0,5,3,4]],climbing:['Climbing',[0,1,3,4]],night:['Night drive',[0,5,2,6]],floating:['Floating',[0,3,0,3]],turning:['Always turning',[1,4,0,5]],descending:['Stepping down',[0,6,5,4]],tense:['Tense',[0,1,0,6]]};
 const of=p=>p.chords||Composer.moods[p.mood].progress;
 function name(p,degree){const s=Composer.scales[p.scale],at=d=>s[wrap(d)]+12*Math.floor(d/7),third=at(degree+2)-at(degree),fifth=at(degree+4)-at(degree);return Composer.keys[(p.key+s[wrap(degree)])%12]+(third===3?fifth===6?' dim':' minor':fifth===8?' aug':' major')}
 const short=(p,d)=>name(p,d).replace(' major','').replace(' minor','m');
 // Which chord a bar of notes is really playing, if it is one from the scale.
 function heard(p,notes,bar){const inside=notes.filter(n=>n.step<bar*16+16&&n.step+n.length>bar*16+1);if(!inside.length)return null;const s=Composer.scales[p.scale];let best=null,top=0;for(let d=0;d<7;d++){const tones=[0,2,4].map(k=>(s[wrap(d+k)]+p.key)%12);const score=inside.reduce((n,x)=>n+(tones.includes(x.pitch%12)?tones.indexOf(x.pitch%12)===0?1.2:1:-1),0)/inside.length;if(score>top+1e-9){top=score;best=d}}return top>.55?best:null}
 // Contrasting sections start their chords one or more bars along. The chord part shows by how many.
 function turned(p,section){const old=of(p),guide=p.tracks.find(t=>t.role==='harmony'&&t.patterns[section.id]?.notes.length)?.patterns[section.id];if(!guide)return 0;const votes=old.map((_,k)=>Array.from({length:guide.bars},(_,b)=>heard(p,guide.notes,b)===old[(b+k)%old.length]?1:0).reduce((a,b)=>a+b,0));return votes.indexOf(Math.max(...votes))}
 /* Suggestions. Each chord is judged by the tune over it and by how well it follows the chord before. */
 const follows=[[1,3,2,5,5,4,1.5],[2,.5,2,3,5,2.5,3],[2,2,.5,4,2,5,1],[4,3,1.5,.8,5,2,2],[5,1.5,2,3,.8,4,1],[2,4,2,5,3.5,.6,1.5],[5,1,3,1.5,2,2,.3]];
 const kinds=[['Settled','Clear and easy to sing over',d=>[1,0,-.3,.8,.8,.5,-2][d]],['Wistful','Leans on the softer chords',d=>[-.4,.9,.8,.6,-.3,1.1,-1][d]],['Restless','Avoids coming to rest',d=>[-1.6,1,.6,.5,.7,.3,.7][d]],['Few changes','Holds each chord for longer',()=>0,1],['Surprising','A less expected turn',d=>[0,.7,1.3,.2,-.8,.2,1.3][d]]];
 // How long each note of the scale is heard over each of the four chords, from the tune if there is one.
 function tune(p){const over=Array.from({length:4},()=>Array(12).fill(0)),t=p.tracks.filter(t=>!t.sound&&!t.audio&&t.role==='melody'&&t.instrument!=='drums')[0];let total=0;if(t)for(const s of p.sections){const pat=t.patterns[s.id];if(!pat||t.enabled[s.id]===false)continue;const turn=turned(p,s);for(const n of pat.notes){const bar=Math.floor(n.step/16),strong=n.step%8<.1?1.6:n.step%4<.1?1.2:.8,w=Math.min(8,n.length)*strong;over[(bar+turn)%4][((n.pitch-p.key)%12+12)%12]+=w;total+=w}}return{part:total?t:null,over}}
 function suggest(p,count=5){
  const {part,over}=tune(p),scale=Composer.scales[p.scale],fit=over.map(row=>{const sum=row.reduce((a,b)=>a+b,0)||1;return Array.from({length:7},(_,d)=>[0,2,4].reduce((n,k,i)=>n+row[scale[wrap(d+k)]%12]*[1.15,1.05,1][i],0)/sum*(part?9:0))}),dim=d=>{const at=n=>scale[wrap(n)]+12*Math.floor(n/7);return at(d+4)-at(d)===6?-1.5:0};
  const now=of(p).join(),found=[],used=new Set([now]);
  for(const [name,about,taste,slow]of kinds.slice(0,count)){let best=null,top=-Infinity;for(let i=0;i<2401;i++){const c=[i%7,(i/7|0)%7,(i/49|0)%7,i/343|0];if(used.has(c.join()))continue;let score=c[0]===0?1:0;for(let k=0;k<4;k++){const next=c[(k+1)%4];score+=fit[k][c[k]]+taste(c[k])+dim(c[k])+(slow&&k%2===0?(next===c[k]?6:-3):next===c[k]?(k===3?1:-2):follows[c[k]][next]*.62)}score-=(4-new Set(c).size)*(slow?.2:.9);if(score>top+1e-9){top=score;best=c}}used.add(best.join());const heardOver=best.reduce((n,d,k)=>n+fit[k][d],0)/(4*9*1.1);found.push({name,about,chords:best,fits:part?Math.min(1,heardOver):null})}
  return{part,ideas:found};
 }
 // A plain chord part, for a tune that has none.
 function chordPart(p){const t=Composer.makeTrack('harmony',Composer.moods[p.mood].bed,'Harmony');for(const s of p.sections){t.enabled[s.id]=true;t.patterns[s.id]={bars:4,notes:of(p).flatMap((d,b)=>[0,2,4].map((k,i)=>({id:'chord-'+b+'-'+i,step:b*16,pitch:Composer.degree(d+k,p.key,p.scale,3),length:15,velocity:.55})))}}t.volume=.35;return t}
 // Moves the notes you have onto new chords, step by step along the scale. Drums, sounds and locked parts stay.
 function refit(p,next,kept=[]){
  const old=of(p),keep=new Set(kept),scale=Composer.scales[p.scale];let moved=0;
  for(const section of p.sections){
   const guide=p.tracks.find(t=>t.role==='harmony'&&t.patterns[section.id]?.notes.length)?.patterns[section.id],bars=Math.max(4,...p.tracks.map(t=>t.patterns[section.id]?.bars||0));
   const turn=turned(p,section);
   const shift=Array.from({length:bars},(_,b)=>{const from=old[(b+turn)%old.length],actual=guide&&heard(p,guide.notes,b%guide.bars);return guide&&actual!==null&&actual!==from?0:near(next[(b+turn)%next.length]-from)});
   for(const t of p.tracks){if(t.locked||keep.has(t.id)||t.sound||t.audio||t.role==='rhythm'||t.instrument==='drums')continue;const pat=t.patterns[section.id];if(!pat)continue;
    for(const n of pat.notes){const by=shift[Math.floor(n.step/16)]||0;if(!by)continue;const place=scale.indexOf(((n.pitch-p.key)%12+12)%12);if(place<0)continue;const octave=Math.floor((n.pitch-p.key)/12)-1;let pitch=Composer.degree(place+by,p.key,p.scale,octave);while(pitch>96)pitch-=12;while(pitch<24)pitch+=12;n.pitch=pitch;moved++}}
  }
  p.chords=[...next];return moved;
 }
 return{moves,of,name,short,heard,refit,suggest,chordPart};
})();
// A finished track as an M4A file. The browser does the encoding; this only packs the result.
const SmallAudio=(()=>{
 const config=(rate,bitrate=192000)=>({codec:'mp4a.40.2',sampleRate:rate,numberOfChannels:2,bitrate});
 async function available(rate=44100){try{return typeof AudioEncoder!=='undefined'&&(await AudioEncoder.isConfigSupported(config(rate))).supported}catch{return false}}
 const text=s=>[...s].map(c=>c.charCodeAt(0)),u16=n=>[n>>8&255,n&255],u32=n=>[n>>>24&255,n>>>16&255,n>>>8&255,n&255],join=parts=>{const list=parts.map(p=>p instanceof Uint8Array?p:Uint8Array.from(p)),out=new Uint8Array(list.reduce((n,p)=>n+p.length,0));let at=0;for(const p of list){out.set(p,at);at+=p.length}return out},box=(type,...parts)=>{const body=join(parts);return join([u32(body.length+8),text(type),body])},full=(type,flags,...parts)=>box(type,u32(flags),...parts);
 const words=list=>{const b=new Uint8Array(list.length*4),v=new DataView(b.buffer);list.forEach((n,i)=>v.setUint32(i*4,n));return b};
 function pack(chunks,description,rate,name){
  const total=chunks.length*1024,size=chunks.reduce((n,c)=>n+c.length,0),matrix=[0x10000,0,0,0,0x10000,0,0,0,0x40000000].flatMap(u32),tag=(id,body)=>[id,0x80,0x80,0x80,body.length,...body];
  const esds=full('esds',0,tag(3,[...u16(1),0,...tag(4,[0x40,0x15,0,0,0,...u32(256000),...u32(192000),...tag(5,[...description])]),...tag(6,[2])]));
  const mp4a=box('mp4a',[0,0,0,0,0,0],u16(1),u32(0),u32(0),u16(2),u16(16),u32(0),u32(rate*65536),esds);
  const label=new TextEncoder().encode(name),udta=box('udta',full('meta',0,full('hdlr',0,u32(0),text('mdirappl'),u32(0),u32(0),[0]),box('ilst',box('\u00a9nam',box('data',u32(1),u32(0),label)),box('\u00a9too',box('data',u32(1),u32(0),text('Jago Sound'))))));
  const moov=offset=>box('moov',full('mvhd',0,u32(0),u32(0),u32(rate),u32(total),u32(0x10000),u16(0x100),u16(0),u32(0),u32(0),matrix,u32(0),u32(0),u32(0),u32(0),u32(0),u32(0),u32(2)),
   box('trak',full('tkhd',7,u32(0),u32(0),u32(1),u32(0),u32(total),u32(0),u32(0),u16(0),u16(0),u16(0x100),u16(0),matrix,u32(0),u32(0)),
    box('mdia',full('mdhd',0,u32(0),u32(0),u32(rate),u32(total),u16(0x55c4),u16(0)),full('hdlr',0,u32(0),text('soun'),u32(0),u32(0),u32(0),text('Sound'),[0]),
     box('minf',full('smhd',0,u32(0)),box('dinf',full('dref',0,u32(1),full('url ',1))),
      box('stbl',full('stsd',0,u32(1),mp4a),full('stts',0,u32(1),u32(chunks.length),u32(1024)),full('stsc',0,u32(1),u32(1),u32(chunks.length),u32(1)),full('stsz',0,u32(0),u32(chunks.length),words(chunks.map(c=>c.length))),full('stco',0,u32(1),u32(offset)))))),udta);
  const type=box('ftyp',text('M4A '),u32(512),text('M4A isommp42')),head=moov(0).length;
  return new Blob([type,moov(type.length+head+8),new Uint8Array(u32(size+8)),new Uint8Array(text('mdat')),...chunks],{type:'audio/mp4'});
 }
 async function encode(buffer,name='Jago Sound'){
  const rate=buffer.sampleRate,chunks=[];let description=null,failure=null;
  const encoder=new AudioEncoder({output:(chunk,meta)=>{const d=new Uint8Array(chunk.byteLength);chunk.copyTo(d);chunks.push(d);const about=meta?.decoderConfig?.description;if(about)description=new Uint8Array(ArrayBuffer.isView(about)?about.buffer.slice(about.byteOffset,about.byteOffset+about.byteLength):about.slice(0))},error:e=>{failure=e}});
  encoder.configure(config(rate));const left=buffer.getChannelData(0),right=buffer.getChannelData(Math.min(1,buffer.numberOfChannels-1)),size=8192;
  for(let at=0;at<buffer.length&&!failure;at+=size){const n=Math.min(size,buffer.length-at),data=new Float32Array(n*2);data.set(left.subarray(at,at+n));data.set(right.subarray(at,at+n),n);const part=new AudioData({format:'f32-planar',sampleRate:rate,numberOfFrames:n,numberOfChannels:2,timestamp:Math.round(at/rate*1e6),data});encoder.encode(part);part.close();if(encoder.encodeQueueSize>40)await new Promise(r=>setTimeout(r,4))}
  if(!failure)await encoder.flush();if(failure)throw failure;encoder.close();
  if(!description){const index=[96000,88200,64000,48000,44100,32000,24000,22050].indexOf(rate);description=Uint8Array.from([2<<3|index>>1,(index&1)<<7|2<<3])}
  return pack(chunks,description,rate,name);
 }
 return{available,encode,pack};
})();
if(typeof module!=='undefined')module.exports={SongChords,SmallAudio};
if(typeof document!=='undefined')(()=>{
 'use strict';
 const by=id=>document.getElementById(id);
 /* ---------- Chords ---------- */
 const card=by('cardChords'),picks=by('chordPicks'),preset=by('chordMove');
 preset.innerHTML='<option value="">Your own</option><option value="mood">From the mood</option>'+Object.entries(SongChords.moves).map(([id,[name]])=>'<option value="'+id+'">'+name+'</option>').join('');
 const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
 function use(next,ownMood=false,kept=[]){const notes=project.tracks.some(t=>t.role!=='rhythm'&&!t.sound&&!t.audio&&Object.values(t.patterns).some(p=>p.notes.length));change(()=>{SongChords.refit(project,next,kept);if(ownMood)delete project.chords},{keepPlaying:A.playing,liveArrangement:A.playing});status(notes?'Your notes moved to the new chords. Undo brings the old ones back.':'New notes will use these chords.')}
 function sound(degree){for(const k of [0,2,4])A.audition(project.tracks.find(t=>t.role==='harmony'&&!t.sound&&!t.audio)?.instrument||'felt',C.degree(degree+k,project.key,project.scale,3)).catch(()=>{})}
 function draw(){const chords=SongChords.of(project);picks.replaceChildren(...chords.map((chord,i)=>{const label=document.createElement('label');label.dataset.own='';const select=document.createElement('select');select.setAttribute('aria-label','Chord in bar '+(i+1));select.innerHTML=Array.from({length:7},(_,d)=>'<option value="'+d+'">'+SongChords.short(project,d)+'</option>').join('');select.value=chord;select.title='Bar '+(i+1)+' · '+SongChords.name(project,chord);select.onchange=()=>{const next=[...SongChords.of(project)];next[i]=+select.value;use(next);sound(next[i])};label.append(select);return label}));preset.value=!project.chords?'mood':Object.entries(SongChords.moves).find(([,[,m]])=>same(m,project.chords))?.[0]||''}
 preset.onchange=()=>{const id=preset.value;if(id==='mood')use(C.moods[project.mood].progress,true);else if(id)use(SongChords.moves[id][1]);else draw()};
 by('chordListen').onclick=()=>{SongChords.of(project).forEach((d,i)=>setTimeout(()=>sound(d),i*620))};
 let listening=0;
 async function preview(chords,withTune){const p=C.clone(project),{part}=SongChords.suggest(p,0);if(!(withTune&&part)){chords.forEach((d,i)=>setTimeout(()=>sound(d),i*620));return}
  SongChords.refit(p,chords,[part.id]);if(!p.tracks.some(t=>t.role==='harmony'&&!t.sound&&!t.audio))p.tracks.push(SongChords.chordPart(p));const at=p.sections.find(s=>s.id===sectionSelected&&part.patterns[s.id]?.notes.length&&part.enabled[s.id]!==false)||p.sections.find(s=>part.patterns[s.id]?.notes.length);p.sections=[{...at,bars:4}];p.loop=false;p.fadeIn=0;p.fadeOut=0;delete p.finish;const mine=++listening;await A.play(C.validate(p));if(mine!==listening)A.stop()}
 by('chordIdeas').onclick=()=>{pause();const {part,ideas}=SongChords.suggest(project),lead=part&&project.tracks.find(t=>t.id===part.id),harmony=project.tracks.some(t=>t.role==='harmony'&&!t.sound&&!t.audio),now=SongChords.of(project);
  dialog('Suggest chords','<p>'+(part?'Chosen to sit under <b>'+esc(lead.name)+'</b>.':'Progressions that lead on naturally. With a melody part, they are chosen to fit it.')+'</p>'+(part?'<label class="check"><input type="checkbox" id="ideaKeep" checked>Leave my melody as it is</label>':'')+(harmony||!part?'':'<label class="check"><input type="checkbox" id="ideaPart" checked>Add a part that plays the chords</label>')+'<div class="chord-ideas">'+ideas.map((idea,i)=>'<div class="chord-idea"><p><strong>'+idea.name+'</strong> · '+idea.about+(idea.fits===null?'':' · '+Math.round(idea.fits*100)+'% of the tune fits')+'</p>'+idea.chords.map((d,k)=>'<b'+(d!==now[k]?' class="new"':'')+'>'+SongChords.short(project,d)+'</b>').join('')+'<button type="button" class="btn" data-hear="'+i+'">Hear</button><button type="button" class="btn" data-use="'+i+'">Use</button></div>').join('')+'</div>');
  for(const b of document.querySelectorAll('[data-hear]'))b.onclick=()=>preview(ideas[+b.dataset.hear].chords,by('ideaKeep')?.checked).catch(e=>status(e.message));
  for(const b of document.querySelectorAll('[data-use]'))b.onclick=()=>{listening++;A.stop();const idea=ideas[+b.dataset.use],keep=by('ideaKeep')?.checked,add=by('ideaPart')?.checked;closeDialog();change(()=>{SongChords.refit(project,idea.chords,keep?[part.id]:[]);if(add&&project.tracks.length<12)project.tracks.push(SongChords.chordPart(project))});status('Chords changed'+(keep?'. Your melody stayed.':'. Undo brings the old ones back.'))}};
 by('dialog').addEventListener('close',()=>{if(listening){listening++;A.stop()}});
 const renderBase=render;render=function(){renderBase();draw();if(A.playing)by('chordListen').disabled=true;else by('chordListen').disabled=false};
 /* ---------- Sections that build or fade ---------- */
 const dialogBase=sectionDialog;sectionDialog=function(id){dialogBase(id);const s=project.sections.find(x=>x.id===id),label=document.createElement('label');label.innerHTML='Across this section<select id="sectionGrowth"><option value="">Stays steady</option><option value="build">Builds up</option><option value="fade">Dies away</option></select>';by('sectionEnergy').closest('label').before(label);by('sectionGrowth').value=s.growth||'';const save=by('sectionSave').onclick;by('sectionSave').onclick=()=>{const growth=by('sectionGrowth').value,bars=C.clamp(Math.round(+by('sectionLength').value),1,16),next=C.clone(project);next.sections.find(x=>x.id===id).bars=bars;if(C.seconds(next)>180)return save();change(()=>{s.name=by('sectionName').value.trim()||'Section';s.bars=bars;s.energy=+by('sectionEnergy').value;if(growth)s.growth=growth;else delete s.growth});closeDialog()}};
 /* ---------- Sharing ---------- */
 const exportBase=by('exportProject').onclick;by('exportProject').onclick=async e=>{await exportBase?.call(by('exportProject'),e);const kind=by('exportKind');if(!kind||!await SmallAudio.available())return;if(!kind.isConnected||kind.querySelector('[value=m4a]'))return;const option=new Option('Complete track · small file for sharing (M4A)','m4a');kind.options[0].after(option);const go=by('confirmExport').onclick,precision=by('exportBits').closest('label');kind.addEventListener('change',()=>{precision.hidden=kind.value==='m4a'});
  by('confirmExport').onclick=async event=>{if(kind.value!=='m4a')return go(event);if(exportBusy)return;exportBusy=true;exportController=new AbortController;const signal=exportController.signal,p=C.clone(project),bar=by('exportProgress');by('confirmExport').disabled=true;bar.hidden=false;try{const buffer=await A.render(p,{sampleRate:+by('exportRate').value,loop:by('exportEnding').value==='loop',signal,progress:v=>{bar.value=v*.85}});if(signal.aborted)throw Error('Export cancelled');by('exportStatus').textContent='Making the small file…';const blob=await SmallAudio.encode(buffer,p.name);if(signal.aborted)throw Error('Export cancelled');F.save(blob,F.safe(p.name)+'.m4a');if(p.scoreSource)F.save(new Blob([p.notes],{type:'text/plain'}),F.safe(p.name)+'-source-rights.txt');status('Audio exported. For a loop with no gap, export WAV instead.');exportBusy=false;closeDialog()}catch(x){if(by('exportStatus'))by('exportStatus').textContent=x.message;status(x.message)}finally{exportBusy=false;if(by('confirmExport'))by('confirmExport').disabled=false}}};
 render();
})();
