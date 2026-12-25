// The sound maker: ingredients, starting points, inventing, takes, and earlier sounds staying as they were.
// Give an earlier index.html as the first argument to compare custom sounds saved before materials existed.
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright'),assert=require('node:assert/strict'),path=require('path'),url=require('url');
(async()=>{const b=await chromium.launch({channel:'msedge',args:['--autoplay-policy=no-user-gesture-required']}),errors=[];
const open=async file=>{const p=await b.newPage({viewport:{width:1500,height:950}});p.on('pageerror',e=>errors.push(e.message));p.on('dialog',d=>d.accept());await p.goto(url.pathToFileURL(path.resolve(file)).href);await p.waitForFunction(()=>window.appReady);return p};
const p=await open(path.join(__dirname,'..','..','index.html'));
const made=await p.evaluate(async()=>{const bad=[];for(const x of SoundStarters.all){const s=x.recipe(),r=await A.renderSound(s,22050),m=A.metrics(r);if(!(m.rms>.004&&m.peak<=1))bad.push(x.name+' '+m.rms)}return{n:SoundStarters.all.length,bad}});assert.ok(made.n>=38);assert.deepEqual(made.bad,[]);
const invented=await p.evaluate(()=>{let n=0;for(const f of Object.keys(SoundIngredients.families))for(let i=0;i<40;i++){const a=CustomSound.generate('s'+i,f);if(JSON.stringify(a)!==JSON.stringify(CustomSound.generate('s'+i,f)))throw Error('A seed changed its sound: '+f);n++}return n});assert.ok(invented>=500);
// Build one by hand through the page.
await p.evaluate(()=>showView('sounds'));await p.click('#createCustomSound');await p.click('.custom-empty [data-pick=struck]');assert.equal(await p.evaluate(()=>soundRecipe.ingredients.length),1);
for(const kind of ['voice','liquid']){await p.click('#pickIngredient');await p.click('#dialog [data-pick='+kind+']');}
assert.deepEqual(await p.evaluate(()=>soundRecipe.ingredients.map(x=>x.kind)),['struck','voice','liquid']);
await p.selectOption('[data-matter=style]','splash');await p.click('[data-shape="volumeCurve.swell"]');await p.evaluate(()=>{for(const d of document.querySelectorAll('[data-fold]'))d.open=true});await p.waitForTimeout(100);
await p.check('[data-extra-on=repeat]',{force:true});await p.check('[data-extra-on=echo]',{force:true});await p.check('#ingredientSweep',{force:true});
const l=await p.evaluate(()=>soundRecipe.ingredients[2]);assert.equal(l.matter.style,'splash');assert.equal(l.volumeCurve[1].y,1);assert.equal(l.repeat.count,4);assert.ok(l.echo&&l.toneCurve);assert.equal(await p.locator('.curve-editor').count(),2);
// The controls on the desk keep working after it has been drawn many times.
const [chooser]=await Promise.all([p.waitForEvent('filechooser',{timeout:3000}),p.click('#addRecording')]);assert.ok(chooser);
await p.evaluate(()=>C.validate(C.clone(project)));await p.keyboard.press('Control+z');assert.equal(await p.evaluate(()=>!!soundRecipe.ingredients[2].toneCurve),false);
// Takes differ, keep their length, and the first is the sound itself.
const takes=await p.evaluate(async()=>{const s=SoundStarters.all.find(x=>x.name==='Walk in the snow').recipe(),out=[];for(let i=0;i<3;i++){const b=await A.renderSound(CustomSound.vary(s,i),22050);out.push([b.length,[...b.getChannelData(0).slice(4000,4040)].map(v=>v.toFixed(4)).join()])}return out});assert.equal(new Set(takes.map(t=>t[1])).size,3);assert.equal(new Set(takes.map(t=>t[0])).size,1);
// A sound becomes an instrument: found in tune, saved with the music, and heard in the mix.
await p.evaluate(()=>{showView('sounds');soundChange(()=>{soundRecipe=SoundStarters.all.find(x=>x.name==='Glasses clink').recipe()})});await p.click('#soundPlayable');await p.click('[data-own-key="4"]');await p.click('#ownNew');
const own=await p.evaluate(async()=>{const q=C.validate(JSON.parse(JSON.stringify(project))),t=q.tracks.at(-1);q.tracks=[t];const s=SoundRefiner.sectionPreview?SoundRefiner.sectionPreview(q):q;return{instrument:t.instrument,notes:Object.values(t.patterns)[0].notes.length,rms:A.metrics(await A.render(s)).rms,shown:!!document.getElementById('ownPartTune')}});assert.equal(own.instrument,'own');assert.ok(own.notes&&own.rms>.003&&own.shown,JSON.stringify(own));
if(process.argv[2]){const old=await open(process.argv[2]),run=async()=>{const out=[];for(const s of [...CustomSound.studies(),...['signal','impact','air','rise','mechanism','shimmer','pulse','ambience'].map(f=>CustomSound.generate('same',f))]){const b=await A.renderSound(s,22050);out.push([...b.getChannelData(0),...b.getChannelData(1)]);}return out};const now=await p.evaluate(run),then=await old.evaluate(run);now.forEach((x,i)=>{assert.equal(x.length,then[i].length);let far=0;x.forEach((v,k)=>{far=Math.max(far,Math.abs(v-then[i][k]))});assert.ok(far<1e-4,'sound '+i+' moved by '+far)});console.log('earlier custom sounds are unchanged');}
assert.deepEqual(errors,[]);await b.close();console.log('sound maker ok');})().catch(e=>{console.error(e);process.exit(1)});
