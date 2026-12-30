// Small-scale interpretations of the central Petersburg stations on the map.
// Building types: https://subway-spb.ru/ru/types
// Entrance addresses: https://metro.spb.ru/uploads/document/Adr_vestib2025.pdf
const PETRO_LINES=['','#cf3741','#1674b7','#219862','#e47a28','#8150a2'];
const STATION_STYLE={
 // line, structure, stone, base, ornamental metal, lamp series, entrance, motif
 'Петроградская':[2,'screen','d3c1a2','7a523b','ad8241','strip','wall','relief'],
 'Горьковская':[2,'pylon','c7bfb1','635952','b19c77','strip','disc','pen'],
 'Спортивная':[5,'double','f1ddbe','893933','c88f46','torch','sub','rings'],
 'Чкаловская':[5,'vault','87a2a7','465366','adb6bd','wing','glass','wing'],
 'Садовая':[5,'vault','bc786c','6a3834','ad8f53','ring','sub','ring'],
 'Сенная площадь':[2,'pylon','bdb7aa','5b514d','cab086','strip','glass','arch'],
 'Достоевская':[4,'column','be9c79','583831','a97938','lantern','wall','pen'],
 'Лиговский проспект':[4,'vault','b58468','623c34','bb9158','strip','wall','arch'],
 'Площадь Александра Невского':[3,'screen','e6d3af','8b5647','bd9451','strip','glass','shield'],
 'Площадь Восстания':[1,'pylon','f0dfc8','873c33','d49b4b','chandelier','rotunda','star'],
 'Гостиный двор':[3,'screen','d3cebb','5c6157','b7a275','strip','wall','arch'],
 'Невский проспект':[2,'pylon','dedbd1','624439','b4955a','strip','sub','arch'],
 'Обводный канал':[5,'pylon','a28577','494345','b0805d','wing','wall','truss'],
 'Спасская':[4,'pylon','c69d71','6f3d34','ca9848','ring','glass','arch'],
 'Адмиралтейская':[5,'pier','98b2b7','25333b','d4a452','chandelier','wall','anchor'],
 'Технологический институт':[1,'column','e7e4db','46403c','b69052','chandelier','wall','relief'],
 'Площадь Ленина':[1,'pylon','bd4940','622f2d','d0a057','strip','wall','star'],
 'Звенигородская':[5,'pier','8f9f86','345846','d0ac62','chandelier','wall','shield'],
 'Пушкинская':[1,'pylon','efe7d4','8e4235','c9a153','lantern','wall','pen'],
 'Василеостровская':[3,'screen','c2bdb0','544b40','af8963','strip','glass','wave'],
 'Чернышевская':[1,'pylon','c3c8c5','646260','ada597','strip','glass','relief'],
 'Маяковская':[3,'screen','af3733','512c31','ece1d1','strip','wall','pen'],
 'Владимирская':[1,'pylon','efd9af','815844','c6974a','chandelier','wall','wheat'],
 'Горный институт':[4,'pylon','e2ded7','763a32','b48647','wing','glass','crystal']
};
// Fit real glyph widths without stretching letters on narrow plaques.
function signLine(ctx,text,mid,size,width,face,weight,colour,centre=512){
  ctx.save();
  ctx.fillStyle=colour||'#fff1cb';ctx.textAlign='center';ctx.textBaseline='alphabetic';
  // Spaced letters would break joined Arabic writing.
  const arabic=gameLanguage==='ar';
  if('direction' in ctx)ctx.direction=arabic?'rtl':'ltr';
  if('fontKerning' in ctx)ctx.fontKerning='normal';
  const useSize=px=>{
    ctx.font=weight+' '+px+'px '+face+(face==='Golos'?',Arial,sans-serif':',Georgia,serif');
    if('letterSpacing' in ctx)ctx.letterSpacing=arabic?'0px':(px*(face==='Golos'?.013:.02))+'px';
  };
  useSize(size);
  const px=size*Math.min(1,width/Math.max(1,ctx.measureText(text).width));useSize(px);
  const box=ctx.measureText(text);
  const rise=Number.isFinite(box.actualBoundingBoxAscent)?(box.actualBoundingBoxAscent-box.actualBoundingBoxDescent)*.5:px*.33;
  ctx.fillText(text,centre,mid+rise);
  ctx.restore();
}
function metroKit(T,root,daylight=null,indoor=false){
  const sets=new Map(),cube=new T.BoxGeometry(),round=new T.CylinderGeometry(1,1,1,24);
  const circle=new T.TorusGeometry(1,.044,6,36);
  const dummy=new T.Object3D(),ink=new T.Color();
  function part(geo,c,x,y,z,w,h,d,rz=0,rx=0,ry=0,finish='s'){
    const key=geo.uuid+finish;
    if(!sets.has(key))sets.set(key,{geo,finish,rows:[]});
    dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();
    sets.get(key).rows.push([dummy.matrix.clone(),ink.clone().set(c)]);
  }
  const box=(...a)=>part(cube,...a),cyl=(...a)=>part(round,...a),ring=(...a)=>part(circle,...a);
  const glow=(c,x,y,z,w,h,d,rz=0,rx=0,ry=0)=>box(c,x,y,z,w,h,d,rz,rx,ry,'lit');
  function finish(){
    for(const {geo,finish,rows} of sets.values()){
      const stone=['marble','granite','smalt'].includes(finish);
      const m=stone?rockCladding(T,finish):finish==='lit'?new T.MeshBasicMaterial():
        new T.MeshPhongMaterial(finish==='metal'?{specular:0x998676,shininess:78}:
          finish==='wood'?{specular:0x392317,shininess:26}:{specular:0x211f1d,shininess:24});
      if(daylight&&['s','litPane','pane'].includes(finish))
        daylight.coat(m,finish==='s'?'stone':finish==='pane'?'glass':'lit');
      m.name=finish;
      if(finish==='wood'){
        m.extensions={derivatives:true};m.customProgramCacheKey=()=>'bench-wood';
        m.onBeforeCompile=shader=>{
          shader.vertexShader='varying vec3 plank;\n'+shader.vertexShader.replace('#include <begin_vertex>',
            '#include <begin_vertex>\nplank=(instanceMatrix*vec4(position,1.)).xyz;');
          shader.fragmentShader='varying vec3 plank;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
            #include <color_fragment>
            float arc=plank.z*147.+plank.y*185.+sin(plank.x*6.+plank.z*9.)*1.72+sin(plank.z*33.+plank.x*2.)*1.38;
            float fadeGrain=1.-smoothstep(.6,3.1,fwidth(arc));
            diffuseColor.rgb*=.965+fadeGrain*(.074*cos(arc)+.035*sin(arc*2.61));
          `);
        };
      }
      const o=new T.InstancedMesh(geo,m,rows.length);
      rows.forEach(([matrix,color],i)=>{o.setMatrixAt(i,matrix);o.setColorAt(i,color)});
      root.add(o);
    }
    sets.clear();
  }
  function board(text,x,y,z,w,h,angle=0,bg='#102033',fg='#fff5d7',sub='',bar=''){
    const c=document.createElement('canvas');
    c.width=1024;c.height=Math.max(1,Math.round(1024*h/w));
    const ctx=c.getContext('2d'),H=c.height,classic=!!daylight||indoor;
    const paint=()=>{
    const line=signText(text),note=signText(sub);
    ctx.fillStyle=bg;ctx.fillRect(0,0,1024,H);
    if(bar){ctx.fillStyle=bar;ctx.fillRect(0,0,36,H)}
    if(classic){
      ctx.strokeStyle=fg;ctx.lineWidth=2;ctx.globalAlpha=.72;
      ctx.strokeRect(bar?44:8,6,bar?972:1008,H-12);ctx.globalAlpha=1;
    }
    const face=classic&&line!==loc('ВЫХОД')&&!line.includes('↑')?'Cormorant':'Golos';
    signLine(ctx,line,H*(sub?.338:.5),H*(sub?.45:face==='Cormorant'?.78:.615),bar?906:947,face,face==='Cormorant'?700:600,fg,bar?530:512);
    if(sub)signLine(ctx,note,H*.759,H*.245,902,'Golos',540,fg,bar?530:512);
    };
    paint();
    const tex=new T.CanvasTexture(c);tex.anisotropy=8;
    if(typeof text==='function'||typeof sub==='function')paintSign(tex,paint);
    const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}));
    m.position.set(x,y,z);m.rotation.y=angle;root.add(m);return m;
  }
  return {box,cyl,glow,ring,board,finish};
}
// Select existing street frontage, leaving the interaction point in open space.
function metroEntrance(T,scene,station,map){
  const {g,W,H,U,K,BUILD,REACH,shopCells,TILE}=map;
  const [number,,,,,,type]=STATION_STYLE[station.name],color=PETRO_LINES[number];
  const origin=[Math.floor(station.x/TILE),Math.floor(station.y/TILE)];
  let best=null;
  for(let x=origin[0]-3;x<=origin[0]+3;x++)for(let z=origin[1]-3;z<=origin[1]+3;z++){
    if(x<2||z<2||z>H-3||x>W-3||!REACH[z*W+x]||shopCells.has(z*W+x)||map.occupied.has(z*W+x))continue;
    for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0]]){
      const front=k=>(z-dz+dx*k)*W+x-dx-dz*k;
      if(g[front(0)]!==BUILD||shopCells.has(front(0)))continue;
      const wide=[-1,1].every(k=>g[front(k)]===BUILD&&REACH[front(k)+dz*W+dx]&&!shopCells.has(front(k)));
      const rx=x+.5-station.target[0],rz=z+.5-station.target[1];
      const score=.55*Math.hypot(rx,rz)+.45*Math.hypot(rx-dx*.55,rz-dz*.55)+(wide?0:.14);
      if(!best||score<best.score)best={score,x,z,dx,dz,wide};
    }
  }
  // For a station in a broad square, use a freestanding pavilion rather than
  // shifting the entrance by several blocks to find a wall.
  if(!best||best.score>1.35){
    for(let x=origin[0]-2;x<=origin[0]+2;x++)for(let z=origin[1]-2;z<=origin[1]+2;z++){
      if(!REACH[z*W+x]||map.occupied.has(z*W+x)||shopCells.has(z*W+x))continue;
      for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0]]){
        const px=x+.5-dx*.32+dz*.16,pz=z+.5-dz*.32-dx*.16;
        const score=Math.hypot(px-station.target[0],pz-station.target[1]);
        if((best&&score>=best.score)||map.nearLane(px*U,pz*U,6)||!map.solids.fits(px*U,pz*U,4))continue;
        best={score,x,z,dx,dz,wide:false,free:true};
      }
    }
  }
  const {dx,dz,wide,x,z}=best||{dx:0,dz:1,x:origin[0],z:origin[1],wide:false};
  // Reserve the whole entrance so transfers on the same square never share a door.
  if(!best?.free)for(let k=wide?-1:0;k<=(wide?1:0);k++)shopCells.add((z-dz+dx*k)*W+x-dx-dz*k);
  map.occupied.add(z*W+x);
  const root=new T.Group();scene.add(root);
  const offset=best?.free?U*.32:best?map.wallOffset-.57:U*.43;
  root.position.set((x+.5)*U-dx*offset,0,(z+.5)*U-dz*offset);
  if(best?.free){root.position.x+=dz*.16*U;root.position.z-=dx*.16*U}
  root.rotation.y=Math.atan2(dx,dz);
  station.door=[(root.position.x+3.4*dx)/K,(root.position.z+3.4*dz)/K];
  [station.x,station.y]=station.door;
  const {box,cyl,glow,board,finish}=metroKit(T,root);
  const w=wide?5.45:4.12,cream='#d9c6a4',bronze='#725132',black='#202833';
  map.solids?.facade(root.position.x,root.position.z,dx,dz,w+.2,-.64,.407,3.35);
  map.solids?.facade(root.position.x,root.position.z,dx,dz,w+.34,-.89,.89,4.38,3.15);
  const round=type==='rotunda'||type==='disc',stone=type==='wall'||type==='rotunda';
  box(black,0,1.65,-.22,w,3.33,.81);
  box(stone?cream:'#7d8a8c',0,3.21,.06,w+.13,.24,.89);
  if(round){
    for(let i=0;i<4;i++)cyl(type==='disc'?'#9facb2':cream,0,3.4+i*.134,-.08,w*(.61-i*.057),.157,w*(.29-i*.027));
    if(type==='rotunda'){
      cyl(cream,0,4.03,-.06,w*.22,.62,w*.161);
      cyl(bronze,0,4.43,-.06,w*.263,.18,w*.184);
      cyl('#d6b264',0,5.26,-.06,.038,1.7,.038);
    }
  }else if(type==='sub'){
    box('#5a6269',0,3.56,0,w+.28,.18,1.72,-.033);
    glow('#f8e9ce',0,3.39,.53,w,.064,.111);
  }else box(bronze,0,3.501,-.09,w+.14,.122,.96);
  const doors=wide?4:2,step=(w-.36)/doors;
  for(let i=0;i<doors;i++){
    const u=step*(i-(doors-1)*.5);
    box(bronze,u,1.26,.213,step-.01,2.49,.091);
    box('#49626a',u,1.47,.266,step-.119,1.86,.028);
    glow('#efdfba',u,2.24,.286,step-.162,.046,.018);
    box('#b49b69',u,1.092,.303,step-.028,.065,.047);
    box('#e1bf7c',u+step*.29,1.16,.341,.033,.395,.052);
    box('#b6a57f',u,.24,.27,step-.088,.29,.019);
    glow(i<doors/2?'#67c194':'#e85748',u,2.497,.259,.242,.043,.057);
  }
  for(const s of [-1,1]){
    const u=s*(w/2-.06);
    if(stone)cyl(cream,u,1.518,.26,.141,3,.141);
    else box('#9cabb3',u,1.51,.25,.136,3,.228);
    box(bronze,u,.204,.25,.326,.408,.302);
  }
  board(()=>station.n.toUpperCase(),0,2.861,.301,w-.18,.519,0,'#152534','#fff2d7','',color);
  const sign=new T.Group();sign.position.set(w*.32,3.963,.592);
  box(black,w*.32,3.632,.514,.073,1.081,.076);
  root.add(sign);
  const logo=board(()=>loc('М'),0,0,0,.839,.82,0,'#19539c','#ffffff');
  sign.add(logo);
  finish();root.userData.sign=sign;return root;
}
function buildPlatform(T,station){
  const [num,type,stoneHex,baseHex,goldHex,lamps,entry,motif]=STATION_STYLE[station.name];
  const color=PETRO_LINES[num],stone='#'+stoneHex,base='#'+baseHex,gold='#'+goldHex;
  const screen=type==='screen',open=['vault','double'].includes(type),pier=type==='pier';
  const world=new T.Scene(),cam=new T.PerspectiveCamera(68,1,.033,97);
  world.background=new T.Color('#182129');world.fog=new T.FogExp2('#77767a',.016);
  world.add(new T.HemisphereLight(0xfff6de,0xc6b0a1,.93));
  const sun=new T.DirectionalLight(0xffe8c8,.54);sun.position.set(-6,8,3);world.add(sun);
  const kitHall=metroKit(T,world);
  const {glow:L,ring:R,board:sign,finish}=kitHall;
  const glow='#fff2cd',iron='#303945',black='#11191e',rim='#bbb9aa',ivory='#e6dfce';
  const light=new T.PointLight(0xffecc3,.87,11);world.add(light);
  const edge=screen?4.66:7.38;
  const columns=[];
  const admiral=station.name==='Адмиралтейская',guards=station.name==='Звенигородская';
  const wall=station.name==='Маяковская'?'smalt':
    ['Садовая','Спасская','Спортивная'].includes(station.name)?'granite':'marble';
  const stoneTrim=admiral?'#e5cfaa':guards?'#e4e4d9':stone;
  function finishFor(c){
    if(c===gold||c===rim)return 'metal';
    if(c==='#915636'||c==='#844c30')return 'wood';
    if(c===stone)return wall;
    if(c===stoneTrim||c===ivory)return 'marble';
    if(c===base)return guards?'marble':'granite';
    return 's';
  }
  function B(c,x,y,z,w,h,d,rz=0,rx=0,ry=0,material=finishFor(c)){
    kitHall.box(c,x,y,z,w,h,d,rz,rx,ry,material);
  }
  function C(c,x,y,z,w,h,d,rz=0,rx=0,ry=0,material=finishFor(c)){
    kitHall.cyl(c,x,y,z,w,h,d,rz,rx,ry,material);
  }
  const floorSurface=layPlatform(T,world,cam,station,edge,screen,open);
  for(const s of [-1,1]){
    B(iron,s*edge,-.36,0,.138,.705,52);
    if(!screen){
      // The warning strip is ribbed and matte, independent of the polished floor.
      B('#d2ab58',s*(edge-.42),.003,0,.149,.009,52);
      for(let k=-2;k<=2;k++)B('#f4d580',s*(edge-.42+k*.029),.009,0,.014,.007,52);
      B('#ede3c9',s*(edge-.584),.004,0,.067,.006,52);
    }
  }
  function vault(x,y,r,h,z,len,c,rib=false){
    const count=28;
    for(let i=0;i<count;i++){
      const a=pi*(i+.5)/count,dx=r*Math.sin(a),dy=h*Math.cos(a);
      B(c,x+r*Math.cos(a),y+h*Math.sin(a),z,Math.hypot(dx,dy)*pi/count+.017,rib?.114:.21,len,Math.atan2(-dy,dx));
    }
  }
  const pi=Math.PI,roof=open?7.46:6.06;
  vault(0,open?2.13:3.27,open?11.06:screen?4.8:3.6,open?5.33:2.79,0,52,'#ede7db');
  if(!screen&&!open)for(const s of [-1,1])vault(s*7.081,2.83,4.066,2.31,0,52,'#d5d4cc');
  for(const s of [-1,1]){
    const tx=s*(edge+1.73);
    B('#151615',tx,-.991,0,3.466,.24,52);
    for(const j of [-1,1])B('#6f7374',tx+j*.75,-.74,0,.133,.173,52);
    for(let j=-42;j<43;j++)B('#322e2c',tx,-.863,j*.61,2.736,.121,.181);
    B(base,s*(edge+3.512),2.15,0,.24,6.65,52);
    B(stone,s*(edge+3.37),1.72,0,.097,3.22,52);
    B(iron,s*(edge+3.312),.267,0,.075,.51,52);
    B(color,s*(edge+3.303),2.998,0,.066,.153,52);
    for(const z of [-20,-5,10,20])sign(()=>station.n.toUpperCase(),s*(edge+3.26),1.944,z,4,.62,-s*pi/2,base,glow,'',color);
    for(const z of [-26.1,26.1])B(black,tx,1.306,z,3.532,4.66,.12);
    if(screen){
      for(let i=-5;i<=5;i++){
        const z=i*5;
        B(stone,s*edge,1.647,z+2.5,.32,3.39,3.391);
        B(base,s*edge,.35,z+2.5,.35,.7,3.392);
        B(gold,s*edge,2.75,z+2.5,.36,.05,3.39);
        B(base,s*edge,3,z,.39,1.24,1.71);
        for(const j of [-1,1])B(iron,s*edge,1.22,z+j*.823,.41,2.45,.084);
        L('#ffc76d',s*(edge-.205),2.504,z,.029,.059,.51);
        if(i%2===0)sign(()=>station.n.toUpperCase(),s*(edge-.18),1.747,z+2.5,3.14,.423,-s*pi/2,base,glow);
      }
    }
    L(glow,s*(screen?4.53:open?8.8:3.389),open?5.045:3.486,0,.222,.093,52);
    if(type==='double'){
      B('#753932',s*9.76,2.993,0,.145,.824,52);
      B(gold,s*9.67,3.387,0,.051,.072,52);
      for(let i=-4;i<=4;i++){
        C(base,s*4.865,1.477,i*5,.108,2.948,.108);
        C(gold,s*4.865,2.97,i*5,.271,.206,.271);
        L(glow,s*4.865,3.354,i*5,.233,.673,.233);
        columns.push([s*4.865,i*5,.12,.12]);
      }
    }
    if(!screen&&!open){
      for(let j=-5;j<=5;j++){
        const z=j*5+1.86,x=s*3.35,wide=type==='pylon'||pier&&j%2===0;
        const size=wide?2.49:.846;
        columns.push([x,z,admiral?.71:.635,size*.5+.08]);
        if(type==='column'){
          C(stone,x,1.768,z,.412,3.535,.412);
          for(let k=0;k<12;k++)C(ivory,x+.412*Math.sin(k*pi/6),1.85,z+.412*Math.cos(k*pi/6),.034,2.652,.034);
        }else{
          B(stoneTrim,x,1.764,z,1.07,3.53,size);
          if(admiral)for(const k of [-1,1]){
            const pz=z+k*(size*.5-.075);
            C('#24252a',x-s*.54,1.789,pz,.128,2.736,.128,0,0,0,'metal');
            for(const y of [.511,.57,3.026,3.098])C(gold,x-s*.54,y,pz,.162,.049,.162);
          }
          if(wide)B(admiral?stoneTrim:base,x-s*.55,1.642,z,.062,2.541,size*.664);
          if(wide)for(const k of [-1,1])B(gold,x-s*.602,1.718,z+k*size*.327,.04,2.563,.041);
        }
        B(base,x,.232,z,1.179,.464,size+.109);
        B(gold,x,.465,z,1.217,.052,size+.151);
        for(let k=0;k<3;k++)B(k===1?gold:stone,x,3.13+k*.13,z,1.189+k*.115,.149,size+.12+k*.16);
        if(wide){
          C(gold,x-s*.606,2.074,z,.326,.069,.326,pi/2);
          C(base,x-s*.647,2.074,z,.278,.063,.278,pi/2);
          B(gold,x-s*.688,2.074,z,.052,.28,.28,pi/4,pi/4);
        }
      }
      B(stoneTrim,s*3.39,3.49,0,1.48,.176,52);
      B(gold,s*3.39,3.266,0,1.156,.062,52);
    }
    for(const z of [-17,-7,8,18]){
      const x=s*(open?3.46:screen?1.96:2.124);
      columns.push([x,z,.26,.99]);
      for(const k of [-1,1])B(iron,x,.232,z+k*.698,.453,.461,.062);
      for(let k=-2;k<=2;k++)B('#915636',x+k*.089,.485,z,.08,.074,1.969);
      for(let k=0;k<3;k++)B('#844c30',x+s*.222,.644+.115*k,z,.064,.093,1.973);
    }
  }
  for(let j=-4;j<=4;j++){
    const z=j*5;
    if(open||type==='pylon')vault(0,open?2.13:3.27,open?10.912:3.467,open?5.191:2.659,z,.159,'#cec5b0',true);
    if(lamps==='strip'){
      for(const s of [-1,1])L('#f8f7ea',s*1.474,roof-.445,z,.14,.107,4.85);
    }else{
      const ly=open?4.672:4.139;
      C(gold,0,(ly+roof)*.5,z,.032,roof-ly,.032);
      if(lamps==='wing'){
        for(const s of [-1,1]){B(iron,s*1.28,ly,z,2.773,.144,.526,s*.26);L(glow,s*1.28,ly-.095,z,2.71,.053,.309,s*.26)}
      }else{
        R(gold,0,ly,z,.828,.828,.92,0,pi/2);
        C(gold,0,ly,z,.119,.736,.119);
        for(let k=0;k<10;k++){
          const a=k*pi/5,x=.811*Math.cos(a),p=z+.811*Math.sin(a);
          B(gold,x*.5,ly,p-(p-z)*.5,.823,.04,.04,0,0,-a);
          C(iron,x,ly+.029,p,.099,.099,.099);
          L(glow,x,ly+.199,p,.117,lamps==='lantern'?.389:.263,.116);
        }
      }
    }
    if(j===-2||j===2){
      const y=open?3.59:3.018;
      for(const s of [-1,1])C(iron,s*1.74,y+1.286,z,.014,2.67,.014);
      B(iron,0,y,z,4.403,.666,.14);
      sign(()=>num+'   '+station.n,0,y,z+.076,4.35,.615,0,'#142235','#ffffff',()=>loc('ПЛАТФОРМА     •     К ПОЕЗДАМ    →'),color);
      sign(()=>loc('↑   Выход в город'),0,y,z-.076,4.35,.615,pi,'#172839','#ffe794',()=>station.n,color);
    }
  }
  B(stoneTrim,0,3.296,-26.03,edge*2,8.54,.33);
  B(base,0,2.97,-25.81,6.823,5.747,.17);
  sign(()=>station.n.toUpperCase(),0,1.259,-25.698,5.98,.633,0,'#192735',glow,'',color);
  const Z=-25.628;
  R(gold,0,3.54,Z,1.503,1.503,1.1);
  R(rim,0,3.54,Z,1.663,1.663,.85);
  for(let k=0;k<48;k++){
    const a=k*pi/24;
    B(gold,1.584*Math.sin(a),3.54+1.584*Math.cos(a),Z+.046,.039,k%4?.064:.121,.032,-a);
  }
  for(const a of [-1,1]){
    // Recessed ventilation grilles in the end wall and fluted pilasters.
    B(black,a*2.57,3.44,Z,1.071,1.927,.038);
    for(let i=-9;i<=9;i++)B(iron,a*2.57,3.44+i*.096,Z+.054,.994,.046,.107,-.001,.43);
    for(const b of [-1,1]){
      B(gold,a*2.57+b*.548,3.44,Z+.012,.057,2.01,.123);
      B(gold,a*2.57,3.44+b*.976,Z+.012,1.136,.057,.123);
      for(let j=0;j<3;j++)B(rim,a*(3.161+j*.067),3.4,Z,.033,4.65,.088);
    }
  }
  if(motif==='anchor'){
    R(gold,0,4.45,Z,.206,.206,1);
    B(gold,0,3.374,Z,.127,1.945,.127);B(gold,0,4.03,Z,1.213,.121,.126);
    for(const s of [-1,1]){B(gold,.514*s,2.768,Z,1.34,.125,.114,.604*s);B(gold,s*1.009,3.132,Z,.33,.33,.122,pi/4)}
  }else if(motif==='wing'){
    for(const s of [-1,1])B(gold,s*.591,3.477,Z,1.415,.23,.135,.368*s);
    B(gold,0,3.643,Z,.19,1.848,.129);
  }else if(motif==='rings'||motif==='ring'){
    for(let i=-2;i<=2;i++)R(gold,i*.449,3.325+(i%2===0?.357:0),Z,.379,.379,.379);
  }else if(motif==='pen'||motif==='wheat'){
    for(let i=-4;i<=4;i++)B(gold,i*.178,3.638,Z,.112,2.01-Math.abs(i)*.238,.119,-.41);
  }else{
    const count=motif==='star'?5:motif==='crystal'?6:motif==='shield'?8:12;
    for(let i=0;i<count;i++){
      const a=i*pi*2/count;
      B(gold,.54*Math.sin(a),3.535+.54*Math.cos(a),Z,.164,1.301,.125,-a);
    }
    C('#ecd7b3',0,3.54,Z+.053,.282,.176,.282,0,pi/2);
  }

  // Inclined passage with three flights, stepped treads and luminous balustrades.
  for(const s of [-1,1])B(stone,s*(edge+3.2)/2,3.28,26,edge-3.2,7.7,.37);
  B(stone,0,6.21,26,6.4,3.09,.32);
  B(iron,0,3.97,25.85,5.2,.58,.19);
  sign(()=>loc('↑   Выход в город'),0,3.97,25.73,5.19,.56,pi,'#132333','#ffde87');
  for(let j=0;j<43;j++){
    const y=j*.152,z=26+j*.325;
    for(const x of [-1.76,0,1.76]){
      B('#434949',x,y-.087,z,1.561,.178,.326);
      B('#dbb75e',x,y+.003,z-.139,1.54,.012,.035);
      for(const s of [-1,1])B('#dbc488',x+s*.737,y+.003,z,.021,.013,.309);
    }
    for(const s of [-1,1])B(stone,s*2.978,y+1.85,z,.49,4.4,.325);
    B('#e8e0d8',0,y+4.162,z,6.15,.162,.325);
    if(j%5===0)L(glow,0,y+4.049,z,3.973,.076,.184);
  }
  for(const x of [-2.64,-.88,.88,2.64]){
    B(rim,x,3.46,32.8,.216,1.15,15.22,0,-.437);
    B(black,x,4.136,32.8,.226,.103,15.22,0,-.437);
    L(glow,x,4.049,32.8,.256,.054,15.22,0,-.437);
    for(let j=1;j<8;j++){
      C(iron,x,1.189+.815*j,26+1.746*j,.036,.527,.036);
      L(glow,x,1.508+.815*j,26+1.746*j,.145,.317,.145);
    }
  }
  B(base,0,8.31,39.78,6.15,5.46,.327);
  finish();
  const train=new T.Group();world.add(train);
  const kit=metroKit(T,train),D=kit.box;
  const doors=[new T.Group(),new T.Group()],panels=[new T.Group(),new T.Group()];
  const dk=doors.map(o=>metroKit(T,o)),pk=panels.map(o=>metroKit(T,o));
  for(const part of doors)train.add(part);
  for(const part of panels)world.add(part);
  const x=edge+1.796,navy='#26577b',cream='#e9d9b5';
  for(let car=-1;car<=1;car++){
    const start=car*20-7.5;
    D(navy,x,-.228,start,3.115,.45,19.74);
    D('#829199',x,.027,start,3.064,.064,19.74);
    D(navy,x,2.796,start,3.126,.377,19.74);
    D(cream,x,2.51,start,2.95,.201,19.74);
    kit.glow('#fff4d9',x,2.383,start,.576,.036,19.073);
    for(const s of [-1,1]){
      D(navy,x+1.526*s,2.357,start,.113,.33,19.74);
      D(cream,x+1.585*s,2.249,start,.015,.064,19.71);
      D(navy,x,1.257,start+9.846*s,2.966,2.568,.104);
      D('#31404d',x,1.485,start+9.912*s,1.673,.964,.042);
      kit.glow('#fff0ad',x+s*.916,.657,start+9.917,.265,.123,.041);
      for(let i=-2;i<=2;i++)D(navy,x+1.517*s,1.23,start+i*4.97,.14,2.316,.32);
      for(let i=0;i<4;i++){
        const z=car*20-15+5*i;
        for(const a of [-1,1]){
          const p=z+a*1.638;
          D(navy,x+s*1.511,1.154,p,.156,2.302,1.589);
          D(cream,x+s*1.601,1.015,p,.025,.114,1.587);
          D(iron,x+s*1.61,1.68,p,.031,.876,1.27);
          kit.glow('#687978',x+s*1.64,1.68,p,.026,.735,1.155);
          D(rim,x+s*1.661,1.871,p,.024,.028,1.161);
          for(let k=0;k<3;k++)D(rim,x+s*1.603,.421+k*.116,p,.028,.028,1.528);
          for(const t of [-1,1]){
            D(iron,x+s*1.607,1.68,p+t*.612,.032,.874,.03);
            D(rim,x+s*1.595,.854,p+t*.534,.019,.034,.063);
            D(iron,x+s*1.334,.895,p+t*.252,.029,.617,.017);
          }
          D('#59423a',x+s*1.185,.501,p,.53,.129,1.54);
          D('#764639',x+s*1.397,.911,p,.103,.736,1.54);
          kit.cyl(rim,x+s*.892,1.22,z+a*.956,.022,2.354,.022);
          const leaf=dk[a<0?0:1];
          leaf.box(navy,x+s*1.524,1.152,z+a*.398,.096,2.209,.784);
          leaf.box(black,x+s*1.58,1.658,z+a*.398,.047,.929,.626);
          leaf.glow('#79827b',x+s*1.608,1.654,z+a*.398,.021,.831,.551);
          leaf.box(cream,x+s*1.587,1.012,z+a*.398,.024,.11,.78);
          leaf.box(black,x+s*1.589,1.159,z+a*.033,.041,2.21,.035);
          leaf.box('#e1af40',x+s*1.614,1.012,z+a*.143,.021,.048,.128);
        }
      }
    }
  }
  // Full-height landing doors on closed stations.
  const fixedPanels=metroKit(T,world);
  if(screen)for(const s of [-1,1])for(let j=-5;j<=5;j++)for(const a of [-1,1]){
    const panel=s<0||j===5?fixedPanels:pk[a<0?0:1];
    panel.box('#242a30',s*edge,1.193,j*5+a*.403,.084,2.406,.795);
    panel.box('#999892',s*(edge-.064),1.193,j*5+a*.782,.031,2.36,.038);
  }
  for(const k of [kit,fixedPanels,...dk,...pk])k.finish();
  const passengers=[];
  if(typeof makeActor==='function'){
    for(const [k,u,z,yaw] of [[0,-1.24,-6,2.74],[1,1.27,6,.89],[2,-1.37,12.97,2.42],[3,edge-.992,-9.66,1.33],[4,edge-1.252,10,1.2],[5,-1.24,-17,.37]]){
      const person=makeActor(T,null,'street'+[0,2,4,3,8,2][k],{umbOK:false,h:k%2?.996:1.076});
      person.position.set(u,0,z);person.rotation.y=yaw;
      for(const [i,a] of person.userData.arms.entries()){
        a.sh.rotation.z=i?.105:-.105;a.el.rotation.x=-.22;
      }
      world.add(person);passengers.push(person);
      const shadow=new T.Mesh(new T.CircleGeometry(.36,20),new T.MeshBasicMaterial({transparent:true,opacity:.23,color:0x160f12,depthWrite:false}));
      shadow.position.set(u,.016,z);shadow.rotation.x=-Math.PI/2;shadow.scale.y=.54;world.add(shadow);
    }
  }
  const view={world,cam,train,doors,panels,station,color,num,age:0,x:0,z:20,yaw:.044,pitch:0};
  view.animate=(dt,move,turn,pitch,depart,still)=>{
    view.age+=dt;
    const time=still?15:view.age;
    const entrance=Math.min(time/4,1);
    const boarding=depart==null?0:depart;
    for(const person of passengers){
      const u=person.userData;
      u.head.rotation.y=.245*Math.sin(.694*time+u.ph);
      u.torso.rotation.x=.021*Math.sin(1.336*time+u.ph);
      const x=view.x-person.position.x,z=view.z-person.position.z;
      const delta=Math.atan2(x,z)-person.rotation.y;
      const angle=Math.atan2(Math.sin(delta),Math.cos(delta));
      const glance=!still&&entrance===1&&x*x+z*z<5&&Math.abs(angle)<1.22;
      if(glance)u.head.rotation.y+=angle*.35;
      u.expression(time,dt,glance?angle||.001:0,false,still);
    }
    train.position.z=boarding>0?-Math.pow(Math.max(0,boarding-.74),2)*11:Math.pow(Math.max(0,1-time/6),2)*61;
    const gap=(still?1:Math.min(1,Math.max(0,(time-6)*1.2)))*Math.max(0,1-boarding*1.7);
    for(let i=0;i<2;i++){
      doors[i].position.z=(i?1:-1)*gap*.752;
      panels[i].position.z=screen?doors[i].position.z:0;
      if(screen)panels[i].position.x=0;
    }
    view.yaw+=turn;view.pitch=Math.max(-1.12,Math.min(1.15,view.pitch+pitch));
    const a=view.yaw;
    let y=1.602,z=view.z;
    if(entrance<1){
      z=38.189-18.189*entrance;
      y+=Math.max(0,z-26)*.468;
    }else{
      const dx=dt*3.9*(move[0]*Math.cos(a)+move[1]*Math.sin(a));
      const dz=dt*3.9*(move[0]*Math.sin(a)-move[1]*Math.cos(a));
      const safe=(x,z)=>Math.abs(x)<edge-(screen?.52:.39)&&Math.abs(z)<25.1
          &&!columns.some(([u,v,w,h])=>Math.max(0,Math.abs(x-u)-w)**2+Math.max(0,Math.abs(z-v)-h)**2<.29**2)
        &&!passengers.some(({position:p})=>(x-p.x)**2+(z-p.z)**2<.56**2);
      const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.15));
      for(let i=0;i<steps;i++){
        if(safe(view.x+dx/steps,view.z))view.x+=dx/steps;
        if(safe(view.x,view.z+dz/steps))view.z+=dz/steps;
      }
      z=view.z;
    }
    const delta=Math.PI*.5-a;
    const yaw=depart==null?a:a+Math.atan2(Math.sin(delta),Math.cos(delta))*Math.min(1,boarding*1.78);
    const b=view.pitch-.293*Math.min(1,Math.max(0,(z-22)/4));
    cam.position.set(view.x,y,z);cam.lookAt(view.x+Math.sin(yaw),y+Math.tan(b),z-Math.cos(yaw));
    for(const person of passengers)person.userData.faceDetail(person.position.distanceToSquared(cam.position));
    light.position.set(view.x,3.46+y,z-2.213);
  };
  view.draw=(renderer,quality)=>{
    floorSurface.reflect(renderer,view.age,quality!=='low');
    renderer.render(world,cam);
  };
  view.dispose=()=>{
    floorSurface.dispose();
    const resources=new Set();
    for(const person of passengers){
      world.remove(person);
      if(person.userData.expressionMaterial)resources.add(person.userData.expressionMaterial);
      person.traverse(o=>{if(o.material)resources.add(o.material)});
    }
    world.traverse(o=>{
      if(!o.isMesh)return;
      resources.add(o.geometry);resources.add(o.material);
      if(o.material.map)resources.add(o.material.map);
      if(o.isInstancedMesh&&o.dispose)o.dispose();
    });
    resources.forEach(o=>o.dispose());
  };
  return view;
}
