// Two shots over the live city. Distances are in world metres.
// The play state and the camera controls stay untouched during the film.
function cityFinale(T,scene,choice,home,texture,hero,flags){
 const group=new T.Group(),rider=choice==='rider',leave=choice==='leave';
 const color=rider?0x86ffe4:leave?0xffae65:0xffda8a;
 const gold=new T.Color(color),white=new T.Color(0xfff8dc);
 const caption=[
   english?'Seven mysteries. One last wish.':'Семь тайн. Одно последнее желание.',
   {
     rider:english?'For the first time in centuries, the stone is empty.':'Впервые за сотни лет камень пуст.',
     stay:english?'The City has been keeping a place for you.':'Город всё это время берёг для тебя место.',
     leave:english?'For once, the train is going the other way.':'Впервые поезд идёт в другую сторону.'
   }[choice],
   {
     rider:english?'Tonight, '+hero+', the hoofbeats are yours.':'Сегодня ночью, '+hero+', это твой конь бьёт копытом.',
     stay:english?'Good morning, '+hero+'. Someone has just arrived.':'Доброе утро, '+hero+'. У нас новый гость.',
     leave:english?'Your ticket, '+hero+'. Yesterday’s. Still valid.':'Ваш билет, '+hero+'. Вчерашний. Действителен.'
   }[choice]
 ];
 const memory=flags.screening==='answer'?(english?'In the empty cinema, your double gets up.':'В пустом кинотеатре твой двойник встаёт с места.'):
   flags.marel==='stay'?(english?'At No. 102, Anna leaves the lamp on for you.':'В доме 102 Анна оставляет для тебя свет.'):
   flags.lida==='free'?(english?'From beneath the dome, Lida says goodbye.':'Из-под купола доносится голос Лиды. Она прощается.'):
   (english?'Every bridge opens at once.':'Все мосты поднимаются разом.');
 const size=64,geometry=new T.BufferGeometry();
 const path=new T.BufferAttribute(new Float32Array(7*size*3),3);
 const colors=new T.BufferAttribute(new Float32Array(7*size*3),3);
 geometry.setAttribute('position',path);geometry.setAttribute('color',colors);
 const sparks=new T.Points(geometry,new T.PointsMaterial({size:.58,vertexColors:true,map:texture,
   transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
 sparks.frustumCulled=false;group.add(sparks);
 const halo=new T.SpriteMaterial({map:texture,color,blending:T.AdditiveBlending,transparent:true,depthWrite:false});
 const heads=Array.from({length:7},()=>{
   const m=new T.Sprite(halo);m.scale.setScalar(2.4);group.add(m);return m;
 });
 // Reflections of a night train in the river, visible only on the way home.
 const train=new T.Group();
 if(leave){
   const pane=new T.BoxGeometry(.49,.53,.08),light=new T.MeshBasicMaterial({color:0xffd088});
   const body=new T.BoxGeometry(8.7,1.84,1.24),paint=new T.MeshPhongMaterial({color:0x922d2a});
   const steel=new T.MeshPhongMaterial({color:0x373642});
   const trim=new T.MeshPhongMaterial({color:0xebb876});
   const box=new T.BoxGeometry(1,1,1);
   function piece(mat,x,y,z,w,h,d){
     const part=new T.Mesh(box,mat);part.position.set(x,y,z);part.scale.set(w,h,d);train.add(part);
   }
   for(let j=0;j<4;j++){
     const u=j*8.9,car=new T.Mesh(body,paint);car.position.x=u;train.add(car);
     piece(steel,u,.964,0,8.79,.115,1.31);
     piece(steel,u,-.981,0,8.6,.136,1.19);
     for(const y of [.68,-.24,-.33])piece(trim,u,y,-.63,8.68,.036,.03);
     for(let k=-2;k<=2;k++)piece(steel,u+1.52*k,1.044,0,.552,.116,.79);
     for(const a of [-1,1]){
       piece(steel,u+a*2.84,-1.135,0,1.531,.226,1.11);
       piece(steel,u+a*4.04,-.095,-.635,.349,1.45,.049);
       piece(light,u+a*4.04,.18,-.668,.201,.483,.026);
     }
     for(let i=-4;i<=4;i++){
       piece(steel,u+i*.852,.21,-.64,.609,.649,.061);
       const window=new T.Mesh(pane,light);
       window.position.set(u+i*.852,.21,-.653);train.add(window);
     }
   }
   train.rotation.y=Math.PI/4;group.add(train);
 }
 scene.add(group);
 const ease=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
 const duration=16;
 function frame(t){
   const cut=t>=7,age=cut?t-7:t,u=ease(age/(cut?9:7));
   const [x,z]=cut?(rider?home:leave?[190,144]:[193,184]):[176.3,164];
   const angle=rider?-.73+u*1.1:.18-u*.65;
   let eye,look,hour;
   if(!cut){
     eye=[x+6.5+u*7,2.4+u*12,z-12-u*6];look=[x,1.8+u*2.8,z];
     hour=21.4+u*2.35;
   }else if(rider){
     eye=[x+Math.sin(angle)*(12-u*5),4.8-u*3.5,z+Math.cos(angle)*(12-u*5)];
     look=[x,2.52,z];hour=2.8;
   }else if(leave){
     eye=[x-9-u*8,3.5+u*7,z-11];look=[x+3-u*12,2.25,z-3+u*12];
     hour=4.4+u*2.35;
   }else{
     eye=[x+Math.sin(angle)*(12+u*13),11+u*19,z+Math.cos(angle)*(12+u*13)];
     look=[x,6,z-6];hour=3.4+u*3.1;
   }
   train.visible=cut;
   if(leave){
     const offset=9-age*4.38;
     train.position.set(x+offset,1.46,z-offset);
   }
   for(let i=0;i<7;i++)for(let j=0;j<size;j++){
     const s=Math.max(0,age-j*.016),a=i*Math.PI*2/7+s*(rider&&cut?1.85:.86);
     let r=2.2+s*.76,y=1+s*1.21;
     if(cut){
       r=rider?5.5-5.2*ease(s/8):1+s*(leave?1.62:3.6);
       y=rider?11-8.4*ease(s/7):2.5+s*(leave?.9:1.92);
     }
     const X=x+Math.cos(a)*r-(cut&&leave?s*2.5:0),Y=y+Math.sin(a*2)*.78,Z=z+Math.sin(a)*r;
     if(!j)heads[i].position.set(X,Y,Z);
     const k=i*size+j,brightness=(1-j/size)**2;
     path.setXYZ(k,X,Y,Z);
     const c=j<6?white:gold;
     colors.setXYZ(k,c.r*brightness,c.g*brightness,c.b*brightness);
   }
   path.needsUpdate=colors.needsUpdate=true;
   const segment=t<3.7?0:t<7?1:t<11.2?2:3;
   const line=[caption[0],memory,caption[1],caption[2]][segment]||'';
   const edge=Math.min(t,Math.abs(7-t),duration-t);
   return {eye,look,hour,line,fade:1-ease(edge/.75),lift:cut?(leave?0:1.1):1.1*ease((t-1)/4.2)};
 }
 function dispose(){
   scene.remove(group);
   const assets=new Set([texture,geometry,sparks.material,halo]);
   train.children.forEach(m=>{assets.add(m.geometry);assets.add(m.material)});
   assets.forEach(a=>a.dispose());
 }
 return {frame,dispose,duration,choice};
}
