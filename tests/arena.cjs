// The one-file build inside an Arena-like sandbox, on a computer and a phone.
//   node tools/build.cjs && node tests/arena.cjs [launch|episode|finale|storage|language] [desktop|phone]
// IU storage is imitated locally. The real IU server is not involved.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {SCREENS,build,launch,embed,ready,press,imitateIU,root}=require('./browser.cjs');
const shots=process.env.SHOTS;

// The launch check from the IU guide, unchanged.
async function checkLaunch(browser, html, touch) {
  const viewport = touch ? {width:390,height:844} : {width:1280,height:720}
  const ctx = await browser.newContext({viewport, hasTouch:touch, isMobile:touch, offline:true, serviceWorkers:'block'})
  try {
    const page = await ctx.newPage(), issues = []
    page.setDefaultTimeout(5000)
    page.on('pageerror', e => issues.push(e.name))
    page.on('dialog', d => { issues.push('dialog'); d.dismiss().catch(()=>{}) })
    await ctx.route('**/*', route => { issues.push('external'); return route.abort() })
    await page.setContent('<meta name="viewport" content="width=device-width, initial-scale=1"><body style="margin:0"><iframe sandbox="allow-scripts allow-pointer-lock" style="border:0;width:100vw;height:100vh"></iframe>')
    const [f] = await Promise.all([
      page.waitForEvent('framenavigated', {predicate: frame => frame.url()==='about:srcdoc'}),
      page.locator('iframe').evaluate((f, code) => { f.srcdoc = code }, html)
    ])
    await f.waitForLoadState()
    const state = () => f.evaluate(async () => {
      const value = await globalThis.IUArenaTest.state()
      if (!['string','number','boolean'].includes(typeof value)) throw Error('state')
      return String(value).slice(0,512)
    })
    const before = await state()
    const start = f.locator('[data-iu-start]').first()
    const r = await start.count() ? await start.boundingBox() : null
    const x = r ? r.x+r.width/2 : viewport.width/2
    const y = r ? r.y+r.height/2 : viewport.height/2
    if (touch) await page.touchscreen.tap(x,y)
    else { await page.mouse.click(x,y); await page.keyboard.press('ArrowRight') }
    await page.waitForTimeout(700)
    if (before === await state()) issues.push('input')
    if (await f.evaluate(() => document.documentElement.scrollWidth > innerWidth+5)) issues.push('width')
    if (issues.length) throw Error(viewport.width+' '+issues.join(', '))
  } finally { await ctx.close() }
}

const state=frame=>frame.evaluate(()=>IUArenaTest.state());
const progress=frame=>frame.evaluate(()=>IUArenaTest.progress());
const playing=frame=>frame.evaluate(()=>document.documentElement.dataset.iuPlaying);
const records=frame=>frame.evaluate(()=>__records());
const until=(frame,test,arg)=>frame.waitForFunction(test,arg,{timeout:90000,polling:150});
const inState=async(frame,test)=>{
  for(const end=Date.now()+90000;Date.now()<end;await new Promise(r=>setTimeout(r,150))){
    const now=await state(frame);if(test(now))return now;
  }
  throw Error('State '+await state(frame));
};
const visible=(frame,id)=>until(frame,s=>document.querySelector(s)?.checkVisibility(),id);
const hidden=(frame,id)=>until(frame,s=>!document.querySelector(s)?.checkVisibility(),id);
const choose=(page,frame,n,touch)=>press(page,frame,`#dch button:nth-of-type(${n})`,touch);
const use=(page,frame,touch)=>touch?press(page,frame,'#tAct',true):page.keyboard.press('e');
async function open(browser,size,saved={},id){
  const context=await browser.newContext({...SCREENS[size],offline:true,locale:'ru-RU'});
  const run=await embed(context,imitateIU(build(),{'language.v1':'ru',...saved},id));
  await ready(run.frame);
  return {...run,context,touch:size==='phone',
    shot:name=>shots&&run.page.screenshot({path:path.join(shots,name+'-'+size+'.jpg'),type:'jpeg',quality:75,timeout:60000})};
}
async function begin({page,frame,touch}){
  await press(page,frame,'#bNew',touch);await visible(frame,'#heroGo');
  await press(page,frame,'#heroGo',touch);await visible(frame,'#dch button');
}
// A saved game of the usual format near a chosen person.
async function savedNear(run,person,change){
  return JSON.stringify(await run.frame.evaluate(([person,change])=>{
    const s=JSON.parse(__records()['progress.v1']),n=__dbg.NPC.find(n=>n.id===person);
    delete s.f.opening;
    return {...s,px:n.x,py:n.y,wx:'clear',wxT:9e8,...change};
  },[person,change]));
}

const checks={
  async launch(browser,size){await checkLaunch(browser,build(),size==='phone')},

  // Menu, hotel, street, a paid riddle, pause, the prize after a restart.
  async episode(browser,size){
    const run=await open(browser,size),{page,frame,touch,issues}=run;
    assert.equal(await playing(frame),'false');
    const clean=await progress(frame);
    await begin(run);await until(frame,()=>document.documentElement.dataset.iuPlaying==='true');
    assert.match(await state(frame),/^marel.*talk$/);await run.shot('hotel');
    await choose(page,frame,2,touch);await inState(frame,s=>s.startsWith('city'));
    assert.equal(typeof clean,'string');
    const walked=await state(frame);
    if(touch){
      const r=await frame.evaluate(()=>{const r=document.querySelector('#stick').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]});
      const cdp=await run.context.newCDPSession(page);
      const at=(x,y)=>[{x,y,id:1}];
      await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:at(...r)});
      await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:at(r[0],r[1]-45)});
      await inState(frame,s=>s!==walked);
      await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    }else{
      await page.keyboard.down('w');await inState(frame,s=>s!==walked);await page.keyboard.up('w');
    }
    await frame.evaluate(()=>IUArenaTest.save());
    const near=await savedNear(run,'griffin',{coins:2,arts:{}});
    assert.deepEqual(issues,[]);await run.context.close();

    const next=await open(browser,size,{'progress.v1':near});
    await press(next.page,next.frame,'#bCont',touch);
    await inState(next.frame,s=>s.startsWith('city'));
    await until(next.frame,()=>document.querySelector('#prompt').checkVisibility());
    await use(next.page,next.frame,touch);await visible(next.frame,'#dch button');await next.shot('griffins');
    await choose(next.page,next.frame,1,touch);
    await until(next.frame,()=>document.querySelector('#dch button').innerText.includes('Забрать'));
    await choose(next.page,next.frame,1,touch);
    await until(next.frame,()=>/-a1-/.test(IUArenaTest.progress()));
    await until(next.frame,()=>/"feather":1/.test(__records()['progress.v1']));
    for(let i=0;i<4&&(await state(next.frame)).endsWith('talk');i++){
      await choose(next.page,next.frame,1,touch);await next.page.waitForTimeout(400);
    }
    if(touch)await press(next.page,next.frame,'#bMenu',true);else await next.page.keyboard.press('Escape');
    await visible(next.frame,'#pCont');assert.equal(await playing(next.frame),'false');await next.shot('pause');
    await press(next.page,next.frame,'#pCont',touch);
    await until(next.frame,()=>document.documentElement.dataset.iuPlaying==='true');
    // Some artefacts add coins, so the amount is compared, not fixed.
    await next.frame.evaluate(()=>IUArenaTest.save());
    const wealth=async frame=>(await progress(frame)).match(/-a\d+-k\d+-/)[0],earned=await wealth(next.frame);
    const saved=await records(next.frame);
    assert.deepEqual(next.issues,[]);await next.context.close();

    // After a restart the prize stays and cannot be earned twice.
    const again=await open(browser,size,saved);
    assert.equal(await wealth(again.frame),earned);
    await press(again.page,again.frame,'#bCont',touch);
    await until(again.frame,()=>document.querySelector('#prompt').checkVisibility());
    await use(again.page,again.frame,touch);await visible(again.frame,'#dch button');
    assert.equal(await again.frame.locator('#dch button').count(),1);
    assert.equal(await wealth(again.frame),earned);
    assert.deepEqual(again.issues,[]);await again.context.close();
  },

  // Seven mysteries at noon, the film, the ending, back to the city, new game.
  async finale(browser,size){
    const run=await open(browser,size);
    await begin(run);await run.frame.evaluate(()=>IUArenaTest.save());
    const all=Object.fromEntries(['nose','coat','card','feather','eye','bird','ship'].map(k=>[k,1]));
    const near=await savedNear(run,'gun',{t:715,arts:all});await run.context.close();
    const next=await open(browser,size,{'progress.v1':near}),{page,frame,touch,issues}=next;
    assert.match(await progress(frame),/-a7-/,'All seven mysteries are kept');
    await press(page,frame,'#bCont',touch);
    await until(frame,()=>document.querySelector('#prompt').checkVisibility());
    await use(page,frame,touch);await visible(frame,'#dch button:nth-of-type(2)');
    await choose(page,frame,2,touch);await inState(frame,s=>s==='finale');
    assert.equal(await playing(frame),'false');await next.shot('film');
    await press(page,frame,'#skipFilm',touch);await visible(frame,'#bAgain');
    assert.equal(await state(frame),'ending');assert.equal(await playing(frame),'false');await next.shot('ending');
    await press(page,frame,'#bBack',touch);await until(frame,()=>document.documentElement.dataset.iuPlaying==='true');
    assert.deepEqual(issues,[]);const saved=await records(frame);await next.context.close();

    const third=await open(browser,size,saved);
    await begin(third);await until(third.frame,()=>document.documentElement.dataset.iuPlaying==='true');
    assert.match(await progress(third.frame),/-d1-a0-/,'A new game starts clean');
    assert.deepEqual(third.issues,[]);await third.context.close();
  },

  // Two players, a second device, an old tab, broken and old saves.
  async storage(browser,size){
    const first=await open(browser,size,{},'first');
    await begin(first);await choose(first.page,first.frame,2,first.touch);
    await inState(first.frame,s=>s.startsWith('city'));
    assert.equal(await first.frame.evaluate(()=>IUArenaTest.save()),true);
    const mark=await progress(first.frame),saved=await records(first.frame);
    assert.ok(JSON.parse(saved['progress.v1']).rev>0);
    assert.ok(Object.keys(saved).every(key=>['progress.v1','settings.v1','language.v1'].includes(key)),Object.keys(saved).join());
    assert.ok(Buffer.byteLength(JSON.stringify(saved))<512*1024);
    assert.deepEqual(first.issues,[]);await first.context.close();

    const second=await open(browser,size,{},'second');
    assert.equal(await second.frame.evaluate(()=>document.querySelector('#bCont').hidden),true,'The other player sees no save');
    await second.context.close();

    const device=await open(browser,size==='phone'?'desktop':'phone',saved,'first');
    assert.equal(await progress(device.frame),mark);
    await press(device.page,device.frame,'#bCont',device.touch);
    await inState(device.frame,s=>s.startsWith('city'));
    assert.equal(await device.frame.evaluate(()=>IUArenaTest.save()),true);
    const newer=(await records(device.frame))['progress.v1'];await device.context.close();

    // A tab that was opened earlier must not overwrite the newer save.
    const old=await open(browser,size,saved,'first');
    await press(old.page,old.frame,'#bCont',old.touch);
    await inState(old.frame,s=>s.startsWith('city'));
    await old.frame.evaluate(text=>IUArena.storage.setItem('progress.v1',text),newer);
    assert.equal(await old.frame.evaluate(()=>IUArenaTest.save()),false);
    assert.equal((await records(old.frame))['progress.v1'],newer);
    assert.deepEqual(old.issues,[]);await old.context.close();

    const s=JSON.parse(newer);
    for(const [text,kept] of [['{broken',false],['[]',false],[JSON.stringify({...s,coins:-5,san:'x',px:1e9,arts:{fake:1}}),true]]){
      const run=await open(browser,size,{'progress.v1':text});
      assert.equal(await run.frame.evaluate(()=>!document.querySelector('#bCont').hidden),kept);
      if(kept){
        await press(run.page,run.frame,'#bCont',run.touch);await inState(run.frame,s=>s.startsWith('city'));
        assert.match(await progress(run.frame),/-a0-k2-/);
      }
      assert.deepEqual(run.issues,[]);await run.context.close();
    }
  },

  // Four languages in a row in the real pause, then after a restart.
  async language(browser,size){
    const run=await open(browser,size),{page,frame,touch}=run;
    await begin(run);await choose(page,frame,2,touch);await inState(frame,s=>s.startsWith('city'));
    await frame.evaluate(()=>IUArenaTest.save());
    const before=JSON.parse((await records(frame))['progress.v1']),texts=new Set();
    for(const code of ['en','es','ru','ar']){
      await frame.evaluate(code=>IUArenaTest.setLanguage(code),code);
      assert.equal(await state(frame),'pause');
      const seen=await frame.evaluate(()=>({
        lang:document.documentElement.lang,dir:document.documentElement.dir,wide:document.documentElement.scrollWidth-innerWidth,
        labels:[...document.querySelectorAll('[data-iu-i18n]')].filter(e=>e.checkVisibility()).map(e=>e.innerText.trim()),
        page:document.querySelector('#app').innerText,signs:[...document.querySelectorAll('#app *')].filter(e=>e.scrollWidth>e.clientWidth+3&&e.clientWidth&&getComputedStyle(e).overflowX==='visible'&&e.checkVisibility()&&e.matches('button')).map(e=>e.id+':'+e.innerText)
      }));
      assert.equal(seen.lang,code);assert.equal(seen.dir,code==='ar'?'rtl':'ltr');assert.ok(seen.wide<=5,code+' width');
      assert.ok(new Set(seen.labels.join(' ').split(/\s+/)).size>=2);
      if(code!=='ru')assert.doesNotMatch(seen.page.replaceAll('Русский',''),/[а-яё]/i,code);
      assert.doesNotMatch(seen.page,/[\uE000\uE001]/);assert.deepEqual(seen.signs,[],code+' cut labels');
      texts.add(seen.labels.join('|'));await run.shot('pause-'+code);
    }
    assert.equal(texts.size,4);
    const after=JSON.parse((await records(frame))['progress.v1']);
    assert.deepEqual(after,before,'Switching the language changes no save');
    const saved=await records(frame);assert.equal(saved['language.v1'],'ar');
    assert.deepEqual(run.issues,[]);await run.context.close();
    for(const code of ['en','es','ar']){
      const next=await open(browser,size,{...saved,'language.v1':code});
      assert.equal(await next.frame.evaluate(()=>document.documentElement.lang),code);await next.shot('title-'+code);
      await press(next.page,next.frame,'#bCont',touch);await inState(next.frame,s=>s.startsWith('city'));
      await next.page.waitForTimeout(1500);await next.shot('city-'+code);
      if(touch)await press(next.page,next.frame,'#bJour',true);else await next.page.keyboard.press('j');
      await visible(next.frame,'#jourov');await next.shot('journal-'+code);
      assert.doesNotMatch(await next.frame.evaluate(()=>document.querySelector('#app').innerText),/[а-яё\uE000]/i,code);
      assert.deepEqual(next.issues,[]);await next.context.close();
    }
  }
};

(async()=>{
  assert.ok(fs.existsSync(path.join(root,'dist/Petlya.html')),'Run node tools/build.cjs first');
  if(shots)fs.mkdirSync(shots,{recursive:true});
  const wanted=process.argv.slice(2),sizes=Object.keys(SCREENS).filter(s=>!wanted.some(w=>SCREENS[w])||wanted.includes(s));
  const names=Object.keys(checks).filter(n=>!wanted.some(w=>checks[w])||wanted.includes(n));
  const browser=await launch();
  try{
    for(const name of names)for(const size of sizes){
      const started=Date.now();
      await checks[name](browser,size);
      console.log('Arena',name,size,'passed in',Math.round((Date.now()-started)/1000)+' s');
    }
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exit(1)});
