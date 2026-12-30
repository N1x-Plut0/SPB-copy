// Trailer recording for IU Arena. Active only when IUArenaRecording is true
// before the page loads. It drives the ordinary city, hero and camera with
// simulated input. Storage, sound, the clock and the frame loop are off.
// The shot list with timings is described in IU-VIDEO.md.
const demoDirector=recordingDemo?(()=>{
  const FPS=30,WIDTH=1280,HEIGHT=720;
  // Positions are in map cells, camera distances in metres.
  const place=(G,x,y,yaw,pitch=.12,dist=4)=>{
    G.S.px=x*G.T;G.S.py=y*G.T;
    Object.assign(G.CAM,{yaw,pitch,dist,distT:dist});
    G.player.rotation.y=yaw;
  };
  // Stands on the pavement by a shop front and looks along the street.
  const alongFront=(G,id,side,metres)=>{
    const door=G.sites[id],along=door.angle-side*Math.PI/2,m=metres/G.K/G.T;
    place(G,door.x/G.T-Math.sin(along)*m,door.y/G.T-Math.cos(along)*m,along+side*.03);
  };
  const scenes=[
    {tag:'horseman-chase',act:0,beats:4,action:'Ночь. Артём бежит через Сенатскую площадь, за ним скачет Медный всадник',
      cues:[[0,'hit'],[1,'hit'],[2,'hit'],[3,'hit']],hero:'artem',hour:2.1,
      prepare(G){
        const x=G.home[0]+.5,y=G.home[1]+1.45;
        place(G,x,y,Math.PI-.3,.1,4.2);G.player.rotation.y=0;
        // The joystick of a phone player, pushed towards the camera.
        G.SET.run=true;G.stick.y=1;G.stick.x=0;G.release(x-.12,y-.3);
      },
      step(G){G.gallop(1/FPS,-.05,1)}},
    {tag:'nevsky-run',act:0,beats:8,action:'Варя бежит по вечернему Невскому мимо Дома Зингера и собирает копейки',
      cues:[[0,'pass'],[2,'ring'],[4,'ring'],[6,'ring']],hero:'varya',hour:19.4,
      prepare(G){alongFront(G,'singer',1,7);G.scatterCoins([4,8,12,16]);G.SET.run=true;G.keys.KeyW=true}},
    {tag:'bank-bridge',act:1,beats:8,action:'Лев идёт по Банковскому мосту между златокрылыми грифонами и подпрыгивает',
      cues:[[1,'lift'],[4,'jump']],hero:'lev',hour:20.3,
      prepare(G){const [x,y]=G.PTI('griffin');place(G,x+.52,y+.5,Math.PI/2,.15,4.5);G.keys.KeyW=true},
      step(G,f){if(f===62)G.jump()}},
    {tag:'tram-ride',act:1,beats:8,action:'Нина едет в трамвае № 3 и смотрит в окно',
      cues:[[0,'engine'],[3,'switch'],[6,'pass']],hero:'nina',hour:18.2,
      prepare(G){G.board(8);G.room.age=2.4},
      step(G,f){G.keys.KeyQ=f>30&&f<52;G.keys.KeyR=f>74&&f<100}},
    {tag:'metro-arrival',act:2,beats:8,action:'Спуск на станцию, к платформе прибывает поезд',
      cues:[[0,'lift'],[4,'engine'],[6,'skid']],hero:'artem',hour:17,
      prepare(G){G.descend('m_Площадь Восстания');G.room.age=2.1},
      step(G,f){G.keys.KeyW=f>54;G.keys.KeyR=f>94&&f<100}},
    {tag:'isaac-dome',act:2,beats:8,action:'Варя входит в Исаакиевский собор и поднимает взгляд к куполу',
      cues:[[0,'pass'],[3,'lift'],[6,'ring']],hero:'varya',hour:12.4,
      prepare(G){G.visit('isaak');G.room.age=2.1},
      step(G,f){G.keys.KeyW=f<70;if(f>50&&f<110)G.CAM.pp_-=.008}},
    {tag:'bridges-rise',act:3,beats:8,action:'Час ночи. Над Невой поднимается Дворцовый мост',
      cues:[[0,'ring'],[1,'bridge'],[4,'lift']],hero:'lev',hour:.9995,
      prepare(G){G.watchBridge(1)}},
    {tag:'city-finale',act:3,beats:4,action:'Семь тайн кружат над площадью, и Медный всадник снова встаёт на Гром-камень',
      cues:[[0,'boost'],[3,'finish']],hero:'nina',hour:3,
      prepare(G){G.openFinale('rider');G.finaleAt(11.2)},
      step(G,f){G.finaleAt(11.2+f/FPS)}}
  ];
  let open;
  const ready=new Promise(done=>{open=done});
  const canvas=document.createElement('canvas');
  canvas.width=WIDTH;canvas.height=HEIGHT;
  const ctx=canvas.getContext('2d',{alpha:false});
  let current=-1,shown=-1,warm=false;
  function prepare(G,index){
    demoClock.seed=1824+index*7919;
    demoClock.ms=1e4*(index+1)-1000;
    G.reset(scenes[index]);
    scenes[index].prepare(G);
  }
  function advance(G,index,frame,visible){
    const scene=scenes[index];
    demoClock.ms=1e4*(index+1)+frame*1000/FPS;
    scene.step?.(G,frame);
    G.frame(1/FPS,demoClock.ms,visible);
  }
  async function draw(index,frame,count){
    const G=await ready;
    if(!scenes[index])throw new RangeError('Unknown scene '+index);
    if(index!==current||frame<=shown){
      // Halls and clothes are made on the first visit and then kept. All scenes
      // are visited once in the same order, so no picture depends on what was shown before.
      if(!warm){warm=true;scenes.forEach((_,i)=>{prepare(G,i);G.frame(1/FPS,demoClock.ms,false)})}
      prepare(G,index);
      // The sky and the shadows follow the camera with a delay of one frame.
      G.frame(1/FPS,demoClock.ms,true);
      current=index;shown=-1;
    }
    while(shown<frame){shown++;advance(G,index,shown,shown===frame)}
    ctx.fillStyle='#0d141c';ctx.fillRect(0,0,WIDTH,HEIGHT);
    for(const layer of G.layers)ctx.drawImage(layer,0,0,WIDTH,HEIGHT);
    return canvas;
  }
  globalThis.IUArenaDemo={
    bpm:120,
    music:'Тревожный инструментальный вальс с пульсом басов: виолончель, челеста, стук копыт. К финалу светлеет',
    scenes:scenes.map(({tag,act,beats,action,cues})=>({tag,act,beats,action,cues})),
    draw
  };
  return {open,WIDTH,HEIGHT};
})():null;
