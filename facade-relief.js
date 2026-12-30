// Nearby relief uses a fixed pool. The canvas facades stay visible across the
// city, and projecting trim is rebuilt only when crossing a district cell.
function facadeRelief(T,scene,hash,daylight){
 const groups=new Map(),size=9,material=new T.MeshPhongMaterial({specular:0x221f19,shininess:24});
 daylight.coat(material,'stone');
 const model=new T.Object3D(),tint=new T.Color();
 function pool(g,limit){
   const m=new T.InstancedMesh(g,material,limit);
   // r128 allocates the colour buffer at the current instance count.
   m.setColorAt(0,tint);m.instanceColor.setUsage(T.DynamicDrawUsage);
   m.count=0;m.receiveShadow=true;m.name='Street trim';m.instanceMatrix.setUsage(T.DynamicDrawUsage);
   scene.add(m);return m;
 }
 const blocks=pool(new T.BoxGeometry(),12500),rails=pool(new T.TorusGeometry(1,.135,4,12),1100);
 const pipes=pool(new T.CylinderGeometry(1,1,1,9),830),flowers=pool(new T.IcosahedronGeometry(1,0),1750);
 const pools=[blocks,rails,pipes,flowers];
 const key=(i,j)=>i*1000+j;
 function add(x,z,dx,dz,w,h,type,id,store,avenue){
   const k=key(Math.floor(x/size),Math.floor(z/size));
   if(!groups.has(k))groups.set(k,[]);
   groups.get(k).push({x,z,dx,dz,w,h,type,id,store,avenue,angle:Math.atan2(dx,dz)});
 }
 const stone='#eadac0',ivory='#f6e9ce',shadow='#81705e',metal='#26333a',edge='#556166',copper='#507570';
 const side=[-1,1];
 function build({x,z,dx,dz,w,h,type,id,store,avenue,angle},close){
   function part(mesh,col,u,y,p,a,b,d,rz=0,rx=0,ry=0){
     if(mesh.count>=mesh.instanceMatrix.count)return;
     model.position.set(x+dz*u+dx*p,y,z-dx*u+dz*p);
     model.rotation.set(rx,angle+ry,rz,'YXZ');model.scale.set(a,b,d);model.updateMatrix();
     mesh.setMatrixAt(mesh.count,model.matrix);mesh.setColorAt(mesh.count++,tint.set(col));
   }
   const box=(...p)=>part(blocks,...p),v=hash(id,377),cornice=type===2?copper:stone;
   const shop=store||avenue;
   box(shadow,0,h-.282,.043,w,.064,.107);
   box(cornice,0,h-.187,.088,w,.134,.196);
   box(edge,0,h-.021,.122,w,.064,.294);
   if(!shop)box('#847465',0,.095,.031,w,.183,.076);
   if(!close)return;
   if(type===6&&!store){
     // A zinc canopy, dentilled fascia and timber corners on street kiosks.
     box(copper,0,3.12,.27,w+.14,.12,.64,0,.19);
     box(stone,0,2.997,.558,w+.14,.111,.066);
     for(const a of side)box(metal,a*(w/2-.085),1.52,.051,.162,3.04,.126);
     for(let i=0;i<16;i++)box(i%2?copper:ivory,w*((i+.5)/16-.5),2.89,.552,w/16,.127,.076);
     return;
   }
   const tall=h>4.36;
   if(v>.751&&tall&&w>1.5){
     const u=-w*.24,brick='#915645';
     box(brick,u,h+.285,-.52,.41,.674,.54);
     for(const q of [.166,.299,.431,.564])box(shadow,u,h+q,-.52,.417,.013,.552);
     box(stone,u,h+.634,-.52,.49,.07,.619);
     for(const s of side){
       part(pipes,brick,u,h+.755,-.52+s*.138,.098,.24,.098);
       part(pipes,metal,u,h+.88,-.52+s*.138,.079,.014,.079);
     }
   }
   for(let j=1;j<=5;j++)box(ivory,w*(j/6-.5),h-.279,.096,.065,.094,.085);
   if(v<.29&&tall&&w>1.26){
     const y=h+.259;
     box(edge,0,y,-.43,.67,.485,.688);
     box('#293f4a',0,y,-.072,.492,.352,.035);
     box(ivory,0,y,-.046,.029,.368,.029);
     for(const a of side)box(copper,a*.198,y+.293,-.43,.464,.071,.848,-a*.472);
     box(zincColor,0,y-.244,-.041,.78,.064,.185);
   }
   if(!shop&&type===3){
     const door=w*.25;
     box(stone,door,h*.218,.082,w*.35,.096,.188);
     box(shadow,door,h*.21,.059,w*.31,.042,.124);
     box(ivory,-w*.274,h*.043,.075,w*.295,.102,.18);
     for(const a of side){
       box(stone,door+a*w*.139,h*.104,.046,.098,h*.208,.11);
       box('#bc9053',door+a*.061,h*.071,.048,.029,.23,.074);
     }
   }
   if(h>13){
     const cols=type===2?[-.3125,0,.3125]:[-.203,.203];
     for(const y of [132,240,348,456]){
       for(const offset of cols){
         const u=offset*w,yy=h*(1-y/640),span=w*(type===2?.25:.31);
         box(stone,u,yy,.073,span,.107,.162);
         box(shadow,u,yy-.077,.032,span,.045,.078);
       }
     }
     box(stone,0,h*.263,.063,w,.101,.15);
     box(shadow,0,h*.263-.092,.032,w,.055,.086);
   }
   if(shop)return;
   if(type===3||v>.847){
     const u=type===3?0:w*.452;
     part(pipes,edge,u,h*.49,.091,.039,h*.931,.039);
     for(let i=1;i<5;i++)part(pipes,metal,u,h*i*.191,.091,.053,.055,.053);
     part(pipes,edge,u,.123,.152,.041,.207,.041,0,-.69);
     // Flush rainwater grating, below the sole of the pedestrian.
     box(edge,u,.005,.338,.304,.01,.376);
     for(let j=-3;j<=3;j++)box('#20252b',u,.012,.338+j*.046,.25,.004,.025);
     for(const a of side)box(zincColor,u+a*.064,.015,.338,.009,.005,.319);
   }else if(v<.27&&w>1.3){
     const u=w*.302;
     box(metal,u,.227,.043,.39,.223,.041);
     for(let j=-2;j<=2;j++)box(edge,u,.226+j*.04,.067,.377,.013,.042);
     for(const a of side)box(shadow,u+.207*a,.238,.052,.041,.26,.07);
     box(stone,u,.369,.062,.461,.041,.094);
   }
   if(type===2){
     for(let j=0;j<6;j++)box(j%2?copper:stone,w*((j+.5)/6-.5),h*.79,.044,.073,.073,.053,.785);
   }
   if(type===3||type===7||w<1.32||v<.33)return;
   const y=h*(type===2?.46:.612),span=w*.72;
   box(shadow,0,y-.093,.234,span,.073,.48);
   box(stone,0,y-.048,.245,span+.043,.049,.526);
   for(const a of side){
     box(stone,a*span*.361,y-.189,.148,.107,.315,.117,0,.71);
     box(metal,a*span*.482,y+.46,.458,.028,.96,.035);
     box(metal,a*span*.482,y+.938,.241,.029,.047,.463);
   }
   for(const q of [.039,.841,.937])box(metal,0,y+q,.464,span,.028,.032);
   for(const a of side){
     part(flowers,'#bd9053',a*span*.482,y+.982,.458,.041,.049,.041);
     part(rails,metal,a*span*.482,y+.445,.254,.157,.326,.049,0,0,Math.PI/2);
   }
   for(let j=-2;j<=2;j++){
     const u=j*span*.191;
     part(rails,metal,u,y+.434,.465,span*.069,.34,.082);
     box(metal,u,y+.446,.459,.021,.875,.016);
     if(j%2===0)box(copper,u,y+.446,.481,.055,.055,.026,.785);
   }
   if(v>.614){
     const u=span*.19;
     box('#945641',u,y+.119,.311,span*.482,.201,.178);
     box('#c4875e',u,y+.206,.311,span*.52,.059,.205);
     for(let j=0;j<9;j++){
       const p=u+span*(j-4)/34,top=y+.267+hash(id,j)*.094;
       part(flowers,j%2?'#496748':'#76854c',p,top,.364,.11,.099,.104);
       part(flowers,['#a32c3e','#de6445','#f7c494'][(id+j)%3],p,top+.074,.401,.054,.061,.056);
     }
   }
 }
 const zincColor='#77817f';
 let last=null;
 function update(x,z,quality){
   const i=Math.floor(x/size),j=Math.floor(z/size),token=key(i,j)+quality;
   if(last===token)return;last=token;
   const reach=quality==='low'?2:quality==='mid'?3:4;
   pools.forEach(m=>m.count=0);
   for(let ring=0;ring<=reach;ring++)for(let a=-ring;a<=ring;a++)for(let b=-ring;b<=ring;b++){
     if(Math.max(Math.abs(a),Math.abs(b))!==ring)continue;
     const group=groups.get(key(i+a,j+b));
     if(group)for(const bay of group)build(bay,ring<=(quality==='low'?1:2));
   }
   for(const mesh of pools){
     mesh.instanceMatrix.needsUpdate=true;
     if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
   }
 }
 return {add,update};
}
