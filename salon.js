// Textures for the walkable interiors. Sizes are in metres. Draw once on
// entering, then dispose them together with the room.
function decorateSalon(T,id,kit,owned){
 const {world,w,d,B,C,L,orb,post,shadow,accent,walnut,cream,gold,ink,PI}=kit;
 const museum=id==='hermitage',hotel=id==='marel',flat=id==='flat',kids=id==='library';
 const bakery=['pysh','cafe','chai','bulka'].includes(id);
 const day={value:1};
 let state=941;
 const random=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 function cloth(width,height,paint){
   const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
   const ctx=canvas.getContext('2d');paint(ctx,width,height);
   const texture=new T.CanvasTexture(canvas);texture.anisotropy=8;owned.add(texture);
   return texture;
 }
 function panel(map,x,y,z,a,b,angle=0,horizontal=false,shine=0x101010){
   const m=new T.MeshPhongMaterial({map,specular:shine,shininess:32});
   const mesh=new T.Mesh(new T.PlaneGeometry(a,b),m);
   mesh.position.set(x,y,z);mesh.rotation.set(horizontal?-PI/2:0,angle,0);
   mesh.receiveShadow=true;world.add(mesh);return m;
 }
 // Two perpendicular staves share a diagonal. Use grain along each individual
 // piece, including the short end cuts, instead of a sine across the room.
 function parquet(c,W,H){
   c.fillStyle='#35241e';c.fillRect(0,0,W,H);
   const count=32,s=W/count;
   const colors=flat?['#927054','#81664e','#957b5f','#97785b']:museum?
    ['#a8693e','#ac7748','#75412c','#bd925f','#c68a53']:['#935e3b','#815231','#9e6845','#774a31','#996843'];
   function stave(x,z,turn,len){
     c.save();c.translate(x*s,z*s);if(turn)c.rotate(PI/2);
     c.fillStyle=colors[Math.floor(random()*colors.length)];c.fillRect(.6,.55,len*s-1.2,s-1.1);
     for(let k=0;k<59;k++){
       c.fillStyle=random()>.5?'rgba(255,207,136,.084)':'rgba(31,13,12,.104)';
       const start=random()*len*s;
       c.fillRect(start,random()*(s-2)+1,random()*(len*s-start),.32+random()*1.21);
     }
     c.fillStyle='#ffe5b346';c.fillRect(1,1,len*s-2,.84);
     c.restore();
   }
   for(let j=-4;j<count;j++){
     if(flat){for(let i=-1;i<4;i++)stave(i*8+j%3*2,j,false,8);continue}
     for(let i=j-4*8;i<count+4;i+=8){stave(i,j,false,4);stave(i,j,true,4)}
   }
 }
 function rug(c,W,H){
   c.fillStyle=flat?'#6a372b':id==='books'?'#893d32':accent;c.fillRect(0,0,W,H);
   if(kids){
     c.fillStyle='#254b74';c.fillRect(0,0,W,H);
     for(let j=0;j<17;j++){
       c.fillStyle=['#90bbc7','#59869e','#2f5e84','#326474'][j%4];
       c.beginPath();c.moveTo(0,H);c.lineTo(0,j*65);
       for(let i=0;i<4;i++)c.quadraticCurveTo(i*128+64,j*65+67,i*128+128,j*65);
       c.lineTo(W,H);c.fill();
     }
     for(let j=0;j<5;j++){
       const x=[115,343,203,395,162][j],y=97+j*199;
       c.fillStyle='#fbe6ab';c.beginPath();c.moveTo(x-76,y);c.lineTo(x+76,y);
       c.lineTo(x+40,y+31);c.lineTo(x-40,y+31);c.fill();
       c.fillStyle=j===4?'#f69d81':'#fff1ce';c.beginPath();c.moveTo(x-43,y-8);c.lineTo(x+28,y-97);c.lineTo(x+29,y-8);c.fill();
     }
     c.strokeStyle='#f4b85d';c.lineWidth=9;c.strokeRect(12,12,W-24,H-24);return;
   }
   const brass='#d5ad70',dark='#30222b';
   for(const k of [6,10,24,58,66,72]){
     c.lineWidth=k===24?19:3;c.strokeStyle=k===24?dark:brass;
     c.strokeRect(k,k,W-k*2,H-k*2);
   }
   function flower(x,y,r){
     c.save();c.translate(x,y);
     for(let j=0;j<8;j++){
       c.rotate(PI/4);
       c.fillStyle=j%2?brass:'#eddbaf';
       c.beginPath();c.moveTo(0,0);c.lineTo(-r*.204,r*.56);c.lineTo(0,r);c.lineTo(r*.204,r*.56);c.fill();
     }
     c.restore();
   }
   for(let i=0;i<12;i++)for(let j=0;j<24;j++){
     if(!i||!j||i===11||j===23)flower(42+i*39,42+j*41,13);
     else if((i+j)%2===0)flower(42+i*39,42+j*41,6);
   }
   for(const y of [239,512,785]){
     c.save();c.translate(256,y);c.rotate(PI/4);
     for(const [k,color] of [[103,brass],[98,dark],[82,brass],[76,accent],[62,dark]]){
       c.fillStyle=color;c.fillRect(-k,-k,2*k,2*k);
     }
     flower(0,0,78);c.restore();
   }
   for(let j=0;j<H;j+=2){c.fillStyle='rgba(25,12,21,.17)';c.fillRect(0,j,W,1)}
 }
 function wall(c,W,H){
   if(id==='editions'||id==='cafe'){
     c.fillStyle='#aa8b73';c.fillRect(0,0,W,H);
     const bricks=['#8a4838','#9a5948','#ab6449','#874b40','#99533a'];
     for(let i=0;i<12;i++)for(let j=-1;j<5;j++){
       const u=(j+(i%2)*.5)*W/5,v=i*H/12;
       c.fillStyle=bricks[Math.floor(random()*bricks.length)];c.fillRect(u+2,v+2,W/5-3,H/12-3);
       for(let k=0;k<56;k++){
         c.fillStyle=k%2?'#f1d5b01a':'#3b15171d';c.fillRect(u+random()*87,v+random()*38,random()*14,2);
       }
     }
     return;
   }
   if(kids){
     const skies=c.createLinearGradient(0,0,0,H);
     skies.addColorStop(0,'#223d68');skies.addColorStop(.66,'#6b9cb7');skies.addColorStop(1,'#ffc18c');
     c.fillStyle=skies;c.fillRect(0,0,W,H);
     for(let i=0;i<71;i++){
       const x=random()*W,y=random()*H*.678,r=1+random()*4;
       c.fillStyle='#fae4b9';c.fillRect(x-r,y-r*.29,r*2,r*.58);c.fillRect(x-r*.29,y-r,r*.58,r*2);
     }
     for(let i=0;i<14;i++){
       const x=i*W/14,h=random()*111+32;
       c.fillStyle='#2b4a64';c.fillRect(x,H-h,38,h);
       c.fillStyle='#f5c66a';
       for(let j=0;j<8;j++)if(random()>.43)c.fillRect(x+6+17*(j%2),H-h+12+16*Math.floor(j/2),7,10);
     }
     return;
   }
   if(id==='books'){
     c.fillStyle='#38564d';c.fillRect(0,0,W,H);
     for(let j=0;j<8;j++){c.fillStyle='#253d38';c.fillRect(j*64,0,3,H)}
     return;
   }
   c.fillStyle=museum?'#768f8c':hotel?'#c8b697':kids?'#cddccf':flat?'#b1ab89':bakery?'#d4bfa4':'#b5b59f';
   c.fillStyle=({singer:'#38756e',flowers:'#799478',chai:'#587564',pysh:'#ddc591',bulka:'#fae0b2'})[id]||c.fillStyle;
   c.fillRect(0,0,W,H);
   c.strokeStyle=museum?'#516e6e66':'#513c2d37';c.lineWidth=1.5;
   for(let i=-1;i<=7;i++)for(let j=0;j<6;j++){
     const x=(j+.5)*W/6,y=(i+(j%2)*.5)*H/6;
     for(const a of [-1,1]){
       c.beginPath();c.moveTo(x,y-41);c.bezierCurveTo(x+43*a,y-22,x+43*a,y+23,x,y+41);c.stroke();
       for(let k=0;k<3;k++){
         c.beginPath();c.ellipse(x+a*(k+1)*4,y-14+k*11,3,9,a*.56,0,2*PI);c.stroke();
       }
     }
   }
   const grad=c.createLinearGradient(0,0,0,H);
   for(const [t,color]of [[0,'#23170d8a'],[.17,'#23170d00'],[.78,'#23170d00'],[1,'#23170d6a']])grad.addColorStop(t,color);
   c.fillStyle=grad;c.fillRect(0,0,W,H);
 }
 function tileFloor(c,W,H){
   const [light,dark]=({singer:['#dcceae','#3d615b'],flowers:['#e4d6bc','#739987'],
     cafe:['#ccae8f','#5a433a'],pysh:['#e7d4b6','#914339'],bulka:['#e6cd9e','#98684a']})[id];
   c.fillStyle='#665752';c.fillRect(0,0,W,H);
   for(let i=0;i<8;i++)for(let j=0;j<8;j++){
     c.fillStyle=id==='singer'||(i+j)%2?light:dark;c.fillRect(128*i+1,128*j+1,126,126);
     if(id==='singer'){
       c.save();c.translate(i*128+64,j*128+64);c.rotate(PI/4);
       c.strokeStyle=dark;c.lineWidth=9;c.strokeRect(-40,-40,80,80);
       c.fillStyle=dark;c.fillRect(-20,-20,40,40);c.restore();
     }
   }
   for(let k=0;k<20000;k++){c.fillStyle='#42160717';c.fillRect(random()*W,random()*H,3,3)}
 }
 const tiled=['singer','flowers','cafe','pysh','bulka'].includes(id);
 const oak=cloth(1024,1024,tiled?tileFloor:parquet);
 oak.wrapS=oak.wrapT=T.RepeatWrapping;oak.repeat.set(2,2.5);
 const floor=panel(oak,0,0,0,w*2,d*2,0,true,0x352b22);
 floor.bumpMap=oak;floor.bumpScale=.008;
 const floors=[floor];
 if(!museum&&!bakery&&!tiled&&id!=='editions')floors.push(panel(cloth(512,1024,rug),0,.011,1.29,2.05,3.89,0,true,0x030303));
 for(const m of floors){
   m.customProgramCacheKey=()=>'indoor-bounce';
   m.onBeforeCompile=s=>{
     s.uniforms.windowLight=day;
     s.vertexShader='varying vec3 floorP;\n'+s.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\nfloorP=(modelMatrix*vec4(position,1.)).xyz;');
     s.fragmentShader='varying vec3 floorP;uniform float windowLight;\n'+s.fragmentShader.replace('#include <envmap_fragment>',`
       #include <envmap_fragment>
       vec2 p=floorP.xz;
       vec2 edge=vec2(3.49,4.39)-abs(p);
       outgoingLight*=.55+.45*smoothstep(.0,.82,min(edge.x,edge.y));
       float pane=abs(p.x+(4.39-p.y)*.39);
       float light=smoothstep(.79,.97,pane)*(1.-smoothstep(2.67,2.87,pane));
       float mullion=smoothstep(.0,.116,abs(fract((pane-.90)/.56+.5)-.5));
       light*=mullion*smoothstep(-1.3,-.78,p.y)*(1.-smoothstep(2.9,3.28,p.y));
       light*=smoothstep(.016,.19,abs(p.y-.11));
       outgoingLight+=windowLight*light*(.32*diffuseColor.rgb+vec3(.047,.039,.025));
     `);
   };
 }
 const paper=cloth(512,512,wall);paper.wrapS=T.RepeatWrapping;paper.repeat.x=3;
 const wallPanels=hotel||museum||flat||id==='singer';
 panel(paper,0,2.245,-d+.064,2*w,2.37);
 for(const a of [-1,1]){
   const x=a*(w-.068);
   panel(paper,x,2.245,0,8.8,2.37,-a*PI/2);
   for(const y of [.17,.91,1.105,3.32,3.463,3.59,3.621]){
     const color=y<1?walnut:y===1.105||y===3.32?gold:cream;
     B(color,x-a*.066,y,0,.058,.032,8.78);
     B(color,0,y,-d+.131,6.89,.032,.058);
   }
   for(let i=-3;i<=3;i++){
     const z=i*1.222;
     for(const b of [-1,1]){
       B(walnut,x-.051*a,.54,z+b*.548,.043,.72,.036);
       B(walnut,x-.051*a,.54+b*.344,z,.043,.031,1.11);
       if(wallPanels){
         B(cream,x-.021*a,2.22,z+b*.528,.036,1.924,.028);
         B(cream,x-.021*a,2.22+b*.949,z,.036,.028,1.071);
       }
     }
     if(wallPanels&&Math.abs(i)===2){
       B(walnut,x-a*.06,2.19,z,.067,.38,.129);
       B(gold,x-a*.16,2.14,z,.19,.026,.032);
       post(gold,x-a*.244,2.237,z,.027,.197);
       L('#ffdfaa',x-a*.244,2.39,z,.163,.205,.16);
       post(gold,x-a*.244,2.281,z,.126,.038);
     }
   }
   // Ceiling coving and corner mitres stay above the accessible room.
   for(const y of [3.627,3.659]){
     const t=y>3.64?.33:.23;
     B(cream,a*(w-t/2),y,0,t,.04,2*d);B(cream,0,y,a*(d-t/2),w*2,.04,t);
   }
   if(museum){
     for(const x of [1.11,2.31,3.13])B(gold,x*a,3.665,0,.048,.044,8.63);
     for(let i=0;i<4;i++)B(gold,0,3.665,a*(i+1)*1.054,6.79,.044,.048);
   }
 }
 // Plaster medallions, moulded pendants, brass sockets and opal diffusers.
 if(!MARGINS[id])for(const [x,z] of [[-2.15,-.69],[0,-.69],[2.15,-.69],[0,2.04]]){
   for(const [r,y,c] of [[.42,3.659,cream],[.37,3.635,gold],[.35,3.622,cream],[.126,3.606,walnut]])
     post(c,x,y,z,r,.029);
   if(museum||hotel)for(let j=0;j<10;j++){
     const a=j*PI/5,u=x+Math.sin(a)*.304,v=z+Math.cos(a)*.304;
     post(gold,u,2.806,v,.014,.18);orb('#e8cead',u,2.68,v,.026,.065,.026);
   }
 }
 // A small series of river landscapes painted in canvas coordinates for
 // the in-world gilded frames. Each view has a different skyline and light.
 function river(k){
   return cloth(384,512,(c,W,H)=>{
     const sky=c.createLinearGradient(0,0,0,H);
     const palette=[['#254265','#839dac','#c8d9d7','#556e89','#142236'],['#657286','#e49461','#fac782','#98655d','#4b3033'],
       ['#727a88','#edbb85','#fac782','#687582','#263746'],['#433358','#93718b','#fda478','#61577a','#272542']];
     palette[k].forEach((v,i)=>sky.addColorStop([0,.43,.55,.58,1][i],v));
     c.fillStyle=sky;c.fillRect(0,0,W,H);
     c.fillStyle='#ffdfa0';c.beginPath();c.arc(91+72*k,188,41,0,PI*2);c.fill();
     for(let j=0;j<960;j++){
       c.fillStyle=j%2?'#fff3db12':'#41263108';c.fillRect(random()*W,random()*267,random()*96,random()*12);
     }
     for(let j=0;j<19;j++){
       const x=j*22,h=16+random()*46;
       c.fillStyle=j%3?'#383747':'#554751';c.fillRect(x,302-h,26,h);
       for(let p=0;p<5;p++){c.fillStyle='#d1884b';c.fillRect(x+random()*18,306-h+random()*h*.65,3,4)}
     }
     const tx=[218,265,110,185][k];
     c.fillStyle='#263344';c.fillRect(tx-31,208,62,79);c.beginPath();c.arc(tx,208,30,PI,PI*2);c.fill();
     c.beginPath();c.moveTo(tx-9,186);c.lineTo(tx,k===2?65:147);c.lineTo(tx+9,186);c.fill();
     if(k===0||k===3){
       c.fillStyle='#1e2a38';c.fillRect(0,264,W,14);
       for(let i=0;i<5;i++)c.fillRect(i*93,274,16,31);
       for(let i=0;i<9;i++)c.fillRect(i*49,235,3,34);
     }
     for(let j=0;j<1710;j++){
       c.fillStyle=j%2?'#ffc37e28':'#1e29364a';c.fillRect(random()*W,300+random()*211,random()*44,random()*4);
     }
     for(let j=0;j<7500;j++){
       c.fillStyle=j%2?'#15151a16':'#dfcead12';c.fillRect(random()*W,random()*H,1+random()*6,1+random()*3);
     }
   });
 }
 if(museum){
   for(const a of [-1,1])panel(river(a+1),a*2.18,1.62,-4.149,1.147,1.74);
   // Two states of the same canvas. Leave the freestanding frame empty
   // so the journal clue and the guest book resolve in the actual room.
   function sitting(empty){
     return cloth(512,512,c=>{
       const oval=(x,y,w,h,r,col)=>{
         c.fillStyle=col;c.beginPath();c.ellipse(x,y,w,h,r,0,2*PI);c.fill();
       };
       const backdrop=c.createRadialGradient(208,157,17,210,211,376);
       backdrop.addColorStop(0,'#988874');backdrop.addColorStop(1,'#171d23');
       c.fillStyle=backdrop;c.fillRect(0,0,512,512);
       for(let i=0;i<7;i++)oval(410+25*i,129,29,362,.125,i%2?'#482633':'#572832');
       oval(132,315,127,213,0,'#ab7843');oval(132,315,118,205,0,'#452429');
       oval(160,401,139,52,0,'#712f31');
       for(let i=0;i<4;i++)for(let j=0;j<5;j++)oval(48+i*55,191+j*45,4,4,0,'#a47751');
       if(!empty){
         oval(157,352,111,165,-.16,'#1e2631');oval(177,480,149,109,.24,'#19212c');
         oval(149,174,55,49,0,'#311f24');oval(122,123,46,38,0,'#25191f');
         oval(177,139,54,72,-.24,'#362229');
         oval(192,157,39,53,-.29,'#c48361');oval(206,151,26,41,-.18,'#e3a47d');
         oval(163,118,53,28,-.68,'#281b20');oval(200,103,29,15,.57,'#25191f');
         oval(213,147,9,2,.23,'#41212a');oval(231,162,4,10,-.43,'#e6ad81');
         oval(219,181,8,2,-.18,'#8d4139');oval(159,164,5,8,0,'#edc487');
         for(let j=0;j<20;j++)oval(99+j*7,208+14*Math.sin(j*.156),11,14,-.3,'#dbbf92');
         oval(179,232,31,28,0,'#813740');oval(187,231,10,14,0,'#d8934f');
         oval(148,288,39,78,-.64,'#33303b');oval(229,313,78,25,-.26,'#2f2935');
         oval(281,295,14,27,-.31,'#d7b584');oval(311,278,33,12,-.51,'#df9e79');
         for(let j=0;j<4;j++)oval(340,252+j*5,22-j*2,2.8,-.43+j*.13,'#eeb78d');
       }
       c.fillStyle='#eed09b';c.font='italic 600 31px Cormorant,serif';c.fillText(loc('Анна'),387,474);
       for(let j=0;j<25000;j++){
         c.fillStyle=j%2?'#100a0f17':'#f1c69415';c.fillRect(random()*512,random()*512,2,random()*8);
       }
     });
   }
   const anna=sitting(false),chair=sitting(true),portrait=panel(anna,0,1.6,-4.125,1.91,1.84);
   day.story=flags=>{portrait.map=flags.hermitage?chair:anna};
 }
 if(hotel||bakery||flat){
   for(const a of [-1,1]){
     const x=a*(w-.137),z=0;
     B(walnut,x,2.23,z,.067,1.32,.975);
     panel(river(a+1),x-a*.038,2.23,z,.825,1.158,-a*PI/2);
     for(const b of [-1,1]){
       B(gold,x-a*.042,2.23,z+b*.44,.021,1.212,.021);
       B(gold,x-a*.042,2.23+b*.6,z,.021,.021,.9);
     }
   }
 }
 if(hotel){
   // Key cabinet and inset panels on the reception desk.
   for(const a of [-1,1]){
     const x=a*2.535;
     B(walnut,x,1.74,-4.25,1.3,2.92,.15);
     panel(river(a+1),x,1.917,-4.168,1.116,1.638);
     for(const b of [-1,1]){
       B(gold,x+b*.569,1.925,-4.16,.019,1.7,.03);
       B(gold,x,1.925+b*.848,-4.16,1.155,.021,.03);
     }
     for(const i of [1,2]){
       const u=a*(i===1?.49:1.47);
       for(const b of [-1,1]){
         B(walnut,u+b*.413,.51,-1.836,.037,.702,.034);
         B(walnut,u,.51+b*.342,-1.836,.85,.024,.034);
       }
     }
   }
   for(const y of [.082,.867,.968])B(y===.867?gold:walnut,0,y,-1.817,4.47,.056,.078);
   for(const j of [-1,0,1])for(const i of [-3,-2,-1,0,1,2,3]){
     const x=i*.45,y=1.68+j*.47;
     B(cream,x,y+.154,-4.066,.125,.048,.015);
     for(let k=0;k<3;k++)B(ink,x-.028+.025*k,y+.154,-4.057,.01,.023,.005);
   }
 }
 if(kids||id==='singer'||id==='editions'){
   for(const a of [-1,1]){
     const x=a*2.28;
     kit.block(x,-4.105,1.77,.433);
     B(walnut,x,1.34,-4.24,1.77,2.62,.134);
     for(let j=0;j<5;j++){
       const y=.232+j*.455;
       B(walnut,x,y,-4.06,1.77,.052,.343);
       for(let i=-8;i<=8;i++)kit.volume(x+i*.097,y+.026,-4.011);
     }
   }
 }
 // Desk objects stay inside the existing footprint of their furniture.
 function lamp(x,y,z){
   post(walnut,x,y+.016,z,.139,.032);post(gold,x,y+.042,z,.111,.027);
   post(gold,x,y+.229,z,.022,.36);
   for(const a of [-1,1]){
     B(gold,x+.092*a,y+.386,z,.213,.019,.018,0,0,0,'metal');
     post(gold,x+.184*a,y+.426,z,.011,.103);
     orb(gold,x+a*.187,y+.48,z,.025,.025,.026);
   }
   orb('#1c5947',x,y+.507,z,.206,.109,.125);
   L('#ffe6aa',x,y+.446,z,.293,.016,.175);
   post(gold,x+.131,y+.337,z+.088,.004,.211);
   orb(gold,x+.131,y+.221,z+.088,.014,.014,.014);
 }
 function pencils(x,y,z){
   post(ink,x,y+.071,z,.065,.142);
   for(const h of [.015,.137])post(gold,x,y+h,z,.068,.012);
   for(let j=-2;j<=2;j++){
     const h=.147+random()*.064;
     C([gold,accent,walnut,cream,'#904139'][j+2],x+j*.021,y+.112+h/2,z+.022*(j%2),.008,h,.008,-j*.062);
   }
 }
 if(hotel){
   lamp(1.613,1.02,-2.241);pencils(-.68,1.02,-2.24);
   B('#5e3930',-.058,1.095,-2.09,.279,.013,.016,.135);
   B(gold,.087,1.114,-2.09,.032,.016,.017,.135);
   for(const i of [-1,1]){
     const x=i*2.986;
     for(let j=0;j<3;j++)for(let k=-2;k<=2;k++)
       orb('#b77556',x,.942+k*.072,1.27+j*.68-.68,.031,.022,.021);
   }
 }
 if(kids||id==='singer'||id==='editions'){
   lamp(.947,.97,-3.07);pencils(-.833,.97,-3.165);
   for(const a of [-1,1])for(const z of [-2.44,1.69]){
     const x=a*2.844,y=kids?1.555:2.995;
     B(walnut,x,y,z,.069,.161,3.006);
     for(const h of [-.063,.063])B(gold,x-.036*a,y+h,z,.014,.012,2.983);
     for(const b of [-1,1]){
       B(walnut,x,.5*y,z+b*1.429,.073,y,.103);
       for(let j=0;j<3;j++)post(gold,x,.174+j*(y-.32)/2,z+b*1.429,.067,.036);
     }
   }
   if(id==='singer'){
     // Brass hand wheel, spool, thread and gold pinstriping.
     for(let i=0;i<8;i++){
       const a=PI*i/4;
       B(walnut,.499,1.58+.095*Math.sin(a),-3.21+.095*Math.cos(a),.083,.019,.2,0,-a);
     }
     post(gold,.198,1.822,-3.21,.013,.206);
     post('#923631',.198,1.825,-3.21,.059,.126);
     for(const h of [1.751,1.897])post(walnut,.198,h,-3.21,.071,.016);
     B(gold,-.12,1.669,-3.085,.706,.016,.017);
     C(gold,-.379,1.569,-3.08,.059,.028,.059,0,PI/2);
     const atlas=cloth(1024,512,c=>{
       c.fillStyle='#356169';c.fillRect(0,0,1024,512);
       c.scale(1024/360,512/180);c.translate(180,90);
       c.lineWidth=.65;c.strokeStyle='#ebce93';c.fillStyle='#b09960';
       for(const coast of [
         [-17,15,-12,30,-5,36,12,37,34,31,43,12,51,11,43,-4,40,-16,33,-26,20,-35,12,-23,9,-2,3,6,-10,5],
         [-9,36,-10,44,2,47,8,54,23,55,12,61,25,71,34,66,40,69,55,67,67,74,89,74,106,77,119,70,150,72,177,65,161,59,157,49,147,57,135,50,127,39,121,30,109,19,106,8,97,18,91,21,79,7,71,20,60,26,54,23,45,14,36,31,27,41,18,39,13,45,8,42,0,42],
         [-169,66,-142,70,-106,72,-84,69,-93,54,-77,63,-54,49,-68,46,-81,27,-97,27,-89,16,-78,8,-100,17,-123,38,-129,54,-150,62],
         [-80,8,-67,11,-49,2,-35,-7,-47,-25,-67,-55,-73,-38,-71,-18,-81,-6],
         [-57,60,-72,77,-28,82,-17,72,-42,60],[113,-24,129,-14,139,-16,145,-11,154,-28,146,-38,130,-32,116,-35],
         [-8,50,-6,59,1,52],[44,-25,49,-14,48,-24],[129,31,145,44,138,34],[95,6,118,-8,104,-5]
       ]){
         c.beginPath();
         for(let j=0;j<coast.length;j+=2)c.lineTo(coast[j],-coast[j+1]);
         c.closePath();c.fill();c.stroke();
       }
       c.strokeStyle='#ffdf9380';c.lineWidth=.36;
       for(let i=-180;i<180;i+=15)c.strokeRect(i,-90,15,180);
       for(let i=-90;i<90;i+=15)c.strokeRect(-180,i,360,15);
       c.fillStyle='#ffdf93';c.fillRect(-180,-.6,360,1.2);
     });
     const earth=new T.Mesh(new T.SphereGeometry(.347,48,32),new T.MeshPhongMaterial({map:atlas,shininess:21}));
     earth.position.set(-1.97,1.045+.347*1.39,-.6);
     earth.rotation.set(.32,1.15,-.32,'ZXY');earth.castShadow=true;world.add(earth);
   }
 }
 if(bakery){
   // Ceramic tiles with a hand-painted border behind the till.
   const tile=cloth(256,256,c=>{
     c.fillStyle='#c6b89f';c.fillRect(0,0,256,256);
     for(let j=0;j<4;j++)for(let i=0;i<4;i++){
       c.save();c.translate(i*64+32,j*64+32);
       c.fillStyle='#eee5d0';c.fillRect(-31,-31,62,62);
       if((i+j)%2===0)for(let k=0;k<4;k++){
         c.rotate(PI*.5);c.fillStyle=accent;c.beginPath();c.ellipse(0,14,5,10,0,0,PI*2);c.fill();
       }
       c.restore();
     }
   });
   tile.wrapS=tile.wrapT=T.RepeatWrapping;tile.repeat.set(3,2);
   panel(tile,0,1.751,-4.369,2.453,1.624);
   for(const a of [-1,1]){
     const x=a*2.688;
     for(let j=0;j<2;j++){
       const u=x+.292*a,z=1.41+j*.167;
       post(cream,u,.976,z,.059,.139);post(j?ink:gold,u,1.057,z,.061,.031);
       for(let k=0;k<4;k++)post(walnut,u+.02*Math.sin(k*PI/2),1.074,z+.02*Math.cos(k*PI/2),.006,.006);
     }
   }
   const menu=cloth(384,512,c=>{
     c.fillStyle='#203331';c.fillRect(0,0,384,512);
     c.strokeStyle='#e3b37b';c.lineWidth=3;c.strokeRect(12,12,360,488);
     c.textAlign='center';c.fillStyle='#fae1b5';c.font='italic 600 61px Cormorant,serif';
     c.fillText(loc('Сегодня'),192,96);
     c.font='500 37px Literata,serif';
     const items={bulka:[loc('Ватрушки'),loc('Калачи'),loc('Хлеб с тмином')],pysh:[loc('Пышки'),loc('Сахарная пудра'),loc('Кофе с молоком')],
       chai:[loc('Чай с чабрецом'),loc('Баранки'),loc('Мёд')],cafe:[loc('Капучино'),loc('Круассаны'),loc('Какао')]}[id];
     items.forEach((label,k)=>c.fillText(label,192,193+81*k,328));
     for(const h of [131,413])c.fillRect(86,h,212,2);
     c.font='italic 500 33px Cormorant,serif';c.fillText(loc('Добро пожаловать'),192,467);
   });
   for(const a of [-1,1]){
     B(walnut,a*3.436,2.1,1.61,.075,1.242,.964);
     panel(menu,a*3.392,2.1,1.61,.883,1.16,-a*PI/2);
   }
   for(let j=0;j<3;j++){
     B(cream,.943+j*.715,1.388,-1.411,.275,.112,.019);
     for(let k=-1;k<=1;k++)B(walnut,.943+j*.715,1.394+k*.025,-1.398,.172-k*.019,.006,.005);
   }
 }
 if(id==='books')lamp(2.43,1.12,-1.673);
 if(id==='flowers'||id==='books')pencils(-.417,1.12,-1.582);
 if(flat){
   for(let i=-2;i<=2;i++){
     const x=i*.489;
     for(const a of [-1,1]){
       B(walnut,x+a*.229,.597,-3.506,.022,.927,.057);
       B(walnut,x,.597+a*.451,-3.506,.461,.022,.057);
     }
   }
   lamp(-.956,1.247,-3.896);
   for(let k=0;k<4;k++)B(k%2?ink:'#96412b',.919,1.285+k*.073,-3.838,.46,.068,.312,0,0,k*.108);
   for(let j=0;j<3;j++){
     const z=-2.51+j*1.53;
     for(const a of [-1,1]){
       B(walnut,-3.172,1.23,z+a*.618,.098,2.493,.061);
     }
     for(const y of [.52,1.342,2.1])B('#35443c',-3.168,y,z,.082,.068,1.109);
   }
 }
 if(MARGINS[id])readingCorner(T,id,kit,{cloth,panel,lamp,random});
 return day;
}
