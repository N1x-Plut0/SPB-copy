// The author's site next to the Arena build, scene by scene on two live pages.
//   node tests/parity.cjs PATH_TO_ORIGINAL [desktop|phone] [menu|city|places|finale]
// PATH_TO_ORIGINAL is a clean checkout of N1x-Plut0/SPB. Set SHOTS=folder for paired pictures.
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path');
const {SCREENS,build,launch,embed,ready,press,imitateIU}=require('./browser.cjs');
const shots=process.env.SHOTS;

// The comparison from the IU guide, unchanged.
async function checkParity(original, arena) {
  async function inspect(page) {
    const controls = await page.evaluate(() => Array.from(
      document.querySelectorAll('button,select,[role="button"]')
    ).filter(e => e.checkVisibility({visibilityProperty:true,opacityProperty:true}))
      .map(e => (e.id || e.getAttribute('aria-label') || e.innerText.trim()) +
        (e.options ? '/' + e.options.length : '') + (e.disabled ? '/disabled' : '')));
    // Observe live contexts without calling getContext() or changing the game.
    const cdp = await page.context().newCDPSession(page);
    const gl = [];
    try {
      for (const type of ['WebGLRenderingContext','WebGL2RenderingContext']) {
        const {result} = await cdp.send('Runtime.evaluate',{expression:'window.'+type+'?.prototype'});
        if (!result.objectId) continue;
        const {objects} = await cdp.send('Runtime.queryObjects',{prototypeObjectId:result.objectId});
        const list = await cdp.send('Runtime.callFunctionOn',{
          objectId:objects.objectId,returnByValue:true,
          functionDeclaration:'function(){return this.filter(g => !g.isContextLost() && g.canvas?.isConnected && g.canvas.checkVisibility({visibilityProperty:true,opacityProperty:true})).map(g => g.canvas.id || "canvas")}'
        });
        if (list.exceptionDetails) throw Error('Cannot inspect WebGL');
        gl.push(...list.result.value.map(id => type + '/' + id));
      }
    } finally { await cdp.detach(); }
    return [...gl,...controls];
  }
  const expected = await inspect(original), actual = await inspect(arena);
  if (!expected.length) throw Error('Add checks for this scene');
  const missing = expected.filter(key => {
    const i = actual.indexOf(key);
    if (i < 0) return true;
    actual.splice(i,1);
    return false;
  });
  if (missing.length) throw Error('Compare with original: ' + missing.join(', '));
  return {expected, extra: actual};
}

const TYPES={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.json':'application/json'};
const serve=(folder,page)=>new Promise(done=>{
  const server=http.createServer((request,answer)=>{
    const file=decodeURIComponent(request.url.split('?')[0]);
    if(page&&file==='/')return answer.writeHead(200,{'content-type':'text/html'}).end(page());
    fs.readFile(path.join(folder,file==='/'?'index.html':file),(error,data)=>
      error?answer.writeHead(404).end():answer.writeHead(200,{'content-type':TYPES[path.extname(file)]||(file==='/'?'text/html':'application/octet-stream')}).end(data));
  }).listen(0,()=>done(server));
});
const wait=(page,test,arg)=>page.waitForFunction(test,arg,{timeout:150000,polling:200});
const shown=(page,id)=>wait(page,s=>document.querySelector(s)?.checkVisibility(),id);
// The original's E button on a phone also presses whatever appears under the finger,
// so scenes are opened with the E key on both pages. tests/arena.cjs taps the real button.
const RELICS=[0,1,2,3,4,5,6];

(async()=>{
  const [folder,...options]=process.argv.slice(2);
  assert.ok(folder&&fs.existsSync(path.join(folder,'index.html')),'Give the path to the original');
  const sizes=Object.keys(SCREENS).filter(s=>!options.some(o=>SCREENS[o])||options.includes(s));
  const all=['menu','city','places','finale'],groups=all.filter(g=>!options.some(o=>all.includes(o))||options.includes(g));
  const browser=await launch();
  const source=await serve(folder);
  for(const size of sizes)for(const group of groups){
    const touch=size==='phone',issues=[],started=Date.now();
    // Both pages get the same saved game. The Arena page reads it through IU storage.
    async function pair(save){
      const settings=JSON.stringify({tips:false,sound:false,q:'high'}),record=save&&JSON.stringify(save);
      const a=await browser.newContext({...SCREENS[size],locale:'ru-RU'}),b=await browser.newContext({...SCREENS[size],locale:'ru-RU'});
      await a.addInitScript(([save,settings])=>{
        localStorage.setItem('petlya3d-settings',settings);localStorage.setItem('neva-language','ru');
        if(save)localStorage.setItem('petlya3d-save-v3',save);
      },[record,settings]);
      const arenaServer=await serve(folder,()=>imitateIU(build(),{'settings.v1':settings,'language.v1':'ru',...(save?{'progress.v1':record}:{})}));
      const pages=[];
      for(const [context,server,hash] of [[a,source,'#ru'],[b,arenaServer,'']]){
        const page=await context.newPage();pages.push(page);
        page.on('pageerror',e=>issues.push(e.message));
        await page.goto('http://localhost:'+server.address().port+'/'+hash);
        await ready(page);await page.waitForTimeout(1500);
      }
      const both=async action=>{for(const page of pages)await action(page)};
      return {pages,both,
        press:id=>both(page=>press(page,page,id,touch)),
        key:k=>both(page=>page.keyboard.press(k)),
        shown:id=>both(page=>shown(page,id)),
        async compare(name){
          await both(page=>page.waitForTimeout(1200));
          const {expected,extra}=await checkParity(...pages);
          if(shots)for(const [i,page] of pages.entries())
            await page.screenshot({path:path.join(shots,`pair-${size}-${group}-${name}-${i?'arena':'original'}.jpg`),type:'jpeg',quality:75,timeout:90000});
          console.log(' ',size,name+':',expected.length,'equal'+(extra.length?', only in Arena: '+extra.join(', '):''));
        },
        async close(){await a.close();await b.close();arenaServer.close()}};
    }
    const game=change=>({hero:'artem',day:1,t:700,san:90,damp:10,stam:100,coins:5,arts:{},items:{pyshka:1,key:1},f:{},seen:{},lore:[],
      lamps:[0,0,0,0,0,0],relics:RELICS,wx:'clear',wxT:9e8,px:2584,py:1745,...change});
    if(group==='menu'){
      const p=await pair();await p.compare('title');
      await p.press('#bNew');await p.shown('#heroGo');await p.compare('heroes');
      await p.press('#heroGo');await p.shown('#dch button');await p.compare('hotel-talk');
      await p.press('#dch button:nth-of-type(1)');await p.compare('hotel');
      await p.close();
    }
    if(group==='city'){
      const p=await pair(game());await p.press('#bCont');
      await p.both(page=>wait(page,()=>document.querySelector('#title').hidden));await p.compare('street');
      if(touch){
        await p.press('#bMap');await p.shown('#mapov');await p.compare('map');await p.press('#closeMap');
        await p.press('#bJour');await p.shown('#jourov');await p.compare('journal');await p.press('#bJc');
        await p.press('#bMenu');await p.shown('#pCont');await p.compare('pause');await p.press('#pCont');
        await p.press('#tView');await p.compare('first-person');
      }else{
        await p.key('m');await p.shown('#mapov');await p.compare('map');await p.key('Escape');
        await p.key('j');await p.shown('#jourov');await p.compare('journal');await p.key('Escape');await p.both(page=>page.waitForTimeout(500));
        await p.key('Escape');await p.shown('#pCont');await p.compare('pause');await p.key('Escape');await p.both(page=>page.waitForTimeout(500));
        await p.key('v');await p.compare('first-person');
        await p.key('u');await p.compare('no-hud');
      }
      await p.close();
    }
    if(group==='places'){
      // A metro station, a tram stop, the cathedral and the bookshop.
      for(const [name,x,y,steps] of [['metro',2684,1771,0],['tram',801.3,2477,1],['isaak',1352,1614.5,0],['singer',1848,1553.1,0]]){
        const p=await pair(game({px:x,py:y,seen:{'m_Площадь Восстания':1,'m_Маяковская':1}}));await p.press('#bCont');
        await p.both(page=>wait(page,()=>document.querySelector('#prompt').checkVisibility()));
        await p.key('e');
        if(steps){await p.shown('#dch button');await p.compare(name+'-menu');await p.press('#dch button:nth-of-type(1)')}
        await p.both(page=>wait(page,()=>document.querySelector('#app').classList.contains('underground')));await p.compare(name);
        await p.close();
      }
    }
    if(group==='finale'){
      const arts=Object.fromEntries(['nose','coat','card','feather','eye','bird','ship'].map(k=>[k,1]));
      const at=await (async()=>{const p=await pair(game());const at=await p.pages[0].evaluate(()=>{const n=__dbg.NPC.find(n=>n.id==='gun');return [n.x,n.y]});await p.close();return at})();
      const p=await pair(game({t:715,arts,px:at[0],py:at[1]}));await p.press('#bCont');
      await p.both(page=>wait(page,()=>document.querySelector('#prompt').checkVisibility()));
      await p.key('e');
      await p.shown('#dch button:nth-of-type(2)');await p.compare('cannon');
      await p.press('#dch button:nth-of-type(2)');await p.shown('#skipFilm');await p.compare('film');
      await p.press('#skipFilm');await p.shown('#bAgain');await p.compare('ending');
      await p.close();
    }
    assert.deepEqual(issues,[]);
    console.log('Parity',size,group,'passed in',Math.round((Date.now()-started)/1000)+' s');
  }
  source.close();await browser.close();
})().catch(error=>{console.error(error);process.exit(1)});
