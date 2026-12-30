// The trailer scenes: two equal runs, opaque 1280x720 pictures, no saved data.
//   node tools/build.cjs && node tests/demo.cjs [--every 15] [scene numbers]
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {SCREENS,build,launch,embed,ready,imitateIU}=require('./browser.cjs');
const EFFECTS='engine pass boost switch ring jump hit finish skid lift block bridge blade'.split(' ');
const flag=process.argv.indexOf('--every'),every=flag>0?+process.argv[flag+1]:15;
const wanted=process.argv.slice(2).filter((v,i,a)=>/^\d$/.test(v)&&a[i-1]!=='--every').map(Number);
const shots=process.env.SHOTS;
(async()=>{
  const browser=await launch(),context=await browser.newContext({...SCREENS.desktop,offline:true,locale:'ru-RU'});
  // The storage throws on every access: the trailer may not touch it.
  const html=imitateIU(build(),{}).replace('<head>',()=>`<head><script>globalThis.IUArenaRecording=true;globalThis.__used=[];
    for(const name of ['getItem','setItem','removeItem'])Storage.prototype[name]=()=>{__used.push(name);throw Error('storage')}</script>`);
  const {frame,issues}=await embed(context,html);
  const wait=Date.now();
  await frame.waitForFunction(()=>globalThis.IUArenaDemo,null,{timeout:5000});
  assert.ok(Date.now()-wait<5000);
  const demo=await frame.evaluate(()=>({bpm:IUArenaDemo.bpm,music:IUArenaDemo.music,scenes:IUArenaDemo.scenes}));
  assert.ok(Number.isInteger(demo.bpm)&&demo.bpm>=96&&demo.bpm<=182);assert.ok(demo.music);
  assert.ok(demo.scenes.length>=5&&demo.scenes.length<=32);
  let sum=0,act=0;const cuts=[0];
  for(const s of demo.scenes){
    assert.match(s.tag,/^[a-z0-9-]{1,28}$/);assert.ok(s.action);
    assert.ok(s.act===act||s.act===act+1);act=s.act;
    assert.ok(Number.isInteger(s.beats)&&s.beats>=1&&s.beats<=24);assert.ok(s.cues.length<=15);
    for(const [beat,effect] of s.cues)assert.ok(Number.isInteger(beat)&&beat>=0&&beat<s.beats&&EFFECTS.includes(effect));
    sum+=s.beats;cuts.push(Math.round(sum*1800/demo.bpm));
  }
  assert.equal(demo.scenes[0].act,0);assert.equal(act,3);
  assert.ok(cuts.at(-1)>=25*30&&cuts.at(-1)<=30*30,cuts.at(-1)/30+' s');
  for(const i of wanted.length?wanted:demo.scenes.keys()){
    const count=cuts[i+1]-cuts[i],runs=[];
    for(let run=0;run<2;run++)runs.push(await frame.evaluate(async([i,count,every,keep])=>{
      const out=[];
      for(let f=0;f<count;f+=1){
        // Every frame is requested in order; a sample of them is compared.
        const canvas=await IUArenaDemo.draw(i,f,count);
        if(f%every&&f!==count-1)continue;
        if(!(canvas instanceof HTMLCanvasElement)||canvas.width!==1280||canvas.height!==720)throw Error('canvas');
        const data=canvas.getContext('2d').getImageData(0,0,1280,720).data;
        let a=0x811c9dc5,clear=0,light=0;
        for(let p=0;p<data.length;p+=4){
          a=Math.imul(a^data[p]^data[p+1]<<8^data[p+2]<<16,0x01000193);
          if(data[p+3]!==255)clear++;light+=data[p+1];
        }
        out.push({f,a,clear,light:light/(1280*720),jpg:keep?canvas.toDataURL('image/jpeg',.8):''});
      }
      return out;
    },[i,count,every,!!shots&&run===0]));
    runs[0].forEach((a,k)=>{
      const b=runs[1][k];
      assert.equal(a.a,b.a,demo.scenes[i].tag+' differs at frame '+a.f);
      assert.equal(a.clear,0,'Transparent picture');assert.ok(a.light>8,demo.scenes[i].tag+' is black at '+a.f);
      if(shots)fs.writeFileSync(path.join(shots,`demo${i}_${String(a.f).padStart(3,'0')}.jpg`),Buffer.from(a.jpg.split(',')[1],'base64'));
    });
    assert.notEqual(runs[0][0].a,runs[0].at(-1).a,'Nothing moves in '+demo.scenes[i].tag);
    console.log('Scene',i,demo.scenes[i].tag,count,'frames, two equal runs');
  }
  assert.deepEqual(await frame.evaluate(()=>[__used,Object.keys(__records())]),[[],[]],'The trailer touches no storage');
  assert.deepEqual(issues,[]);
  await context.close();await browser.close();
  console.log('Trailer checks passed,',cuts.at(-1)/30,'s');
})().catch(error=>{console.error(error);process.exit(1)});
