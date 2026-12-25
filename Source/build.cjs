// SPDX-License-Identifier: MIT
// Joins Source/Web into the single offline page used by the browser and Windows editions.
const fs=require('fs'),path=require('path'),vm=require('vm');
const root=path.resolve(__dirname,'..'),web=path.join(__dirname,'Web');
const read=file=>fs.readFileSync(path.join(web,file),'utf8').replace(/\r\n/g,'\n'),inline=code=>code.replace(/<\/script/gi,'<\\/script');
const parts={
 LOOK_STYLE:'look.css',
 SOUND_STYLE:'sound.css',
 LOOK:'look.js',
 COMPOSER:'composer.js',
 SOUND_MATTER:'sound-matter.js',
 CUSTOM_SOUND:'custom-sound.js',
 TUNE_WRITER:'tune-writer.js',
 GENERATION_BANK:'generation-bank.js',
 VOICE_KIT:'voice-kit.js',
 DRUM_KITS:'drum-kits.js',
 CRAFTED_VOICES:'crafted-voices.js',
 PART_EFFECTS:'part-effects.js',
 PART_RIDES:'part-rides.js',
 AUDIO:'audio.js',
 FILES:'files.js',
 APP:'app.js',
 SUITE_ROUND:'suite-round.js',
 SCORE_WORKSHOP:'score-workshop.js',
 SFX_WORKSHOP:'sfx-workshop.js',
 SOUND_STARTERS:'sound-starters.js',
 SOUND_STAGE:'sound-stage.js',
 SUITE_BRIDGE:'suite-bridge.js',
 MUSICAL_TIMING:'musical-timing.js',
 SUITE_ADAPTER:'suite-adapter.js',
 PART_COORDINATION:'part-coordination.js',
 REFRESHER:'sound-refresher.js',
 INGREDIENT_FAMILIES:'ingredient-families.js',
 SOUND_EDITING:'sound-editing.js',
 MUSICAL_FIT:'musical-fit.js',
 SOUND_DIRECTIONS:'sound-directions.js',
 RHYTHM_DIRECTIONS:'rhythm-directions.js',
 OWN_VOICE:'own-voice.js',
 RHYTHM_UI:'rhythm-ui.js',
 SOUND_EXAMPLES:'sound-examples.js',
 PLAY_IN:'play-in.js',
 ARRANGING:'arranging.js',
 SONG_LINES:'song-lines.js',
 SHELL:'shell.js'
};
let html=read('index.html');
for(const [slot,file]of Object.entries(parts)){
 const mark='/*'+slot+'*/';if(html.split(mark).length!==2)throw Error('The page needs exactly one '+mark);
 let code=read(file);
 if(file.endsWith('.js')){new vm.Script(code);code=inline(code)}
 if(file==='look.css')code=code.replace(/url\((fonts\/[^)]+)\)/g,(_,f)=>'url(data:font/'+path.extname(f).slice(1)+';base64,'+fs.readFileSync(path.join(web,f)).toString('base64')+')');
 html=html.replace(mark,()=>code);
}
const end=html.lastIndexOf('</body>');
html=html.slice(0,end)+'<script>'+inline(fs.readFileSync(path.join(__dirname,'project-preview.js'),'utf8').replace(/\r\n/g,'\n'))+'</script>'+html.slice(end);
html=html.replace(/[ \t]+$/gm,'');
for(const name of ['index.html','Jago-Music-SFX-Studio.html'])fs.writeFileSync(path.join(root,name),html);
console.log('Sound offline edition built.');
