// SPDX-License-Identifier: MIT
const test=require('node:test'),assert=require('node:assert/strict'),P=require('../Web/part-effects.js');
const tone=(rate,seconds,level,f=997)=>[0,1].map(()=>Float32Array.from({length:rate*seconds},(_,i)=>level*Math.sin(2*Math.PI*f*i/rate)));
test('Loudness matches the standard reference tone',()=>{for(const rate of [44100,48000])assert.ok(Math.abs(P.loudness(tone(rate,5,10**(-23/20)),rate)+23)<.1)});
test('Silence has no loudness and is left alone',()=>{const d=tone(44100,1,0);assert.equal(P.finish(d,44100,-14),-Infinity);assert.ok(d[0].every(v=>v===0))});
test('A finish reaches its target without passing the ceiling',()=>{const d=tone(44100,4,.05);for(const c of d)for(let i=0;i<c.length;i+=22050)for(let k=0;k<200;k++)c[i+k]+=.7*Math.exp(-k/40);const got=P.finish(d,44100,-14);assert.ok(Math.abs(got+14)<.6,String(got));assert.ok(Math.max(...d.map(c=>c.reduce((m,v)=>Math.max(m,Math.abs(v)),0)))<=.8911)});
test('Effects are checked and empty ones are dropped',()=>{assert.deepEqual(P.validate({drive:0,echo:.5}),{echo:.5,echoTime:'dotted'});for(const bad of [null,[],{drive:2},{pump:NaN},{echo:1,echoTime:'constructor'}])assert.throws(()=>P.validate(bad));assert.equal(P.on({echoTime:'beat'}),false)});
