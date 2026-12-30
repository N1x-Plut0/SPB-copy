// Exercise the actual 2D vehicle update on each direction, including terminals.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const read=file=>fs.readFileSync(require('node:path').join(__dirname,'..',file),'utf8');
const html=read('2d/index.html');
for(const [,body] of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new vm.Script(body);
const transport=html.slice(html.indexOf('const VK='),html.indexOf('function transportCand'));
const check=()=>{
  initRoutes();
  assert.equal(ROUTES.length,12);
  const seen=ROUTES.map(()=>new Set());
  for(let frame=0;frame<7200;frame++){
    updTransport(.05);
    for(const [i,route] of ROUTES.entries()){
      const v=route.veh[0];
      assert.ok(v.x>0&&v.x<220*T&&v.y>0&&v.y<176*T);
      if(v.st!=='stop')continue;
      const stop=curStop(v);
      assert.ok(stop&&Math.hypot(stop.x-v.x,stop.y-v.y)<.01);
      seen[i].add(stop.n);
    }
  }
  for(const [i,r] of ROUTES.entries()){
    assert.deepEqual([...seen[i]],[...new Set(r.stops.map(s=>s.n))]);
    assert.ok(ROUTES.some(o=>o!==r&&o.kind===r.kind&&o.num===r.num));
  }
  console.log('2D routes passed:',ROUTES.length,'directions,',ROUTES.reduce((n,r)=>n+r.stops.length,0),'stops');
};
new Function('assert',read('lines.js')+'\nconst T=16,H2=()=>12,g=[],I=(x,y)=>x+220*y,DRAW=8,UG={on:true};\n'+transport+'\n('+check.toString()+')();')(assert);
