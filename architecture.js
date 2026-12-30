// Local metres, +Z towards the viewer. Assemble repetitive stonework in batches
// per building, sharing geometry and materials across the whole district.
function historicArchitecture(T,scene,solids,daylight,scale=1,unit=scale*2){
 const pi=Math.PI,tau=pi*2,both=[-1,1],cream='#f5e5c7',pearl='#fff4db',sand='#c4ab85',
   gold='#e0ad4e',brass='#aa7434',verd='#42635c',bronze='#38463f',ink='#202f39',
   zinc='#56666d',rose='#954f43',ash='#94857b',glass='#374f5e',lit='#ffdfa0';
 const A=new T.Object3D(),B=new T.Object3D(),M=new T.Matrix4(),c=new T.Color();
 const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,12,9),cyl=new T.CylinderGeometry(1,1,1,18);
 const ring=new T.TorusGeometry(1,.067,6,24),arch=new T.TorusGeometry(1,.096,6,20,pi);
 const lunette=new T.CircleGeometry(1,24,0,pi),triangle=new T.Shape();
 triangle.moveTo(-.5,0);triangle.lineTo(0,1);triangle.lineTo(.5,0);triangle.closePath();
 const pediment=new T.ExtrudeGeometry(triangle,{depth:1,bevelEnabled:false});
 const stone=new T.MeshPhongMaterial({specular:0x1b1713,shininess:11});
 const alloy=new T.MeshPhongMaterial({specular:0xb99860,shininess:44,emissive:0x241300});
 const patina=new T.MeshPhongMaterial({specular:0x4b514b,shininess:32});
 const panes=new T.MeshPhongMaterial({specular:0xa1b0c1,shininess:68});
 const glow=new T.MeshPhongMaterial();
 const domeMat=new T.MeshPhongMaterial({vertexColors:true,specular:0xb2a075,shininess:45});
 daylight.coat(stone,'stone');daylight.coat(panes,'glass');daylight.coat(glow,'lit');
 daylight.coat(patina,'copper');daylight.coat(alloy,'gold');daylight.coat(domeMat,'gold');
 const buildings=[],cache=new Map();
 let root,sets,detail;
 function begin(name,x,z,angle=0){
   root=new T.Group();root.position.set(x,0,z);root.rotation.y=angle;root.name='architecture:'+name;
   detail=new T.Group();detail.name='ornaments';root.add(detail);
   buildings.push({root,detail});sets=new Map();face();scene.add(root);
 }
 function face(x=0,z=0,angle=0){
   A.position.set(x,0,z);A.rotation.set(0,angle,0);A.updateMatrix();
 }
 function put(g,color,x,y,z,w,h,d,rz=0,rx=0,ry=0,fine=false){
   const mat=color===gold||color===brass?alloy:color===glass?panes:color===lit?glow:
     color===verd||color===bronze||color===zinc?patina:stone;
   const k=g.id+':'+mat.id+':'+fine;
   if(!sets.has(k))sets.set(k,{g,mat,fine,rows:[]});
   B.position.set(x,y,z);B.rotation.set(rx,ry,rz,'YXZ');B.scale.set(w,h,d);B.updateMatrix();
   sets.get(k).rows.push([M.multiplyMatrices(A.matrix,B.matrix).clone(),color]);
 }
 function finish(){
   for(const {g,mat,fine,rows} of sets.values()){
     const o=new T.InstancedMesh(g,mat,rows.length);
     rows.forEach(([matrix,color],i)=>{o.setMatrixAt(i,matrix);o.setColorAt(i,c.set(color))});
     o.receiveShadow=true;o.castShadow=!fine&&mat!==glow&&mat!==panes;
     (fine?detail:root).add(o);
   }
   sets.clear();
 }
 const box=(...args)=>put(cube,...args);
 const trim=(color,x,y,z,w,h,d,a=0)=>put(cube,color,x,y,z,w,h,d,a,0,0,true);
 const orb=(color,x,y,z,w,h,d,a=0)=>put(ball,color,x,y,z,w,h,d,a);
 const post=(color,x,y,z,r,h)=>put(cyl,color,x,y,z,r,h,r);
 const fineOrb=(color,x,y,z,w,h,d,a=0)=>put(ball,color,x,y,z,w,h,d,a,0,0,true);
 const arc=(color,x,y,z,w,h=w)=>put(arch,color,x,y,z,w,h,w);
 const hoop=(color,x,y,z,w,h=w)=>put(ring,color,x,y,z,w,h,w,0,0,0,true);
 const spin=(n,fn)=>{for(let k=0;k<n;k++){const a=tau*k/n;fn(Math.sin(a),Math.cos(a),a,k)}};
 function lathe(color,x,y,z,r,h,profile,n=24){
   const key=profile.join('/')+'#'+n;
   if(!cache.has(key))cache.set(key,new T.LatheGeometry(profile.map(([q,t])=>new T.Vector2(q,t)),n));
   put(cache.get(key),color,x,y,z,r,h,r);
 }
 function shaft(x,z,y,h,r,stoneColor=cream,metal=sand,flutes=false){
   box(stoneColor,x,y+.055*h,z,2.78*r,.11*h,2.78*r);
   lathe(stoneColor,x,y,z,r,h,[[1.36,.105],[1.36,.126],[1.12,.142],[1,.18],[.97,.46],[.85,.865],[1.1,.893],[1.23,.94]],18);
   for(const [v,w,k] of [[.146,1.16,.021],[.831,.94,.014],[.899,1.21,.035],[.956,1.42,.04]])post(metal,x,y+v*h,z,w*r,h*k);
   box(cream,x,y+.988*h,z,3.04*r,h*.03,3.04*r);
   for(const a of both){
     fineOrb(metal,x+a*r,y+h*.926,z+.88*r,r*.48,h*.034,r*.42);
     trim(cream,x+a*r*.57,y+.9*h,z+r,r*.45,.069*h,r*.35,-a*.25);
   }
   if(flutes)for(let i=-3;i<=3;i++){
     const a=.39*i;
     trim('#763f36',x+Math.sin(a)*r*.94,y+h*.49,z+Math.cos(a)*r*.94,r*.065,h*.62,r*.058);
   }
 }
 function fan(x,y,z,r,color=glass,frame=cream){
   put(lunette,color,x,y,z,r,r,1);
   arc(frame,x,y,z+.025,r);
   for(let j=-2;j<=2;j++){
     const a=pi*j/6;
     trim(frame,x-Math.sin(a)*r*.46,y+Math.cos(a)*r*.46,z+.036,.026,r*.935,.027,a);
   }
   fineOrb(gold,x,y,z+.053,r*.15,r*.15,.056);
 }
 function windowBay(x,y,z,w,h,round,light,frame=cream){
   const r=w/2,top=y+h-(round?r:0),mid=(y+top)/2;
   box(ink,x,mid,z,w+.09,top-y+.08,.07);
   box(light?lit:glass,x,mid,z+.04,w,top-y,.035);
   if(round)fan(x,top,z+.061,r,light?lit:glass,frame);
   for(const a of both)box(frame,x+a*(r+.035),mid,z+.072,.082,top-y+.095,.136);
   box(frame,x,top,z+.076,w+.16,.076,.14);
   trim(frame,x,mid,z+.096,.04,top-y,.038);
   trim(frame,x,y+(top-y)*.65,z+.093,w,.041,.039);
   box(frame,x,y-.064,z+.081,w+.263,.118,.21);
   trim(sand,x,y-.138,z+.074,w+.135,.036,.123);
   // Recessed mullions, projecting keystones and carved sill corbels.
   for(const a of both){
     trim(sand,x+a*(r-.017),mid,z+.102,.014,top-y,.019);
     if(w>.65&&y>.4){
       trim(frame,x+a*r*.81,y-.188,z+.105,.094,.132,.124);
       fineOrb(sand,x+a*r*.81,y-.175,z+.164,.04,.04,.02);
     }
   }
   if(round){
     trim(frame,x,top+r+.004,z+.103,.143,.186,.115);
     trim(gold,x,top+r-.01,z+.168,.065,.065,.024,pi/4);
   }else if(w>.65){
     trim(sand,x,top+.067,z+.086,w+.217,.041,.179);
     trim(frame,x,top+.102,z+.106,w+.26,.042,.206);
   }
 }
 function figure(x,y,z,s,color,angel=false){
   post(color,x,y+.05*s,z,.28*s,.1*s);
   lathe(color,x,y,z,s,s,[[.215,.09],[.156,.41],[.123,.52],[.197,.8],[.081,.85]],12);
   orb(color,x+.018*s,y+.936*s,z,.1*s,.128*s,.103*s);
   for(const a of both){
     orb(color,x+a*.195*s,y+.677*s,z+.058*s,.064*s,.178*s,.063*s,a*.24);
     fineOrb(color,x+a*.164*s,y+.58*s,z+.132*s,.056*s,.146*s,.055*s,-a*.65);
     if(angel)for(let i=0;i<5;i++)orb(color,x+a*(.36-.037*i)*s,y+(.941-.058*i)*s,z-.119*s,.073*s,(.42-.054*i)*s,.083*s,-a*(.68+.097*i));
   }
   for(let i=-2;i<=2;i++)trim(color,x+i*.053*s,y+.319*s,z+.156*s,.028*s,.45*s,.059*s,.062*i);
 }
 function cross(x,y,z,s,color=gold){
   box(color,x,y+.54*s,z,.081*s,1.21*s,.082*s);
   for(const [h,w,t] of [[.95,.36,0],[.733,.73,0],[.305,.5,-.33]])box(color,x,y+h*s,z,w*s,.073*s,.073*s,t);
   orb(color,x,y,z,.137*s,.127*s,.137*s);
 }
 function frieze(x,y,z,w,h,color,relief){
   put(pediment,color,x,y,z,w,h,.175);
   put(pediment,relief?bronze:sand,x,y+.05,z+.18,w*.83,h*.77,.027);
   for(const a of both){
     const t=-a*Math.atan2(h,w*.5);
     box(cream,x+a*w/4,y+h/2,z+.182,Math.hypot(w*.5,h)+.24,.119,.242,t);
     trim(gold,x+a*w/4,y+h/2-.06,z+.303,Math.hypot(w*.5,h)+.21,.024,.021,t);
   }
   box(cream,x,y,z+.113,w+.29,.149,.364);
   if(relief)for(let i=-4;i<=4;i++){
     const s=(1-.166*Math.abs(i))*h*.622;
     figure(x+i*w*.076,y+.092,z+.251,s,'#776d52',i===0);
   }
 }
 function entrance(x,z,w,h,name){
   const r=w*.5;
   box(ink,x,h*.5,z,w+.11,h,.15);
   for(const a of both){
     const u=x+a*w*.243;
     box('#593c31',u,h*.477,z+.092,w*.478,h*.95,.073);
     for(const k of [0,1,2]){
       const y=h*(.17+k*.305);
       box(bronze,u,y,z+.146,w*.39,h*.26,.061);
       trim(brass,u,y,z+.182,w*.295,h*.196,.031);
       trim('#473733',u,y,z+.211,w*.255,h*.164,.034);
       fineOrb(gold,u,y,z+.25,.045,.046,.044);
       for(let i=0;i<8;i++){
         const a=i*pi/4;
         fineOrb(brass,u+.077*Math.sin(a),y+.08*Math.cos(a),z+.243,.016,.039,.017,-a);
       }
       for(const a of both)for(const b of both)
         trim(gold,u+a*w*.103,y+b*h*.059,z+.237,.032,.032,.022,pi/4);
     }
     box(gold,x+a*.066,1.027,z+.236,.038,.349,.064);
     box(cream,x+a*(r+.127),h*.5,z+.115,.175,h,.236);
     const ly=h*.72,lx=x+a*(r+.21);
     box(bronze,lx,ly,z+.247,.131,.055,.371);
     box(lit,lx,ly+.143,z+.395,.123,.256,.12);
     for(const k of [0,.287])box(bronze,lx,ly+k,z+.395,.185,.047,.185);
     for(const b of both){
       trim(bronze,lx+b*.066,ly+.143,z+.459,.016,.259,.017);
       trim(bronze,lx+b*.04,ly+.343,z+.398,.124,.023,.166,-b*.707);
     }
     fineOrb(gold,lx,ly+.398,z+.395,.031,.049,.031);
   }
   fan(x,h,z+.145,r,glass,gold);
   const plaque=metroKit(T,root,daylight).board(name,0,0,0,w*1.22,.275,0,'#273735','#f6dfa1');
   plaque.position.set(x,h+.013,z+.244).applyMatrix4(A.matrix);plaque.rotation.y=A.rotation.y;
 }
 // Distinct roof silhouettes. The enamel pattern follows the curved surface.
 function onion(x,y,z,r,h,colors,style){
   const radii=[.57,.765,.938,1,.97,.861,.716,.565,.404,.249,.131,.061,.012];
   const pos=[],tints=[],faces=[],steps=48;
   for(let j=0;j<radii.length;j++)for(let i=0;i<=steps;i++){
     const a=i*tau/steps+.092*j;
     const R=r*radii[j]*(1+.044*Math.cos(a*12-j*.97));
     pos.push(x+R*Math.sin(a),y+h*j/12,z+R*Math.cos(a));
     const k=style===1?Math.floor(i/3)+Math.floor(j/2):style===2?Math.floor((i+Math.abs(j%4-2)*2)/4):Math.floor(i/4);
     c.set(colors[k%colors.length]);
     tints.push(c.r,c.g,c.b);
     if(i<steps&&j<12){
       const v=j*(steps+1)+i;
       faces.push(v,v+1,v+steps+1,v+1,v+steps+2,v+steps+1);
     }
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('color',new T.Float32BufferAttribute(tints,3));
   geo.setIndex(faces);geo.computeVertexNormals();
   const shell=new T.Mesh(geo,domeMat);shell.castShadow=true;root.add(shell);
   post(gold,x,y-.012,z,r*.674,h*.058);cross(x,y+h,z,r*.81);
 }
 function cupola(x,y,z,r,metal,major){
   const h=r*1.13;
   post(ash,x,y+h*.49,z,r*.861,h);
   post(cream,x,y+h*.092,z,r,h*.155);
   spin(major?24:10,(a,b,t,i)=>{
     const u=x+a*r*.898,v=z+b*r*.898;
     put(cube,i%6?glass:lit,u,y+h*.538,v,r*(major?.119:.237),h*.562,r*.049,0,0,t);
     const p=t+pi/(major?24:10);
     post(major&&metal===gold?rose:cream,x+Math.sin(p)*r*.95,y+h*.526,z+Math.cos(p)*r*.95,r*(major?.056:.092),h*.762);
     if(major)post(gold,x+Math.sin(p)*r*.95,y+h*.887,z+Math.cos(p)*r*.95,r*.08,h*.059);
   });
   for(const [f,q] of [[.11,1.061],[.929,1.05],[1,1.098],[1.105,.927]])post(q>1?cream:metal,x,y+h*f,z,r*q,h*.08);
   const top=y+h*1.124;
   put(cap,metal,x,top,z,r*.917,r*.812,r*.917);
   spin(major?24:10,(a,b,t)=>put(rib,major?'#f8d589':metal,x,top,z,r*.929,r*.826,r*.929,0,0,t));
   post(bronze,x,top+r*.84,z,r*.185,r*.115);
   post(metal,x,top+r*.985,z,r*.136,r*.249);
   orb(metal,x,top+r*1.128,z,r*.173,r*.143,r*.173);
   cross(x,top+r*1.265,z,r*.437);
 }
 const cap=new T.SphereGeometry(1,40,16,0,tau,0,pi/2);
 const rib=new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:10},(_,i)=>new T.Vector3(0,Math.sin(i*pi/18),Math.cos(i*pi/18)))),12,.012,5,false);
 function palace(){
   const mint='#77aa98',dark='#426e65';
   box(mint,0,4,0,17.39,8,17.39);
   for(let j=0;j<4;j++){
     const a=j*pi/2;
     face(8.69*Math.sin(a),8.69*Math.cos(a),a);
     box('#8e7966',0,.162,.055,17.83,.324,.168);
     for(const [y,h,d,col] of [[.37,.114,.17,cream],[2.59,.169,.236,pearl],[2.777,.091,.182,cream],[5.414,.112,.091,cream],[7.383,.159,.19,cream],[7.632,.201,.239,mint],[7.831,.192,.299,pearl],[8.009,.14,.335,cream]]){
       box(col,0,y,d*.49,17.49+d,h,d+.033);
     }
     for(let k=-6;k<=6;k++){
       const x=1.32*k,gate=Math.abs(k)<=1&&(j%2===0);
       if(!gate){
         for(let m=0;m<6;m++)trim(dark,x,.604+m*.323,.019,1.32,.018,.044);
         windowBay(x,.704,.029,.698,1.494,true,(k+j)%4===0);
       }else if(k===0&&j===0)entrance(0,.041,1.091,1.988,()=>loc('ЭРМИТАЖ'));
       else{
         box(ink,x,.94,.047,1.106,1.88,.063);
         fan(x,1.835,.085,.556,ink,gold);
         for(let u=-4;u<=4;u++){
           trim(gold,x+u*.113,1,.112,.021,1.775,.024);
           trim(gold,x+u*.113,1.427,.126,.078,.078,.027,.785);
         }
         for(const y of [.308,1.279,1.54])trim(brass,x,y,.12,1.09,.046,.046);
       }
       windowBay(x,3.226,.029,.647,1.669,true,(k+j)%5===2,pearl);
       windowBay(x,5.902,.029,.685,1.142,false,(k+3*j)%4===1,cream);
       for(const a of both){
         trim(cream,x+a*.296,5.583,.093,.085,.25,.101,-a*.34);
         fineOrb(gold,x+a*.122,5.187,.133,.098,.161,.068,a*.689);
         trim(pearl,x+a*.209,7.206,.125,.471,.075,.113,-a*.302);
       }
       hoop(cream,x,5.592,.119,.142,.116);
       if(k%2===0)arc(cream,x,4.821,.156,.442,.372);
       else for(const a of both)box(cream,x+a*.244,5.036,.14,.537,.087,.139,-a*.371);
       for(let u=-2;u<=2;u++)trim(cream,x+.237*u,7.676,.228,.107,.148,.15);
     }
     for(let k=-7;k<=6;k++){
       const x=(k+.5)*1.32,paired=Math.abs(k+.5)<2||Math.abs(k+.5)>5;
       for(const a of paired?both:[0]){
         const u=x+a*.116;
         shaft(u,.147,2.794,4.51,paired?.095:.12,pearl,cream);
         box(cream,u,1.471,.116,.174,2.163,.192);
       }
       box(cream,x,8.309,.149,.235,.58,.243);
       if(k%2===0)figure(x,8.599,.125,.857,bronze);
       else lathe('#6c837b',x,8.582,.12,.148,.563,[[1,0],[1,.11],[.43,.2],[.44,.335],[1.122,.57],[1,.78],[.84,.87],[1.22,.95],[1.23,1]],12);
       if(k<6)for(let u=1;u<=5;u++)trim(cream,x+u*.22,8.264,.119,.065,.387,.092);
     }
     box(cream,0,8.491,.119,17.53,.077,.238);
     for(let i=-1;i<=1;i++){
       const x=i*6.57,w=i===0?4.246:2.94;
       box(cream,x,2.934,.296,w,.116,.536);
       for(const h of [3.036,3.39])box(bronze,x,h,.551,w,.036,.04);
       for(let b=-7;b<=7;b++){
         trim(bronze,x+b*w/15,3.208,.544,.025,.364,.037);
         hoop(brass,x+(b+.45)*w/15,3.212,.555,w*.027,.134);
       }
     }
     if(j%2===0){
       arc(cream,0,8.041,.202,1.935,.706);
       orb(mint,0,8.054,.052,1.881,.679,.126);
       hoop(gold,0,8.368,.315,.382,.368);orb(dark,0,8.368,.284,.359,.339,.048);
       for(const a of both)for(let i=0;i<5;i++)fineOrb(gold,a*(.113+i*.067),8.409+.041*i,.351,.048,.164,.047,-a*.85);
       figure(0,8.783,.095,1.003,bronze);
     }
   }
   face();box(zinc,0,8.034,0,16.88,.19,16.88);
 }
 function cathedral(kazan){
   const w=kazan?10:8,h=kazan?6.33:6.81,plaster=kazan?'#d8be93':'#b6afa4',r=kazan?5:4;
   const front=kazan?-1.73:-2.576,back=kazan?4.81:2.576;
   box(plaster,0,h/2,(front+back)/2,w-.48,h,back-front);
   for(const a of both){
     const depth=back-front;
     face(a*(w/2-.24),(front+back)/2,a*pi/2);
     for(let i=-2;i<=2;i++)windowBay(i*depth*.182,1.387,.017,depth*.099,3.328,true,i===0);
     for(const y of [.26,.817,5.2,h-.06])box(cream,0,y,.078,depth,.147,.177);
   }
   function portico(z,angle,main){
     face(0,z,angle);
     const depth=kazan?.92:1.398,span=w-.565;
     for(let i=0;i<5;i++)box(i%2?'#796b60':'#928377',0,.063+i*.127,depth/2-i*.047,span-.082*i,.126,depth-i*.094);
     box(ash,0,.321,.075,w-.31,.644,.176);
     for(let i=0;i<11;i++)trim('#857d74',0,.944+.462*i,.003,w-.523,.018,.018);
     for(const a of both){
       windowBay(a*w*.276,1.223,.053,.914,3.297,true,false);
       hoop(gold,a*w*.276,4.799,.127,.245);
     }
     if(main&&!kazan)entrance(0,.047,1.46,3.248,()=>loc('ИСААКИЕВСКИЙ СОБОР'));
     else{
       box(bronze,0,2.057,.075,1.682,3.01,.139);
       fan(0,3.543,.172,.841,bronze,gold);
       for(let i=-1;i<=1;i++)for(const j of both)trim(brass,.37*j,2.165+i*.863,.172,.59,.689,.039);
     }
     for(let k=0;k<8;k++){
       const x=(k-3.5)*span*.121;
       shaft(x,depth-.393,.628,4.617,.199,kazan?cream:rose,kazan?sand:brass,!kazan);
       if(!kazan)shaft(x,.386,.628,4.617,.163,rose,brass);
     }
     for(const [y,t,d,col] of [[5.308,.153,depth,cream],[5.524,.293,depth-.142,plaster],[5.741,.155,depth,cream]])box(col,0,y,d/2,span+.131,t,d);
     frieze(0,5.824,depth-.291,span,kazan?1.211:1.483,cream,true);
     if(!kazan)for(const a of [-1,0,1])figure(a*span*.486,a?5.912:7.329,depth-.192,a?.716:.93,bronze,!a);
   }
   portico(front,pi,true);
   if(!kazan)portico(back,0,false);
   else{
     face(0,back,0);
     for(let i=-3;i<=3;i++)windowBay(i*1.238,1.594,.029,.72,2.961,true,!i);
     face();
     // Return wings turn towards the avenue, leaving the pavement clear.
     for(const a of both)for(let j=0;j<11;j++){
       const t=j*pi/20,x=a*(.787+3.754*Math.sin(t)),z=front-1.12-1.748*(1-Math.cos(t));
       shaft(x,z,.132,4.331,.154,cream,sand);
       box(sand,x,.078,z,.57,.15,.619,0,0,t*a);
       if(j===10)box(cream,x,2.338,z,.589,4.582,.68);
       if(!j)continue;
       const u=(j-1)*pi/20,dx=a*3.754*(Math.sin(t)-Math.sin(u)),dz=1.748*(Math.cos(t)-Math.cos(u));
       for(const [y,col,depth] of [[4.543,cream,.652],[4.722,plaster,.591],[4.885,cream,.73]])box(col,x-dx/2,y,z-dz/2,Math.hypot(dx,dz)+.177,.184,depth,0,0,-Math.atan2(dz,dx));
     }
   }
   face();const mid=(front+back)/2;
   box(zinc,0,h+.041,mid,w-.357,.163,back-front+.07);
   cupola(0,h+.135,mid,kazan?2.04:2.187,kazan?verd:gold,true);
   if(!kazan)for(const a of both)for(const b of both){
     const x=a*3.019,z=b*1.902;
     box(ash,x,h+.451,z,1.116,.872,1.119);
     cupola(x,h+.874,z,.572,gold,false);
   }
 }
 function savior(){
   const brick='#a65338',green='#287467',lapis='#275481',tile='#d0994a';
   box(brick,0,2.761,0,5.52,5.522,3.518);
   for(let k=0;k<4;k++){
     const t=k*pi/2,d=k%2?2.751:1.751,w=k%2?3.5:5.5;
     face(Math.sin(t)*d,Math.cos(t)*d,t);
     for(let q=0;q<36;q++){
       const y=.805+.127*q;
       trim('#8d462f',0,y,.012,w,.009,.024);
       for(let b=-4;b<=4;b++)trim('#91452f',(b+(q%2)*.5)*w/10,y+.064,.012,.009,.119,.026);
     }
     for(const y of [.17,.453,.675,3.337,3.62,4.749,5.514])box(y<.67?ash:cream,0,y,.046,w+.138,.116,.129);
     for(let j=-1;j<=1;j++){
       const x=w*.325*j;
       if(j===0&&k%2===0){
         box(ink,x,1.191,.065,1.182,2.381,.137);
         fan(x,2.37,.143,.58,bronze,gold);
         for(const a of both){
           box('#654437',a*.265,1.21,.164,.49,2.2,.077);
           for(const y of [.6,1.72]){
             trim(brass,a*.265,y,.207,.382,.896,.046);
             trim('#573d32',a*.265,y,.231,.319,.838,.047);
             hoop(gold,a*.265,y,.261,.117,.154);
           }
         }
       }else windowBay(x,.976,.036,w*.129,2.04,true,!j);
       arc(tile,x,2.72,.104,w*.119,.578);
       for(const a of both)post(cream,x+a*w*.139,2.051,.109,.057,2.417);
       fan(x,4.078,.042,w*.116,lapis,cream);
       arc(gold,x,4.077,.131,w*.139,.649);
       orb(brick,x,5.511,-.16,w*.158,.943,.298);
       arc(cream,x,5.498,.105,w*.158,.936);
       arc(gold,x,5.509,.171,w*.12,.758);
       put(lunette,lapis,x,5.514,.157,w*.109,.686,1);
       hoop(gold,x,5.806,.184,.143,.152);
       fineOrb(tile,x,5.813,.213,.093,.102,.036);
       for(const a of both)fineOrb(green,x+a*.083,5.624,.19,.086,.179,.041,a*.463);
       for(let i=-3;i<=3;i++){
         trim(i%2?green:tile,x+i*w*.044,5.121,.048,w*.027,.142,.058,.785);
         trim(cream,x+i*w*.044,5.335,.052,.059,.061,.062);
       }
       for(let i=-2;i<=2;i++)trim(i%2?green:tile,x+i*w*.051,3.47,.122,.113,.113,.054,.785);
     }
   }
   face();
   const palettes=[[gold,'#5baa89',cream,'#365eac'],[lapis,cream,green,cream],['#bf3030',gold,cream,gold],[green,gold,lapis,gold],[lapis,cream,brick,cream]];
   let count=0;
   for(const [x,z,r,y] of [[0,0,1.079,8.326],[-1.798,-.974,.649,6.973],[1.798,.974,.649,6.973],[1.798,-.974,.649,6.973],[-1.798,.974,.649,6.973]]){
     post(cream,x,(5.45+y)/2,z,r*.733,y-5.45);
     spin(12,(a,b,t,j)=>put(cube,j%2?glass:brick,x+a*r*.737,(5.46+y)/2,z+b*r*.737,r*.203,(y-5.45)*.686,.049,0,0,t));
     for(const q of [.102,.213,.354])post(q>.25?green:gold,x,y-q,z,r*.834,.069);
     onion(x,y,z,r,r*1.719,palettes[count],count%3);count++;
   }
 }
 function arcade(w,d,h,tint,isMarket){
   box(tint,0,h/2,0,w-.44,h,d-.44);
   for(let side=0;side<4;side++){
     const angle=side*pi/2,edge=((side%2?w:d)-.44)/2,span=(side%2?d:w)-.38;
     face(Math.sin(angle)*edge,Math.cos(angle)*edge,angle);
     const n=Math.max(1,Math.round(span/(isMarket?2.13:1.73))),bay=span/n;
     for(const y of [.198,h*.481,h*.929,h-.02])box(cream,0,y,.084,span+.2,.144,.203);
     for(let j=0;j<n;j++){
       const x=bay*(j-(n-1)/2);
       for(let k=0;k<2;k++){
         const y=h*(.069+k*.459),r=bay*.38;
         windowBay(x,y,.019,isMarket?1.52*r:r*1.13,h*.317,isMarket||k===0,(j+side*2+k)%5===1);
         if(isMarket){
           arc(cream,x,y+h*.253,.182,bay*.45,h*.164);
           post(cream,x-bay/2,y+h*.098,.113,.111,h*.31);
           if(k)for(let b=-3;b<=3;b++)trim(bronze,x+b*bay*.11,y+.226,.21,.031,.51,.033);
           if(k)box(ironColor,x,y+.49,.209,bay,.05,.053);
         }else if(j%2===0)shaft(x-bay/2,.103,y-.189,h*.425,.093,cream,sand);
       }
     }
   }
   face();box(zinc,0,h+.08,0,w-.142,.163,d-.128);
 }
 const ironColor='#3c403c';
 function clock(x,y,z,r){
   put(cyl,brass,x,y,z,r*1.1,.129,r*1.1,0,pi/2);
   put(cyl,cream,x,y,z+.073,r,.034,r,0,pi/2);
   spin(12,(a,b,t)=>trim(ink,x+r*.821*a,y+r*.821*b,z+.103,.039,r*.183,.027,-t));
   trim(ink,x-.147*r,y+.213*r,z+.117,.05,r*.58,.032,.583);
   trim(ink,x+.308*r,y+.172*r,z+.128,.039,r*.788,.026,-1.073);
   orb(gold,x,y,z+.162,.076,.076,.04);
 }
 function spire(x,z,fort){
   const w=fort?2.56:4.654,h=fort?11.75:10.154,col=fort?'#cfb375':'#e2b864';
   box(col,x,h/2,z,w,h,w);
   for(let j=0;j<4;j++){
     const a=j*pi/2;face(x+w*.5*Math.sin(a),z+w*.5*Math.cos(a),a);
     for(const s of both)shaft(s*w*.404,.096,h-3.294,3.14,.134,cream,pearl);
     clock(0,h-1.424,.104,fort?.501:.754);
     if(!fort){
       box(ink,0,1.81,.052,2.4,3.62,.123);
       fan(0,3.61,.127,1.199,ink,cream);
       frieze(0,5.517,.038,w-.21,1.459,sand,true);
     }
   }
   face();
   box(cream,x,h+.073,z,w+.27,.23,w+.27);
   const r=w*.363;
   post(col,x,h+1.531,z,r*.767,2.963);
   spin(14,(a,b,t)=>{
     post(cream,x+a*r,h+1.58,z+b*r,.083,2.794);
     put(cube,glass,x+a*r*.799,h+1.681,z+b*r*.799,r*.166,1.824,.051,0,0,t);
   });
   for(const i of [.343,2.935,3.103])post(cream,x,h+i,z,r*1.122,.156);
   put(cap,gold,x,h+3.21,z,r*1.031,1.214,r*1.031);
   const y=h+4.39,sp=fort?19.312:12.081;
   lathe(gold,x,y,z,r,sp,[[.41,0],[.321,.037],[.225,.066],[.222,.101],[.039,1]],24);
   orb(gold,x,y+sp,z,.196,.198,.196);
   if(fort){figure(x,y+sp+.13,z,1.169,gold,true);cross(x+.41,y+sp+.762,z,1.34)}
   else{
     const Y=y+sp+.289;
     orb(gold,x,Y,z,.857,.134,.126);
     for(let j=-1;j<=1;j++){
       post(gold,x+j*.446,Y+.425,z,.023,j?.798:1.27);
       for(const b of [0,1])box(gold,x+.079+j*.446,Y+.282+b*.284,z,.29,.2,.046,.081);
     }
   }
 }
 function monument(alex){
   const h=alex?15.12:8.65,v=alex?.552:.708;
   for(const [y,w,t,col] of [[.125,2.359,.251,ash],[.319,2.113,.141,bronze],[.995,1.72,1.232,'#854d41'],[1.655,1.878,.153,bronze]]){
     box(col,0,y,0,w,t,w);
   }
   for(let j=0;j<4;j++){
     face(0,0,j*pi/2);
     box(bronze,0,1,.886,1.277,.843,.083);
     hoop(brass,0,1,.941,.289);
     for(const a of both)fineOrb(brass,a*.372,1.082,.94,.242,.06,.041,a*.53);
     if(!alex)for(let i=0;i<2;i++){
       const y=3.091+i*3.468+j%2*1.78;
       box(verd,0,y,.901,.473,.393,.922);
       box(bronze,0,y+.049,1.401,.423,.397,.519,0,-.476);
       box(brass,0,y+.262,1.136,.493,.053,1.06);
       for(const a of both)orb(cream,a*.211,y+.021,1.392,.031,.088,.11);
     }
   }
   face();
   lathe(alex?'#a6574b':'#a84631',0,1.72,0,v,h,[[1.24,0],[1.087,.047],[.861,.936],[1.094,.96],[1.094,1]],36);
   for(const [f,w] of [[0,1.41],[.028,1.27],[.951,1.12],[.986,1.223],[1,1.273]])post(bronze,0,1.763+h*f,0,w*v,.136);
   if(alex){
     box(bronze,0,h+1.909,0,1.579,.197,1.579);
     post(bronze,0,h+2.184,0,.434,.44);
     figure(0,h+2.392,0,1.649,bronze,true);
     cross(.576,h+2.404,0,1.772,bronze);
   }else{
     lathe(bronze,0,h+1.823,0,1,1,[[.334,0],[.338,.37],[.724,.649],[.82,.704],[.812,.831],[0,.832]]);
     spin(16,(a,b)=>post(bronze,a*.87,h+2.107,b*.87,.039,.549));
     put(ring,bronze,0,h+2.373,0,.879,.879,.857,0,pi/2);
   }
 }
 function build(id,r,h,tint,pt){
   begin(id,r.x,r.z);
   root.scale.setScalar(scale);
   r={...r,w:r.w/scale,d:r.d/scale};
   if(id==='zimn')palace();
   else if(id==='isaak'||id==='kazan')cathedral(id==='kazan');
   else if(id==='spas')savior();
   else{
     arcade(r.w,r.d,h,tint,id==='gost');
     if(id==='adm'||id==='ppk'){
       const [a,b]=id==='adm'?pt.admT:pt.ppkS;
       spire((a*unit-r.x)/scale,(b*unit-r.z)/scale,id==='ppk');
     }
     if(id==='birzha'){
       for(const a of both){
         face(0,a*(r.d/2-.206),a<0?pi:0);
         for(let j=0;j<8;j++)shaft((j-3.5)*r.w*.122,.031,.26,h-.43,.189);
         frieze(0,h,.006,r.w-.274,1.896,cream,true);
       }
     }
     if(id==='mosk'){
       face(0,-r.d*.5+.14,pi);
       box(tint,0,h+1.654,-1.16,2.597,3.484,2.59);
       clock(0,h+1.969,.194,.721);
       box(cream,0,h+3.419,-1.16,2.94,.23,2.89);
       lathe(verd,0,h+3.5,-1.16,1.35,1.228,[[1,0],[.543,.624],[.189,.94],[0,1]],8);
       post(gold,0,h+5.369,-1.16,.043,1.625);
     }
   }
   // Match the footprint to the available block independently of the cornice height.
   const profile={zimn:[17.9,17.9,3.2],isaak:[8,8,6.4],kazan:[10,10,5.1],spas:[6,4,5.8]}[id];
   if(profile)root.scale.set(r.w*scale/profile[0],profile[2],r.d*scale/profile[1]);
   finish();
   const a=r.w*scale/2,b=r.d*scale/2;
   solids.add(r.x-a,r.z-b,r.x+a,r.z+b,h*root.scale.y+.22);
 }
 function column(id,x,z){
   begin(id,x,z);monument(id==='alexander');finish();
   solids.add(x-1.13,z-1.13,x+1.13,z+1.13,id==='alexander'?19:11);
 }
 function update(x,z,quality){
   for(const {root,detail} of buildings){
     const dist=(root.position.x-x)**2+(root.position.z-z)**2;
     root.visible=dist<380**2;
     detail.visible=dist<(quality==='low'?32:quality==='mid'?51:73)**2;
   }
 }
 return {build,column,update};
}
