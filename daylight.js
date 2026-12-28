// One seamless, seeded texture. Red carries broad colour variation, green
// mineral grain, blue fine pores and alpha the long swirls in cut stone.
function cityDaylight(T){
 const n=256,data=new Uint8Array(n*n*4);
 let seed=7185;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const mix=(a,b,k)=>a+(b-a)*k,smooth=t=>t*t*(3-2*t);
 function octave(m){
   const field=Float32Array.from({length:m*m},rand);
   const read=(i,j)=>field[(j%m)*m+i%m];
   return (x,y)=>{
     const u=x*m/n,v=y*m/n,i=Math.floor(u),j=Math.floor(v),s=smooth(u-i);
     return mix(mix(read(i,j),read(i+1,j),s),mix(read(i,j+1),read(i+1,j+1),s),smooth(v-j));
   };
 }
 const [a,b,c,d,e,f]=[4,8,16,32,64,128].map(octave);
 for(let y=0,i=0;y<n;y++)for(let x=0;x<n;x++){
   const low=a(x,y)*.47+b(x,y)*.29+c(x,y)*.16+d(x,y)*.08;
   const high=d(x,y)*.26+e(x,y)*.34+f(x,y)*.4;
   data[i++]=255*low;data[i++]=255*high;data[i++]=255*rand();
   data[i++]=255*Math.pow(1-Math.abs(Math.sin(6.283185*(2*x/n+y/n+low*.97+high*.064))),3);
 }
 const tex=new T.DataTexture(data,n,n,T.RGBAFormat);
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.generateMipmaps=true;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;tex.needsUpdate=true;
 const u={grainMap:{value:tex},horizonTint:{value:new T.Color()},skyTint:{value:new T.Color()},
   sunlightDir:{value:new T.Vector3()},weatherMix:{value:new T.Vector4()}};
 const common=`
 uniform sampler2D grainMap;
 uniform vec3 horizonTint,skyTint,sunlightDir;
 uniform vec4 weatherMix; // window lights, moisture, cloud cover, low sun
 vec3 airColour(vec3 ray){
   float y=max(.0,ray.y);
   vec3 sky=mix(horizonTint,skyTint,sqrt(min(1.,y*1.24)));
   vec2 st=ray.xz/(y+.14)*vec2(.14,.24);
   vec4 wind=texture2D(grainMap,st);
   float cloud=smoothstep(.44,.77,wind.r+.12*(wind.g-.5)+weatherMix.z*.17);
   sky=mix(sky,mix(horizonTint,vec3(1.),.42-.35*weatherMix.x),cloud*.52*smoothstep(.0,.22,y));
   float sunDot=max(0.,dot(ray,sunlightDir));
   vec3 sunGlow=mix(vec3(1.,.92,.74),vec3(1.,.51,.23),weatherMix.w);
   return sky+sunGlow*(.23*pow(sunDot,8.)+.43*pow(sunDot,135.)+.64*smoothstep(.99965,.99994,sunDot))
     *(1.-weatherMix.z)*(1.-weatherMix.x*.95);
 }`;
 const sky=new T.Mesh(new T.SphereGeometry(450,32,18),new T.ShaderMaterial({
   uniforms:u,side:T.BackSide,depthWrite:false,
   vertexShader:`varying vec3 ray;
     void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:common+`varying vec3 ray;
     void main(){gl_FragColor=vec4(airColour(normalize(ray)),1.);}`
 }));
 sky.renderOrder=-1;
 function coat(mat,kind){
   const window=kind==='lit'||kind==='glass',street=kind==='street',metal=kind==='gold'||kind==='copper';
   const varying='varying vec3 wallP,wallN,localP; varying float seedP;\n';
   mat.customProgramCacheKey=()=>'petersburg-'+kind;
   mat.onBeforeCompile=shader=>{
     Object.assign(shader.uniforms,u);
     shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',`
       #include <begin_vertex>
       vec4 atWall=vec4(position,1.);
       localP=position;
       seedP=.5;
       #ifdef USE_INSTANCING
         atWall=instanceMatrix*atWall;
         seedP=fract(dot(instanceMatrix[3].xyz,vec3(.387,.247,.613)));
       #endif
       wallP=(modelMatrix*atWall).xyz;
       wallN=inverseTransformDirection(transformedNormal,viewMatrix);
     `);
     const base=`
       vec3 wn=normalize(wallN);
       vec2 stoneUV=vec2(wallP.x+wallP.z,wallP.y+abs(wn.y)*wallP.z);
       vec4 tone=texture2D(grainMap,stoneUV*.236);
       vec4 grit=texture2D(grainMap,stoneUV*1.17);
       float damp=1.-smoothstep(.0,1.16+tone.r*.47,wallP.y);
       float wet=weatherMix.y;
       float lamps=weatherMix.x;
       float flake=grit.g-.5+(grit.b-.5)*.47;
       float streak=texture2D(grainMap,stoneUV*vec2(1.14,.086)).r-.5;
     `;
     const finish=metal?`
       diffuseColor.rgb*=.994+.24*(tone.r-.5)+.19*flake;
       ${kind==='copper'?'diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.21,.47,.41),.32*smoothstep(.53,.84,tone.r+streak*.42));':''}
     `:window?`
       diffuseColor.rgb=vec3(.135,.193,.241)*(.68+.47*seedP);
     `:`
       float granite=smoothstep(.12,.29,diffuseColor.r-diffuseColor.g)*(1.-smoothstep(.58,.82,diffuseColor.r));
       ${street?'float paneMask=1.-smoothstep(.19,.36,texture2D(bumpMap,vUv).r);':'float paneMask=0.;'}
       float patina=.968+.215*(tone.r-.5)+.125*flake+.094*streak;
       patina+=granite*(flake*.44+tone.a*.115-.031);
       patina*=1.-damp*(.205+wet*.115)-wet*.054;
       diffuseColor.rgb*=mix(patina,1.,paneMask);
       diffuseColor.rgb*=1.-.18*max(0.,-wn.y);
     `;
     const reflectGlass=`
       vec3 eyeRay=normalize(wallP-cameraPosition);
       vec3 ray=reflect(eyeRay,wn);
       float fresnel=pow(1.-max(0.,dot(-eyeRay,wn)),3.);
       float roof=.095+.05*sin(ray.x*19.+ray.z*8.)+.017*sin(ray.z*76.+ray.x*71.);
       float outside=smoothstep(roof-.032,roof+.031,ray.y+.006*(tone.g-.5));
       vec3 reflection=mix(vec3(.104,.135,.151),airColour(ray),.09+.91*outside);
       reflection*=1.-lamps*.54;
       ${street?`
       outgoingLight+=paneMask*reflection*(.28+.37*fresnel);
       `:`
       float frame=max(abs(localP.x),abs(localP.y));
       float edge=1.-.44*smoothstep(.34,.51,frame);
       float folds=.5+.5*cos(localP.x*95.+seedP*6.);
       float sheer=smoothstep(.19,.48,abs(localP.x)+.068*cos(localP.y*6.))*(.5+folds*.5);
       vec3 view=reflection*(.28+.54*fresnel+.084*seedP)+outgoingLight*.72+vec3(.135,.123,.104)*sheer;
       ${kind==='lit'?`
       float litRoom=(.175+.72*lamps)*(.78+.22*seedP)*(.88-.32*localP.y+.16*sheer);
       view+=vec3(1.,.656+.137*seedP,.341+.07*seedP)*litRoom;
       `:''}
       outgoingLight=view*edge;
       `}
     `;
     const glint=metal?`
       vec3 r=reflect(normalize(wallP-cameraPosition),wn);
       outgoingLight+=mix(vec3(.14,.09,.042),skyTint,smoothstep(-.18,.21,r.y))
         *diffuseColor.rgb*(.42+.23*lamps);
     `:'';
     shader.fragmentShader=varying+common+'\n'+shader.fragmentShader
       .replace('#include <color_fragment>','#include <color_fragment>\n'+base+finish)
       .replace('#include <specularmap_fragment>',`#include <specularmap_fragment>
          specularStrength*=.74+.32*grit.g+wet*.63;`)
       .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
         ${window?'totalEmissiveRadiance=vec3(0.);':street?'totalEmissiveRadiance*=.56+.58*seedP;':''}`)
       .replace('#include <envmap_fragment>',`#include <envmap_fragment>
         ${window||street?reflectGlass:glint}
         ${!street&&!window?`
           float pool=pow(.5+.5*cos(stoneUV.x*2.54),2.);
           float uplight=.099+.32*pool*exp(-abs(wallP.y-2.3)*.32);
           outgoingLight+=diffuseColor.rgb*vec3(1.,.61,.28)*lamps*uplight;
         `:''}
       `);
   };
   return mat;
 }
 const tmp=new T.Color();
 function update(h,wx,px,pz,sun,hemi,bg){
   const clear=wx==='clear',wet=wx==='rain'||wx==='snow';
   const height=Math.cos((h-13)*Math.PI/12)*.54+.27;
   const low=1-smooth(Math.min(1,Math.abs(height-.082)*2.77));
   const twilight=smooth(Math.max(0,Math.min(1,(.18-height)/.38)));
   const lamps=Math.max(wet?.32:0,smooth(Math.max(0,Math.min(1,(.24-height)/.28))));
   const cloud=clear?0:wx==='fog'?.93:.79;
   const az=(13-h)*Math.PI/12;
   const direction=u.sunlightDir.value.set(Math.sin(az),Math.max(.105,height*1.39),Math.cos(az)).normalize();
   u.weatherMix.value.set(lamps,wet?1:0,cloud,low);
   const tint=u.skyTint.value;
   bg.set(clear?'#d6e5f2':wx==='rain'?'#aebdcc':'#cbd1d8')
     .lerp(tint.set('#ffb889'),low*(1-cloud)*.96).lerp(tint.set('#c8b7d2'),twilight);
   u.horizonTint.value.copy(bg);
   tint.set(clear?'#467bb1':'#788da0').lerp(tmp.set('#536496'),low*.56).lerp(tmp.set('#334477'),twilight);
   sun.color.set('#fff1d9').lerp(tmp.set('#ff9652'),low).lerp(tmp.set('#b4c7ff'),twilight);
   sun.intensity=(.76+.13*low)*(1-.88*twilight)*(1-cloud*.83);
   hemi.intensity=(.87+.19*cloud)*(1-.13*twilight);
   hemi.color.set('#c7defd').lerp(tmp.set('#d6c6eb'),low*.59).lerp(tmp.set('#8193dd'),twilight);
   hemi.groundColor.set('#89786d').lerp(tmp.set('#463c59'),twilight);
   const step=64/sun.shadow.mapSize.x;
   sun.target.position.set(Math.round(px/step)*step,2,Math.round(pz/step)*step);
   sun.position.copy(sun.target.position).addScaledVector(direction,73);
   return {dark:.07+twilight*.45+low*.13,go:lamps,wet};
 }
 return {sky,coat,update};
}
