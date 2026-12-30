// A call from a theatre which was demolished before the exchange opened.
const derelict=live({
 exchange:{sign:loc('Старая АТС'),address:loc('Корпус 6 · закрыт'),color:'#38464a',at:[145,76]},
 cinema:{sign:loc('Кинотеатр «Отлив»'),address:loc('Сеансов нет'),color:'#522434',at:[72,128]}
});
for(const [id,place] of Object.entries(derelict))STORY_PLACES[id]=live({...place,hours:loc('Всегда')});
const reels=['03','06','09'];
const reelNumber=s=>s.reel||reels[s.relics[0]%3];
function lostScreening(key,s,say,note){
 const f=s.f,film=reelNumber(s);
 const title=loc('Сеанс для одного');
 const close={t:loc('Уйти')};
 if(f.screening==='burn')return say(title,loc('Пахнет горячей пылью. В зале тихо. Ты моргаешь, и тень моргает вместе с тобой.'));
 if(f.screening==='answer')return say(title,loc('На твоём месте уже сидят. На спинке кресла висит твоё пальто. В его кармане звонит телефон.'));
 if(key==='phone'){
   const line=loc('Связь с «Отливом» отключили сорок лет назад. В трубке ты слышишь свой голос впереди на одну фразу. «Если придёшь за мной, не садись. Включи катушку № ')+film+loc('. И не смотри, кто хлопает».');
   f.screening='called';note('call',title,line);return say(title,line);
 }
 if(!f.screening)return say(title,loc('Плёнка застряла. В каждой дырочке перфорации видно одно и то же. Телефон на старой АТС звонит в пустой комнате.'));
 function resolve(choice){
   f.screening=choice;
   const line=choice==='burn'?loc('Плёнка сворачивается в чёрный цветок. Ты слышишь, как за спиной по одному встают двенадцать зрителей. К выходу идут только одиннадцать. В полдень проверь, на месте ли тень. Рассудок восстановлен.'):
     loc('Ты отвечаешь на звонок со своего места. Голос шепчет «Спасибо, теперь твоя смена». С улицы видно, как кто-то в твоём пальто уходит к мосту. У тебя в руке остаются два ключа.');
   if(choice==='burn')s.san=100;else s.items.key+=2;
   note('screen',title,line);say(title,line);
 }
 say(loc('Кинопроектор'),loc('В будке три катушки. Сзади медленно откидывается сиденье.'),[...reels.map(n=>({t:'№ '+n,f:()=>{
   if(n!==film)return say(title,loc('На экране ты входишь в зал. На этот раз за тобой входит ещё кто-то. Проверь номер в журнале.'));
   say(title,loc('На экране — эта комната. В первом ряду ты сидишь спиной к себе. Из кармана на экране доносится звонок. Твоя рука сама тянется за трубкой.'),[
     {t:loc('Сжечь плёнку'),f:()=>resolve('burn')},{t:loc('Ответить вместо двойника'),f:()=>resolve('answer')},close]);
 }})),close]);
}
function forgottenRoom(T,id,kit){
 const {world,B,C,L,orb,post,block,spot,sign,PI,rand,walnut,ink,cream,gold}=kit;
 const hall=id==='cinema';
 const red='#612232',rust='#884e39',iron='#323839';
 B(iron,0,3.74,0,7.1,.12,8.9);
 for(let i=-10;i<=10;i++)B(i%3?'#593e32':'#684633',i*.338,-.037,0,.334,.07,8.9);
 for(const a of [-1,1]){
   B('#52574f',a*3.55,1.84,0,.13,3.68,8.9);
   B(hall?'#271f24':'#465253',0,1.84,a*4.45,7.1,3.68,.13);
   for(let i=-3;i<=3;i++){
     const z=i*1.23;
     B(iron,a*3.39,1.86,z,.174,3.72,.157);
     if(a===1)B(walnut,0,3.57,z,6.9,.16,.159);
     B(hall?red:'#2b4743',a*3.424,.56,z,.07,1.1,1.16);
     if(i%2)continue;
     B(ink,a*3.441,2.17,z,.102,1.86,1.063);
     for(let k=-1;k<=1;k++)L('#96c9ce',a*3.376,2.17,z+k*.31,.032,1.55,.274);
     for(let k=-1;k<=1;k++)B(walnut,a*3.29,2.12+k*.482,z,.075,.143,1.281,0,.27*k-.12);
   }
 }
 for(let i=0;i<60;i++)B(i%3?'#927e69':'#373d3f',rand()*6-3,.007,rand()*7.5-3.75,.06+rand()*.16,.011,.05+rand()*.21,0,0,rand()*3);
 B(walnut,0,1.27,4.332,1.64,2.54,.082);
 sign(()=>loc('ВЫХОД'),0,2.62,4.24,1.21,.31,PI,ink,cream);
 if(hall){
   B(ink,0,2.053,-4.242,5.6,2.85,.11);
   L('#b8b2a4',0,2.05,-4.163,5.338,2.611,.02);
   for(const a of [-1,1])for(let j=0;j<7;j++)post(j%2?red:'#431929',a*(2.52+j*.146),1.82,-4+.071*Math.sin(j*2),.132,3.64);
   for(let j=0;j<3;j++)for(const a of [-1,1])for(let k=0;k<2;k++){
     const x=a*(1.375+k*.91),z=.887-j*1.29;
     block(x,z,.803,.77);post(iron,x,.23,z,.086,.46);
     B(red,x,.49,z,.746,.174,.697);
     B(j===1&&k===0?walnut:red,x,.829,z+.317,.776,.932,.16,0,.082);
     for(const side of [-1,1])B(walnut,x+.381*side,.693,z,.062,.087,.646);
   }
   // A second viewer appears on the screen once the line is connected.
   const silhouette=new T.Group(),shade=new T.MeshBasicMaterial({color:0x1a2022});
   for(const [y,w,h] of [[1.32,.68,.64],[2.16,.293,.37]]){
     const m=new T.Mesh(new T.SphereGeometry(1,16,10),shade);
     m.position.set(0,y,-4.112);m.scale.set(w,h,.033);silhouette.add(m);
   }
   world.add(silhouette);
   block(0,-2.72,.8,.83);
   B(walnut,0,.488,-2.72,.8,.976,.83);
   B(iron,0,1.209,-2.72,.652,.48,.511);
   for(const x of [-.238,.238]){
     C(iron,x,1.594,-2.65,.218,.106,.218,0,PI/2);
     for(let k=0;k<6;k++)C(gold,x+.143*Math.sin(k*PI/3),1.594+.143*Math.cos(k*PI/3),-2.59,.037,.016,.037,0,PI/2);
   }
   L('#ffcb74',0,1.24,-2.443,.143,.143,.052);
   spot('projector',loc('Запустить проектор'),0,-2.217,1.36);
   return (f,view)=>{
     silhouette.visible=f.screening==='called'||f.screening==='answer';
     // The shadow anticipates the visitor's next step across the aisle.
     silhouette.position.x=-view.x*.43;
   };
 }
 for(const a of [-1,1]){
   const x=a*2.27;
   block(x,-2.935,1.72,1.04);
   B(iron,x,1.492,-2.935,1.72,2.984,1.04);
   for(let j=0;j<9;j++){
     const y=.537+j*.263;
     B('#202625',x,y,-2.397,1.576,.212,.044);
     for(let i=-3;i<=3;i++){
       const u=x+i*.205;
       C(rust,u,y,-2.341,.064,.076,.064,0,PI/2);
       if(rand()<.14)L('#ffa668',u,y,-2.288,.063,.063,.042);
     }
   }
   for(let j=0;j<6;j++)post(j%2?rust:iron,x+j*.119,3.285,-2.96,.035,.79);
 }
 sign(()=>loc('Старая АТС'),0,2.489,-4.242,2.22,.68,0,iron,cream);
 block(0,-1.28,2.33,.96);B(walnut,0,.965,-1.28,2.33,.124,.96);
 for(const x of [-1.04,1.04])for(const z of [-.92,-1.64])post(iron,x,.46,z,.048,.92);
 B('#1b2221',0,1.139,-1.21,.661,.224,.476);
 post(gold,0,1.26,-1.13,.169,.024);
 for(let i=0;i<10;i++)post(iron,.123*Math.sin(i*.628),1.277,-1.13+.123*Math.cos(i*.628),.023,.016);
 B(ink,0,1.407,-1.367,.751,.097,.13);
 for(const a of [-1,1])orb(ink,a*.342,1.342,-1.367,.112,.107,.118);
 for(let i=0;i<16;i++)orb(ink,.421+i*.032,1.291-.253*Math.sin(i*.105),-1.367,.034,.033,.044);
 post(iron,0,3.186,-1.29,.018,.978);C(iron,0,2.674,-1.29,.127,.277,.451);
 L('#ffbb6b',0,2.538,-1.29,.59,.033,.59);
 spot('phone',loc('Снять трубку'),0,-.756,1.274);
}
