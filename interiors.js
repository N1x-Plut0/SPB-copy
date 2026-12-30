// Local coordinates in metres. The same furniture dimensions drive navigation.
function buildShopInterior(T,n,store,hour){
 const id=n.id,cathedral=id==='isaak',flat=id==='flat',roof=id==='roof';
 const abandoned=!!derelict[id];
 const shop=!abandoned&&!ADDRESSES[id]&&!flat&&!roof&&!cathedral,books=id==='books',flowers=id==='flowers';
 const world=new T.Scene(),cam=new T.PerspectiveCamera(66,1,.035,155);
 const {box:boxPart,cyl:C,glow:L,board:sign,finish}=metroKit(T,world,null,true);
 // The enclosing shell lets in daylight. Furniture casts shadows independently.
 const B=(c,x,y,z,a,b,h,rz=0,rx=0,ry=0,finish='s')=>
   boxPart(c,x,y,z,a,b,h,rz,rx,ry,finish==='s'&&y<3.21&&h<6&&a<6.4?'furniture':finish);
 const gold='#bf8d43',cream='#f3e3c3',walnut='#412b25',ink='#253038',accent=store.color;
 const wood=({library:'#b7824a',editions:'#674538',singer:'#51372c',books:'#563425',flowers:'#a78968'})[id]||'#70432d';
 const PI=Math.PI,w=cathedral?8:roof?5:3.55,d=cathedral?11:roof?7:4.45;
 const solids=[],spots=[],ellipses=[],darken=[],glass=[],owned=new Set();
 let seed=Array.from(id).reduce((a,c)=>a+c.charCodeAt(0),89);
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const pick=a=>a[Math.floor(rand()*a.length)];
 const orb=(c,x,y,z,a,b,h,rz=0,rx=0)=>ellipses.push([c,x,y,z,a,b,h,rz,rx]);
 const block=(x,z,width,depth)=>solids.push([x,z,width/2,depth/2]);
 const discBlock=(x,z,r)=>solids.push([x,z,r,r,true]);
 const spot=(key,label,x,z,r=1.37)=>spots.push({key,label,x,z,r});
 const shadow=(x,z,a,b)=>darken.push([x,z,a,b]);
 const post=(c,x,y,z,r,h)=>C(c,x,y,z,r,h,r,0,0,0,c===gold?'metal':'s');
 const plank=(x,y,z,a,b,h)=>B(wood,x,y,z,a,b,h,0,0,0,'wood');
 function pane(x,y,z,width,height){
   const m=new T.Mesh(new T.PlaneGeometry(width,height),new T.MeshBasicMaterial({
     side:T.DoubleSide,transparent:true,opacity:.14,depthWrite:false
   }));
   m.position.set(x,y,z);world.add(m);glass.push(m);
 }
 const light=new T.HemisphereLight(0xffefcf,0xb38470,.87);
 world.add(light);
 const sun=new T.DirectionalLight(0xffe5b5,.56);sun.position.set(-3,7,4);world.add(sun);
 const lamp=new T.PointLight(0xffca8d,1.01,cathedral?23:8,2);
 lamp.position.set(.4,cathedral?6:2.78,-.87);world.add(lamp);
 const view={shop:n,world,cam,x:0,z:d-1.8,yaw:0,pitch:cathedral?.13:-.105,age:0,spots,solids};
 function shade(x,y,z,length){
   post(walnut,x,y+length/2,z,.018,length);
   if(id==='chai'){
     orb('#c94a29',x,y-.087,z,.268,.278,.268);
     for(let i=-3;i<=3;i++)post(i%3?walnut:gold,x,y-.087+i*.074,z,Math.sqrt(.27**2-(i*.073)**2),i%3?.008:.04);
     post(gold,x,y-.405,z,.028,.185);
     C('#ad321e',x,y-.541,z,.018,.128,.048);
     return;
   }
   if(id==='bulka'||id==='cafe'){
     const finish=id==='bulka'?'#b95a36':ink;
     C(finish,x,y-.05,z,.094,.285,.341);
     post(gold,x,y-.197,z,.345,.022);
     post(walnut,x,y+.124,z,.053,.126);
     L('#ffebbe',x,y-.213,z,.461,.034,.461);
     return;
   }
   if(id==='pysh'){
     post(accent,x,y+.061,z,.129,.099);
     orb('#fff3d9',x,y-.148,z,.23,.236,.23);
     return;
   }
   post(gold,x,y,z,.065,.16);post(accent,x,y-.105,z,.267,.105);
   post(gold,x,y-.161,z,.273,.019);
   L('#ffdf9e',x,y-.183,z,.38,.035,.38);
   orb(cream,x,y-.21,z,.107,.122,.107);
 }
 function vase(x,y,z,size=1){
   post(pick(['#d6afa0','#74918a','#c3a064']),x,y+.14*size,z,.119*size,.28*size);
   post(gold,x,y+.273*size,z,.126*size,.016);
   for(let i=0;i<9;i++){
     const a=i*2.4,r=(.06+.113*rand())*size,u=x+Math.cos(a)*r,v=z+Math.sin(a)*r;
     const h=(.39+rand()*.24)*size;
     C('#486344',(x+u)/2,y+h*.5,(z+v)/2,.006,h+.02,.006,-(u-x)/h,(v-z)/h);
     orb('#607748',u,y+h*.71,v,.036,.097,.025,Math.sin(a)*.73);
     const c=pick(['#ecc6ad','#b94456','#f4e4ce','#99678b','#de806a']);
     for(let j=0;j<5;j++)orb(c,u+.031*Math.sin(1.257*j),y+h,v+.031*Math.cos(1.257*j),.028,.042,.029,j*.5);
     orb('#e8ab4a',u,y+h+.029,v,.018,.019,.018);
   }
 }
 function tea(x,y,z){
   post(gold,x,y+.052,z,.133,.089);orb('#bb8338',x,y+.249,z,.167,.193,.167);
   for(const h of [.108,.364,.405])post(gold,x,y+h,z,.155,.027);
   post(walnut,x,y+.47,z,.046,.121);
   for(const s of [-1,1])orb(walnut,x+s*.182,y+.27,z,.04,.07,.033);
   C(gold,x,y+.18,z+.164,.017,.17,.017,0,PI/2);post(gold,x,y+.18,z+.232,.018,.085);
 }
 const rings=[];
 function meal(x,y,z,k){
   if(id==='pysh'||id==='chai'){
     post(cream,x,y+.009,z,.129,.017);
     for(let i=0;i<2;i++)rings.push([x+i*.013,y+.054+i*.071,z,PI/2]);
     if(id==='pysh')for(let i=0;i<16;i++)orb(cream,x+.013+.075*Math.sin(i*.393),y+.162,z+.075*Math.cos(i*.393),.015,.004,.017);
   }else if(id==='bulka'){
     orb(k%2?'#cc8235':'#a55b2b',x,y+.073,z,.163,.082,.103);
     for(let i=-1;i<=1;i++)orb('#e9b566',x+.07*i,y+.146-.012*Math.abs(i),z,.012,.008,.058);
   }else{
     post(cream,x,y+.014,z,.11,.023);post('#ced9d6',x,y+.074,z,.069,.103);
     post('#502c1d',x,y+.129,z,.063,.005);orb(cream,x+.071,y+.078,z,.037,.028,.013);
   }
 }
 function volume(x,y,z,side=false){
   const c=pick(['#7f3630','#355353','#99733f','#526177','#542e32','#8e5c36']),h=.247+rand()*.13;
   B(c,x,y+h/2,z,side?.243:.087,h,side?.087:.243);
   for(const dy of [.038,h-.05,h-.076])B(gold,x,y+dy,z,side?.249:.081,.009,side?.081:.249);
 }
 function storefront(){
   // Actual openings and a shallow exterior street give parallax on approach.
   B(cream,0,3.32,d,2*w,.76,.12);
   for(const s of [-1,1]){
     const x=s*2.02;
     B(cream,x,.342,d,2.32,.684,.12);
     B(cream,3.357*s,1.489,d,.394,2.978,.12);
     B(cream,.787*s,1.487,d,.164,2.974,.12);
     B(walnut,.627*s,1.681,d-.08,.185,1.58,.095);
     pane(x,1.81,d-.067,2.31,2.28);
     for(let j=-2;j<=2;j++)B(walnut,x+j*.56,1.8,d-.1,.044,2.34,.056);
     for(const y of [.68,2.27,2.94])B(wood,x,y,d-.114,2.37,.062,.053);
     plank(x,.67,d-.18,2.43,.082,.37);
     for(let k=0;k<9;k++)B(accent,x+s*(.75+k*.045),1.88,d-.21+.04*Math.sin(4*k),.064,2.25,.12);
   }
   B(wood,0,.45,d-.08,1.44,.90,.095);
   B(wood,0,2.717,d-.08,1.44,.52,.095);
   pane(0,1.68,d-.134,1.08,1.57);
   const outside=(color,x,y,z,a,b,h,kind='street')=>B(color,x,y,z,a,b,h,0,0,0,kind);
   outside('#847f7f',0,-.14,14,110,.264,20);
   outside('#5f5d62',0,-.012,11,110,.019,6);
   for(const z of [7.85,14.15])outside('#b2a399',0,.019,z,100,.054,.238);
   for(let i=-4;i<=4;i++){
     const X=10*i,Z=16+Math.abs(i%3)*.39,H=8+Math.abs((i+2)%3)*.89;
     outside(['#b09678','#7b9691','#bd8a6d','#b5a27a'][(i+4)%4],X,H/2,Z+2,10,H,4);
     for(const y of [.28,2.7,H-.29,H])outside('#e2d6bf',X,y,Z,10,.186,.39);
     outside('#425062',X,H+.34,Z+1,10,.62,2);
     for(let j=-2;j<=2;j++){
       const u=X+1.94*j;
       for(const y of [1.53,4.05,6.55]){
         outside('#e7d8bd',u,y,Z-.055,1.17,1.92,.142);
         outside('#34465a',u,y,Z-.164,.959,1.674,.084,
           (i*7+j+Math.floor(y))%3===0?'opposite':'street');
         outside(cream,u,y,Z-.22,.053,1.74,.043);
         outside(cream,u,y+.343,Z-.22,1.02,.048,.045);
         outside(cream,u,y-.932,Z-.2,1.32,.108,.32);
       }
     }
   }
   for(const x of [-5,3.5]){
     outside(ink,x,1.56,7.19,.094,3.12,.094);
     outside(ink,x,3.1,7.19,.338,.107,.338);
     outside(cream,x,3.36,7.19,.254,.439,.254,'opposite');
     outside(ink,x,3.61,7.19,.372,.088,.372);
   }
   for(const x of [-.69,0,.69])B(gold,x,1.59,d-.158,.032,2.12,.039);
   orb(gold,-.48,1.03,d-.18,.053,.053,.062);
   sign(()=>loc('ВЫХОД'),0,2.86,d-.14,1.16,.255,PI,ink,cream);
 }
 function room(){
   B('#47342d',0,-.086,0,w*2,.142,d*2);
   const ceiling=({library:'#213964',singer:'#3c6262',editions:'#554942',books:'#764530',cafe:'#543e36',chai:'#48675c'})[id]||'#ece1c6';
   B(ceiling,0,3.74,0,2*w,.12,d*2);
   for(const s of [-1,1]){
     B('#d6bd98',s*w,1.85,0,.12,3.7,d*2);
     if(s<0)B('#dac399',0,1.85,s*d,w*2,3.7,.12);
     for(const y of [.1,1.02,3.42,3.56]){
       B(y>3?cream:walnut,s*(w-.084),y,0,.097,.102,d*2);
       if(s<0||y>3)B(y>3?cream:walnut,0,y,s*(d-.084),2*w,.102,.097);
     }
     for(let i=-7;i<=7;i++){
       B(accent,s*(w-.066),.535,i*.59,.048,.873,.576);

     }
   }
   storefront();
   if(!MARGINS[id]){
     for(const x of [-2.15,0,2.15])shade(x,2.91,-.69,.79);
     shade(0,2.93,2.04,.78);
   }

 }
 let owner;
 function furnishShop(){
   room();
   block(0,-1.84,6.12,1.06);shadow(0,-1.69,3.23,.79);
   discBlock(0,-2.581,.29);
   B(accent,0,.52,-1.84,5.98,1.04,.95);plank(0,1.07,-1.84,6.12,.1,1.06);
   for(const y of [.12,.88,1.04])B(gold,0,y,-1.339,6.02,.031,.036);
   for(let i=-5;i<=5;i++){
     B(walnut,.53*i,.49,-1.351,.474,.64,.042);
     B(accent,.53*i,.49,-1.313,.43,.601,.041);
   }
   sign(()=>store.sign,0,2.899,-d+.13,2.35,.638,0,accent,cream,()=>store.hours+loc('    •    ПЕТЕРБУРГ'),gold);
   for(const x of [-2.25,2.25]){
     block(x,-3.91,2.18,.81);
     B(walnut,x,1.41,-4.07,2.18,2.82,.47);
     for(let j=0;j<5;j++){
       const y=.49+j*.48;plank(x,y,-3.79,2.16,.062,.57);
       if(books)for(let i=-10;i<=10;i++)volume(x+i*.092,y+.033,-3.68);
       else if(flowers){if(j%2===0)for(const i of [-.66,0,.66])vase(x+i,y+.035,-3.66,.74)}
       else if(id==='bulka'){
         for(let i=-2;i<=2;i++){
           const u=x+i*.402;
           if(j%2===0)meal(u,y+.033,-3.65,j+i);
           else for(const side of [-1,1]){
             const a=u+side*.089;
             orb('#c47830',a,y+.238,-3.697,.079,.213,.071,-.19);
             for(let k=-1;k<=1;k++)orb('#f6c075',a+k*.019,y+.243+k*.097,-3.636,.048,.012,.01,.34);
           }
         }
       }
       else if(id==='pysh'){
         B(cream,x,y+.059,-3.68,1.98,.046,.415);
         for(let i=-3;i<=3;i++)for(let k=0;k<2+(i+j+3)%2;k++)rings.push([x+i*.262,y+.12+k*.076,-3.62,PI/2]);
       }
       else for(let i=-3;i<=3;i++){
         post(pick([accent,'#ac623f','#dcb277','#b9cdc5']),x+i*.275,y+.19,-3.66,.093,.3);
         post(gold,x+i*.275,y+.35,-3.66,.103,.034);
         B(cream,x+i*.275,y+.2,-3.565,.113,.083,.008);
       }
     }
   }
   for(const s of [-1,1]){
     const x=s*2.68;
     if(books||flowers){
       block(s*3.1,.89,.81,4.06);
       for(let j=0;j<(books?6:3);j++){
         const y=.37+j*(books?.42:.8);
         plank(s*3.12,y,.89,.65,.068,3.83);
         if(books)for(let i=-19;i<=19;i++)volume(s*3.03,y+.036,.89+i*.094,true);
         else for(let i=-2;i<=2;i++)vase(s*3.03,y+.036,.89+i*.739,.97);
       }
       for(const z of [-1.05,2.83])plank(s*3.12,1.47,z,.65,2.94,.072);
     }else{
       discBlock(x,1.5,.631);shadow(x,1.59,.91,1.59);
       post(walnut,x,.425,1.5,.094,.85);post(gold,x,.058,1.5,.36,.066);
       post(wood,x,.838,1.5,.631,.075);post(cream,x,.881,1.5,.59,.021);
       for(const a of [-1,1]){
         const z=1.5+a*.923;post(accent,x,.49,z,.289,.095);plank(x,.77,z+a*.27,.54,.57,.053);
         discBlock(x,z,.289);block(x,z+a*.27,.54,.053);
         for(const u of [-.194,.194])for(const v of [-.194,.194])plank(x+u,.235,z+v,.04,.47,.04);
         meal(x,.902,1.5+a*.342,1);
       }
       vase(x,.9,1.5,.52);
     }
   }
   if(books)for(let j=0;j<5;j++)B(j%2?ink:'#963831',1.39,1.152+j*.068,-1.6,.42,.062,.26,0,0,j*.08);
   else if(flowers)for(let j=0;j<4;j++)vase(1.07+j*.438,1.13,-1.69,1);
   else{
     for(let j=0;j<2;j++){
       const y=1.137+j*.272;
       B('#bdb09a',1.74,y,-1.754,2.28,.032,.623);
       for(let i=0;i<6;i++)meal(.838+i*.362,y+.017,-1.689,i);
     }
     for(const x of [.6,2.88])for(const z of [-1.45,-2.03])post(gold,x,1.42,z,.019,.598);
     plank(1.74,1.738,-1.74,2.36,.048,.694);
     sign(()=>id==='pysh'?loc('ПЫШКИ'):id==='bulka'?loc('СВЕЖИЙ ХЛЕБ'):id==='chai'?loc('ЧАЙ'):loc('КОФЕ'),1.72,1.004,-1.277,1.21,.179,0,ink,cream);
   }
   if(id==='chai'){
     tea(-1.47,1.127,-1.68);
     for(const side of [-1,1]){
       const x=side*1.278;
       for(const a of [-1,1])post('#d6a36e',x+a*.116,2.996,-1.97,.009,1.354);
       for(let j=0;j<7;j++){
         const a=PI*j/6;
         rings.push([x+.116*Math.cos(a),2.839-.59*Math.sin(a),-1.97,.32]);
       }
     }
   }else if(id==='cafe'){
     // Brass group heads, drip tray and porcelain cups warming on top.
     B(ink,-1.86,1.164,-1.82,1.23,.088,.65);
     B(accent,-1.86,1.412,-2.049,1.23,.51,.19);
     B('#a45334',-1.86,1.626,-1.82,1.23,.251,.65);
     for(const y of [1.511,1.739])B(gold,-1.86,y,-1.82,1.253,.022,.675);
     for(const x of [-2.199,-1.86,-1.521]){
       post(gold,x,1.468,-1.654,.068,.087);
       for(const y of [1.208,1.754,1.848])meal(x,y,-1.653,0);
       for(const a of [-1,0,1])orb(a===0?cream:ink,x+a*.076,1.617,-1.49,.027,.027,.021);
     }
   }
   else vase(-1.57,1.13,-1.7,.81);
   B(ink,-.82,1.235,-1.697,.378,.212,.345);
   for(let i=0;i<5;i++)for(let j=0;j<3;j++)post(cream,-.962+i*.069,1.35,-1.56-.069*j,.021,.029);
   const actor={books:0,flowers:4,cafe:3,bulka:1,pysh:8,chai:2}[id];
   owner=makeActor(T,null,'street'+actor,{h:1.17,umbOK:false});
   owner.position.set(0,0,-2.581);world.add(owner);
   owner.userData.arms.forEach(a=>{a.el.rotation.x=-.62});
   view.seats=!flowers&&!books;
   spot('trade',loc('К прилавку'),0,-1.31,2.12);
 }
 function interiorExtras(){
   return {world,w,d,B,C,L,sign,orb,post,plank,block,discBlock,spot,shadow,pane,shade,room,vase,tea,rand,pick,volume,PI,wood,walnut,cream,gold,ink,accent};
 }
 const haunt=abandoned?forgottenRoom(T,id,interiorExtras()):null;
 if(!abandoned){
   if(ADDRESSES[id])furnishAddress(T,id,interiorExtras());
   else if(shop)furnishShop();
   else buildStoryPlace(T,id,interiorExtras());
 }
 spot('exit',roof?loc('В коммуналку'):loc('Выйти'),0,d-.19,.87);
 const daylight=abandoned||roof||cathedral?null:decorateSalon(T,id,interiorExtras(),owned);
 finish();
 const temp=new T.Object3D();
 if(rings.length){
   const pastries=new T.InstancedMesh(new T.TorusGeometry(.075,.038,8,18),new T.MeshPhongMaterial({color:'#d58337',shininess:4}),rings.length);
   rings.forEach(([x,y,z,angle],i)=>{
     temp.position.set(x,y,z);temp.rotation.set(angle,0,0);temp.updateMatrix();
     pastries.setMatrixAt(i,temp.matrix);
   });
   world.add(pastries);
 }
 if(ellipses.length){
   const mesh=new T.InstancedMesh(new T.SphereGeometry(1,14,9),new T.MeshPhongMaterial({specular:0x29211b}),ellipses.length);
   ellipses.forEach(([c,x,y,z,a,b,h,rz,rx],i)=>{
     temp.position.set(x,y,z);temp.scale.set(a,b,h);temp.rotation.set(rx,0,rz);temp.updateMatrix();
     mesh.setMatrixAt(i,temp.matrix);mesh.setColorAt(i,new T.Color(c));
   });world.add(mesh);
 }
 const sideLights=[],opposite=[];
 if(!roof){
   sun.position.set(cathedral?14:-3.9,cathedral?9:8,cathedral?3:10);
   sun.color.set('#e0edff');sun.castShadow=true;
   const r=cathedral?15:6;
   Object.assign(sun.shadow.camera,{left:-r,right:r,bottom:-r,top:r,near:.1,far:42});
   sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(1024,1024);
   sun.shadow.bias=-.00023;sun.shadow.normalBias=.013;
   world.traverse(o=>{
     if(!o.isMesh||!o.material.isMeshPhongMaterial)return;
     if(o.material.name==='opposite')opposite.push(o.material);
     o.receiveShadow=true;
     o.castShadow=['wood','furniture','metal','marble'].includes(o.material.name)||
       (o.isInstancedMesh&&o.geometry.type==='SphereGeometry');
   });
   for(const a of [-1,1]){
     const l=new T.PointLight(0xffc489,1,cathedral?12:4.7,2);
     l.position.set(a*(cathedral?5.9:2.16),cathedral?4:2.52,cathedral?1:-.687);
     world.add(l);sideLights.push(l);
   }
   light.color.set('#e5e3e4');light.groundColor.set('#ad8872');
 }
 const shadowGeo=new T.CircleGeometry(1,32),shadowMat=new T.MeshBasicMaterial({color:0x23140f,transparent:true,opacity:.19,depthWrite:false});
 for(const [x,z,a,b] of darken){
   const o=new T.Mesh(shadowGeo,shadowMat);o.position.set(x,.019,z);o.scale.set(a,b,1);o.rotation.x=-PI/2;world.add(o);
 }
 const sky=new T.Color();world.background=sky;
 let skyMesh,skyNight;
 if(roof){
   world.fog=new T.Fog(0xc3abba,14,72);
   const g=new T.SphereGeometry(110,48,36);
   g.setAttribute('color',new T.BufferAttribute(new Float32Array(g.attributes.position.count*3),3));
   skyMesh=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,depthWrite:false}));
   skyMesh.renderOrder=-1;
   world.add(skyMesh);
 }
 view.setTime=(h,f={},weather='clear')=>{
   if(roof)world.userData.lamps.forEach((m,j)=>{m.material.color.set(f.voice>=3||[1,0,2].indexOf(j)<(f.lights||0)?0xffe392:0x455065)});
   const night=h>=22||h<5;
   if(roof&&night!==skyNight){
     skyNight=night;
     const {position,color}=skyMesh.geometry.attributes;
     const horizon=new T.Color(night?'#ffcdad':'#f5e8d2'),high=new T.Color(night?'#4d598c':'#5286b6');
     const middle=new T.Color(night?'#c3a7c7':'#aac8de'),c=new T.Color();
     for(let i=0;i<position.count;i++){
       const k=Math.max(0,position.getY(i)/110);
       c.copy(horizon).lerp(middle,Math.min(1,5*k)).lerp(high,Math.min(1,k*1.43));
       color.setXYZ(i,c.r,c.g,c.b);
     }
     color.needsUpdate=true;
   }
   sky.set(night?'#e5b9b1':'#afcddd');
   if(roof){world.fog.color.copy(sky);light.intensity=night?.79:1.17;sun.intensity=night?.38:.73}
   if(!roof){
     const clear=weather==='clear';
     const daylightFactor=Math.min(1,Math.max(0,(Math.cos((h-13)*PI/12)+.38)*1.47))*(clear?1:.41);
     for(const m of opposite)m.emissive.set('#ffbb72').multiplyScalar((1-daylightFactor)*(clear?.77:.93));
     if(!clear)sky.set(night?'#6c7898':'#b3bec9');
     if(daylight){daylight.value=daylightFactor;daylight.story?.(f)}
     sun.intensity=(cathedral?.51:.56)*daylightFactor+.038;
     light.intensity=(books?.382:.47)+.17*daylightFactor+(clear?0:.083);
     lamp.intensity=(cathedral?.71:books?.843:1.09)-.35*daylightFactor;
     for(const l of sideLights)l.intensity=1.34-.78*daylightFactor;
   }
   if(abandoned){
     haunt?.(f,view);sun.intensity=.033;light.intensity=.29;
     lamp.color.set(id==='cinema'?'#c6d8ff':'#ffc780');lamp.intensity=1.38;
     sideLights.forEach(l=>{l.color.set('#719baf');l.intensity=.41});
   }
   for(const m of glass)m.material.color.set(night?'#7d8daa':'#e1daca');
 };
 view.setTime(hour);
 view.fits=(x,z)=>Math.abs(x)<w-.38&&Math.abs(z)<d-.42&&
   !solids.some(([a,b,u,v,round])=>{
     if(round)return (x-a)**2+(z-b)**2<(u+.31)**2;
     return Math.max(0,Math.abs(a-x)-u)**2+Math.max(0,Math.abs(b-z)-v)**2<.31**2;
   });
 view.animate=(dt,move,turn,pitch,trip,still)=>{
   view.age+=dt;view.yaw+=turn;view.pitch=Math.max(-1.22,Math.min(1.36,view.pitch+pitch));
   const q=Math.sin(view.yaw),c=Math.cos(view.yaw);
   const dx=dt*2.73*(move[0]*c+move[1]*q),dz=dt*2.73*(move[0]*q-move[1]*c);
   const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.1));
   for(let i=0;i<steps;i++){
     if(view.fits(view.x+dx/steps,view.z))view.x+=dx/steps;
     if(view.fits(view.x,view.z+dz/steps))view.z+=dz/steps;
   }
   const eye=1.573+(flat&&view.x>1.63?Math.max(0,-view.z-1.36)*.55:0);
   cam.position.set(view.x,eye,view.z);
   cam.lookAt(view.x+q,eye+Math.tan(view.pitch),view.z-c);
   if(owner){
     const u=owner.userData,a=Math.atan2(view.x,view.z-owner.position.z);
     owner.rotation.y=a*.45;u.head.rotation.y=a*.48;
     u.head.rotation.x=still?0:.035*Math.sin(view.age*1.31);
     u.expression(view.age,dt,a*.1,true,still);
   }
 };
 view.draw=(renderer,quality)=>{
   sun.castShadow=!roof&&quality!=='low';
   renderer.render(world,cam);
 };
 view.dispose=()=>{
   if(sun.shadow.map)sun.shadow.map.dispose();
   if(owner){world.remove(owner);owner.traverse(o=>{if(o.material)owned.add(o.material)})}
   world.traverse(o=>{if(!o.isMesh)return;owned.add(o.geometry);owned.add(o.material);if(o.material.map)owned.add(o.material.map);if(o.isInstancedMesh&&o.dispose)o.dispose()});
   owned.add(shadowGeo);owned.add(shadowMat);owned.forEach(o=>o.dispose());
 };
 return view;
}

function buildStoryPlace(T,id,kit){
 const {world,w,d,B,C,L,sign,orb,post,plank,block,spot,shadow,pane,shade,room,vase,tea,rand,pick,PI,wood,walnut,cream,gold,ink,accent}=kit;
 const gild=(x,y,z,a,b,c,rz=0)=>B(gold,x,y,z,a,b,c,rz,0,0,'metal');
 function cross(x,y,z,s){
  gild(x,y,z,.09*s,1.64*s,.094*s);
  for(const [a,h,angle] of [[.43,.47,0],[.95,.16,0],[.61,-.36,-.28]])gild(x,y+h*s,z,a*s,.074*s,.09*s,angle);
 }
 if(id==='isaak'){
   const pink='#9e6652',green='#247365';
   B('#84756a',0,-.12,0,16,.2,22);
   for(let i=-8;i<8;i++)for(let j=-11;j<11;j++){
     const edge=Math.abs(i+.5),z=Math.abs(j+.5);
     const dark=edge===3.5||z===7.5||edge+z===5;
     B(dark?'#524841':(i+j)%2?'#c3b4a2':'#ddd2bc',i+.5,-.024,j+.5,.994,.048,.994,0,0,0,'granite');
   }
   for(const side of [-1,1]){
     B('#e4cdac',8*side,6,0,.25,12,22);
     B('#d9c5aa',0,6,11*side,16,12,.26);
     for(const y of [.24,5.86,6.3,10.95]){
       B(cream,7.72*side,y,0,.57,.35,22);gild(7.4*side,y,0,.12,.092,22);
     }
     for(const z of [-8,-4,0,4,8]){
       const x=side*4.83;
       block(x,z,1.75,1.75);shadow(x,z,1.4,1.32);
       B('#766454',x,.31,z,1.73,.62,1.73,0,0,0,'granite');
       C(pink,x,3.54,z,.645,5.84,.645,0,0,0,'marble');
       for(const [y,r] of [[.66,.86],[.85,.735],[6.06,.681],[6.3,.823],[6.49,.91]])post(gold,x,y,z,r,.135);
       for(let i=0;i<18;i++){
         const a=PI*i/9;
         orb(gold,x+.69*Math.sin(a),6.18,z+.69*Math.cos(a),.105,.341,.109,.23*Math.sin(a));
       }
       B(cream,x,6.83,z,1.88,.56,1.88);
       for(const y of [.988,5.911,6.546,7.07])post(gold,x,y,z,y>6.4?.932:.665,.042);
       for(const b of [-1,1]){
         gild(x,6.712,z+b*.946,1.896,.044,.044);
         for(let j=-4;j<=4;j++)gild(x+j*.195,6.88,z+b*.944,.104,.105,.067,PI/4);
       }
       L('#fff3cb',side*7.83,3.94,z,.08,3.5,1.66);
       for(const a of [-1,0,1])gild(side*7.72,3.94,z+a*.86,.1,3.54,.055);
       for(const h of [2.2,3.7,5.68])gild(side*7.72,h,z,.09,.079,1.76);
       for(let j=0;j<=12;j++){
         const angle=j*PI/12;
         B(j%2?gold:cream,side*7.73,5.68+Math.sin(angle)*.87,z+.87*Math.cos(angle),.145,.152,.239,0,-angle);
       }
       for(const a of [-1,1]){
         B('#516b68',side*7.823,3.919,z+a*1.228,.147,3.703,.499,0,0,0,'marble');
         B(gold,side*7.719,3.919,z+a*1.228,.064,3.802,.037);
       }
       if(z<8)for(let i=0;i<21;i++){
         const a=i*PI/20;
         B(cream,x,6.81+1.98*Math.sin(a),z+2+2*Math.cos(a),1.2,.47,.346,0,-a);
       }
     }
   }
   for(const s of [-1,1]){
     B(cream,s*6.3,10.95,0,3.55,.2,22);
     B(cream,0,10.95,8*s,9.2,.2,6.1);
   }
   const dome=new T.Mesh(new T.SphereGeometry(6.84,56,22,0,2*PI,0,PI/2),new T.MeshPhongMaterial({color:'#608299',side:T.BackSide}));
   dome.position.y=10.86;world.add(dome);
   for(let j=0;j<32;j++){
     const a=j*PI/16;
     for(let i=0;i<11;i++){
       const b=(i+.5)*PI/24,r=6.67*Math.cos(b);
       B(gold,r*Math.sin(a),10.84+6.67*Math.sin(b),r*Math.cos(a),.085,.896,.084,0,-b,a,'metal');
     }
     const x=6.46*Math.sin(a),z=6.46*Math.cos(a);
     C(cream,x,10.3,z,.155,1.13,.155);post(gold,x,10.84,z,.23,.16);
     orb('#ffecbe',x,10,z,.1,.211,.1);
   }
   post(gold,0,16.96,0,1.46,.2);post(wood,0,12.62,0,.046,8.62);
   for(const [y,r] of [[8.1,1.36],[8.77,.77]]){
     post(gold,0,y,0,r,.07);
     for(let i=0;i<18;i++){
       const x=r*Math.sin(i*PI/9),z=r*Math.cos(i*PI/9);
       post(gold,x,y+.129,z,.041,.32);
       L('#ffedaf',x,y+.34,z,.077,.164,.077);orb(gold,x,y-.14,z,.058,.164,.058);
     }
   }
   block(0,-9.73,16,2.35);
   for(let i=-3;i<=3;i++){
     const x=i*2.15;
     B(cream,x,4.1,-9.73,2.17,8.2,.65,0,0,0,'marble');
     B(i?ink:'#744331',x,2.66,-9.33,1.56,4.53,.17);
     for(const s of [-1,1])gild(x+s*.754,2.66,-9.16,.076,4.49,.1);
     for(const y of [.45,4.89,5.24,7.74])gild(x,y,-9.13,2.18,.124,.24);
     for(const y of [1,2.68,4.27]){
       gild(x,y,-9.199,.71,.71,.095,PI/4);
       B('#663735',x,y,-9.143,.569,.569,.034,PI/4);
       for(let j=0;j<8;j++){
         const a=j*PI/4;
         orb(gold,x+.187*Math.sin(a),y+.187*Math.cos(a),-9.117,.048,.114,.036,-a);
       }
       orb('#f5cc80',x,y,-9.068,.078,.078,.046);
     }
     for(const a of [-1,1])gild(x+a*.638,2.669,-9.162,.024,4.179,.049);
     for(const y of [1.828,3.47])for(let j=-3;j<=3;j++)gild(x+.172*j,y,-9.153,.061,.061,.065,PI/4);
     for(let j=0;j<=18;j++){
       const a=j*PI/18;
       gild(x+.804*Math.cos(a),5.423+.804*Math.sin(a),-9.143,.129,.129,.118,a);
     }
     cross(x,6.51,-9.21,i?.89:1.6);
     const u=x-.995;
     C(i===0||i===1?'#2f5380':green,u,2.88,-8.96,.27,4.85,.27,0,0,0,'marble');
     for(const y of [.42,.63,5.22,5.37])post(gold,u,y,-8.96,.368,.116);
   }
   sign(()=>loc('ВЫХОД'),0,3.23,10.72,1.56,.36,PI,ink,cream);
   for(const s of [-1,1])B(wood,s*.81,1.45,10.81,1.61,2.9,.2);
   for(const x of [-2.46,2.46]){
     block(x,-3.75,1.17,1.17);shadow(x,-3.75,.94,.85);
     post(gold,x,.62,-3.75,.11,1.19);
     for(const y of [.09,1.17])post(gold,x,y,-3.75,.52,.079);
     for(let j=0;j<22;j++){
       const a=j*2.4,r=.44*Math.sqrt(j/22),h=.13+.28*rand(),u=x+r*Math.cos(a),v=-3.75+r*Math.sin(a);
       post(cream,u,1.21+h/2,v,.017,h);
       L('#ffbf48',u,1.25+h,v,.029,.071,.03);
     }
     const l=new T.PointLight(0xff922b,.98,3);l.position.set(x,1.8,-3.75);world.add(l);
     spot('candle',loc('Зажечь свечу'),x,-3.75,1.89);
   }
   spot('listen',loc('Прислушаться под куполом'),0,0,1.7);
   post(gold,0,.007,0,1.42,.013);post('#574c44',0,.015,0,1.38,.009);
   for(let i=0;i<8;i++)B(cream,.63*Math.sin(i*PI/4),.022,.63*Math.cos(i*PI/4),.072,.007,1.28,0,0,i*PI/4);
 }else if(id==='flat'){
   room();
   block(-2.81,-.79,1.22,5.34);block(0,-3.91,3.3,.91);
   for(let j=0;j<3;j++){
     const z=-2.51+j*1.53;
     B('#445648',-3.31,1.24,z,.226,2.48,1.29);
     sign(String(6+j),-3.174,1.79,z,.23,.215,PI/2,walnut,cream);
     orb(gold,-3.109,1.056,z+.45,.066,.045,.045);
   }
   plank(-2.54,.84,-.9,.88,.089,3.58);
   for(const z of [-2.54,.74])for(const x of [-2.84,-2.25])plank(x,.42,z,.07,.84,.07);
   for(let i=0;i<3;i++){
     const z=-1.98+i*.68;
     post(cream,-2.44,.944,z,.113,.14);post('#6d3518',-2.44,1.017,z,.096,.012);
   }
   tea(-2.55,.898,.24);vase(-2.44,.895,-2.46,.71);
   B(accent,0,.58,-3.93,2.74,1.16,.83);plank(0,1.2,-3.93,2.89,.093,.95);
   for(let j=-2;j<=2;j++)orb(gold,.489*j,.85,-3.49,.044,.044,.033);
   B(wood,0,1.548,-3.85,1.031,.58,.43);
   B('#dab170',0,1.54,-3.624,.898,.423,.032);
   for(let j=0;j<18;j++)B(walnut,j*.034-.215,1.57,-3.589,.018,.27,.018);
   for(const x of [-.35,.35])C(ink,x,1.497,-3.57,.066,.09,.066,0,PI/2);
   sign(()=>loc('КВАРТИРА  17'),0,2.61,-4.312,1.94,.338,0,accent,cream);
   spot('radio',loc('Настроить приёмник'),0,-3.384,1.59);
   spot('tea',loc('Прочитать записку'),-2.19,-.52,1.45);
   B(cream,-2.231,.893,-.542,.228,.013,.34,0,0,.18);
   for(let j=0;j<12;j++){
     const z=-1.44-j*.231;
     plank(2.51,.063+j*.126,z,1.73,.132,.233);
     gild(2.51,.123+j*.126,z+.1,1.73,.016,.023);
     post(walnut,1.689,.58+j*.126,z,.034,1.12);
   }
   block(1.63,-2.79,.14,2.86);
   B(walnut,1.689,1.787,-2.72,.097,.093,3.19,0,.5);
   B(wood,2.5,2.53,-4.33,1.64,2.32,.186);
   sign(()=>loc('НА КРЫШУ   ↑'),2.5,3.12,-4.219,1.37,.262,0,ink,cream);
   spot('up',loc('На крышу'),2.53,-3.93,1.19);
   spot('rest',loc('Дождаться вечера'),0,2.45,1.23);
 }else{
   for(let i=-12;i<=12;i++){
     B(i%2?'#506574':'#536775',.4*i,-.083,0,.4,.166,14);
     B('#394a56',.4*i+.193,.023,0,.018,.046,14);
   }
   for(const s of [-1,1]){
     for(const y of [.28,.94]){
       B(ink,s*4.81,y,0,.062,.057,14);B(ink,0,y,s*6.88,9.71,.057,.06);
     }
     for(let j=-6;j<=6;j++)post(ink,s*4.82,.47,j,.026,.94);
     for(let j=-4;j<=4;j++)post(ink,j,.47,6.88*s,.026,.94);
     for(let j=0;j<2;j++){
       const x=s*3.52,z=3.36-j*6.51;
       block(x,z,1.25,1.04);shadow(x,z,1.08,.91);
       for(let y=0;y<11;y++)B(y%2?'#884738':'#a35c47',x,y*.164+.082,z,1.19,.159,1.04);
       B('#393d46',x,1.83,z,1.32,.1,1.19);
       for(const k of [-1,1])post(ink,x+.32*k,2.06,z,.183,.44);
     }
   }
   for(let i=0;i<68;i++){
     const a=2*PI*i/68,r=16+rand()*33,x=r*Math.sin(a),z=r*Math.cos(a),y=-5+rand()*6;
     B(pick(['#78656a','#957a70','#948b7e','#616878']),x,y-5,z,5,10,6);
     B('#485561',x,y+.079,z,5.25,.28,6.25);
     for(let j=0;j<4;j++){
       const u=x+j-1.6;
       B('#654c48',u,y+.55,z,.44,.95,.55);
       if(z>0) L('#ffce85',u,y-1.15,z-3.02,.47,.74,.04);
       else L('#edb275',u,y-1.15,z+3.02,.47,.74,.04);
     }
   }
   B('#baa386',-8,-2.22,-22,9,7,6);
   post('#b69b6f',-8,2,-22,2.76,2.62);orb(gold,-8,3.19,-22,2.89,2.78,2.89);
   post(gold,-8,6.28,-22,.57,.97);cross(-8,7.22,-22,.81);
   for(let j=0;j<3;j++){
     const x=(j-1)*2.95;
     post(ink,x,.594,-6.51,.07,1.18);post(gold,x,1.13,-6.51,.195,.13);
     const lantern=new T.Mesh(new T.CylinderGeometry(.172,.143,.39,8),new T.MeshBasicMaterial());
     lantern.position.set(x,1.343,-6.51);world.add(lantern);
     (world.userData.lamps ||= []).push(lantern);post(ink,x,1.59,-6.51,.228,.093);
     sign(String(j+1),x,.888,-6.372,.242,.243,0,ink,cream);
     spot('lamp'+j,loc('Фонарь ')+(j+1),x,-6.32,1.31);
   }
   B(walnut,0,1.18,6.78,2.12,2.38,.35);sign(()=>loc('ВНИЗ'),0,1.51,6.585,1.1,.306,PI,ink,cream);
   spot('rest',loc('Дождаться белой ночи'),0,4.87,1.24);
   B('#7a4b34',0,.026,4.87,2,.022,1.47);
 }
}
