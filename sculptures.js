// Small sculpted forms share one draw call per stone/metal finish.
function castDetail(T,root,stone=false,segments=22){
 const kit=metroKit(T,root),p=[],n=[],c=[],o=new T.Object3D(),v=new T.Vector3(),normal=new T.Matrix3(),tint=new T.Color();
 const sphere=new T.SphereGeometry(1,segments,Math.ceil(segments*.66));
 function add(g,col,x=0,y=0,z=0,a=1,b=1,h=1,rx=0,ry=0,rz=0){
   o.position.set(x,y,z);o.scale.set(a,b,h);o.rotation.set(rx,ry,rz);o.updateMatrix();normal.getNormalMatrix(o.matrix);tint.set(col);
   const pos=g.attributes.position,nor=g.attributes.normal;
   for(let i=0;i<(g.index?.count||pos.count);i++){
     const j=g.index?g.index.getX(i):i;
     v.fromBufferAttribute(pos,j).applyMatrix4(o.matrix);p.push(v.x,v.y,v.z);
     v.fromBufferAttribute(nor,j).applyNormalMatrix(normal);n.push(v.x,v.y,v.z);
     const k=stone?.96+.04*Math.cos(186*pos.getX(j)+357*pos.getZ(j)):1;c.push(tint.r*k,tint.g*k,tint.b*k);
   }
 }
 const ell=(...args)=>add(sphere,...args);
 const stroke=(col,r,...pts)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(pt=>new T.Vector3(...pt))),12,r,7,false),col);
 function complete(){
   const g=new T.BufferGeometry();
   for(const [key,data] of [['position',p],['normal',n],['color',c]])g.setAttribute(key,new T.Float32BufferAttribute(data,3));
   root.add(new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,specular:stone?0x251810:segments<22?0x45534b:0xb88437,shininess:stone?16:53})));
   kit.finish();return root;
 }
 return {...kit,ell,stroke,complete};
}
// Four moments of the struggle. The hind hooves stay on the plinth as the
// withers rise, and the two reins join the attendant's raised hand.
function bridgeHorse(T,index){
 const {box:B,ell:E,stroke:S,complete}=castDetail(T,new T.Group(),false,12);
 const body='#42524a',shadow='#263734',light='#64776a',metal='#88745a';
 const lift=[.126,.274,.035,.211][index],side=index%2?-1:1;
 for(const [y,h,w,d,col] of [[.082,.164,1.068,.681,'#665753'],[.213,.096,.988,.624,'#957568'],[.581,.64,.906,.557,'#855e50'],[.942,.091,1.043,.661,'#73564d'],[1.021,.069,1.04,.649,shadow]])
   B(col,0,y,0,w,h,d,0,0,0,'granite');
 const top=1.056,shoulder=top+.54+lift,neck=shoulder+.281;
 E(body,-.102,top+.538+lift*.47,0,.418,.173,.15,0,0,lift*1.38);
 E(body,-.338,top+.554,0,.192,.186,.167);
 E(body,.158,shoulder,0,.194,.21,.157);
 E(body,.249,shoulder+.18,0,.132,.265,.107,0,0,-.462);
 E(light,.342,neck+.102,0,.114,.117,.086);
 E(body,.448,neck+.04,0,.16,.075,.069,0,0,-.703);
 E(shadow,.557,neck-.054,0,.063,.064,.066);
 for(const a of [-1,1]){
   E(body,.339,neck+.219,a*.048,.024,.063,.023,0,0,.242);
   E(metal,.424,neck+.114,a*.065,.015,.013,.011);
   E(shadow,.572,neck-.04,a*.058,.014,.014,.009);
   const z=.104*a,hock=-.39+a*.066;
   E(body,-.326,top+.447,z,.116,.204,.087,0,0,-.393);
   S(body,.045,[-.286,top+.411,z],[-.27,top+.345,z],[hock,top+.232,z],[hock+.025,top+.052,z]);
   E(shadow,hock+.045,top+.037,z,.068,.039,.047);
   const knee=.322+.068*a,foot=.275+.147*a,fy=top+.057+lift*(a===1?1.53:.897);
   E(body,.161,shoulder-.087,z,.081,.165,.061,0,0,.411);
   S(body,.039,[.18,shoulder-.108,z],[knee,shoulder-.226,z],[foot-.03,fy+.082,z],[foot,fy,z]);
   E(shadow,foot,fy,z,.05,.036,.041);
   S(metal,.008,[.521,neck-.039,a*.054],[.409,neck-.098,a*.162],[.202,top+.655,side*.223]);
 }
 for(let k=0;k<6;k++){
   const p=k*.042;
   S(shadow,.021,[.302-p*.4,neck+.189-p,0],[.206-p*.5,neck+.138-p,.052],[.129-p*.469,neck+.07-p,.092]);
   S(shadow,.019,[-.454,top+.649,k*.013],[-.578,top+.542,.062],[-.592-p*.232,top+.278,-.026],[-.484-p*.5,top+.164,.01]);
 }
 const z=side*.234;
 E(body,.025,top+.514,z,.096,.172,.064,0,0,-.264);
 E(light,.097,top+.732,z,.062,.081,.058,0,0,-.197);
 E(shadow,.081,top+.773,z,.067,.059,.062);
 E(shadow,-.019,top+.383,z,.115,.092,.083);
 for(const a of [-1,1]){
   const u=.197*a;
   S(body,.046,[-.015,top+.38,z],[u*.563,top+.223,z],[u,top+.054,z]);
   E(body,.028+u,top+.029,z,.081,.032,.045);
   S(light,.032,[.052,top+.619,z+.053*a],[.157,top+.521+.065*a,z+.053*a],[.202,top+.655,z]);
 }
 return complete();
}
function createSphinx(T){
 const {box:B,ell:E,stroke:S,complete}=castDetail(T,new T.Group(),true);
 const rose='#aa7765',tan='#b58670',sand='#c39779',deep='#71493c',dark='#4c322a';
 for(const [y,w,h,d,c] of [[.09,1.58,.18,3.47,'#74615d'],[.36,1.43,.38,3.26,'#937968'],[.58,1.51,.09,3.37,'#71584c'],[.68,1.58,.136,3.45,rose],[.789,1.47,.092,3.36,tan]])
   B(c,0,y,0,w,h,d,0,0,0,'granite');
 E(rose,0,1.157,.254,.467,.397,1.167);
 E(tan,0,1.397,-.675,.461,.62,.436,-.131);
 E(tan,0,1.746,-.758,.32,.428,.34);
 // Crown, cheek planes, ceremonial beard and cobra.
 E(rose,0,2.118,-.746,.38,.39,.347);
 E(tan,0,2.058,-.948,.266,.347,.257);
 E(tan,0,1.916,-.976,.221,.208,.223);
 E(sand,0,2.012,-1.194,.049,.119,.068,.235);
 E(tan,0,1.957,-1.214,.068,.047,.047);
 for(const a of [-1,1]){
   E(deep,.038*a,1.936,-1.246,.015,.008,.012);
   E(rose,a*.147,1.974,-1.12,.082,.073,.055);
   E(dark,a*.103,2.067,-1.184,.081,.026,.016,0,-a*.28);
   E(sand,a*.102,2.066,-1.198,.054,.016,.011,0,-a*.28);
   S(deep,.012,[.036*a,2.116,-1.204],[.106*a,2.134,-1.188],[.204*a,2.12,-1.128]);
   S(tan,.017,[0,1.881,-1.204],[.037*a,1.886,-1.202],[.096*a,1.885,-1.174]);
   E(tan,.273*a,2.038,-.981,.063,.108,.052);
   E(rose,.327*a,1.942,-.828,.169,.461,.197,0,0,a*.172);
   for(let k=0;k<10;k++){
     const y=2.25-k*.071,x=.27+k*.012;
     S(k%2?deep:sand,.012,[x*a,y,-1.015],[a*(x+.109),y-.031,-.938],[.444*a,y-.052,-.79]);
   }
   E(rose,.37*a,1.09,.87,.25,.315,.514);
   E(tan,.43*a,.935,.5,.136,.104,.43);
   E(tan,.308*a,1.143,-.758,.175,.32,.207);
   E(tan,.31*a,.962,-1.076,.158,.134,.527);
   for(let j=-1;j<=1;j++)E(sand,.31*a+j*.102,.94,-1.521,.062,.086,.133);
   for(let k=-6;k<=6;k++){
     const z=k*.225;
     B(deep,.72*a,.376,z,.012,.185,.017);
     B(deep,.722*a,.407,z,.013,.019,.152);
     E(deep,.724*a,.467,z,.012,.042,.041);
   }
 }
 S(deep,.01,[-.084,1.874,-1.177],[0,1.865,-1.21],[.084,1.874,-1.177]);
 E(sand,0,1.848,-1.189,.079,.017,.032);
 S(sand,.028,[-.32,2.24,-.975],[0,2.248,-1.176],[.32,2.24,-.975]);
 E(sand,0,2.335,-1.136,.046,.116,.046,-.154);
 for(let i=0;i<8;i++)E(i%2?rose:tan,0,1.774-i*.034,-1.126+i*.011,.081,.043,.078);
 for(let j=0;j<4;j++)S(j%2?sand:deep,.017,[-.318,1.65-j*.047,-1.001],[0,1.506-j*.051,-1.101],[.318,1.65-j*.047,-1.001]);
 S(rose,.048,[.106,1.198,1.368],[.371,.959,1.43],[.514,.928,1.191],[.538,.942,.751]);
 return complete();
}
function createChizhik(T){
 const {cyl:C,ell:E,stroke:S,complete}=castDetail(T,new T.Group());
 const brass='#c59955',aged='#896630',p='#5e7967';
 for(const [y,r,h] of [[.092,.39,.184],[.232,.282,.108],[.653,.202,.786],[1.059,.262,.095],[1.126,.312,.056]])C('#74655b',0,y,0,r,h,r,0,0,0,'granite');
 E(brass,0,1.409,0,.191,.219,.331,.34);E(brass,0,1.598,.192,.154,.163,.157);
 E(aged,0,1.578,.379,.051,.037,.122);
 for(const a of [-1,1]){
   E('#302a24',.115*a,1.622,.285,.029,.03,.023);
   E('#fce4b1',.129*a,1.633,.301,.01,.009,.009);
   E(aged,.154*a,1.432,-.055,.061,.147,.277,.272);
   for(let j=0;j<5;j++)E(j%2?p:brass,.196*a,1.512-j*.036,-.088-j*.026,.021,.032,.202,.37-j*.048);
   S(aged,.017,[a*.069,1.306,.071],[a*.091,1.168,.067],[a*.105,1.158,.174]);
   E(aged,a*.053,1.304,-.352,.069,.039,.245,.182);
 }
 return complete();
}
