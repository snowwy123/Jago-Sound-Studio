// SPDX-License-Identifier: MIT
// Drawing how a part changes over the song, in place of its notes.
if(typeof document!=='undefined')(()=>{
 'use strict';
 const by=id=>document.getElementById(id),R=PartRides,NS='http://www.w3.org/2000/svg';
 const box=by('songLines'),art=by('lineArt'),pick=by('lineShape');
 let on=false,kind='volume',chosen=-1,held=null;
 const H=()=>Math.max(120,art.clientHeight),W=()=>Math.max(200,art.clientWidth),pad=18;
 const span=()=>C.seconds(project),x=t=>pad+t/span()*(W()-pad*2),y=v=>{const k=R.kinds[kind];return 34+(1-(v-k.min)/(k.max-k.min))*(H()-34-pad)};
 const points=()=>current()?.rides?.[kind]||[];
 const say=v=>kind==='pan'?Math.abs(v)<.02?'Centre':Math.round(Math.abs(v)*100)+(v<0?' left':' right'):Math.round(v*100)+'%';
 const el=(name,attrs,parent=art)=>{const e=document.createElementNS(NS,name);for(const [k,v]of Object.entries(attrs))e.setAttribute(k,v);parent.append(e);return e};
 function set(next){const t=current();t.rides={...t.rides,[kind]:next};if(!next.length)delete t.rides[kind];if(!Object.keys(t.rides).length)delete t.rides}
 function place(px,py){let time=Math.max(0,Math.min(span(),(px-pad)/(W()-pad*2)*span()));const beat=60/project.tempo;if(Math.abs(x(Math.round(time/beat)*beat)-x(time))<5)time=Math.round(time/beat)*beat;const k=R.kinds[kind],v=Math.max(k.min,Math.min(k.max,k.min+(1-(py-34)/(H()-34-pad))*(k.max-k.min)));let left=time;for(const [i,s]of project.sections.entries()){const length=s.bars*240/project.tempo;if(left<=length||i===project.sections.length-1)return{s:s.id,at:Math.min(1,Math.round(left/length*1e4)/1e4),v:Math.round(v*1000)/1000};left-=length}}
 function draw(){
  const t=current(),shown=on&&!!t;by('lineSwitch').hidden=!t;box.hidden=!shown;by('pianoScroll').hidden=shown;by('patternEditor').classList.toggle('lines',shown);
  for(const b of by('lineSwitch').children)b.setAttribute('aria-pressed',(b.dataset.show==='lines')===shown);if(!shown)return;
  by('patternTitle').textContent=t.name+' · Over the song';
  by('lineKinds').replaceChildren(...Object.entries(R.kinds).map(([id,k])=>{const b=document.createElement('button');b.type='button';b.className='btn';b.textContent=k.name;b.setAttribute('aria-pressed',id===kind);if(R.has(t,id))b.dataset.used='';b.onclick=()=>{kind=id;chosen=-1;draw()};return b}));
  const line=R.line(project,points()),w=W(),h=H();by('lineClear').disabled=!line.length;by('lineDelete').hidden=chosen<0||!line.length;
  const keep=document.activeElement?.dataset?.point;art.replaceChildren();art.setAttribute('viewBox','0 0 '+w+' '+h);let at=0;
  for(const [i,s]of project.sections.entries()){const length=s.bars*240/project.tempo;el('rect',{x:x(at),y:26,width:x(at+length)-x(at),height:h-26,class:i%2?'odd':'even'});const name=el('text',{x:x(at)+8,y:17});name.textContent=s.name;for(let b=1;b<s.bars;b++)el('path',{d:'M'+x(at+b*240/project.tempo)+' 26V'+h,class:'bar'});at+=length}
  if(kind==='pan')el('path',{d:'M'+pad+' '+y(0)+'H'+(w-pad),class:'bar'});
  const base=R.kinds[kind].base(t);
  if(line.length){const d='M'+pad+' '+y(line[0].v)+line.map(q=>'L'+x(q.time)+' '+y(q.v)).join('')+'H'+(w-pad);el('path',{d:d+'V'+(kind==='pan'?y(0):h)+'H'+pad+'z',class:'under'});el('path',{d,class:'line'})}
  else{el('path',{d:'M'+pad+' '+y(base)+'H'+(w-pad),class:'line idle'});const help=el('text',{x:w/2,y:y(base)<70?y(base)+34:y(base)-16,'text-anchor':'middle',class:'invite'});help.textContent='Click to add a point, or choose a shape'}
  line.forEach((q,i)=>{const at=points().indexOf(q.point),c=el('circle',{cx:x(q.time),cy:y(q.v),r:at===chosen?9:7,tabindex:0,role:'slider','aria-label':R.kinds[kind].name+' point '+(i+1),'aria-valuetext':say(q.v)+' at '+q.time.toFixed(1)+' seconds','aria-valuenow':q.v,class:at===chosen?'chosen':''});c.dataset.point=at;if(at===chosen){const tag=el('text',{x:Math.max(pad+18,Math.min(w-pad-18,x(q.time))),y:y(q.v)<62?y(q.v)+26:y(q.v)-15,'text-anchor':'middle',class:'tag'});tag.textContent=say(q.v)}});
  el('path',{id:'lineHead',class:'head',d:'M0 26V'+h}).style.display='none';if(keep!==undefined)art.querySelector('[data-point="'+keep+'"]')?.focus();
 }
 const queue=()=>{if(A.playing)A.update(project).catch(e=>status(e.message))};
 const spot=e=>{const r=art.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
 art.onpointerdown=e=>{if(e.button)return;const hit=e.target.dataset?.point,before=C.clone(project);if(hit!==undefined)chosen=+hit;else{if(points().length>=96)return status('This line has as many points as it can hold.');set([...points(),place(...spot(e))]);chosen=points().length-1}held=before;art.setPointerCapture(e.pointerId);draw();e.preventDefault();art.querySelector('[data-point="'+chosen+'"]')?.focus()};
 art.onpointermove=e=>{if(!held)return;const next=[...points()];next[chosen]=place(...spot(e));set(next);draw()};
 const drop=()=>{if(!held)return;const before=held;held=null;remember(before);queue();render()};art.onpointerup=drop;art.onpointercancel=drop;
 const remove=()=>{if(chosen<0||!points()[chosen])return;const next=points().filter((_,i)=>i!==chosen);chosen=-1;change(()=>set(next),{keepPlaying:A.playing,liveArrangement:A.playing})};
 art.onclick=null;art.ondblclick=e=>{if(e.target.dataset?.point!==undefined)remove()};
 art.onkeydown=e=>{const i=e.target.dataset?.point;if(i===undefined)return;chosen=+i;const k=R.kinds[kind],q=points()[chosen];if(!q)return;if(e.key==='Delete'||e.key==='Backspace'){e.preventDefault();e.stopPropagation();return remove()}const move={ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];if(!move)return;e.preventDefault();e.stopPropagation();change(()=>{const next=[...points()];next[chosen]={...q,v:Math.max(k.min,Math.min(k.max,Math.round((q.v+move[1]*(k.max-k.min)/50)*1000)/1000)),at:Math.max(0,Math.min(1,q.at+move[0]/32))};set(next)},{keepPlaying:A.playing,liveArrangement:A.playing})};
 by('lineDelete').onclick=remove;by('lineClear').onclick=()=>{chosen=-1;change(()=>set([]),{keepPlaying:A.playing,liveArrangement:A.playing})};
 pick.innerHTML='<option value="">Draw a shape…</option>'+Object.entries(R.shapes).map(([id,[name]])=>'<option value="'+id+'">'+name+'</option>').join('');
 pick.onchange=()=>{const id=pick.value;pick.value='';if(!id)return;chosen=-1;change(()=>set(R.shape(project,id,kind)),{keepPlaying:A.playing,liveArrangement:A.playing})};
 for(const b of by('lineSwitch').children)b.onclick=()=>{on=b.dataset.show==='lines';if(on&&by('playInBtn').getAttribute('aria-pressed')==='true')by('playInBtn').click();render()};
 const partBefore=renderPart;renderPart=function(){partBefore();if(!points()[chosen])chosen=-1;draw()};
 new ResizeObserver(()=>{if(on&&!held)draw()}).observe(art);
 document.addEventListener('musictransport',()=>{const head=by('lineHead');if(!head)return;head.style.display=A.playing?'':'none';head.setAttribute('transform','translate('+x(A.position)+')')});
 // Reached from Part as well, where people look for a part's settings.
 window.openSongLines=k=>{kind=k||kind;on=true;render()};
 render();
})();
