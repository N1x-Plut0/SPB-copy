// Local +Z points towards the windscreen. A tram has a cab at both ends.
function buildStreetCar(T,route){
 const root=new T.Group(),{box:B,cyl:C,glow:L,board:sign,finish}=metroKit(T,root);
 const {tram,half:h,color}=route,w=tram?.922:.905;
 const trim=tram?'#ffebc3':'#f2f0d6',line=tram?'#c94430':'#3979ac',iron='#263339',brass='#c79352',rubber='#1b2027';
 const glass=new T.MeshPhongMaterial({color:0x578590,specular:0xeeeeff,shininess:67,transparent:true,opacity:.23,depthWrite:false,side:T.DoubleSide});
 const panels=new T.BoxGeometry(),doors=[];
 const pane=(x,y,z,a,b,d)=>{
   const m=new T.Mesh(panels,glass);m.position.set(x,y,z);m.scale.set(a,b,d);root.add(m);
 };
 const rod=(a,b,r=.018,c=iron)=>{
   const v=new T.Vector3(...b).sub(new T.Vector3(...a));
   const e=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize()));
   C(c,...a.map((v,i)=>(v+b[i])/2),r,v.length(),r,e.z,e.x,e.y,'metal');
 };
 B(iron,0,.39,0,1.61,.23,2*h-.22);
 B(color,0,.765,0,2*w,.571,2*h-.024);
 B('#67534a',0,1.056,0,1.802,.018,h*2-.087);
 B(trim,0,2.342,0,w*2+.04,.168,2*h+.031);
 B(tram?'#b3b6a6':'#d2dbdb',0,2.461,0,1.752,.107,h*2-.188);
 B('#63716e',0,2.542,0,1.207,.118,h*.83);
 for(let j=-4;j<=4;j++)B(iron,0,2.609,j*.117,1.068,.011,.034);
 for(const a of [-1,1]){
   L('#ffdf99',a*.467,2.239,0,.109,.027,h*1.73);
   B(iron,a*.488,2.205,0,.145,.025,h*1.73);
   C(brass,a*.422,2.099,0,.016,h*1.65,.016,0,Math.PI/2);
   // Webbing straps and grips hang from the longitudinal rail.
   for(let j=-3;j<=3;j++){
     const z=j*h*.194;
     B(tram?'#714335':iron,a*.422,2.022,z,.023,.155,.032);
     for(const t of [-1,1])B(trim,a*.422,1.934,z+t*.041,.019,.118,.019,0,-t*.71);
     B(brass,a*.422,1.889,z,.025,.025,.163);
   }
   for(const t of [-1,1]){
     const z=t*(h-1.14);
     C(rubber,a*(w-.025),.34,z,.334,.162,.334,Math.PI/2);
     C(tram?'#827968':'#848b8e',a*(w+.067),.34,z,.223,.036,.223,Math.PI/2);
     C(color,a*(w+.094),.34,z,.129,.021,.129,Math.PI/2);
     for(let k=0;k<6;k++)C(trim,a*(w+.114),.34+.093*Math.sin(k*1.047),z+.093*Math.cos(k*1.047),.014,.017,.014,Math.PI/2);
   }
   B(trim,a*w,1.111,0,.073,.155,h*2);
   for(const y of [.547,.932,1.182,2.282])B(y===.932?trim:line,a*(w+.026),y,0,.046,.051,h*2);
   const count=tram?8:6,pitch=(h*2-.096)/count;
   for(let k=0;k<count;k++){
     const z=-h+.048+pitch*(k+.5);
     const entry=(tram||a<0)&&(k===1||k===count-2);
     B(trim,a*w,1.713,z-pitch/2,.094,1.136,.064);
     if(entry){
       for(const side of [-1,1]){
         const door=new T.Group();door.position.set(a*(w+.065),0,z+side*pitch/4);
         const kit=metroKit(T,door),span=pitch*.47;
         kit.box(iron,0,.789,0,.047,.82,span);
         kit.box(line,.027*a,.797,0,.02,.76,span-.035);
         for(const j of [-1,1])kit.box(iron,0,1.694,j*(span/2-.017),.041,1.105,.034);
         kit.box(iron,0,2.201,0,.041,.07,span);
         kit.box(trim,.043*a,.997,0,.018,.043,span*.77);
         kit.box(iron,.053*a,.868,0,.022,.127,.099);
         kit.cyl('#df9027',.069*a,.868,0,.037,.019,.037,Math.PI/2);
         kit.finish();root.add(door);doors.push({door,side,base:door.position.z,span});
       }
       B(iron,a*(w+.081),.395,z,.126,.083,pitch);
     }else{
       pane(w*a,1.724,z,.018,1.034,pitch-.045);
       B(iron,a*w,2.014,z,.056,.044,pitch-.019);
       if(Math.abs(z)<h-1.1){
         B(tram?'#9c5e39':'#345165',a*.616,1.173,z,.429,.113,.505);
         B(tram?'#ae673d':'#3b6774',a*.774,1.411,z,.093,.493,.505);
         C(brass,a*.42,1.58,z,.016,1.069,.016);
       }
     }
   }
   B(trim,a*w,1.714,h-.045,.114,1.134,.102);
   B(iron,0,1.095,a*h,1.83,.116,.075);
   B(color,0,.676,a*h,1.812,.698,.078);
   B(iron,0,.367,a*h,1.875,.137,.185);
   B(trim,0,.896,a*(h+.044),1.786,.071,.026);
   pane(0,1.645,a*h,1.757,1.003,.016);
   B(trim,0,1.656,a*h,.042,1.032,.061);
   B(iron,0,2.19,a*h,1.788,.233,.093);
   const label=tram?(a===1?loc('КУЗНЕЧНЫЙ'):loc('ЛИТЕЙНЫЙ МОСТ')):loc('НЕВСКИЙ');
   sign(route.number+'   '+label,0,2.197,a*(h+.053),1.695,.195,a===1?0:Math.PI,'#102530','#ffdc92');
   for(const side of [-1,1]){
     const x=side*.627;
     C(iron,x,.655,a*(h+.071),.131,.057,.131,0,Math.PI/2);
     L(a===1||tram?'#ffe398':'#ff6549',x,.655,a*(h+.105),.168,.141,.03);
     L('#ffa453',side*.769,1.008,a*(h+.059),.102,.044,.035);
     rod([x,1.164,a*(h+.034)],[x-side*.354,1.563,a*(h+.034)],.013);
     rod([x-side*.511,1.542,a*(h+.044)],[x-side*.167,1.586,a*(h+.044)],.02,rubber);
     for(let j=0;j<4;j++)B(iron,side*.361,.594+j*.049,a*(h+.048),.18,.016,.017);
     B(iron,side*.72,.365,a*(h+.106),.188,.069,.038);
     for(const p of [-1,1])C(trim,side*.72+p*.061,.366,a*(h+.133),.012,.021,.012,0,Math.PI/2);
   }
   sign(tram?'1907':'2010',0,.697,a*(h+.079),.442,.129,a===1?0:Math.PI,color,trim);
 }
 // Sliding panels reveal the vestibule instead of the main body colour.
 for(const {base} of doors)if(base>0)B(iron,0,1.077,base,.85,.024,.37);
 const booms=[];
 if(tram){
   for(const a of [-1,1]){
     for(const k of [-1,1]){
       rod([a*.322,2.579,k*.228],[a*.322,3.071,k*.964],.033,color);
       rod([a*.322,3.071,k*.964],[a*.322,3.615,0],.029,iron);
     }
   }
   B(iron,0,3.615,0,1.163,.054,.081);
 }else{
   const material=new T.MeshPhongMaterial({color:0x272c32});
   for(const a of [-1,1]){
     C(iron,a*.235,2.643,.32,.105,.129,.105);
     const m=new T.Mesh(new T.CylinderGeometry(.019,.024,1,7),material);
     root.add(m);booms.push({m,a});
   }
 }
 finish();
 const up=new T.Vector3(0,1,0);
 function position(pose){
   root.position.copy(pose.pos);root.rotation.y=pose.yaw;
   for(const {door,base,span,side} of doors)door.position.z=base+side*span*.89*pose.doors;
   if(!tram){
     const prev=route.point(pose.d-2.23),axis=route.point(pose.d-2.13).sub(prev).normalize();
     for(const {m,a} of booms){
       const foot=new T.Vector3(a*.235,2.684,.32);
       const end=prev.clone().add(new T.Vector3(axis.z*a*.26,3.635,-axis.x*a*.26)).sub(pose.pos).applyAxisAngle(up,-pose.yaw);
       m.position.copy(end).lerp(foot,.5);
       const diff=end.sub(foot);m.scale.y=diff.length();m.quaternion.setFromUnitVectors(up,diff.normalize());
     }
   }
 }
 return {root,position};
}

function buildSurfaceStops(T,scene,net,solids){
 const {box:B,cyl:C,board:sign,finish}=metroKit(T,scene),iron='#354448';
 const wire=(a,b,y,r=.025,c=iron)=>{
   const d=b.clone().sub(a);
   B(c,(a.x+b.x)/2,y,(a.z+b.z)/2,r,r,d.length()+.014,0,0,Math.atan2(d.x,d.z));
 };
 for(const line of net.routes){
   if(line.tram){
     const a=line.point(0),b=line.point(line.length),z=(a.z+b.z)/2;
     for(const side of [-1,1]){
       B('#564d47',a.x+side*.559,.007,z,.149,.016,line.length+6);
       B('#aeaaa4',a.x+side*.559,.018,z,.074,.019,line.length+6,0,0,0,'metal');
     }
     for(let j=-2;j<line.length+3;j+=1.05)B('#4b4644',a.x,.005,a.z+j,1.472,.012,.071);
     B(iron,a.x,3.64,z,.027,.027,line.length+6);
   }else{
     for(const s of [-1,1]){
       let prev;
       for(let i=0;i<=120;i++){
         const d=i/120*line.length,v=line.point(d),axis=line.point(d+.1).sub(v).normalize();
         v.x+=axis.z*s*.26;v.z-=axis.x*s*.26;
         if(prev)wire(prev,v,3.64);
         prev=v;
       }
     }
   }
   for(const stop of line.stops){
     const v=line.point(stop.d),dx=(stop.sx+.5)*2,dz=(stop.sz+.5)*2;
     // Keep both centre lines of the pavement free for pedestrians and auto-walk.
     const x=dx+(dx<v.x?-.68:.68),z=dz+(dz<v.z?-.68:.68);
     C(iron,x,1.893,z,.048,3.786,.048);C(iron,x,.147,z,.123,.294,.123);
     solids.add(x-.109,z-.109,x+.109,z+.109,3.82,0,true);
     wire(new T.Vector3(x,0,z),v,3.777,.056);
     C(iron,v.x,3.703,v.z,.032,.151,.032);
     const yaw=Math.atan2(v.x-x,v.z-z);
     B('#f4e5c9',x,2.466,z,1.43,.66,.093,0,0,yaw);
     for(const a of [0,Math.PI]){
       const dir=yaw+a;
       sign(line.name,x+.054*Math.sin(dir),2.466,z+.054*Math.cos(dir),1.37,.613,dir,line.color,'#fff6de',stop.name);
     }
     B(line.color,dx,.017,dz,.685,.021,.685,0,0,Math.PI/4);
     B('#fff0ba',dx,.03,dz,.415,.01,.415,0,0,Math.PI/4);
   }
 }
 finish();
 for(const car of net.cars){Object.assign(car,buildStreetCar(T,car.route));scene.add(car.root)}
}
