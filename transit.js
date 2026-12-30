// Arclength along the surveyed polyline. Keep separate inbound and outbound
// shapes, including one-way streets and asymmetric stop patterns.
function surfaceNetwork(T,unit){
 const period=3240,mod=(x,m)=>(x%m+m)%m;
 function build({kind,num,dir,points,stops}){
   const tram=kind==='tram',samples=points.map(([x,z])=>new T.Vector3(x*unit,0,z*unit));
   const arc=[0];
   for(let i=1;i<samples.length;i++)arc.push(arc[i-1]+samples[i].distanceTo(samples[i-1]));
   const length=arc.at(-1);
   function point(d){
     let lo=0,hi=arc.length-1;
     while(hi-lo>1){const m=(lo+hi)>>1;if(arc[m]<=d)lo=m;else hi=m}
     return samples[lo].clone().lerp(samples[hi],Math.max(0,Math.min(1,(d-arc[lo])/(arc[hi]-arc[lo]))));
   }
   const route={tram,id:num+'_'+dir,number:String(num),color:tram?'#a32e32':'#12538a',
     ink:tram?'#ff7862':'#65caff',samples,arc,point,length,half:tram?3.22:2.54};
   route.stops=stops.map(([name,k,time],i)=>({get name(){return placeName(name)},i,route,d:arc[k],time}));
   route.terminal=route.stops.at(-1);
   Object.defineProperty(route,'name',{enumerable:true,
     get:()=>(tram?loc('Трамвай № 3'):loc('Троллейбус № 10'))+' → '+route.terminal.name});
   route.visit=k=>route.stops[k];
   route.indexAt=t=>{let i=0;while(i<stops.length-1&&route.visit(i+1).time<=t)i++;return i};
   route.at=time=>{
     const t=mod(time,period),i=route.indexAt(t),a=route.visit(i),b=route.visit(i+1)||a;
     const elapsed=t-a.time,wait=8;
     const u=a===b?0:Math.max(0,(elapsed-wait)/(b.time-a.time-wait));
     const ease=u<.1?u*u/.18:u>.9?1-(1-u)**2/.18:(u-.05)/.9;
     const d=a.d+(b.d-a.d)*ease,pos=point(d),v=point(d+1.4).sub(point(d-1.4));
     return {a,b,d,dir:1,pos,yaw:Math.atan2(v.x,v.z),active:a!==b||elapsed<=wait,
       doors:Math.max(0,Math.min(1,elapsed*2,(wait-elapsed)*2))};
   };
   return route;
 }
 const routes=CITY_LINES.filter(l=>l.num===3||l.num===10).map(build);
 const stops=routes.flatMap(r=>r.stops);
 // Stagger departures at shared intersections. Vehicles lay over off-map.
 const offsets=[0,670,135,510];
 const cars=routes.flatMap((route,i)=>[0,810,1620,2430].map(t=>({route,offset:offsets[i]+t})));
 function journey(from,to){
   if(from.route!==to.route||to.i<=from.i)return null;
   const duration=to.time-from.time;
   return {route:from.route,from,to,start:from.i,end:to.i,legs:to.i-from.i,duration,minutes:duration/60};
 }
 // Index the swept corridor once, before the city and street furniture are built.
 const lanes=new Map();
 for(const line of routes)for(let i=1;i<line.samples.length;i++){
   const a=line.samples[i-1],b=line.samples[i];
   const n=Math.ceil(a.distanceTo(b)/.6);
   for(let j=0;j<=n;j++){
     const p=a.clone().lerp(b,j/n);
     const key=Math.floor(p.x/unit)+Math.floor(p.z/unit)*1000;
     if(!lanes.has(key))lanes.set(key,[]);
     lanes.get(key).push(p);
   }
 }
 function nearLane(x,z,margin=1.37){
   for(let i=Math.floor((x-margin)/unit);i<=Math.floor((x+margin)/unit);i++)
   for(let j=Math.floor((z-margin)/unit);j<=Math.floor((z+margin)/unit);j++){
     const row=lanes.get(i+j*1000);
     if(row&&row.some(p=>(p.x-x)**2+(p.z-z)**2<=margin*margin+.1))return true;
   }
   return false;
 }
 function reserve(open){
   for(const row of lanes.values())for(const p of row)
   for(const x of [-3.9,3.9])for(const z of [-3.9,3.9])open(Math.floor((p.x+x)/unit),Math.floor((p.z+z)/unit));
 }
 return {unit,routes,stops,cars,period,journey,nearLane,reserve};
}
