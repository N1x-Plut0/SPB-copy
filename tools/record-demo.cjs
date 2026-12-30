// Records the trailer scenes of demo.js on your own computer. Not part of the game.
//   npm install --no-save playwright && npx playwright install chromium
//   node tools/build.cjs && node tools/record-demo.cjs
// Pictures go to dist/demo. With ffmpeg installed it also makes dist/demo.mp4 without sound.
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');
const {SCREENS,build,launch,embed}=require('../tests/browser.cjs');
(async()=>{
  const folder=path.join(__dirname,'../dist/demo');
  fs.rmSync(folder,{recursive:true,force:true});fs.mkdirSync(folder,{recursive:true});
  const browser=await launch(),context=await browser.newContext({...SCREENS.desktop,locale:'ru-RU'});
  const {frame}=await embed(context,build().replace('<head>','<head><script>globalThis.IUArenaRecording=true</script>'));
  await frame.waitForFunction(()=>globalThis.IUArenaDemo);
  const {bpm,scenes}=await frame.evaluate(()=>({bpm:IUArenaDemo.bpm,scenes:IUArenaDemo.scenes}));
  let beats=0,first=0;
  for(const [index,scene] of scenes.entries()){
    beats+=scene.beats;
    const end=Math.round(beats*1800/bpm);
    for(let i=0;i<end-first;i++){
      const picture=await frame.evaluate(async([s,i,n])=>(await IUArenaDemo.draw(s,i,n)).toDataURL('image/jpeg',.95),[index,i,end-first]);
      fs.writeFileSync(path.join(folder,String(first+i).padStart(4,'0')+'.jpg'),Buffer.from(picture.split(',')[1],'base64'));
    }
    first=end;console.log(scene.tag,'ready');
  }
  await browser.close();
  const made=spawnSync('ffmpeg',['-y','-framerate','30','-i',path.join(folder,'%04d.jpg'),'-c:v','libx264','-pix_fmt','yuv420p','-crf','18',path.join(folder,'../demo.mp4')]);
  console.log(made.status===0?'dist/demo.mp4 is ready':'Pictures are in dist/demo. Install ffmpeg to join them.');
})();
