// Shared helpers. Needs Playwright with Chromium: npm install --no-save playwright
const fs=require('node:fs'),path=require('node:path');
const {chromium}=require('playwright');
const root=path.resolve(__dirname,'..');
const SCREENS={
  desktop:{viewport:{width:1280,height:720}},
  phone:{viewport:{width:390,height:844},hasTouch:true,isMobile:true}
};
const build=()=>fs.readFileSync(process.env.GAME_HTML||path.join(root,'dist/Petlya.html'),'utf8');
const launch=()=>chromium.launch({args:['--enable-unsafe-swiftshader']});
// The page is embedded the way Arena embeds it: a sandbox without forms,
// storage, popups or navigation of the parent, and without a network.
async function embed(context,html,issues=[]){
  const page=await context.newPage();
  page.on('pageerror',e=>issues.push('error: '+e.message));
  page.on('console',m=>{if(m.type()==='error')issues.push('console: '+m.text())});
  page.on('dialog',d=>{issues.push('dialog');d.dismiss()});
  page.on('request',r=>{if(!/^(data|blob|about):/.test(r.url()))issues.push('request: '+r.url())});
  await page.setContent('<meta name="viewport" content="width=device-width,initial-scale=1"><body style="margin:0"><iframe sandbox="allow-scripts allow-pointer-lock" style="border:0;display:block;width:100vw;height:100vh"></iframe>');
  const [frame]=await Promise.all([
    page.waitForEvent('framenavigated',{predicate:f=>f.url()==='about:srcdoc'}),
    page.locator('iframe').evaluate((f,content)=>{f.srcdoc=content},html)
  ]);
  await frame.waitForLoadState();
  return {page,frame,issues};
}
const ready=(target,timeout=150000)=>target.waitForFunction(()=>window.__dbg?.cam,null,{timeout,polling:200});
// Presses the centre of an element with a real mouse or finger.
async function press(page,target,selector,touch){
  const point=await target.evaluate(s=>{
    const e=document.querySelector(s);let r=e.getBoundingClientRect();
    if(r.bottom>innerHeight||r.top<0){e.scrollIntoView({block:'center'});r=e.getBoundingClientRect()}
    return [r.x+r.width/2,r.y+r.height/2];
  },selector);
  await (touch?page.touchscreen.tap(...point):page.mouse.click(...point));
}
// Local imitation of IU storage for tests. It is not the IU server.
const imitateIU=(html,records,id='test')=>html.replace('<head>',()=>`<head><script>
globalThis.IUArena=(()=>{
  const data=new Map(${JSON.stringify(Object.entries(records)).replace(/</g,'\\u003c')}),on={};let rev=0;
  globalThis.__records=()=>Object.fromEntries(data);
  return {gameId:'neva',playerId:${JSON.stringify(id)},on:(k,f)=>{(on[k]??=[]).push(f)},
    storage:{getItem:k=>data.has(k)?data.get(k):null,
      setItem(k,v){if(typeof v!=='string')throw new TypeError('string expected');
        data.set(k,v);rev++;setTimeout(()=>(on.saved||[]).forEach(f=>f({rev})),20)}}};
})();</script>`);
module.exports={SCREENS,build,launch,embed,ready,press,imitateIU,root};
