const test=require('node:test'),assert=require('node:assert/strict'),M=require('../Web/sound-matter.js');
const level=d=>{let p=0,s=0;for(const v of d){p=Math.max(p,Math.abs(v));s+=v*v}return{p,rms:Math.sqrt(s/d.length)}};
for(const [kind,k]of Object.entries(M.kinds)){
 const choices=Object.entries(k.set).filter(([,s])=>Array.isArray(s[1])),main=choices[0];
 for(const [option]of main?main[1][1]:[['']]){if(option==='recording')continue;
  for(const edge of ['start','low','high'])test([kind,option,edge].join(' '),()=>{const m=M.defaults(kind);if(main)m[main[0]]=option;for(const [key,s]of Object.entries(k.set))if(!Array.isArray(s[1])&&edge!=='start')m[key]=edge==='low'?s[1]:s[2];M.validate(kind,m);
   const begin=performance.now(),a=M.make(kind,m,{length:2,seed:'x'}),took=performance.now()-begin,l=level(a);assert.ok(l.p>.02&&l.p<=.921,'peak '+l.p);assert.ok(l.rms>.0004,'rms '+l.rms);assert.ok(took<2500,took+' ms');assert.deepEqual(a.slice(0,2000),M.make(kind,m,{length:2,seed:'x'}).slice(0,2000));});}}
test('a recording can be turned into grains',()=>{const data=Float32Array.from({length:22050},(_,i)=>Math.sin(i*.1)),m={...M.defaults('cloud'),source:'recording'};assert.ok(level(M.make('cloud',m,{recording:{data,rate:22050}})).p>.1);});
test('wrong settings are refused',()=>{assert.throws(()=>M.validate('struck',{...M.defaults('struck'),ring:4}));assert.throws(()=>M.validate('struck',{...M.defaults('struck'),material:'jelly'}));});
