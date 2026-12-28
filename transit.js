// Two game routes in map coordinates. The timetable also drives the models,
// wire contact points, route overlays and the camera inside the moving car.
function surfaceNetwork(T,unit){
 const period=48,mod=(x,m)=>(x%m+m)%m;
 const line=(tram,points,stops)=>{
   const curve=new T.CatmullRomCurve3(points.map(([x,z])=>new T.Vector3(x*unit,0,z*unit)),!tram);
   curve.arcLengthDivisions=1024;
   const length=curve.getLength(),point=d=>curve.getPointAt(tram?Math.max(0,Math.min(1,d/length)):mod(d,length)/length);
   const samples=Array.from({length:401},(_,i)=>point(length*i/400));
   const route={tram,name:tram?loc('Трамвай № 7'):loc('Троллейбус № 10'),number:tram?'7':'10',color:tram?'#a32e32':'#12538a',
     ink:tram?'#ff7862':'#65caff',samples,point,length,half:tram?3.22:2.54};
   route.stops=stops.map(([name,x,z,sx,sz],i)=>{
     let best=0;
     const score=v=>(v.x-x*unit)**2+(v.z-z*unit)**2;
     for(let j=1;j<samples.length;j++)if(score(samples[j])<score(samples[best]))best=j;
     return {name,i,route,d:length*best/400,sx,sz};
   });
   const order=route.stops.map(s=>s.i);
   route.sequence=tram?order.concat(order.slice(1,-1).reverse()):order;
   route.leg=period/route.sequence.length;
   route.visit=k=>route.stops[route.sequence[mod(k,route.sequence.length)]];
   route.at=time=>{
     const phase=mod(time,period)/route.leg,k=Math.floor(phase);
     const a=route.visit(k),b=route.visit(k+1);
     const t=Math.max(0,(phase-k-.25)/.75);
     const ease=t<.2?t*t/.32:t>.8?1-(1-t)**2/.32:(t-.1)/.8;
     const delta=tram?b.d-a.d:mod(b.d-a.d,length);
     const d=a.d+delta*ease,dir=Math.sign(delta);
     const pos=point(d),v=point(d+.48).sub(point(d-.48)).normalize();
     return {a,b,d,dir,pos,yaw:Math.atan2(v.x,v.z),doors:Math.max(0,Math.min(1,(phase-k)*23,(.25-phase+k)*23))};
   };
   return route;
 };
 const tram=line(true,[[149.18,58.5],[149.18,117.5]],[
   [loc('Литейный мост'),149,58.5,147,58],[loc('Кирочная улица'),149,76.5,150,76],[loc('Литейный проспект'),149,91.5,147,91],
   [loc('Невский проспект'),149,106.5,150,106],[loc('Кузнечный переулок'),149,117.5,147,117]
 ]);
 const bus=line(false,[
   [151,107.88],[155,108.77],[159,109.66],[163.9,110.82],[165.54,111.06],[166.6,110.61],[167.06,109.45],
   [167.07,104],[167.07,99],[166.64,97.64],[165.3,97.04],[161,97],[155,97],[150.5,97],[148.88,97.52],
   [148.02,99.18],[147.8,102.6],[147.82,105.13],[148.23,106.72],[149.33,107.47]
 ],[
   [loc('Литейный · пересадка'),151,107.88,151,106],['Marel Hotel',157.5,109.35,158,110],
   [loc('Площадь Восстания'),164.6,111,164,112],[loc('Лиговский проспект'),167,102,168,102],
   [loc('Улица Жуковского'),159,97,159,95],[loc('Литейный · север'),151.5,97,151,95]
 ]);
 const routes=[tram,bus],stops=routes.flatMap(r=>r.stops);
 const cars=[{route:tram,offset:0},{route:bus,offset:0},{route:bus,offset:24}];
 // Choose an offset at which both crossings remain clear for a complete cycle.
 let clearance=0;
 const pass=Array.from({length:480},(_,i)=>tram.at(i/10).pos);
 const loop=pass.map((_,i)=>bus.at(i/10).pos);
 for(let j=0;j<240;j+=5){
   let min=Infinity;
   for(let i=0;i<480;i++)min=Math.min(min,pass[i].distanceToSquared(loop[(i+j)%480]),pass[i].distanceToSquared(loop[(i+j+240)%480]));
   if(min>clearance){clearance=min;cars[1].offset=j/10;cars[2].offset=j/10+24}
 }
 function journey(from,to){
   const route=from.route;
   let start=from.i,end=to.i;
   if(route.tram&&from.i>to.i){start=route.sequence.length-start;end=route.sequence.length-end}
   if(end<=start)end+=route.sequence.length;
   const legs=end-start;
   return {route,from,to,start,end,legs,duration:legs*route.leg,minutes:legs*3+1};
 }
 function nearLane(x,z,margin=1.37){
   if(x<289||x>339||z<110||z>241)return false;
   if(Math.abs(x-149.18*unit)<margin&&z>58.5*unit-3.5&&z<117.5*unit+3.5)return true;
   return z>190&&z<226&&bus.samples.some(p=>(p.x-x)**2+(p.z-z)**2<margin**2);
 }
 return {routes,stops,cars,period,journey,nearLane,clearance:Math.sqrt(clearance)};
}
