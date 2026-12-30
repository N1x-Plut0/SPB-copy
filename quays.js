// The two surfaces share their shoreline vertices. There is no ground under
// the channels, even where a drawbridge lifts away from the water.
function buildQuays(THREE, scene, {g,W,H,U,WATER,DRAW,BRIDGE,EDGE}) {
  const level=-1.17, road={p:[],uv:[],i:[]}, river={p:[],uv:[],i:[]};
  const at=(x,z)=>x<0||z<0||x>=W||z>=H?EDGE:g[z*W+x];
  const wet=t=>t===WATER||t===DRAW;
  const corners=[];
  function corner(x,z){
    const index=z*(W+1)+x;
    if(corners[index])return corners[index];
    const t=[at(x-1,z-1),at(x,z-1),at(x,z),at(x-1,z)];
    const n=t.filter(wet).length;
    let dx=0,dz=0;
    if((n===1||n===3)&&!t.some(v=>v===BRIDGE||v===DRAW||v===EDGE)){
      const k=t.findIndex(v=>wet(v)===(n===1));
      dx=[-1,1,1,-1][k]*.31;dz=[-1,-1,1,1][k]*.31;
    }
    return corners[index]=[x*U+dx,z*U+dz];
  }
  function surface(o){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.Float32BufferAttribute(o.p,3));
    geo.setAttribute('uv',new THREE.Float32BufferAttribute(o.uv,2));
    geo.setIndex(o.i);geo.computeVertexNormals();
    return geo;
  }
  const lines=[];
  for(let z=0;z<H;z++)for(let x=0;x<W;x++){
    const t=at(x,z),water=wet(t),o=water?river:road;
    const pts=[corner(x,z),corner(x+1,z),corner(x+1,z+1),corner(x,z+1)];
    const n=o.p.length/3;
    for(const [a,b] of pts){
      o.p.push(a,water?level:0,b);
      if(water)o.uv.push(a/13,b/13);else o.uv.push(a/(W*U),1-b/(H*U));
    }
    o.i.push(n,n+3,n+1,n+1,n+3,n+2);
    // The drawbridge carries its own rails. Keep the ends open to the road.
    if(!water)continue;
    for(const [i,dx,dz] of [[0,0,-1],[1,1,0],[2,0,1],[3,-1,0]]){
      const other=at(x+dx,z+dz);
      if(wet(other))continue;
      let reach=1;
      while(reach<6&&wet(at(x-dx*reach,z-dz*reach)))reach++;
      lines.push([pts[i],pts[(i+1)%4],t===DRAW?DRAW:other,reach]);
    }
  }
  // One instanced assembly per material. Position along each edge in metres.
  const box=new THREE.BoxGeometry(1,1,1),groups=new Map();
  const granite=new THREE.MeshPhongMaterial({color:0xffffff,specular:0x1a1514,shininess:8});
  granite.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 stonePos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nstonePos=(instanceMatrix*vec4(position,1.)).xyz;');
    shader.fragmentShader='varying vec3 stonePos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 q=fract(floor(stonePos*78.)*.1031);
      q+=dot(q,q.yzx+33.33);
      float speck=fract((q.x+q.y)*q.z);
      diffuseColor.rgb*=.90+.19*speck;
      diffuseColor.rgb*=mix(vec3(.44,.54,.56),vec3(1.),smoothstep(-1.12,-.58,stonePos.y+.044*speck));`);
  };
  const iron=new THREE.MeshPhongMaterial({color:0xffffff,specular:0x526366,shininess:42});
  const ring=new THREE.TorusGeometry(.17,.016,4,12);
  const dark='#203038',edge='#37444a',gold='#b78b51';
  const marker=new Set(),mat=new THREE.Matrix4();
  for(const [[ax,az],[bx,bz],kind,width] of lines){
    const length=Math.hypot(bx-ax,bz-az),c=(bx-ax)/length,s=(bz-az)/length;
    const midX=(ax+bx)/2,midZ=(az+bz)/2;
    function add(a,y,b,w,h,d,color,material=granite,geo=box){
      const key=geo===ring?'ring':material===iron?'iron':'wall';
      if(!groups.has(key))groups.set(key,{geo,material,items:[]});
      mat.set(c*w,0,-s*d,midX+c*a-s*b, 0,h,0,y, s*w,0,c*d,midZ+s*a+c*b, 0,0,0,1);
      groups.get(key).items.push([mat.clone(),color]);
    }
    if(kind===DRAW){
      // Retaining wall below the hinge. A lifted deck exposes this edge.
      add(0,-.65,-.08,length+.028,1.30,.18,'#665b58');
      add(0,-.09,-.07,length+.03,.17,.204,'#92847d');
      continue;
    }
    if(kind===BRIDGE){
      add(0,-.116,0,length+.04,.232,.12,'#4b4846');
      continue;
    }
    add(0,-.68,-.11,length+.024,1.37,.198,'#423e3f');
    for(let j=0;j<4;j++){
      const shade=['#866f67','#8e7871','#937f78','#7f6c67'][Math.abs(Math.floor(ax*13+az*7+j*3))%4];
      if(j%2)add(0,-.17-j*.342,-.075,length-.012,.33,.196,shade);
      else for(const k of [-1,1])add(k*length/4,-.17-j*.342,-.075,length*.5-.012,.33,.196,shade);
    }
    add(0,.046,-.04,length+.07,.125,.37,'#ad9684');
    add(0,-.091,0,length+.045,.05,.29,'#76645b');
    if(kind===EDGE)continue;
    if(width>=5){
      add(0,.438,-.052,length-.012,.704,.319,'#a28c80');
      add(0,.827,-.052,length+.018,.105,.397,'#bba596');
      continue;
    }
    for(const [x,z,sign] of [[ax,az,-1],[bx,bz,1]]){
      const key=x+'/'+z;
      if(marker.has(key))continue;
      marker.add(key);
      add(sign*length/2,.51,0,.154,1.02,.154,'#857268');
      add(sign*length/2,.99,0,.193,.081,.193,'#b29d87');
      add(sign*length/2,1.045,0,.141,.037,.141,edge,iron);
    }
    for(const y of [.205,.828,.962])add(0,y,0,length,.043,.046,dark,iron);
    add(0,.994,0,length,.018,.059,edge,iron);
    const bars=Math.ceil(length/.64);
    for(let j=1;j<bars;j++)add(length*(j/bars-.5),.565,0,.022,.754,.027,dark,iron);
    for(const k of [-1,0,1]){
      add(k*length*.299,.52,0,1,1,1,edge,iron,ring);
      add(k*length*.299,.52,0,.069,.095,.066,gold,iron);
    }
  }
  for(const {items,geo,material} of groups.values()){
    const mesh=new THREE.InstancedMesh(geo,material,items.length);
    items.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new THREE.Color(color));});
    mesh.receiveShadow=true;mesh.name='Embankment';scene.add(mesh);
  }
  return {ground:surface(road),water:surface(river),level,edges:lines.length};
}
