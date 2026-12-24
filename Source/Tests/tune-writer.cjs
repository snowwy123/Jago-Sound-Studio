// SPDX-License-Identifier: MIT
// Written tunes: always valid, singable, smooth underneath, repeatable, and never touching locked parts.
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict'),web=path.resolve(__dirname,'../Web'),ctx=vm.createContext({console,crypto:require('crypto').webcrypto});
for(const f of ['composer.js','tune-writer.js','generation-bank.js'])vm.runInContext(fs.readFileSync(path.join(web,f),'utf8'),ctx);
const {C,G,T}=vm.runInContext('({C:Composer,G:GenerationBank,T:TuneWriter})',ctx);
const moods=Object.keys(C.moods);for(const m of Object.keys(T.manner).filter(m=>moods.includes(m)))assert(T.manners[T.manner[m]],m);
let songs=0,moves=0,steps=0,leaps=0,turned=0,chordMoves=0,chordChanges=0,strong=0,fit=0;
for(const mood of moods)for(const structure of['journey','verse','dance','waves','cue'])for(const [i,length]of[15,60,150].entries()){
 const options={mood,structure,length,seed:'t'+i,approach:'written',busyness:[.05,.5,1][i],shape:i===1?'loop':'song'},p=G.song(options);songs++;
 assert.equal(JSON.stringify(p.tracks.map(t=>t.patterns)),JSON.stringify(G.song(options).tracks.map(t=>t.patterns)),'the same seed gives the same song');
 const allowed=new Set(C.scales[p.scale].map(x=>(x+p.key)%12));
 for(const [index,s]of p.sections.entries())for(const role of['melody','harmony','bass']){
  const t=p.tracks.find(t=>t.role===role),pat=t.patterns[s.id],where=[mood,structure,length,s.name,role].join(' ');
  assert(pat.notes.length,'notes in '+where);
  for(const n of pat.notes){assert(Number.isInteger(n.pitch)&&n.length>0&&n.step+n.length<=pat.bars*16+.01,'a sound note in '+where);assert(allowed.has(n.pitch%12),'in key: '+where)}
  if(role==='bass')assert(pat.notes.every(n=>n.pitch<=62),'bass stays low: '+where);
  if(role==='melody'){
   const v=pat.notes,iv=v.slice(1).map((n,k)=>n.pitch-v[k].pitch);
   for(const[k,x]of iv.entries()){moves++;if(Math.abs(x)<=4)steps++;assert(Math.abs(x)<=12,'no leap past an octave: '+where);if(Math.abs(x)>=5&&iv[k+1]!==undefined){leaps++;if(x*iv[k+1]<=0)turned++}}
   if(index===p.sections.length-1&&!p.loop)assert.equal(((v.at(-1).pitch-p.key)%12+12)%12%12===0||Math.abs(C.degree(2,p.key,p.scale,4)-v.at(-1).pitch)%12===0,true,'comes home: '+where);
  }
  if(role==='harmony'){const at=[];for(const n of pat.notes)if(n.step%16===0)(at[n.step/16]??=[]).push(n.pitch);for(let b=1;b<at.length;b++)if(at[b]&&at[b-1]&&at[b].length===at[b-1].length&&at[b].length>2){const x=[...at[b-1]].sort((a,b)=>a-b),y=[...at[b]].sort((a,b)=>a-b);chordChanges++;chordMoves+=x.reduce((a,v,k)=>a+Math.abs(v-y[k]),0)/x.length}}
 }
}
assert(steps/moves>.75,'mostly small moves '+steps/moves);assert(turned/leaps>.6,'leaps turn round '+turned/leaps);assert(chordMoves/chordChanges<3.2,'chords move closely '+chordMoves/chordChanges);
// Locked parts and older songs stay as they are.
const old=C.generate({mood:'cosy',seed:'keep'});assert.equal(old.songRecipe,undefined);
const p=G.song({mood:'journey',seed:'lock',approach:'written'});p.tracks[0].locked=true;const kept=JSON.stringify(p.tracks[0].patterns),next=C.generate({},p);
assert.equal(JSON.stringify(next.tracks[0].patterns),kept,'a locked melody is kept');
const a=G.song({mood:'journey',seed:'again',approach:'written'}),b2=C.generate({},a);assert.notEqual(JSON.stringify(a.tracks[0].patterns),JSON.stringify(b2.tracks[0].patterns),'asking again writes a new tune');
console.log(JSON.stringify({ok:true,songs,smallMoves:+(steps/moves).toFixed(2),leapsTurned:+(turned/leaps).toFixed(2),chordMove:+(chordMoves/chordChanges).toFixed(2)}));
