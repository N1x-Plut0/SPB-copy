// Blender character hierarchies with shared geometry for pedestrians. Local +Z faces forward.
// Each vertex stores xyz in 0.05 mm units (3 little-endian int16 values),
// a normalized signed byte normal and an unsigned byte RGB color.
const castGeometry=new Map();
// Per-vertex regions come from the Blender materials. Deltas are shared by
// all copies of the model, while each actor has its own animation weights.
function facialShapes(T,geo,regions,eyes,eyePivot){
  const p=geo.attributes.position;
  const targets=Array.from({length:3},()=>new T.BufferAttribute(new Float32Array(p.count*3),3));
  const sy=eyePivot[1]/.126,sz=eyePivot[2]/.121;
  const sx=sy>.75?.79:sy<.69?.64:.694;
  const sat=x=>Math.min(1,Math.max(0,x));
  for(let i=0;i<p.count;i++){
    const label=regions[i];
    if(!label)continue;
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i),side=Math.sign(x);
    const X=Math.abs(x)/(.936*sx),Y=y/sy;
    if(eyes){
      const u=(X-.05)/.0252,span=Math.sqrt(Math.max(0,1-u*u));
      const crease=-.001-.004*span+.0016*u;
      if(label===2){
        // Iris, pupil and highlights move together along the cornea.
        targets[0].setXYZ(i,0,(crease-Y)*sy,-.0056*span);
        targets[1].setXYZ(i,.0026,0,-side*.00118);
        targets[2].setXYZ(i,0,.0011,0);
      }else if(label===1){
        targets[0].setXYZ(i,0,(crease-Y)*sy,-.005*span);
      }else{
        const top=label===3||label===4||(label===5&&Y>0);
        const reach=label===3?1:label===5?.31:top?sat((.022*span-Y)/.011):sat((Y+.019*span)/.01);
        const dy=label===3?(crease-Y)*.97:top?-.014*span*reach:.0042*span*reach;
        targets[0].setXYZ(i,0,dy*sy,.005*span*reach*sz);
      }
    }else if(z>.035){
      const falloff=(a,b,w,h)=>Math.exp(-(((X-a)/w)**2+((Y-b)/h)**2));
      const corner=falloff(.044,.032,.025,.021);
      const brow=falloff(.05,.159,.052,.016);
      const mouth=falloff(0,.021,.034,.009);
      targets[0].setXYZ(i,side*.0015*corner,.0031*corner+.0011*falloff(.069,.08,.034,.016),0);
      targets[1].setXYZ(i,0,(side>0?.0031:.0023)*brow,.0004*brow);
      targets[2].setXYZ(i,0,-.003*mouth-.0017*falloff(0,-.006,.047,.024),.0008*mouth);
    }
  }
  geo.morphAttributes.position=targets;
  geo.morphTargetsRelative=true;
}
// A sole can land on the toe or on the heel. Keep just the vertices that
// support the boot at some point in its walking/running arc.
const bootProfiles=new WeakMap();
function bootProfile(geometry){
  if(bootProfiles.has(geometry))return bootProfiles.get(geometry);
  const p=geometry.attributes.position,ids=new Set();
  for(let j=-32;j<=32;j++){
    const c=Math.cos(j*.05),s=Math.sin(j*.05);
    let low=Infinity,index=0;
    for(let i=0;i<p.count;i++){
      const h=c*p.getY(i)-s*p.getZ(i);
      if(h<low){low=h;index=i}
    }
    ids.add(index);
  }
  const profile=Array.from(ids,i=>[p.getY(i),p.getZ(i)]);
  bootProfiles.set(geometry,profile);
  return profile;
}
function makeActor(THREE,tailor,id,look){
  const parts=id==='varya'?VARYA_PARTS:CITY_CAST[id];
  const crowd=id.startsWith('street');
  const hero=!!look.hero;
  const joints={};
  const material=look.ghost?new THREE.MeshBasicMaterial({
    vertexColors:true,color:look.ghost,transparent:true,opacity:.66,depthWrite:false
  }):new THREE.MeshPhongMaterial({
    vertexColors:true, specular:0x101018, shininess:19, side:THREE.DoubleSide
  });
  const detail=[];
  const expressionMaterial=crowd?material.clone():null;
  if(crowd)expressionMaterial.morphTargets=true;
  function bytes(encoded){
    const raw=atob(encoded),data=new Uint8Array(raw.length);
    for(let i=0;i<raw.length;i++)data[i]=raw.charCodeAt(i);
    return data;
  }
  for(const [name,[parent,position,data,faces,regions]] of Object.entries(parts)){
    const far=name.startsWith('Far');
    const pivot=far?joints[name.slice(3)]:joints[name]=new THREE.Group();
    if(!far){
      pivot.name=name;
      pivot.position.fromArray(position);
      if(parent)joints[parent].add(pivot);
    }
    if(!data)continue;
    const cacheKey=id+'/'+name;
    let geo=castGeometry.get(cacheKey);
    if(!geo){
    const view=new DataView(bytes(data).buffer),n=view.byteLength/12;
    const pos=new Float32Array(3*n),normal=new Int8Array(3*n),color=new Uint8Array(3*n);
    for(let i=0;i<n;i++){
      for(let k=0;k<3;k++){
        pos[3*i+k]=view.getInt16(12*i+2*k,true)/20000;
        normal[3*i+k]=view.getInt8(12*i+6+k);
        color[3*i+k]=view.getUint8(12*i+9+k);
      }
    }
    geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.BufferAttribute(pos,3));
    geo.setAttribute('normal',new THREE.BufferAttribute(normal,3,true));
    geo.setAttribute('color',new THREE.BufferAttribute(color,3,true));
    geo.setIndex(new THREE.BufferAttribute(new Uint16Array(bytes(faces).buffer),1));
    if(regions)facialShapes(THREE,geo,bytes(regions),name==='Eyes',parts.Eyes[1]);
    if(crowd)castGeometry.set(cacheKey,geo);
    }
    if(far){
      const mesh=pivot.children.find(o=>o.isMesh);
      detail.push({mesh,near:mesh.geometry,far:geo});
      continue;
    }
    const mesh=new THREE.Mesh(geo,regions?expressionMaterial:material);
    mesh.castShadow=!look.ghost;
    mesh.receiveShadow=true;
    pivot.add(mesh);
  }
  const root=joints.Varya||joints.Root,umb=new THREE.Group();
  root.scale.setScalar((hero?.92:.83)*(look.h||1));
  if(look.umbOK!==false&&(hero||crowd)){
    tailor.umbrella(umb,look.umb||'#28333c',hero);
    umb.position.x=.024;
    const grip=new THREE.Mesh(new THREE.CylinderGeometry(.014,.018,.234,10),
      new THREE.MeshPhongMaterial({color:0x623624}));
    grip.position.y=-1.02;
    umb.add(grip);
  }
  umb.visible=false;
  root.add(umb);
  const sides=['L','R'];
  // Let the hem follow the forward knee without moving the belt or camera.
  const hem=joints.Body.children.find(o=>o.isMesh).geometry.attributes.position;
  const lower=[];
  if(hero)for(let i=0;i<hem.count;i++){
    const y=hem.getY(i),z=hem.getZ(i);
    if(y>-.15||z<-.05)continue;
    const side=Math.max(-1,Math.min(1,hem.getX(i)*6));
    lower.push({i,side,z,weight:Math.min(1,(-y-.15)/.265)*Math.min(1,(z+.05)/.14)});
  }
  let lastStride=0;
  function sway(stride){
    if(Math.abs(stride-lastStride)<.001)return;
    lastStride=stride;
    const spread=Math.abs(stride)*.124;
    for(const v of lower){
      hem.setZ(v.i,v.z+v.weight*(spread-stride*.077*v.side));
    }
    hem.needsUpdate=true;
  }
  let distant=false;
  function faceDetail(distanceSquared){
    const next=distanceSquared>(distant?7*7:9*9);
    if(next===distant)return;
    distant=next;
    for(const d of detail){
      d.mesh.geometry=distant?d.far:d.near;
      d.mesh.material=distant||!d.near.morphAttributes.position?material:expressionMaterial;
    }
  }
  const eyeMotion=joints.Eyes?.children.find(o=>o.isMesh)?.morphTargetInfluences;
  const faceMotion=joints.Head.children.find(o=>o.isMesh)?.morphTargetInfluences;
  const offset=Math.random()*31,period=3.2+Math.random()*2.3;
  function expression(t,dt,attention=0,talking=false,still=false){
    if(!eyeMotion||!faceMotion||distant)return;
    const time=t+offset,phase=(time+.29*Math.sin(time*.72))%period;
    const blink=still?0:Math.max(0,Math.min(1,phase/.068,(.187-phase)/.106));
    const n=Math.floor(time/1.68+.28*Math.sin(time*1.17));
    const focus=attention?Math.max(-.91,Math.min(.91,attention*1.86)):Math.sin(n*2.53+offset)*.48;
    const look=focus+.052*Math.sin(6.7*time)*Math.sin(2.4*time);
    const k=1-Math.exp(-Math.min(.075,dt)*19);
    eyeMotion[0]=blink*blink*(3-2*blink);
    eyeMotion[1]+=((still?0:look*(1-blink))-eyeMotion[1])*k;
    eyeMotion[2]+=((still?0:.31*Math.cos(n*1.7)*(1-blink))-eyeMotion[2])*k;
    const smile=talking?.69+.14*Math.sin(time*2.4):attention?.43:.12+.11*Math.sin(.89*time);
    faceMotion[0]+=((still?0:smile)-faceMotion[0])*k*.24;
    faceMotion[1]+=((still?0:(talking?.58:.25)*Math.sin(time*(talking?3.5:1.25)))-faceMotion[1])*k*.38;
    faceMotion[2]+=((!still&&talking?Math.abs(Math.sin(time*9)*Math.cos(time*2.3)):0)-faceMotion[2])*k;
  }
  const legs=sides.map(k=>{
    const th=joints['Thigh'+k],kn=joints['Shin'+k];
    return {th,kn,sole:bootProfile(kn.children.find(o=>o.isMesh).geometry)};
  });
  function supportHeight(){
    let low=Infinity;
    for(const {th,kn,sole} of legs){
      const a=th.rotation.x,b=a+kn.rotation.x;
      const knee=th.position.y+Math.cos(a)*kn.position.y-Math.sin(a)*kn.position.z;
      const c=Math.cos(b),s=Math.sin(b);
      for(const [y,z] of sole)low=Math.min(low,knee+c*y-s*z);
    }
    return .001-low;
  }
  root.userData={
    legs,supportHeight,
    arms:sides.map(k=>({sh:joints['UpperArm'+k],el:joints['Forearm'+k]})),
    hips:joints.Hips,torso:joints.Body,head:joints.Head,eyes:joints.Eyes,
    actor:id,umb,sway,faceDetail,expression,expressionMaterial,ph:hero?0:Math.random()*6,hold:['street3','street7','street9'].includes(id),
    canUmb:look.umbOK!==false,stoop:!!look.stoop,gait:look.gait||1,
    customVarya:id==='varya',float:!!look.ghost
  };
  return root;
}
