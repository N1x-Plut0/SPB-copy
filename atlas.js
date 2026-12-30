// The atlas and 3D pavement use a single survey and the same projection.
let planRequest;
function streetSurvey(){
 if(!planRequest)planRequest=(async()=>{
   const data=document.querySelector('#city-plan').textContent;
   if(typeof data==='string'&&data.length)return JSON.parse(data);
   const response=await fetch('2d/bld.json?v=neva63');
   if(!response.ok)throw Error(response.status);
   return response.json();
 })().catch(err=>{planRequest=null;throw err});
 return planRequest;
}

// Estimate carriageway widths in metres by road class. Split strips at cell
// boundaries to keep the ends off the water and out of closed plots.
function streetPaving(T,scene,plan,unit,open,art){
 const widths=[14,11,9,7,5.5,3.4],scale=unit/32;
 const batches=new Map();
 function strip(x,z,tx,tz,dx,dz,w,y,color){
   const key=Math.floor(x/384)+Math.floor(z/384)*100;
   if(!batches.has(key))batches.set(key,{p:[],c:[],i:[]});
   const {p,c,i}=batches.get(key),k=p.length/3;
   p.push(x-dz*w,y,z+dx*w,x+dz*w,y,z-dx*w,tx-dz*w,y,tz+dx*w,tx+dz*w,y,tz-dx*w);
   for(let j=0;j<4;j++)c.push(color.r,color.g,color.b);
   i.push(k,k+2,k+1,k+1,k+2,k+3);
 }
 const curb=new T.Color('#a69c8e');
 plan.c.road.forEach((group,k)=>{
   const half=widths[k]/2,asphalt=new T.Color(k<3?'#48494e':k<5?'#565558':'#736e67');
   for(const path of group)for(let i=2;i<path.length;i+=2){
     const ax=path[i-2]*scale,az=path[i-1]*scale;
     const vx=path[i]*scale-ax,vz=path[i+1]*scale-az;
     const len=Math.hypot(vx,vz);
     if(!len)continue;
     const dx=vx/len,dz=vz/len,n=Math.ceil(len/9);
     for(let j=0;j<n;j++){
       const x=ax+j*vx/n,z=az+j*vz/n,tx=x+vx/n,tz=z+vz/n;
       const ok=(a,b)=>open(Math.floor(a/unit),Math.floor(b/unit));
       if(!ok(x,z)||!ok(tx,tz))continue;
       let w=half;
       for(const side of [-1,1]){
         if(!ok(x-dz*w*side,z+dx*w*side)||!ok(tx-dz*w*side,tz+dx*w*side))w=Math.min(w,1.6);
       }
       const e=Math.min(.28,w*.1);
       if(k<5)strip(x-dx*e,z-dz*e,tx+dx*e,tz+dz*e,dx,dz,w+.22,.007,curb);
       strip(x-dx*e,z-dz*e,tx+dx*e,tz+dz*e,dx,dz,w,.016-k*.001,asphalt);
     }
   }
 });
 const mat=new T.MeshPhongMaterial({vertexColors:true,shininess:18,specular:0x101010});
 art.surface(mat,false);
 for(const {p,c,i} of batches.values()){
   const geom=new T.BufferGeometry();
   geom.setAttribute('position',new T.Float32BufferAttribute(p,3));
   geom.setAttribute('color',new T.Float32BufferAttribute(c,3));
   geom.setIndex(i);geom.computeVertexNormals();
   const mesh=new T.Mesh(geom,mat);mesh.receiveShadow=true;scene.add(mesh);
 }
}


// Street and building outlines from the same OSM / Overture survey as the 2D edition.
function cityAtlas(canvas,frame,W,H,paint,pin){
 let cx=W/2,cy=H/2,zoom=1,view,drag,queued=false,plan,loading=false,hits=[];
 const limit=(n,a,b)=>Math.min(b,Math.max(a,n));
 function trace(rows,lines=false){
   const path=new Path2D();
   for(const row of rows)for(const r of lines?[row]:row){
     path.moveTo(r[0]/32,r[1]/32);
     for(let i=2;i<r.length;i+=2)path.lineTo(r[i]/32,r[i+1]/32);
     if(!lines)path.closePath();
   }
   return path;
 }
 async function survey(){
   if(loading||plan||typeof Path2D==='undefined')return;
   loading=true;
   try{
     const {b,c}=await streetSurvey();
     plan={blocks:trace(b.map(row=>row.slice(6))),water:trace(c.water),bed:trace(c.bed),
       gardens:trace(c.park.concat(c.grass)),plaza:trace(c.plaza),lanes:c.road.map(l=>trace(l,true)),
       bridges:c.bridge.map(l=>trace(l,true)),streets:c.st,rivers:c.wl};
     request();
   }catch{ /* The playable grid is also available when the survey cannot load. */ }
   finally{loading=false}
 }
 function request(){
   if(queued)return;
   queued=true;requestAnimationFrame(()=>{queued=false;if(frame.clientWidth)draw()});
 }
 function base(ctx,k){
   const f=(p,color)=>{ctx.fillStyle=color;ctx.fill(p,'evenodd')};
   const stroke=(p,color,w)=>{ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke(p)};
   ctx.fillStyle='#ebdfc8';ctx.fillRect(0,0,W,H);
   f(plan.bed,'#dfcfb6');f(plan.gardens,'#adc19a');f(plan.plaza,'#faf1db');
   ctx.lineCap=ctx.lineJoin='round';
   plan.lanes.forEach((l,i)=>stroke(l,'#fff9e9',Math.max(.65/k,[.78,.66,.54,.41,.35,.16][i])));
   f(plan.water,'#78a0ae');
   plan.bridges.forEach((l,i)=>stroke(l,'#fff3d8',.31+i*.32));
   f(plan.blocks,'#ccb59b');
   if(k>7)stroke(plan.blocks,'#ad9275',.53/k);
 }
 function draw(){
   const w=frame.clientWidth,h=frame.clientHeight;
   if(!w||!h)return;
   survey();
   const ratio=Math.min(devicePixelRatio||1,2.5);
   const k=Math.min(w/W,h/H)*zoom;
   const bound=(c,s,l)=>s/k>=l?l/2:limit(c,s/(2*k),l-s/(2*k));
   cx=bound(cx,w,W);cy=bound(cy,h,H);
   const ox=w/2-cx*k,oy=h/2-cy*k;
   const to=(x,y)=>[ox+x*k,oy+y*k];
   view={w,h,k,ox,oy};
   if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
     canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
   }
   const ctx=canvas.getContext('2d');
   ctx.setTransform(ratio,0,0,ratio,0,0);
   ctx.fillStyle='#d7c4a3';ctx.fillRect(0,0,w,h);
   ctx.save();ctx.beginPath();ctx.rect(ox,oy,W*k,H*k);ctx.clip();
   ctx.save();ctx.translate(ox,oy);ctx.scale(k,k);
   if(plan)base(ctx,k);
   ctx.restore();
   const occupied=[],printed=new Set();hits=[];
   function label(name,x,y,color,point,subtle){
     if(printed.has(name))return;
     const size=subtle?12:13;
     ctx.font=(subtle?'450 ':'600 ')+size+'px Golos, sans-serif';
     ctx.textBaseline='middle';ctx.textAlign='center';
     const half=ctx.measureText(name).width/2+5;
     if(x<0||y<0||x>w||y>h)return;
     for(const [a,b] of subtle?[[x,y]]:[[x,y-17],[x,y+17],[x+half+8,y],[x-half-8,y]]){
       const left=a-half,top=b-10,right=a+half,bottom=b+10;
       if(left<Math.max(0,ox)||top<Math.max(0,oy)||right>Math.min(w,ox+W*k)||bottom>Math.min(h,oy+H*k))continue;
       if(occupied.some(r=>left<r.right&&right>r.left&&top<r.bottom&&bottom>r.top))continue;
       const rect={left,right,top,bottom,point};
       occupied.push(rect);printed.add(name);if(point)hits.push(rect);
       ctx.lineJoin='round';ctx.lineWidth=subtle?2.6:4;ctx.strokeStyle='#fff9ee';
       ctx.strokeText(name,a,b);ctx.fillStyle=color;ctx.fillText(name,a,b);break;
     }
   }
   const points=[];
   function mark(x,y,color,name,r=4,row=null){
     const [a,b]=to(x,y);
     if(a<0||b<0||a>w||b>h)return;
     const point=[x,y,name,row];
     hits.push({left:a-r-4,right:a+r+4,top:b-r-4,bottom:b+r+4,point});
     points.push({a,b,color,r,point,name});
     const pad=r+1;
     occupied.push({left:a-pad,right:a+pad,top:b-pad,bottom:b+pad});
   }
   paint(ctx,to,mark,k,!!plan);
   // Reserve all marker footprints before placing any names, including water and street labels.
   for(const p of points)if(p.name)label(p.name,p.a,p.b,p.color,p.point,false);
   if(plan){
     for(const [n,x,y] of plan.rivers)label(loc(n),...to(x/16,y/16),'#285568',null,true);
     if(k>=9)for(const [n,x,y] of plan.streets)label(loc(n),...to(x/16,y/16),'#675544',null,true);
   }
   for(const {a,b,color,r} of points.reverse()){
     ctx.beginPath();ctx.arc(a,b,r,0,7);ctx.fillStyle=color;ctx.fill();
     ctx.strokeStyle='#fff9e9';ctx.lineWidth=1.5;ctx.stroke();
   }
   ctx.restore();
 }
 function magnify(f,x=view.w/2,y=view.h/2){
   const next=limit(zoom*f,1,12);
   cx+=(x-view.w/2)*(1-zoom/next)/view.k;
   cy+=(y-view.h/2)*(1-zoom/next)/view.k;
   zoom=next;draw();
 }
 canvas.addEventListener('wheel',e=>{
   e.preventDefault();magnify(e.deltaY<0?1.25:.8,e.offsetX,e.offsetY);
 },{passive:false});
 canvas.onpointerdown=e=>{
   if(drag||e.button!==0)return;
   canvas.setPointerCapture(e.pointerId);
   drag={id:e.pointerId,x:e.clientX,y:e.clientY,cx,cy};
 };
 canvas.onpointermove=e=>{
   if(drag?.id!==e.pointerId)return;
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(Math.hypot(dx,dy)>4)drag.moved=true;
   if(drag.moved){cx=drag.cx-dx/view.k;cy=drag.cy-dy/view.k;request()}
 };
 canvas.onpointercancel=canvas.onlostpointercapture=()=>{drag=null};
 canvas.onpointerup=e=>{
   if(drag?.id!==e.pointerId)return;
   const click=!drag.moved;drag=null;
   if(!click)return;
   const a=e.offsetX,b=e.offsetY;
   const hit=hits.filter(r=>a>=r.left&&a<=r.right&&b>=r.top&&b<=r.bottom).sort((r,s)=>Number(!!s.point[3])-Number(!!r.point[3]))[0];
   if(hit)return pin(...hit.point);
   const x=(a-view.ox)/view.k,y=(b-view.oy)/view.k;
   if(x>=0&&y>=0&&x<W&&y<H)pin(x,y);
 };
 if(typeof ResizeObserver!=='undefined')new ResizeObserver(request).observe(frame);
 return {draw,magnify,focus(x=W/2,y=H/2,z=1){cx=x;cy=y;zoom=z;draw()}};
}
