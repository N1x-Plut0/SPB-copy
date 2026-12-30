// The plaques face the walkable approach, including the two palace facades.
function storyDoor(T,scene,n,K,solids,daylight,wallOffset){
 const root=new T.Group(),{box:B,cyl:C,ring:R,board:sign,glow:L,finish}=metroKit(T,root,daylight);
 const {dx,dy,width:w,id}=n,style=STORY_PLACES[id],singer=id==='singer';
 const brass='#d5ac65',ink='#272129',trim='#f5e3c2',dark=style.color;
 const px=n.x*K-wallOffset*dx,pz=n.y*K-wallOffset*dy;
 root.position.set(px,0,pz);root.rotation.y=n.angle;scene.add(root);
 solids.facade(px,pz,dx,dy,w,-.04,.375,3.6);
 B(dark,0,1.64,.076,w,3.28,.18);
 B(ink,0,1.29,.203,1.64,2.58,.088);
 const glass=derelict[id]?'#29393a':singer?'#84a8a0':id==='flat'?'#b19369':'#ffdb9c';
 for(const a of [-1,1]){
   const x=a*(w*.25+.397),sx=w/2-.94;
   B(glass,x,1.367,.183,sx,1.957,.043,0,0,0,'litPane');
   for(let j=-3;j<=3;j++){
     B(dark,x+sx*j/7,1.38,.219,.028,2.02,.053);
     if(id==='library'||id==='editions'||singer)for(let i=0;i<3;i++){
       const h=.21+.071*((j+9+i)%3);
       B([dark,ink,'#a05944','#486b60'][(j+5+i)%4],x+sx*j/7,.46+.569*i+h/2,.247,sx*.118,h,.061);
       B(brass,x+sx*j/7,.51+.569*i,.286,sx*.094,.019,.012);
     }
   }
   if(derelict[id])for(let j=-1;j<=1;j++)B('#765545',x,1.35+j*.56,.304,sx,.153,.084,a*.28*(j||-1));
   for(const h of [.411,.98,1.55,2.116])B(dark,x,h,.242,sx,.067,.072);
   for(const u of [.824,w*.5-.093]){
     C(n.wall?'#a96d56':dark,a*u,1.318,.267,.105,2.635,.097);
     for(const y of [.15,.252,2.41,2.53])B(brass,a*u,y,.252,.267,.069,.216);
   }
   B('#714532',a*.37,1.232,.232,.712,2.44,.061,0,0,0,'wood');
   B('#364041',a*.372,1.531,.274,.572,1.486,.042,0,0,0,'pane');
   for(const h of [.679,.754,1.939,2.31])B(brass,a*.37,h,.309,.61,.023,.02);
   B(brass,a*.142,1.226,.321,.037,.362,.07);
   B(brass,a*.78,2.821,.3,.025,.401,.02);
   // Brass kickplates, lock escutcheons and bevelled lower door panels.
   B(brass,a*.37,.114,.275,.636,.122,.023);
   B(ink,a*.37,.422,.269,.499,.346,.026);
   B('#714532',a*.37,.422,.286,.445,.298,.017);
   B(brass,a*.14,1.023,.304,.093,.131,.018);
   C(ink,a*.14,1.023,.319,.019,.019,.019,0,Math.PI/2);
   for(const y of [.316,1.217,2.17])C(brass,a*.721,y,.291,.022,.119,.022);
   for(const b of [-1,1]){
     B(brass,a*.37+b*.283,1.49,.307,.021,1.622,.013);
     B(dark,a*.37+b*.163,2.122,.313,.021,.353,.025,b*.643);
   }
 }
 B(brass,0,2.927,.204,w,.617,.092);
 sign(()=>style.sign,0,id==='marel'?2.983:2.925,.259,w-.064,id==='marel'?.446:.556,0,dark,trim,id==='marel'?'':()=>style.address||loc('Петербург'));
 for(let i=-1;i<=1;i++)B(i===0?brass:dark,0,3.317+i*.062,.184,w+.096,.06,.426);
 // Shallow curved bays continue above the shopfronts. Keep projections over
 // the pavement above head height and account for them in the camera sweep.
 const hotel=id==='marel';
 if(singer||hotel){
   const stone=hotel?'#d7b494':'#67877c',clad=hotel?'#9e7159':'#244944';
   const roof=hotel?5.85:6.23;
   B(stone,0,(roof+3.36)/2,.046,w,roof-3.36,.091);
   for(const y of [3.54,roof-.35,roof-.145,roof])B(y===roof?clad:trim,0,y,.159,w+.116,.1,.295);
   for(const side of [-1,1]){
     const x=side*w*.298;
     for(let j=-2;j<=2;j++){
       const t=j*.237,u=x+.949*Math.sin(t),p=.956*Math.cos(t)-.594;
       B(j===-1?'#d6ad79':'#344d54',u,4.529,p,.236,1.63,.044,0,0,t,j===-1?'litPane':'pane');
       B(clad,u+.099*Math.cos(t),4.529,p-.099*Math.sin(t)+.026,.038,1.685,.078,0,0,t);
       for(const y of [3.719,4.91,5.311])B(brass,u,y,p+.036,.248,.041,.058,0,0,t);
     }
     for(const a of [-1,1])C(trim,x+.623*a,4.536,.154,.082,1.789,.082);
     B(stone,x,3.622,.36,1.494,.132,.746);
     for(let k=-4;k<=4;k++){
       const u=x+k*.149;
       R(clad,u,3.971,.677,.074,.196,.101);
       B(ink,u,3.971,.676,.013,.496,.032);
     }
     for(const y of [3.742,4.198])B(ink,x,y,.673,1.407,.042,.045);
     B(brass,x,4.226,.673,1.41,.015,.042);
     for(let j=0;j<18;j++){
       const t=Math.PI*j/17;
       B(clad,x+.599*Math.cos(t),5.297+Math.sin(t)*.267,.257,.119,.069,.312,Math.atan2(.267*Math.cos(t),-.599*Math.sin(t)));
     }
   }
   solids.facade(px,pz,dx,dy,w,.29,.732,roof+.08,3.45);
 }
 if(hotel){
   // Maroon fan canopy with gold edging and a projecting enamel sign.
   for(let k=-7;k<=7;k++){
     const t=k*.094,x=1.43*Math.sin(t),y=1.305+1.259*Math.cos(t);
     B(k%2?'#6d2639':'#883547',x,y,.688,.143,.057,.917,-t);
     B(brass,x,y,1.145,.143,.042,.054,-t);
     B(dark,x,y-.094,1.126,.142,.149,.041);
     if(k%2===0)L('#ffda87',x,y-.176,1.119,.042,.038,.039);
   }
   for(const a of [-1,1]){
     B(ink,a*.91,2.546,.736,.035,.039,.865,0,.46);
     C(ink,a*.91,2.531,.879,.022,.62,.022);
   }
   const x=w*.41;
   B(ink,x,3.48,.748,.074,.088,1.32);
   for(const z of [.605,1.21])C(brass,x,3.359,z,.021,.279,.021);
   B(brass,x,2.921,.914,.102,.692,.911);
   for(const a of [-1,1])sign('MAREL',x+a*.057,2.921,.914,.859,.643,a*Math.PI/2,dark,trim,'HOTEL');
   solids.facade(px,pz,dx,dy,1.984,.375,1.195,2.752,2.11);
 }
 if(singer){
   for(const a of [-1,1])for(let i=0;i<3;i++){
     C('#305450',a*(1.53+.23*i),4.826,.284,.093,2.96,.097);
     C(brass,a*(1.53+.23*i),6.211,.288,.107,.193,.11);
   }
   C(dark,0,6.236,0,1.731,.21,1.62);
   for(let j=0;j<16;j++){
     const t=2*Math.PI*j/16;
     C('#418077',Math.sin(t)*1.27,7,Math.cos(t)*1.27,.091,1.626,.091);
   }
   const cap=(y,r,col)=>{
     const mesh=new T.Mesh(new T.SphereGeometry(r,36,24),new T.MeshPhongMaterial({color:col,shininess:54}));
     mesh.position.set(0,y,0);root.add(mesh);
   };
   cap(7.759,1.396,'#487970');cap(9.99,.893,'#729da2');
   for(let j=-3;j<=3;j++)C(brass,0,9.99+.211*j,0,Math.sqrt(.83-(j*.211)**2),.027,Math.sqrt(.83-(j*.211)**2));
   for(let j=0;j<6;j++){
     const ring=new T.Mesh(new T.TorusGeometry(.903,.02,5,36),new T.MeshPhongMaterial({color:brass}));
     ring.position.y=9.99;ring.rotation.y=j*Math.PI/6;root.add(ring);
   }
   solids.facade(px,pz,dx,dy,3.5,-1.56,1.6,10.88,6);
 }
 finish();
}
function dressNevsky(T,scene,{W,H,g,BUILD,INS,shopCells,NEV,U,SETBACK},daylight){
 const {box:B,board:sign,finish}=metroKit(T,scene,daylight);
 const cream='#f3dfba',iron='#262f36',gold='#c19656';
 const colors=['#788f80','#a16d54','#a88b55','#7c7780','#436664','#88514a'];
 const [x0,z0]=NEV(0),[x1,z1]=NEV(1);
 let plaques=0;
 // Align mouldings, glazed arches and iron balconies to each actual street wall.
 for(let i=Math.floor(x0);i<=Math.floor(x1);i++){
   const zc=z0+(i+.5-x0)*(z1-z0)/(x1-x0);
   for(const side of [-1,1]){
     for(let j=0;j<=5;j++){
       const z=Math.floor(zc+side*j),k=z*W+i;
       if(g[k]!==BUILD)continue;
       if(shopCells.has(k)||INS[4*k+(side>0?2:3)]===0)break;
       const l=INS[4*k],r=INS[4*k+1],w=(1-l-r)*U/6;
       for(let bay=0;bay<6;bay++){
       const x=(i+.5+(l-r)*.5)*U+(bay-2.5)*w,b=(z+.5-side*(.5-SETBACK))*U;
       const tone=colors[Math.floor(i/4+side+2)%colors.length];
       const trim=(col,dx,y,p,width,h,d,rz=0)=>B(col,x+dx,y,b-side*p,width,h,d,rz);
       trim(tone,0,2.005,.016,w,4.01,.058);
       for(const y of [.116,.43,2.39,2.81,3.957])trim(cream,0,y,.102,w,.093,.163);
       for(const a of [-1,1]){
         trim(cream,a*(w*.5-.067),1.42,.113,.115,1.93,.113);
         trim(cream,a*w*.27,3.34,.088,.061,.89,.105);
       }
       trim(iron,0,1.408,.094,w*.724,1.736,.09);
       for(const a of [-1,1]){
         B('#94a3a8',x+a*w*.157,1.419,b-side*.15,w*.272,1.57,.028,0,0,0,i%4?'litPane':'pane');
         trim(iron,a*w*.15,1.839,.178,w*.313,.044,.032);
         trim('#374451',a*w*.116,3.363,.088,w*.203,.754,.047);
       }
       for(let a=-4;a<=4;a++){
         const theta=a*.298;
         trim(cream,Math.sin(theta)*w*.276,3.626+.212*Math.cos(theta),.153,w*.099,.084,.071,-theta*.43);
       }
       if(i%5===1){
         trim(cream,0,2.89,.326,w,.099,.569);
         for(let a=-4;a<=4;a++){
           trim(iron,w*.103*a,3.154,.564,.034,.448,.038);
           trim(gold,w*.103*a,3.203,.566,.054,.071,.042);
         }
         trim(iron,0,3.387,.564,w,.056,.051);
       }else if(i%3!==1){
         for(let a=-3;a<=3;a++){
           B(a%2?tone:cream,x+w*a/7,2.42,b-side*.358,w/7,.047,.71,0,-side*.47);
           trim(a%2?tone:cream,w*a/7,2.2,.667,w/7,.162,.046);
         }
       }
       if(bay===3&&i%11===3&&w>1.4&&plaques++<10)sign(()=>loc('НЕВСКИЙ ПРОСПЕКТ'),x,2.701,b-side*.238,w*.966,.229,side>0?Math.PI:0,'#243859',cream);
       }
       break;
     }
   }
 }
 finish();
}
