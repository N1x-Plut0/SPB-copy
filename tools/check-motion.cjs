// Run after tools/build.cjs. Exercises the offline game with a stub renderer.
// Usage: node tools/check-motion.cjs [path/to/Petlya.html]
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const game = fs.readFileSync(process.argv[2] || path.join(__dirname,'../dist/Petlya.html'),'utf8');
const scripts = [...game.matchAll(/<script>([\s\S]*?)<\/script>/gi)].map(m=>m[1]);
const THREE = vm.runInNewContext(scripts.shift()+'\n;THREE');
const app = scripts.pop();
const startup = app.indexOf('const fontsReady');
assert.ok(startup>0);
const noop = new Proxy(()=>noop,{get:(_,key)=>{
  if(key==='data')return new Uint8ClampedArray(512*512*4);
  if(key===Symbol.toPrimitive)return ()=>1;
  return key==='length'?0:noop;
}});
const elements = new Map();
function element(){
  const el={hidden:true,clientWidth:1280,clientHeight:720,style:{},classList:noop,
    getContext:()=>noop,dataset:{},children:[],querySelectorAll:()=>[]};
  return new Proxy(el,{get:(o,k)=>k in o?o[k]:noop});
}
global.document=global.window={createElement:element,querySelector(key){
  if(!elements.has(key))elements.set(key,element());
  return elements.get(key);
},addEventListener:noop,querySelectorAll:()=>[]};
global.addEventListener=global.requestAnimationFrame=noop;
global.matchMedia=()=>({matches:false});
global.devicePixelRatio=1;
const memory=new Map(),SAVE='petlya3d-save-v3';
const language=/--(en|es|ar)\b/.exec(process.argv.join(' '))?.[1]||'ru';
memory.set('neva-language',language);
Object.defineProperty(global,'localStorage',{value:{getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)}});
THREE.WebGLRenderer=function(){
  return new Proxy({shadowMap:{},capabilities:{getMaxAnisotropy:()=>4}},
    {get:(o,k)=>k in o?o[k]:noop});
};
// Inject assertions at startup so they use the same lexical scope as the game.
function test(){
  const english=gameLanguage==='en',translated=gameLanguage!=='ru';
  function checkRooms(){
    const rng=new Set();
    for(let t=0;t<150;t++){
     const ids=rollKeepsakes();assert.equal(ids.length,7);assert.equal(new Set(ids).size,7);
     ids.forEach(i=>rng.add(i));
    }
    assert.equal(rng.size,60);
    assert.equal(RELIC_PATHS.length,60);assert.equal(new Set(RELIC_PATHS).size,60);
    const runs=[];
    for(let n=0;n<100;n++){
     const next={};dealRelics(next,runs.at(-1));
     runs.push(next);
     const recent=runs.slice(-8).flatMap(x=>x.relics);
     assert.equal(new Set(recent).size,recent.length);
    }
    const previous=rollKeepsakes(),next=rollKeepsakes(previous);
    assert.ok(next.every(n=>!previous.includes(n)));
    startNew('lev');const firstSet=S.relics.slice(),firstReel=reelNumber(S);
    const firstBar=$('#arts').innerHTML;pick(0);startNew('varya');assert.equal(subway.shop.id,'marel');pick(0);
    assert.ok(S.relics.every(i=>!firstSet.includes(i)));
    assert.notEqual(reelNumber(S),firstReel);
    assert.notEqual(firstBar,$('#arts').innerHTML);
    for(const k of AK){
      assert.ok($('#arts').innerHTML.includes(relicIcon(k)));
      assert.ok(inventory().includes(relic(k)[0]));
    }
    assert.equal(KEEPSAKES.length,60);
    const legacy={...S};delete legacy.relics;localStorage.setItem(SAVE,JSON.stringify(legacy));
    assert.ok(load());const plan=S.relics.join();assert.equal(load(),true);assert.equal(S.relics.join(),plan);
    const cache=new Map();
    function check(){
      const v=subway,id=v.shop.id;
      if(id==='hermitage'){
        assert.ok(v.fits(2.96,1.5),'open gap between columns');
        assert.ok(!v.fits(2.96,0),'column base');
      }
      if(id==='cafe'){
        assert.ok(v.fits(1.85,.42),'space beside chair');
        assert.ok(!v.fits(2.68,.577)&&!v.fits(2.68,1.5),'chair and table');
      }
      if(id==='singer')assert.ok(!v.fits(2.18,-3.85),'rear shelf');
      assert.ok(v.fits(v.x,v.z),id+' initial');
      subwayFrame(.03);
      let q=[[Math.round(v.x*5),Math.round(v.z*5)]],seen=new Set(),found={};
      for(let h=0;h<q.length;h++){
        const [x,z]=q[h],key=x+':'+z;
        if(seen.has(key))continue;
        seen.add(key);
        if(!v.fits(x/5,z/5))continue;
        v.x=x/5;v.z=z/5;shopPrompt(v);
        if(v.action)found[v.action]=[v.x,v.z];
        for(const [a,b] of [[0,1],[1,0],[0,-1],[-1,0]])q.push([x+a,z+b]);
      }
      for(const p of v.spots)assert.ok(found[p.key],id+' unreachable: '+p.key);
      cache.set(id,found);
    }
    function act(k){
      const v=subway;
      [v.x,v.z]=cache.get(v.shop.id)[k];shopPrompt(v);assert.equal(v.action,k);indoorAction();
    }
    function enter(id){
      closeDlg();if(subway)leaveMetro();
      const n=sites[id]||npc(id);
      assert.ok(bodyFits(n.x,n.y),id+' street entrance');
      enterShop(n);assert.equal(subway.shop.id,id);if(!cache.has(id))check();
    }
    check();act('register');assert.ok(dlgOpen);closeDlg();
    for(const id of Object.keys(MARGINS)){
      enter(id);
      const count=S.lore.length,day=S.day;
      act('margin');pick(2);assert.equal(S.f['reader_'+id],undefined);
      act('margin');pick(1);pick(0);assert.equal(S.lore.length,count+1);
      assert.ok(load());assert.equal(S.f['reader_'+id].choice,1);
      act('margin');pick(0);assert.equal(S.lore.length,count+1);
      S.day=day+1;
      act('margin');pick(0);act('margin');pick(0);
      assert.equal(S.lore.length,count+2);S.day=day;
    }
    console.log('Readers: all four desks reachable, letters saved and replies recorded once');
    enter('books');S.san=65;act('pet');pick(0);act('pet');pick(0);assert.equal(S.san,69);
    leaveMetro();
    assert.equal(PTYPES.length,STREET_STORIES.length);
    for(let type=0;type<PTYPES.length;type++){
      const p={type,ph:0};
      if(BYLINES[type]){
        speakToNeighbour(p);
        assert.ok(S.seen['reader_'+BYLINES[type].id+'_met']);pick(0);
      }
      speakToNeighbour(p);pick(type%2);assert.equal(S.f['walk_'+type].choice,type%2);
      pick(0);speakToNeighbour(p);assert.equal(dlgC.length,1);pick(0);
    }
    console.log('Street stories and four reader encounters passed');
    for(const [id,q] of Object.entries(WITNESSES)){
      enter(id);act('clue.'+id);pick(0);act('solve.'+id);pick((q.correct+1)%3);assert.ok(!S.f[id]);pick(0);act('solve.'+id);pick(q.correct);assert.ok(S.f[id]);
    }
    enter('marel');act('register');pick(1);assert.equal(S.f.marel,'stay');
    for(const id of ['books','cafe','flowers','chai','pysh','bulka']){
      enter(id);act('trade');assert.ok(dlgOpen);
      if(chronicle.offer(id).length){pick(0);if(id==='cafe')pick(0)}
    }
    assert.equal(S.f.iris,2);assert.equal(S.f.ticket,2);
    enter('cinema');act('projector');pick(0);assert.ok(!S.f.screening);
    enter('exchange');act('phone');pick(0);assert.equal(S.f.screening,'called');
    const reel=reels.indexOf(reelNumber(S));
    assert.ok(load());assert.equal(reels.indexOf(reelNumber(S)),reel);
    enter('cinema');act('projector');pick((reel+1)%3);pick(0);assert.equal(S.f.screening,'called');
    act('projector');pick(reel);pick(1);pick(0);assert.equal(S.f.screening,'answer');
    const paid=S.items.key;act('projector');pick(0);assert.equal(S.items.key,paid);
    enter('isaak');act('candle');pick(0);act('listen');assert.equal(S.f.voice,1);
    enter('flat');act('tea');pick(0);act('radio');pick(1);assert.equal(S.f.voice,2);pick(0);act('up');
    check();act('lamp0');pick(0);act('rest');pick(0);assert.ok(whiteHour(H2()));
    for(const k of [1,0,2]){act('lamp'+k);pick(0);subwayFrame(.01)}
    assert.equal(S.f.voice,3);act('exit');assert.equal(subway.shop.id,'flat');assert.ok(subway.fits(subway.x,subway.z));
    enter('isaak');act('listen');pick(0);assert.equal(S.f.lida,'free');closeDlg();leaveMetro();
    for(const k of AK){giveArt(k);let before=JSON.stringify(S);giveArt(k);assert.equal(before,JSON.stringify(S))}
    assert.equal(curGoal().k,'end');save();load();assert.equal(S.f.lida,'free');
    assert.equal(S.relics.join(),plan);toggleJour();toggleJour();toggleMap();toggleMap();
    assert.equal(METRO[0].id,'m_Петроградская');
    const saved=localStorage.getItem(SAVE);
    const changed=JSON.parse(saved);
    changed.language=english?'ru':'en';
    changed.lore=[english?{n:'Старая АТС',f:'Варя · день 3'}:{n:'Old Exchange',f:'Varya · day 3'}];
    localStorage.setItem(SAVE,JSON.stringify(changed));
    assert.ok(load());assert.equal(S.hero,'varya');assert.equal(S.relics.join(),plan);
    assert.equal(S.lore[0].n,loc('Старая АТС'));
    assert.equal(S.lore[0].f,loc('Варя')+' · '+loc('День').toLowerCase()+' 3');
    localStorage.setItem(SAVE,saved);assert.ok(load());
    if(english){
      assert.equal(WITNESSES.editions.answers[WITNESSES.editions.correct],'LETOH');
      assert.equal(retell('Варя · день 3','ru'),'Varya · day 3');
      for(const l of S.lore)assert.doesNotMatch(l.n+' '+l.f,/[а-яё]/i);
    }
    for(const key of ['leave','stay','rider']){
      const count=scene.children.length,original=JSON.stringify(S);
      ending(key);
      for(const t of [0,3.2,7.2,14.8])filmFrame(3000+t*1000);
      assert.ok(cam.position.toArray().every(Number.isFinite));
      finishFilm();assert.equal(scene.children.length,count);
      assert.equal(JSON.stringify(S),original);$('#bBack').onclick();
    }
    console.log('Finales and language OK',gameLanguage);
    console.log('Stories, all interiors, migration and loot OK');
  }
  buildWorld(ctx,planData);
  // Touring rooms must leave the actual game, camera mode and saves alone.
  const original=S,mode=SET.view,before=new Map(memory);
  $('#title').hidden=false;
  openViews();
  for(let i=0;i<scenes.length;i++){
    vPlace.selectedIndex=i;chooseView();
    for(let j=0;j<4;j++){
      vHour.selectedIndex=j;exposeView();
      const room=viewing.room;
      if(room){
        room.animate(.01,[0,0],0,0,0,true);
        assert.ok(room.fits(room.x,room.z),scenes[i][0]);
      }else{
        const time=daylight.update(S.t/60,S.wx,S.px*K,S.py*K,sun,hemi,bgC);
        assert.ok(time.go>=0&&time.go<=1&&sun.position.toArray().every(Number.isFinite));
      }
    }
  }
  closeViews();$('#title').hidden=true;
  assert.equal(S,original);assert.equal(SET.view,mode);assert.deepEqual(memory,before);
  console.log('City views passed:',scenes.length,'locations in four lighting modes');
  const corners=cityClearance();
  const pole=corners.add(1,1,2,2,3,0,true);
  assert.ok(corners.fits(.72,.72,.36)&&!corners.fits(.8,.8,.36));
  pole.hidden=true;
  assert.ok(corners.fits(1.5,1.5,.36),'hidden object must not block movement');
  const places=scene.children.filter(m=>m.name.startsWith('architecture:'));
  const trim=scene.children.filter(m=>m.name==='Street trim');
  assert.equal(trim.length,4);
  for(const name of ['zimn','isaak','kazan','spas','adm','gost','alexander']){
    const model=places.find(m=>m.name==='architecture:'+name);
    assert.ok(model,name);
    const {x,z}=model.position;
    architecture.update(x,z,'high');
    assert.ok(model.visible&&model.getObjectByName('ornaments').visible);
    model.traverse(o=>{
      if(!o.isMesh)return;
      assert.ok(o.geometry.attributes.position.array.every(Number.isFinite),name);
      if(o.isInstancedMesh)assert.ok(o.instanceMatrix.array.every(Number.isFinite),name);
    });
    architecture.update(x+55,z,'low');
    assert.ok(model.visible&&!model.getObjectByName('ornaments').visible);
  }
  for(const n of doors)for(const q of ['low','mid','high']){
    streetTrim.update(n.x*K,n.y*K,q);
    for(const m of trim){
      assert.ok(m.count<=m.instanceColor.count&&m.count<=m.instanceMatrix.count);
      assert.ok(m.instanceMatrix.array.subarray(0,m.count*16).every(Number.isFinite));
    }
  }
  assert.ok(trim[0].count>0);
  const heights=new Map();
  for(let i=0;i<W*H;i++)if(g[i]===BUILD){
    const k=bIdx[i],h=bH[k],v=bMesh[k];
    const floors=v===6?1:v===7?2:5;
    assert.ok(h/floors>3&&h/floors<4,'storey height');
    if(DIRS.every(([dx,dy])=>g[i+dy*W+dx]!==BUILD))assert.equal(floors,1);
    heights.set(floors,(heights.get(floors)||0)+1);
  }
  console.log('Street modules by floor count',Object.fromEntries(heights));
  console.log('Landmarks and street detail passed:',places.length,'models');
  let seed=94582;
  Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  S=fresh();S.px=S.py=40*T;
  initFolk();
  assert.equal(FOLK.length,94);
  for(let frame=0;frame<1800;frame++){
    if(frame===1100)S.t=123;
    for(const p of FOLK){
      const x=p.x,y=p.y;
      folkMove(p,.05);
      assert.ok(bodyFits(p.x,p.y,3.15),'pedestrian penetrated obstacle');
      p.idle=Math.hypot(p.x-x,p.y-y)<.01/K?p.idle+1||1:0;
      assert.ok(p.idle<40,'pedestrian stationary for two seconds');
    }
  }
  S=fresh();S.f.opening=false;S.wx='clear';paused=false;closeDlg();
  const entries=mapDirectory(),ids=new Set(entries.map(r=>r.id));
  assert.equal(ids.size,entries.length);
  assert.equal(entries.filter(r=>r.group==='metro').length,METRO.length);
  assert.equal(entries.filter(r=>r.group==='door').length,doors.length+NPC.filter(n=>n.k==='shop').length);
  assert.equal(entries.filter(r=>r.group==='stop').length,surface.stops.length);
  S.px=sites.marel.x;S.py=sites.marel.y;
  for(const r of entries){
    const [x,y]=r.pin;
    assert.ok(x>=0&&x<W&&y>=0&&y<H,r.name);
    const walkPath=findPath(Math.floor(r.x/T),Math.floor(r.y/T));
    assert.ok(walkPath,r.name+' unreachable from hotel');
    let prevX=S.px,prevY=S.py;
    for(const i of walkPath){
      const ax=(i%W+.5)*T,ay=((i/W|0)+.5)*T;
      assert.ok(clearLine(prevX,prevY,ax,ay),r.name+' blocked segment '+i);
      prevX=ax;prevY=ay;
    }
    if(streetSites[r.id]){
      assert.ok(Math.hypot(x-r.x/T,y-r.y/T)<1.25,r.id+' entrance drift');
      assert.deepEqual(r.pin,sitePin(r.id,GEO));
    }
    if(r.group==='metro')assert.ok(Math.hypot(x-r.x/T,y-r.y/T)<2.5,r.id+' station drift');
  }
  console.log('Map destinations from Marel Hotel:',entries.length);
  assert.equal(U,36.75);
  for(const line of surface.routes){
    if(translated)assert.ok(line.stops.every(s=>!/[а-яё]/i.test(s.label())),line.stops.map(s=>s.label()).join(' '));
    assert.ok(line.length>8600&&line.length<9500,line.length+' m');
    assert.ok(line.stops.length>=19);
    for(const stop of line.stops){
      assert.ok(bodyFits(stop.x,stop.y),stop.label());
      assert.ok(line.at(stop.time).pos.distanceTo(line.point(stop.d))<.01);
    }
  }
  const destinations=[...doors,...METRO,...NPC.filter(n=>n.k==='shop'),npc('griffin'),npc('sphinx'),npc('chizhik'),...surface.stops];
  for(const stop of destinations){
    const [x,y]=stop.door||[stop.x,stop.y];
    S.t=660;S.san=100;S.damp=0;S.wp={x,y};
    // Check the route from the hotel, then exercise its final approach at 20 Hz.
    S.px=sites.marel.x;S.py=sites.marel.y;
    const path=findPath(Math.floor(x/T),Math.floor(y/T));
    assert.ok(path,stop.n||stop.label());
    if(path.length>5&&stop!==sites.singer&&stop!==sites.editions&&stop!==sites.isaak&&stop!==sites.hermitage){
      const cell=path.at(-5);
      S.px=(cell%W+.5)*T;S.py=((cell/W|0)+.5)*T;
    }
    goalNow=curGoal();AUTO.on=true;ROUTE.t=0;P.vx=P.vy=0;
    for(let i=0;i<28000&&AUTO.on;i++){
      update(.05);
      // A chance encounter on Nevsky pauses time until the player answers.
      if(dlgOpen&&S.f.noseGot&&!has('nose')){
        assert.ok(dlgC[0].t.includes(relic('nose')[0]));
        pick(0);
        assert.ok(has('nose'));
      }
      assert.ok(bodyFits(S.px,S.py),'hero penetrated obstacle');
    }
    assert.ok(Math.hypot(S.px-x,S.py-y)<5.7/K,[stop.n||stop.label?.()||stop.id,S.px/T,S.py/T,x/T,y/T,AUTO.on,ROUTE.i,ROUTE.path?.length,curBest?.label].join(' '));
    if(doors.includes(stop))assert.ok(curBest?.label.includes(stop.n),'Wrong entrance '+stop.n);
    if(surface.stops.includes(stop))assert.equal(curBest?.label,stop.label());
  }
  // Include corners and both ends of the car, which sweep a wider area in a turn.
  for(let tick=0;tick<surface.period*20/4;tick++){
    moveTraffic(tick/20);
    for(const [index,car] of surface.cars.entries()){
      if(!car.pose.active)continue;
      const {pos,yaw}=car.pose,h=car.route.half,sn=Math.sin(yaw),cs=Math.cos(yaw);
      for(const other of surface.cars.slice(index+1)){
        if(!other.pose.active)continue;
        if(pos.distanceToSquared(other.pose.pos)>49)continue;
        // Test actual oriented rectangles. Bounding circles overlap on parallel tracks.
        const u=Math.sin(other.pose.yaw),v=Math.cos(other.pose.yaw),k=other.route.half;
        const dx=pos.x-other.pose.pos.x,dz=pos.z-other.pose.pos.z;
        const clear=[[sn,cs],[cs,-sn],[u,v],[v,-u]].some(([x,z])=>
          Math.abs(dx*x+dz*z)>h*Math.abs(sn*x+cs*z)+k*Math.abs(u*x+v*z)+1.05*(Math.abs(cs*x-sn*z)+Math.abs(v*x-u*z)));
        assert.ok(clear,'Vehicle overlap '+tick+' '+index+' '+other.route.id);
      }
      for(let j=-8;j<=8;j++){
        const x=pos.x+j*h/8*sn,z=pos.z+j*h/8*cs;
        assert.ok(solids.fits(x,z,1.04),'Roadside obstacle '+x+' '+z);
        for(const b of [-.96,0,.96])assert.ok(walkXY(Math.floor((x+b*cs)/U),Math.floor((z-b*sn)/U)),'Building at '+x+' '+z);
      }
    }
  }
  let journeys=0;
  for(const from of surface.stops)for(const to of from.route.stops){
    if(from.i>=to.i){assert.equal(surface.journey(from,to),null);continue}
    S.px=from.x;S.py=from.y;S.coins=1;S.t=1439;
    const day=S.day;
    serviceMenu(from);pick(dlgC.findIndex(c=>c.t.startsWith(to.name+' · ')));
    assert.equal(S.coins,0);assert.equal(subway.ride.to,to);
    subwayFrame(.031);
    assert.ok(cam.position.distanceTo(subway.car.pose.pos)<2.6);
    subway.age=subway.ride.duration-.06;subwayFrame(.01);
    assert.ok(subway.car.pose.pos.distanceTo(to.route.point(to.d))<.2);
    subwayFrame(.05);assert.equal(subway,null);assert.equal(S.px,to.x);assert.equal(S.py,to.y);
    assert.equal(S.day,day+1);assert.ok(bodyFits(S.px,S.py));journeys++;
  }
  assert.equal(journeys,741);
  const line=surface.routes[0];
  S.t=120;moveTraffic(0);assert.ok(surface.cars.every(c=>!c.root.visible));
  S.coins=1;serviceMenu(line.stops[0]);pick(0);
  assert.equal(subway,null);assert.equal(S.coins,1);closeDlg();
  S.t=660;S.coins=0;
  serviceMenu(line.stops[0]);pick(0);assert.equal(subway,null);closeDlg();
  S.coins=1;serviceMenu(line.stops[0]);pick(3);alight(true);
  assert.equal(S.py,line.stops[1].y);
  console.log('Street transport passed:',journeys,'journeys, full traffic cycle and early exit');
  checkRooms();
  console.log('Walk simulation passed:',FOLK.length,'pedestrians,',destinations.length,'destinations');
}
const body=test.toString();
const source=scripts.join('\n')+'\n'+app.slice(0,startup)+body.slice(body.indexOf('{'))+'\n}';
new Function('THREE','ctx','assert','memory','SAVE','planData',source)(THREE,noop,assert,memory,SAVE,require('../2d/bld.json'));
