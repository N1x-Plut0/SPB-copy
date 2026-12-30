/* Материалы и декорации «Петли». Все размеры в координатах 3D-сцены. */
function createCityArt({scene, renderer, camera, batch, rng}) {
  const stone = '#756475';
  const iron = '#282637';
  const brass = '#d69846';
  const random = rng(209);
  const vector = (x,y,z) => new THREE.Vector3(x,y,z);
  const box = (w,h,d) => new THREE.BoxGeometry(w,h,d);
  const cylinder = (a,b,h,n=8) => new THREE.CylinderGeometry(a,b,h,n);
  const ball = new THREE.SphereGeometry(1,10,7);
  const oval = (parts,color,x,y,z,w,h,d,angle=0) =>
    parts.add(ball,color,x,y,z,angle,0,0,w,h,d);
  function assembled(parts, parent, shine=0x15121a) {
    const material = new THREE.MeshPhongMaterial({vertexColors:true, specular:shine, shininess:16});
    const object = new THREE.Mesh(parts.build(),material);
    object.castShadow = object.receiveShadow = true;
    parent.add(object);
    return object;
  }
  function tube(points, radius, steps=16) {
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points),steps,radius,5,false);
  }

  // Один узор на весь город. R — кладка, G — зерно, B — маска луж.
  function paving() {
    const size = 512;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const c = canvas.getContext('2d');
    c.fillStyle = '#400000';
    c.fillRect(0,0,size,size);
    for(let y=0;y<size;y+=32) {
      for(let x=(y%64?-32:0);x<size;x+=64) {
        const red = 174+Math.floor(random()*65);
        c.fillStyle = 'rgb('+red+',0,0)';
        c.fillRect(x+1,y+1,62,30);
        c.fillStyle = '#f00000';
        c.fillRect(x+2,y+1,60,1);
      }
    }
    // A separate seed keeps other street placements independent of the wear.
    const wear=rng(70018);
    for(let j=0;j<480;j++){
      const x=wear()*size,y=Math.round(wear()*16)*32;
      c.fillStyle=wear()<.5?'#530000':'#950000';
      c.fillRect(x,y-1.6*wear(),1+wear()*5,1+wear()*3);
    }
    for(let j=0;j<14;j++){
      let x=wear()*size,y=Math.floor(wear()*16)*32;
      c.strokeStyle='#690000';c.lineWidth=.83;c.beginPath();c.moveTo(x,y);
      for(let i=0;i<8;i++){x+=(wear()-.49)*9;y+=4;c.lineTo(x,y)}
      c.stroke();
    }
    const pixels = c.getImageData(0,0,size,size);
    const data = pixels.data;
    for(let y=0;y<size;y++) {
      for(let x=0;x<size;x++) {
        const i = 4*(y*size+x);
        const u = x*Math.PI*2/size, v = y*Math.PI*2/size;
        data[i+1] = random()*255;
        data[i+2] = 124+45*Math.sin(2*u+Math.sin(3*v))+37*Math.cos(3*v-u)
          +19*Math.sin(8*u+5*v)+10*Math.cos(17*v-5*u)+random()*14;
      }
    }
    c.putImageData(pixels,0,0);
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = Math.min(4,renderer.capabilities.getMaxAnisotropy());
    return tex;
  }

  const mirror = new THREE.PerspectiveCamera();
  const target = new THREE.WebGLRenderTarget(512,288);
  const uniforms = {
    cityDetail:{value:paving()}, cityMirror:{value:target.texture},
    cityProjection:{value:new THREE.Matrix4()}, cityWet:{value:0},
    cityTime:{value:0}, cityReflect:{value:0}, cityHaze:{value:scene.fog.color}
  };
  // Земля и вода горизонтальны, поэтому им достаточно одного отражённого вида.
  function surface(material,water) {
    material.customProgramCacheKey = () => water?'canal':'pavement';
    material.onBeforeCompile = shader => {
      Object.assign(shader.uniforms,uniforms);
      shader.vertexShader = 'varying vec3 cityPos;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n cityPos = (modelMatrix * vec4(position,1.)).xyz;');
      shader.fragmentShader = `
        varying vec3 cityPos;
        uniform sampler2D cityDetail, cityMirror;
        uniform mat4 cityProjection;
        uniform float cityWet, cityTime, cityReflect;
        uniform vec3 cityHaze;
        vec3 reflection(vec2 ripple) {
          vec4 projected = cityProjection * vec4(cityPos.x,max(0.,cityPos.y),cityPos.z,1.);
          vec2 uv = projected.xy / max(projected.w,.001) * .5 + .5 + ripple;
          float limit = max(abs(uv.x-.5),abs(uv.y-.5));
          vec3 color = cityHaze * .78;
          if (cityReflect > .5 && limit < .5) {
            color = mix(texture2D(cityMirror,uv).rgb,color,smoothstep(.43,.5,limit));
          }
          return color;
        }
      `+shader.fragmentShader.replace('#include <envmap_fragment>', water ? `
        vec2 p = cityPos.xz;
        float swell = texture2D(cityDetail,p*vec2(.067,.14)+cityTime*vec2(.014,.009)).b-.5;
        float chop = texture2D(cityDetail,p.yx*vec2(.52,.11)-cityTime*vec2(.029,.017)).b-.5;
        vec3 canal = reflection(vec2(.009*chop,.042*swell+.026*chop));
        outgoingLight = mix(outgoingLight,canal*vec3(.86,.93,1.),.52+.18*swell)+.048*chop;
        float glint = smoothstep(.77,.95,chop+swell+.17);
        outgoingLight += glint*vec3(.14,.18,.18);
        outgoingLight *= .89+.19*swell;
      ` : `
        vec2 p = cityPos.xz;
        vec3 detail = texture2D(cityDetail,p/5.).rgb;
        float pool = texture2D(cityDetail,p/12.).b;
        float grass = smoothstep(.012,.055,diffuseColor.g-diffuseColor.r);
        float mortar = mix(detail.r,.81,grass);
        outgoingLight *= .58 + .48*mortar + detail.g*.105;
        float wet = cityWet*(1.-grass)*smoothstep(.47,.81,pool+.13*(detail.b-.5));
        vec3 shine = reflection(vec2(detail.g-.5,detail.b-.5)*vec2(.006,.022));
        outgoingLight = mix(outgoingLight,shine,.06*cityWet + wet*.39*mortar);
      `);
    };
  }
  let lastMirror = -1;
  const forward = vector(0,0,0);
  function reflect(t, wet, quality, hidden) {
    uniforms.cityWet.value = wet?1:0;
    uniforms.cityTime.value = t;
    uniforms.cityReflect.value = quality==='low'?0:1;
    if(quality==='low'||t>=lastMirror&&t-lastMirror<(quality==='high'?1/30:1/15))return;
    lastMirror=t;
    mirror.projectionMatrix.copy(camera.projectionMatrix);
    mirror.position.copy(camera.position);
    mirror.position.y *= -1;
    camera.getWorldDirection(forward);
    forward.y *= -1;
    mirror.lookAt(forward.add(mirror.position));
    mirror.updateMatrixWorld();
    uniforms.cityProjection.value.multiplyMatrices(mirror.projectionMatrix,mirror.matrixWorldInverse);
    const visible = hidden.filter(o=>o.visible);
    const auto = renderer.shadowMap.autoUpdate;
    const previous = renderer.getRenderTarget();
    try {
      visible.forEach(o=>o.visible=false);
      renderer.shadowMap.autoUpdate = false;
      renderer.setRenderTarget(target);
      renderer.render(scene,mirror);
    } finally {
      renderer.setRenderTarget(previous);
      renderer.shadowMap.autoUpdate = auto;
      visible.forEach(o=>o.visible=true);
    }
  }

  function traveler(hero,scarfColor) {
    const shadowTexture = document.createElement('canvas');
    shadowTexture.width=shadowTexture.height=64;
    const ctx=shadowTexture.getContext('2d');
    const gradient=ctx.createRadialGradient(32,32,0,32,32,32);
    gradient.addColorStop(0,'#0b0715d0');
    gradient.addColorStop(1,'#0b071500');
    ctx.fillStyle=gradient;
    ctx.fillRect(0,0,64,64);
    const shadow=new THREE.Mesh(new THREE.PlaneGeometry(1.24,1.04),
      new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowTexture),transparent:true,depthWrite:false}));
    shadow.rotation.x=-Math.PI/2;
    hero.add(shadow);
    hero.userData.shadow=shadow;
    const ribbon = new THREE.PlaneGeometry(1,1,16,1);
    const scarf = new THREE.Mesh(ribbon,new THREE.MeshBasicMaterial({
      color:scarfColor,side:THREE.DoubleSide,vertexColors:true
    }));
    const positions = ribbon.attributes.position;
    const colors = [];
    for(let i=0;i<positions.count;i++) {
      const k = i%17/16;
      const shade = (i<17?1:.77)*(.88+.12*Math.sin(k*14));
      colors.push(shade,shade,shade);
    }
    ribbon.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    scarf.frustumCulled = false;
    hero.userData.torso.add(scarf);
    return (t,moving)=>{
      shadow.position.set(0,(.014-hero.position.y)/hero.scale.y,0);
      shadow.material.opacity=Math.max(0,1-hero.position.y);
      for(let i=0;i<positions.count;i++) {
        const k = i%17/16;
        const wave = .09*Math.sin(5*t-k*7)+.045*Math.sin(2*t-k*12);
        const height = (hero.userData.customVarya?.61:.58)+k*(wave-(moving?.08:.32));
        positions.setXYZ(i,.03+k*(.68+.14*Math.sin(t*1.3)),height-(i<17?0:.128),(hero.userData.customVarya?-.17:-.1)-k*(moving?.94:.46));
      }
      positions.needsUpdate = true;
    };
  }

  function griffin() {
    const body = batch(), wings = batch();
    const bronze = '#41424a', patina = '#565b5e';
    body.add(box(1.02,.64,1.32),stone,0,.32,0);
    for(const y of [.06,.65])body.add(box(1.12,.12,1.43),'#9b8690',0,y,0);
    oval(body,bronze,0,1.07,-.12,.36,.4,.52);
    oval(body,patina,0,1.42,.19,.34,.52,.31,.28);
    oval(body,bronze,0,1.85,.32,.34,.415,.33,.18);
    oval(body,patina,0,2.04,.47,.26,.235,.25);
    oval(body,'#797576',0,1.99,.65,.18,.119,.17);
    oval(body,'#201e2e',0,2.036,.775,.09,.057,.055);
    oval(body,'#292531',0,1.9,.65,.145,.046,.134);
    for(const side of [-1,1]){
      oval(body,bronze,side*.23,.97,-.26,.2,.27,.31);
      oval(body,patina,side*.255,.8,-.09,.14,.09,.35);
      body.add(cylinder(.106,.078,.61),patina,side*.189,1.1,.36,-.12);
      oval(body,'#736766',side*.19,.79,.47,.13,.088,.18);
      body.add(cylinder(.012,.098,.23,5),bronze,side*.166,2.241,.41,-.26,0,-side*.4);
      oval(body,'#ffc266',side*.124,2.089,.669,.036,.014,.024);
      body.add(box(.158,.044,.075),patina,side*.139,2.125,.652,0,side*.38,side*.28);
      for(let i=0;i<6;i++){
        body.add(cylinder(.136,.014,.45,6),i%2?bronze:patina,side*(.2+.014*i),2.09-i*.092,.42-i*.028,.48,0,side*.21);
        body.add(cylinder(.102,.008,.31,6),patina,side*.14,1.91-i*.064,.544-i*.013,.26,0,-side*.2);
      }
      // Маховые перья расходятся веером от плеча.
      for(let i=0;i<9;i++){
        const tilt = .48+i*.116;
        const length = 1.76-i*.093;
        const y = 1.61+length*.46*Math.cos(tilt);
        const z = .09-length*.46*Math.sin(tilt);
        wings.add(ball,i%2?'#d6903a':'#f3bd5d',
          side*(.32+.024*i),y,z,-tilt,0,-side*.26,.066,length*.55,.16);
        oval(wings,i%2?'#c07825':'#edb547',side*(.38+i*.009),y-.13,z+.085,.088,.28,.114,-tilt);
      }
      oval(wings,brass,side*.325,1.59,.045,.146,.325,.218,-.34);
      for(let k=-1;k<=1;k++){
        const x=side*.19+k*.071;
        oval(body,'#a18b69',x,.77,.588,.037,.044,.072);
        body.add(tube([vector(x,.785,.606),vector(x,.754,.648),vector(x,.728,.659)],.012),brass);
      }
      for(let j=0;j<8;j++){
        const a=.47+j*.121,l=1.63-j*.091,x=side*(.39+.024*j);
        wings.add(tube([vector(x,1.57,.08),vector(x+side*.121,1.61+l*.53*Math.cos(a),.09-l*.52*Math.sin(a)),
          vector(x+side*.18,1.61+l*Math.cos(a),.09-l*Math.sin(a))],.012),'#ffe79b');
      }
      for(let j=0;j<5;j++){
        const x=side*(.11+j*.038);
        body.add(tube([vector(x,2.05,.646),vector(x*1.22,1.88,.575),vector(x*1.12,1.74,.529),vector(x*.82,1.57,.506)],.023),j%2?bronze:'#68656a');
      }
    }
    body.add(tube([vector(.21,1,-.4),vector(.42,.79,-.51),vector(.454,.76,-.02),vector(.43,.8,.31)],.039),bronze);
    const statue = new THREE.Group();
    assembled(body,statue);
    const leaf = assembled(wings,statue,0x875629);
    leaf.material.emissive.setHex(0x361b05);
    return statue;
  }

  function bankBridge() {
    const bridge = new THREE.Group();
    const ironwork = batch();
    const statue = griffin();
    const lamps = new THREE.MeshBasicMaterial({color:0xffdb94});
    const length = 4;
    for(let i=0;i<24;i++){
      ironwork.add(box(2.3,.036,length/24-.009),i%3?'#85685d':'#987867',0,-.013,-(i+.5)*length/24);
    }
    for(const side of [-1,1]){
      const x=side*1.23;
      for(const end of [0,-length]){
        const lion = statue.clone();
        lion.position.set(x,0,end);
        lion.rotation.y=(end===0?0:Math.PI)-side*.76;
        bridge.add(lion);
        const outer=x+side*.44;
        ironwork.add(tube([vector(outer,.65,end),vector(outer,2.65,end),
          vector(outer-side*.13,2.89,end),vector(x,2.84,end),vector(x,2.69,end)],.031),iron);
        const lamp=new THREE.Mesh(new THREE.SphereGeometry(.11,10,8),lamps);
        lamp.position.set(x,2.61,end);
        bridge.add(lamp);
        ironwork.add(cylinder(.06,.115,.07),iron,x,2.724,end);
      }
      ironwork.add(tube([vector(x,1.85,0),vector(x,1.25,-1),vector(x,1.04,-2),
        vector(x,1.25,-3),vector(x,1.85,-4)],.036,32),iron);
      for(const y of [.18,.82])ironwork.add(box(.075,.068,length),iron,x,y,-2);
      for(let i=0;i<=10;i++){
        const z=-i*.4;
        ironwork.add(cylinder(.026,.034,.84,6),iron,x,.44,z);
        if(i<10)ironwork.add(new THREE.TorusGeometry(.16,.018,4,12),brass,x,.5,z-.2,0,Math.PI/2,0,1,1.64,1);
      }
      // Гранитная кромка на обоих берегах канала.
      for(const bank of [-.93,-3.07]){
        const run = side<0?8:1.15;
        const center=side*(1.3+run/2);
        ironwork.add(box(run,.2,.19),stone,center,.1,bank);
        ironwork.add(box(run,.05,.067),iron,center,.8,bank);
        for(let d=0;d<=run;d+=.25){
          const post = d%1===0;
          ironwork.add(cylinder(post?.04:.019,.032,post?.86:.7,6),iron,side*(1.3+d),.49,bank);
          if(post)oval(ironwork,brass,side*(1.3+d),.92,bank,.065,.065,.065);
        }
      }
    }
    assembled(ironwork,bridge);
    bridge.rotation.y=-Math.PI/2;
    scene.add(bridge);
    return bridge;
  }

  function shopWindow(c,gl,label) {
    c.fillStyle='#253343';
    c.fillRect(0,476,256,164);
    c.fillStyle='#cfa669';
    c.fillRect(5,480,246,2);
    c.fillRect(5,514,246,2);
    c.font='550 21px Literata,Georgia,serif';
    c.textAlign='center';
    c.fillText(label,128,505);
    gl.fillStyle='#100a04';
    gl.fillRect(0,476,256,164);
    for(const x of [11,137]){
      const warm=c.createLinearGradient(x,524,x,625);
      warm.addColorStop(0,'#ffdb85');
      warm.addColorStop(1,'#814e34');
      for(const ctx of [c,gl]){
        ctx.fillStyle=warm;
        ctx.fillRect(x,524,108,95);
        ctx.fillStyle='#221e26';
        ctx.fillRect(x,545,108,4);
        ctx.fillRect(x+52,524,4,95);
        for(const y of [581,612]){
          ctx.fillRect(x,y,108,5);
          for(let i=3;i<105;i+=8){
            const h=8+((x+i*31+y)%17);
            ctx.fillStyle=ctx===gl?'#372118':['#693c33','#37435a','#634432'][i%3];
            ctx.fillRect(x+i,y-h,6,h);
          }
        }
      }
    }
  }

  function streetDetails(fronts) {
    const parts=batch();
    for(const {x,z,angle,width,height} of fronts) {
      const canopy = new THREE.Color().setHSL(random()>.5?.98:.54,.38,.28);
      const cloth='#'+canopy.getHexString();
      const place=(geo,color,y,offset)=>{
        parts.add(geo,color,x+Math.sin(angle)*offset,y,z+Math.cos(angle)*offset,
          0,angle,0);
      };
      place(box(width,.08,.52).rotateX(.39),cloth,height,.22);
      place(box(width,.13,.045),cloth,height-.154,.45);
      place(box(width,.022,.05),brass,height-.215,.45);
    }
    if(fronts.length)assembled(parts,scene);
  }

  return {surface,reflect,traveler,bankBridge,shopWindow,streetDetails};
}
