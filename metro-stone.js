// Procedural, tileable stone maps. The same two maps are reused across station visits.
// Colour channels are mineral masks, so every type of stone keeps its own palette.
let metroRockMaps;
function metroRocks(T){
  if(metroRockMaps)return metroRockMaps;
  let state=183227;
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const size=512,table=Float32Array.from({length:65536},rand);
  const smooth=x=>x*x*(3-2*x);
  function noise(x,y,n){
    x*=n;y*=n;
    const i=Math.floor(x),j=Math.floor(y);
    const u=smooth(x-i),v=smooth(y-j);
    const a=i&(n-1),b=(i+1)&(n-1),c=(j&(n-1))*256,d=((j+1)&(n-1))*256;
    return (table[a+c]*(1-u)+table[b+c]*u)*(1-v)+(table[a+d]*(1-u)+table[b+d]*u)*v;
  }
  function cloud(x,y){
    return noise(x,y,4)*.53+noise(x,y,8)*.252+noise(x,y,16)*.122+
      noise(x,y,32)*.058+noise(x,y,64)*.027+noise(x,y,128)*.011;
  }
  const marble=new Uint8ClampedArray(size*size*4),granite=new Uint8ClampedArray(marble.length);
  for(let j=0,k=0;j<size;j++)for(let i=0;i<size;i++,k+=4){
    const x=i/size,y=j/size;
    const f=cloud(x,y),g=cloud(y+.31,x+.6);
    const u=x+.32*f+.04*g,v=y+.26*g+.11*f;
    const haze=cloud(u,v),crack=Math.abs(cloud(u,v+.27)-.516);
    const fork=Math.abs(cloud(u*2+.1,v*2+.28)-.445);
    const fill=Math.exp(-crack*21)*.29+Math.exp(-crack*108)*.42+Math.exp(-fork*128)*.13;
    marble[k]=255*haze;
    marble[k+1]=255*fill*(.42+.93*g);
    marble[k+2]=255*(Math.exp(-Math.abs(crack-.024)*114)*.48+Math.exp(-fork*86)*.42);
    marble[k+3]=255*(f*.67+rand()*.33);
    // Three crystal sizes: feldspar clusters, translucent quartz and dark mica.
    const fine=rand(),chip=noise(x,y,128)*.5+noise(x+.12,y+.1,256)*.29+noise(y,x,64)*.21;
    const quartz=noise(y+.34,x,64)*.77+.23*fine;
    const mica=chip<.232||fine<.016;
    granite[k]=mica?38+fine*28:255*(.23+.59*chip+.147*fine);
    granite[k+1]=255*(quartz>.65?.99:quartz*.56);
    granite[k+2]=255*(noise(x,y,32)*.58+fine*.42);
    granite[k+3]=255*(.47*chip+.53*rand());
  }
  function texture(bytes){
    const map=new T.DataTexture(new Uint8Array(bytes.buffer),size,size,T.RGBAFormat);
    map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;
    map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.anisotropy=4;map.needsUpdate=true;
    return map;
  }
  metroRockMaps={marble:texture(marble),granite:texture(granite)};
  return metroRockMaps;
}

// Project the cut slabs in metres on each face. Opposite bookmatched cuts
// share a boundary, while neighbouring pairs come from different blocks.
function rockCladding(T,kind){
  const m=new T.MeshPhongMaterial({specular:kind==='marble'?0x4d4943:0x242323,shininess:kind==='marble'?83:46});
  m.customProgramCacheKey=()=> 'cladding-v2-'+kind;
  m.onBeforeCompile=shader=>{
    shader.uniforms.rockMap={value:metroRocks(T)[kind==='granite'?'granite':'marble']};
    shader.vertexShader='varying vec3 rockP, rockN;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      rockP=(instanceMatrix*vec4(position,1.)).xyz;
      rockN=normalize(mat3(instanceMatrix)*normal);
    `);
    shader.fragmentShader='varying vec3 rockP, rockN;uniform sampler2D rockMap;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec3 nStone=abs(rockN);
      vec2 cut=nStone.y>.75?rockP.xz:(nStone.x>nStone.z?rockP.zy:rockP.xy);
      vec2 blockSize=${kind==='smalt'?'vec2(.054,.032)':kind==='granite'?'vec2(1.31,.51)':'vec2(1.17,.864)'};
      vec2 cell=floor(cut/blockSize);
      vec2 part=fract(cut/blockSize);
      vec2 indexPair=vec2(floor(cell.x*.5),cell.y);
      vec2 offset=fract(indexPair*mat2(.772,.327,.273,.723));
      vec2 uvStone=vec2(mix(part.x,1.-part.x,mod(cell.x,2.)),part.y)*blockSize;
      float variation=fract(dot(cell,vec2(.1661,.4547)));
      vec2 border=min(part,1.-part)*blockSize;
      float joint=min(border.x,border.y);
      float soften=clamp(length(rockP-cameraPosition)*.00061,.001,.045);
      ${kind==='marble'?`
        offset+=fract(diffuseColor.rb*vec2(2.21,1.72));
        vec4 cloud=texture2D(rockMap,uvStone*.456+offset);
        vec4 vein=texture2D(rockMap,vec2(-uvStone.y,uvStone.x)*.803+offset.yx);
        float strength=.77+.21*variation;
        vec3 groundColor=diffuseColor.rgb;
        float tone=dot(groundColor,vec3(.3,.6,.1));
        vec3 seamColor=mix(vec3(.83,.83,.73),groundColor*vec3(.38,.36,.34),smoothstep(.22,.64,tone));
        diffuseColor.rgb*=.959+.084*variation+(cloud.r-.5)*.46+(vein.r-.5)*.121;
        diffuseColor.rgb=mix(diffuseColor.rgb,seamColor,strength*(cloud.g+.28*vein.g));
        diffuseColor.rgb+=vec3(1.,.966,.865)*(.159*cloud.b+.08*vein.b+.061*(vein.a-.5));
      `:kind==='smalt'?`
        diffuseColor.rgb*=.87+.27*variation;
        diffuseColor.r+=.05*variation;
      `:`
        vec4 flecks=texture2D(rockMap,cut*1.84);
        diffuseColor.rgb*=.45+1.06*flecks.r;
        diffuseColor.rgb+=(flecks.g-.38)*.107;
      `}
      diffuseColor.rgb*=1.-.43*(1.-smoothstep(.0004,.0032+soften,joint))*min(1.,.004/soften);
      diffuseColor.rgb+=.049*(1.-smoothstep(.0,.0015+soften,abs(joint-.004)))*min(1.,.003/soften);
      diffuseColor.rgb*=.72+.28*smoothstep(0.,.46,rockP.y);
    `);
  };
  return m;
}
// Layouts based on published details in the Petersburg MetroWalks archive.
// Dimensions and repetitions are adapted to a 52 m long game platform.
const METRO_PAVING={
  [loc('Адмиралтейская')]:['naval',0x979997,0x344653,0xbf8c4b,3],
  [loc('Звенигородская')]:['diamonds',0x777e6c,0x874237,0xd3c6a3,5],
  [loc('Садовая')]:['lines',0x985649,0x878887,0xbfb4a5,4],
  [loc('Площадь Восстания')]:['wave',0x924637,0x292929,0xe0dbce,4],
  [loc('Пушкинская')]:['lattice',0x994f3f,0x382e30,0xd6c6ad,6],
  [loc('Владимирская')]:['chess',0x98938b,0x373539,0xb38869,6],
  [loc('Площадь Ленина')]:['edges',0x9e4d42,0xe3dbca,0x7a7771,4],
  [loc('Чернышевская')]:['plain',0x828487,0x565555,0xaea89c,4],
  [loc('Невский проспект')]:['plain',0x35373b,0x494a4a,0x787473,4],
  [loc('Спасская')]:['frames',0x99978f,0x745042,0xc7b69b,4],
  [loc('Спортивная')]:['rings',0xaaa8a1,0x845a45,0xbba689,4],
  [loc('Горный институт')]:['lines',0xb0afac,0x834639,0x88675e,5],
  [loc('Горьковская')]:['plain',0x949392,0x5b5956,0xc8b398,5],
  [loc('Гостиный двор')]:['plain',0x616367,0x585658,0x797575,4],
  [loc('Сенная площадь')]:['compass',0x979799,0x963e36,0xdcded6,1],
  [loc('Технологический институт')]:['compass',0x93918e,0x4e4b49,0xd7c9b5,1],
  [loc('Чкаловская')]:['runway',0x77787b,0xd4d0c8,0x625a50,6],
  [loc('Василеостровская')]:['edges',0x818182,0xb9b9b3,0xa5a3a1,6],
  [loc('Петроградская')]:['edges',0x888687,0xe3dfd3,0xd0c5ba,4],
  [loc('Маяковская')]:['plain',0x90908e,0x4c4446,0x8e8e8c,4],
  [loc('Достоевская')]:['frames',0x92877e,0x58473f,0xbda78e,6],
  [loc('Лиговский проспект')]:['lines',0x8e8076,0x795545,0xaca19c,4],
  [loc('Обводный канал')]:['edges',0x777372,0xa66f5a,0xad9989,5],
  [loc('Площадь Александра Невского')]:['plain',0x898886,0x625c58,0x97928f,5]
};
function metroPaving(T,name,edge){
  const [pattern,main,band,light,repeat]=METRO_PAVING[name];
  const n=1024,h=repeat===1?2048:1024,scale=52/repeat;
  const pixels=new Uint8Array(n*h*4);
  function inlay(x,z){
    const a=Math.abs(x),b=Math.abs(z),side=a>2.96;
    if(side&&['wave','chess','lattice','compass','naval','edges','plain'].includes(pattern)&&edge>5){
      if(pattern==='wave'&&x>0&&Math.floor((a-2.96)*1.68+Math.floor(z*1.385)*.55)%3===0)return main;
      if(pattern==='naval'&&Math.abs(a-5.6)<.058)return light;
      if(pattern==='plain'&&main!==0x35373b)return main;
      return 0x898886;
    }
    switch(pattern){
      case 'wave':{
        const unit=.69,m=Math.abs(z-Math.round(z/unit)*unit);
        if(Math.abs(a-(m<.175?1.94:2.18))<.051||(Math.abs(m-.175)<.049&&a>1.902&&a<2.225))return light;
        return a>(m<.175?1.94:2.18)?band:main;
      }
      case 'lines':return Math.abs(a-2.435)<.156||Math.abs(a-5.3)<.089?band:main;
      case 'edges':return Math.abs(a-(edge<5?edge-1.18:2.29))<.094?band:main;
      case 'diamonds':{
        const r=a+b;
        if(Math.abs(a-2.31)<.173||Math.abs(a-5.47)<.067||Math.abs(r-1.596)<.083||r<.39)return band;
        if(Math.abs(r-.92)<.183||Math.abs(a-2.052)<.038)return light;
        return main;
      }
      case 'chess':return a>2.34?band:a>2.19?light:(Math.floor(x/.73)+Math.floor(z*12/scale))%2?band:main;
      case 'lattice':{
        const u=Math.abs(Math.abs(x+z)%1.444-.722),v=Math.abs(Math.abs(x-z)%1.444-.722);
        if(a>2.51)return band;
        if(Math.abs(a-2.425)<.054||u+v<.225)return light;
        return Math.min(u,v)<.052||a>2.242?band:main;
      }
      case 'frames':return Math.abs(a-2.283)<.146||a<2.22&&b<.083?band:Math.abs(a-2.041)<.043?light:main;
      case 'rings':return Math.abs(a-2.82)<.162||Math.abs(Math.sqrt(a*a+b*b)-1.65)<.159?band:main;
      case 'runway':return Math.abs(a-2.25)<.07||a<.091&&b<2.09||a<.92&&Math.abs(z-a-1.1)<.113?band:main;
      case 'compass':case 'naval':{
        if(pattern==='naval'&&a>2.061&&a<2.495){
          const rope=(z+.91*(a-2.061)+26)% .384;
          return a<2.105||a>2.45||rope<.037?band:light;
        }
        if(b>2||a>2)return main;
        const r=Math.hypot(x,z);
        if(r>1.94)return main;
        if(r>1.88||r<1.71&&r>1.664)return band;
        const angle=Math.atan2(x,z)+Math.PI*2;
        if(r>1.71)return (Math.floor(angle*32/Math.PI)%4===0)?band:light;
        if(r<.153)return r<.108?light:band;
        const i=Math.round(angle*8/Math.PI),t=angle-i*Math.PI/8;
        const end=i%2?1.096:i%4?1.352:1.66;
        if(Math.cos(t)*r+Math.abs(Math.sin(t))*r*(end-.469)/.094<=end){
          return t<0?(i%2?light:0xe4d9bd):(i%2?0x8d3c2e:band);
        }
        return r<1.428?main:0xb1aca1;
      }
      default:return main;
    }
  }
  for(let j=0,k=0;j<h;j++){
    const z=((j+.5)/h-.5)*scale;
    for(let i=0;i<n;i++,k+=4){
      const x=((i+.5)/n-.5)*edge*2;
      const color=inlay(x,z);
      pixels[k]=color>>16;pixels[k+1]=color>>8&255;pixels[k+2]=color&255;pixels[k+3]=255;
    }
  }
  const terr=new T.DataTexture(pixels,n,h,T.RGBAFormat);
  terr.wrapS=terr.wrapT=T.RepeatWrapping;terr.repeat.set(1,repeat);
  terr.generateMipmaps=true;terr.magFilter=T.LinearFilter;terr.minFilter=T.LinearMipmapLinearFilter;
  terr.anisotropy=8;terr.needsUpdate=true;
  return terr;
}
// A single, uninterrupted platform. Slab boundaries use world space so the
// perspective and scale of the joints stay consistent across different inlays.
function layPlatform(T,world,cam,station,edge,screen,open){
  const floorTex=metroPaving(T,station.n,edge);
  const target=new T.WebGLRenderTarget(448,256,{minFilter:T.LinearFilter,magFilter:T.LinearFilter});
  const mirror=new T.PerspectiveCamera(),direction=new T.Vector3(),matrix=new T.Matrix4();
  const uniforms={
    aggregate:{value:metroRocks(T).granite},polishMap:{value:target.texture},
    slabProjection:{value:matrix},shine:{value:0},platformEdge:{value:edge},
    hasPiers:{value:open||screen?0:1}
  };
  const mat=new T.MeshPhongMaterial({map:floorTex,shininess:42,specular:0x191816});
  mat.customProgramCacheKey=()=>'platform-granite-v2';
  mat.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms);
    shader.vertexShader='varying vec3 slabPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      slabPos=(modelMatrix*vec4(position,1.)).xyz;
    `);
    shader.fragmentShader=`
      varying vec3 slabPos;
      uniform sampler2D aggregate,polishMap;
      uniform mat4 slabProjection;
      uniform float shine,platformEdge,hasPiers;
    `+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 stonePt=slabPos.xz;
      vec2 slabSize=vec2(.73,.86);
      vec2 slabID=floor(stonePt/slabSize);
      vec2 tileStart=fract(slabID*mat2(.715,.279,.372,.156));
      vec2 localPt=fract(stonePt/slabSize);
      vec2 jointDist=min(localPt,1.-localPt)*slabSize;
      float cutGap=min(jointDist.x,jointDist.y);
      float rangeM=length(slabPos-cameraPosition);
      float blur=max(.0012,rangeM*.00067);
      float cut=(1.-smoothstep(.0006,.0022+blur,cutGap))*min(1.,.004/blur);
      vec4 chips=texture2D(aggregate,stonePt*1.025+tileStart);
      vec4 grain=texture2D(aggregate,stonePt.yx*1.736-tileStart);
      float mottling=chips.r*.73+grain.r*.27;
      diffuseColor.rgb*=.395+1.17*mottling+.109*(tileStart.y-.5);
      diffuseColor.rgb+=.088*(chips.g-.35)+vec3(.047,.025,.016)*(grain.b-.52);
      float colDist=length(vec2(abs(stonePt.x)-3.35,mod(stonePt.y+.64,5.)-2.5));
      float occlusion=1.-.4*hasPiers*(1.-smoothstep(.45,1.74,colDist));
      occlusion*=.8+.2*smoothstep(.0,.67,platformEdge-abs(stonePt.x));
      float pools=.92+.08*cos(stonePt.y*1.256637);
      diffuseColor.rgb*=pools*occlusion*(1.-.53*cut);
      diffuseColor.rgb+=vec3(.043)*(1.-smoothstep(.0,blur,abs(cutGap-.004)))*min(1.,.002/blur);
    `).replace('#include <envmap_fragment>',`
      #include <envmap_fragment>
      vec4 projected=slabProjection*vec4(slabPos,1.);
      vec2 st=projected.xy/max(projected.w,.01)*.5+.5;
      float borderFade=1.-smoothstep(.41,.5,max(abs(st.x-.5),abs(st.y-.5)));
      float grazing=1.-clamp(cameraPosition.y/max(.01,rangeM),0.,1.);
      vec2 scatter=(vec2(chips.a,grain.a)-.5)*vec2(.012,.032);
      vec2 radius=vec2(.0029,.0094)*(1.+1.55*grazing);
      vec2 uvM=st+scatter;
      vec3 refl=.32*texture2D(polishMap,uvM).rgb;
      refl+=.17*(texture2D(polishMap,uvM+radius).rgb+texture2D(polishMap,uvM-radius).rgb);
      radius.x*=-1.;
      refl+=.17*(texture2D(polishMap,uvM+radius).rgb+texture2D(polishMap,uvM-radius).rgb);
      float gloss=(.087+.291*grazing*grazing)*borderFade*(1.-.76*cut)*shine;
      outgoingLight=mix(outgoingLight,refl*.92,gloss);
    `);
  };
  const ground=new T.Mesh(new T.PlaneGeometry(edge*2,52),mat);
  ground.name='Granite | '+station.n;ground.rotation.x=-Math.PI/2;ground.position.y=-.001;
  world.add(ground);
  let last=-Infinity;
  return {
    ground,dispose:()=>target.dispose(),
    reflect(renderer,now,enabled){
      if(!enabled||!renderer.getRenderTarget){uniforms.shine.value=0;return}
      if(now-last<.059&&now>=last&&uniforms.shine.value)return;
      last=now;
      const previous=renderer.getRenderTarget();
      mirror.projectionMatrix.copy(cam.projectionMatrix);
      mirror.position.copy(cam.position);
      mirror.position.y=2*ground.position.y-cam.position.y;
      cam.getWorldDirection(direction);direction.y*=-1;
      mirror.lookAt(direction.add(mirror.position));mirror.updateMatrixWorld();
      matrix.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
      ground.visible=false;
      try{
        renderer.setRenderTarget(target);renderer.render(world,mirror);uniforms.shine.value=1;
      }finally{
        renderer.setRenderTarget(previous);ground.visible=true;
      }
    }
  };
}
