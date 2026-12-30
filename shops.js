// У входа на улице и за прилавком используется одна палитра и один ассортимент.
const SHOPS=live({
 pysh:{sign:loc('Пышечная'),hours:'8–22',color:'#226458',item:loc('Пышки с кофе'),eat:loc('Сахарная пудра тает на горячих пышках. В кружке — кофе со сгущёнкой.')},
 bulka:{sign:loc('Булочная'),hours:'7–23',color:'#8f3732',item:loc('Ватрушка и чай'),eat:loc('У ватрушки хрустящий край. В гранёном стакане звенит ложечка.')},
 cafe:{sign:loc('Кофейня'),hours:'9–02',color:'#354562',item:loc('Капучино и круассан'),eat:loc('Пахнет обжаренным зерном и сливочным маслом. За окном спешат люди.')},
 chai:{sign:loc('Чайная'),hours:'8–23',color:'#42614d',item:loc('Чай из самовара с баранками'),eat:loc('Крепкая заварка, лимон, баранки на бечёвке. От самовара идёт мягкий жар.')},
 books:{sign:loc('Букинист'),hours:'9–21',color:'#34445c'},
 flowers:{sign:loc('Цветы'),hours:'8–22',color:'#63334a'}
});

// Выбираем полосу из соседних фасадов вдоль доступного тротуара.
// Путь всегда заканчивается в свободной клетке перед дверью.
function locateStore(n,tx,ty,{W,H,g,BUILD,REACH,INS,T,U,street,reserved}) {
  let best=null;
  for(let y=Math.max(2,Math.floor(ty)-10);y<=Math.min(H-3,ty+10);y++)
    for(let x=Math.max(2,Math.floor(tx)-10);x<=Math.min(W-3,tx+10);x++){
      for(const [dx,dy] of [[0,1],[1,0],[-1,0],[0,-1]]){
        const j=y*W+x,wall=j-dy*W-dx;
        if(!street.includes(g[j])||!REACH[j]||g[wall]!==BUILD||reserved.has(wall))continue;
        const cells=[wall];
        // A 6.4 metre bay now fits a shop. Requiring three bays moved the entrance down the street.
        const l=INS[4*wall+(dx?2:0)],r=INS[4*wall+(dx?3:1)];
        const width=Math.min(5.9,U*(1-2*Math.max(l,r))-.06);
        const address=streetSites[n.id];
        const facing=address?.[2]!=null?1-dx*address[2]-dy*address[3]:0;
        const door=Math.hypot(x+.5-dx*.625-tx,y+.5-dy*.625-ty);
        const walk=Math.hypot(x+.5-tx,y+.5-ty);
        const cost=.55*door+.45*walk+facing*.52+(width<5?.11:0);
        if(best&&best.cost<=cost)continue;
        best={cost,x:(x+.5)*T,y:(y+.5)*T,dx,dy,angle:Math.atan2(dx,dy),width,cells};
      }
    }
  if(!best)throw Error(loc('Не найден фасад для ')+n.id);
  Object.assign(n,best);
}

function createShops({THREE,scene,batch}) {
  const gold='#d8a05b',wood='#693d2c',black='#251e29',cream='#fff1cb';
  const ball=new THREE.SphereGeometry(1,10,7), cube=new THREE.BoxGeometry(1,1,1);
  const ring=new THREE.TorusGeometry(.071,.033,6,16);
  const bar=(p,c,x,y,z,w,h,d,a=0)=>p.add(cube,c,x,y,z,a,0,0,w,h,d);
  const oval=(p,c,x,y,z,w,h,d,rot=0)=>p.add(ball,c,x,y,z,0,0,rot,w,h,d);
  const pot=(p,c,x,y,z,a,b,h)=>p.add(new THREE.CylinderGeometry(a,b,h,12),c,x,y,z);
  function bake(root,p,lit=false) {
    const material=lit?new THREE.MeshBasicMaterial({vertexColors:true}):
      new THREE.MeshPhongMaterial({vertexColors:true,specular:0x15100a,shininess:17});
    const mesh=new THREE.Mesh(p.build(),material);root.add(mesh);return mesh;
  }
  function sign(root,label,color,w,h,x,y,z){
    const cv=document.createElement('canvas');
    cv.width=1024;cv.height=Math.max(96,Math.round(1024*h/w));
    const c=cv.getContext('2d');
    const paint=()=>{
      c.fillStyle=color;c.fillRect(0,0,cv.width,cv.height);
      c.strokeStyle=gold;c.lineWidth=4;c.strokeRect(8,8,1008,cv.height-16);
      signLine(c,signText(label),cv.height*.5,cv.height*.72,930,'Cormorant',700);
    };
    paint();
    const map=new THREE.CanvasTexture(cv);
    if(typeof label==='function')paintSign(map,paint);
    map.anisotropy=4;
    const board=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map}));
    board.position.set(x,y,z);root.add(board);
  }
  function merchandise(p,id,x,y,z,i){
    const color=['#a74e37','#ffce75','#506d62','#983848','#764034','#3e4c71'][i%6];
    if(id==='books'){
      for(let b=0;b<4;b++){
        const ht=.185+.018*((b*3+i)%5),cx=x+(b-1.5)*.071;
        bar(p,[color,wood,'#e2b570','#42635c'][b],cx,y+ht/2,z,.066,ht,.164);
        for(const offset of [.03,ht-.034])bar(p,gold,cx,y+offset,z+.083,.064,.009,.005);
      }
    }else if(id==='flowers'){
      pot(p,i%2?gold:'#49747a',x,y+.086,z,.083,.057,.172);
      for(let j=0;j<7;j++){
        const a=j*2.4,u=x+.095*Math.sin(a),v=z+.085*Math.cos(a),h=y+.25+.04*Math.sin(a);
        oval(p,'#456541',u,y+.19,v,.026,.082,.034,.4*Math.cos(a));
        oval(p,[color,'#ffe1ae','#ef7157'][j%3],u,h,v,.056,.065,.05);
        oval(p,'#fff099',u,h+.022,v+.04,.02,.02,.015);
      }
    }else if(id==='pysh'||id==='chai'){
      for(let j=0;j<3;j++){
        p.add(ring,j===2?'#f8cf87':'#bf6a2f',x,y+.035+j*.061,z,1.571,0,j*.12);
        if(j===2&&id==='pysh')for(let d=0;d<10;d++)oval(p,cream,x+Math.sin(d*2.4)*.072,y+.186,z+Math.cos(d*2.4)*.072,.018,.006,.012);
      }
    }else{
      oval(p,i%2?'#c36b2c':'#e59843',x,y+.083,z,.165,.094,.103);
      for(let j=-1;j<=1;j++)oval(p,'#f9c779',x+.078*j,y+.157-Math.abs(j)*.012,z+.032,.016,.021,.051,-.36);
    }
  }
  function facade(n){
    const root=new THREE.Group(),p=batch(),light=batch(),s=SHOPS[n.id],w=n.width;
    root.rotation.y=n.angle;
    bar(p,s.color,0,1.39,.046,w,2.78,.11);
    for(const x of [-w/2+.086,w/2-.086,-.66,.66]){
      bar(p,wood,x,1.23,.156,.14,2.45,.134);
      bar(p,gold,x,1.23,.228,.026,2.36,.015);
      bar(p,s.color,x,.17,.16,.27,.34,.25);
    }
    bar(p,wood,0,1.13,.133,1.23,2.26,.114);
    bar(light,'#b7743e',0,1.44,.195,.94,1.21,.02);
    bar(p,black,0,1.45,.217,.047,1.23,.042);
    bar(p,gold,.44,1.05,.243,.035,.285,.055);
    bar(p,'#8f8282',0,.05,.212,1.49,.1,.42);
    for(const side of [-1,1]){
      const span=w*.5-.823,x=side*(.714+span/2);
      bar(light,'#be793b',x,1.33,.122,span,1.59,.025);
      for(const y of [.585,1.065,1.545]){
        bar(p,wood,x,y,.209,span,.047,.235);
        const count=Math.floor(span/.32);
        for(let i=0;i<count;i++)merchandise(p,n.id,x+(i-(count-1)/2)*span/count,y+.027,.25,i);
      }
      bar(p,s.color,x,.312,.145,span,.436,.1);
      bar(p,black,x,1.337,.372,.035,1.625,.035);
      bar(p,wood,x,1.92,.38,span,.05,.055);
      bar(p,gold,x,.49,.25,span,.026,.068);
      oval(light,'#ffe39e',x,1.824,.283,.129,.088,.105);
    }
    for(let i=0;i<17;i++){
      const x=w*((i+.5)/17-.5),color=i%2?'#f0d19a':s.color;
      bar(p,color,x,2.328,.437,w/17,.047,.852,.334);
      bar(p,color,x,2.138,.836,w/17,.151,.053);
      oval(p,color,x,2.065,.836,w/34,.065,.027);
    }
    bar(p,s.color,0,2.809,.085,w,.62,.203);
    bar(p,gold,0,3.138,.108,w+.055,.057,.264);
    sign(root,()=>s.sign.toUpperCase(),s.color,w-.09,.586,0,2.811,.193);
    sign(root,()=>s.hours,s.color,.83,.34,0,1.515,.244);
    bake(root,p);const windows=bake(root,light,true);
    root.userData.shopLight=windows.material;
    scene.add(root);return root;
  }
  return {facade};
}
