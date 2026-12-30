// The readers' correspondence is independent of the four witness puzzles.
const MARGINS=live({
 books:{
   title:loc('Шестнадцатый пассажир'),place:loc('Букинист'),label:loc('Открыть старый путеводитель'),mark:loc('Билет на трамвай'),
   from:loc('Билет зажат между страницами 16 и 17. На обороте мелким почерком'),
   letter:loc('Каждый четверг я вожу папу на трамвае по Литейному. Он уже путает моё имя, зато помнит, где звонить перед поворотом. А что бы вы хотели запомнить про наш город?'),
   choices:[
     [loc('Скрип половиц у букиниста'),loc('Папа узнал этот скрип. Оказывается, он клал здесь пол. Третью доску от двери оставил как есть, чтобы слышать, когда я прибегаю из школы.')],
     [loc('Звонок перед поворотом'),loc('Сегодня папа дважды дёрнул меня за рукав. Мы позвонили вместе. Водитель ответил.')]
   ]
 },
 singer:{
   title:loc('Маршрут красной нитки'),place:loc('Дом Зингера'),label:loc('Развернуть карманный атлас'),mark:loc('Атлас с вышитой рекой'),
   from:loc('На сгибе карты пришита крошечная пуговица. Под ней записка'),
   letter:loc('У меня бабушка почти не видит. Я вышиваю для неё карту, чтобы она могла пальцами дойти от дома до Невы. Подскажите, как обозначить мост?'),
   choices:[
     [loc('Пришить две параллельные нитки'),loc('Бабушка провела пальцем между нитками и сказала, что с моста сегодня дует. Велела мне застегнуться.')],
     [loc('Сделать петельку, чтобы мост разводился'),loc('Бабушка распустила петельку и оставила меня на другом берегу. Говорит, теперь придётся остаться у неё ночевать.')]
   ]
 },
 editions:{
   title:loc('Опечатка'),place:loc('Подписные издания'),label:loc('Заглянуть в пробный тираж'),mark:loc('Лист из корректуры'),
   from:loc('Карандашом на полях первого экземпляра'),
   letter:loc('В строке «Ночью над Фонтанкой стоял туман» наборщик случайно поставил «рояль». Сижу уже час. Мне так жалко его убирать. Как вы думаете?'),
   choices:[
     [loc('Пусть стоит. Подвинем скамейку'),loc('Скамейку набрали мелким кеглем. Сегодня на ней уже кто-то сидел. На бумаге остались два мокрых следа от ботинок.')],
     [loc('Вернуть туман, а рояль спрятать в сноске'),loc('Отлично слышно даже из сноски. Вчера в типографии до утра тихонько играли в четыре руки.')]
   ]
 },
 library:{
   title:loc('Дом для кита'),place:loc('Детская библиотека'),label:loc('Полистать альбом читателей'),mark:loc('Альбом в синей обложке'),
   from:loc('На листе в клетку синим карандашом. Буква «Я» смотрит в другую сторону'),
   letter:loc('Я нарисовала кита в Неве, а библиотекарша сказала, что киты тут не живут. Он всё слышал. Я думаю, ему обидно. Где бы ему теперь поспать?'),
   choices:[
     [loc('Накрыть его разводным мостом'),loc('Мы подняли мост с двух сторон, и он лёг. Утром под мостом было мокро. Вообще-то там всегда мокро, но я-то знаю.')],
     [loc('Уложить между страницами атласа'),loc('Уселся у Японии. Я оставила в атласе дырочку для воздуха, и теперь в читальном зале иногда идёт маленький дождь.')]
   ]
 }
});
function writeInMargin(id,state,show,remember,saveGame){
 const item=MARGINS[id],key='reader_'+id;
 function page(text,actions){
   show(item.title,'<span class="paperMark">'+item.mark+'</span>'+text,actions);
   document.querySelector('#dlg').classList.add('paper');
 }
 const entry=state.f[key];
 if(!entry){
   const options=item.choices.map(([line],choice)=>({t:line,f:()=>{
     state.f[key]={choice,day:state.day};
     remember(key,item.title,item.place+'. '+item.letter+loc('<br><em>Твоя запись — «')+line+'»</em>');
     saveGame();
     page('«'+line+loc('»<br><br><em>Чернила ещё блестят. Завтра загляни сюда снова.</em>'),[{t:loc('Заложить страницу')}]);
   }}));
   page('<em>'+item.from+'</em><br>«'+item.letter+'»',[...options,{t:loc('Оставить поля чистыми')}]);
   return;
 }
 const [line,reply]=item.choices[entry.choice];
 if(state.day<=entry.day){
   page('«'+item.letter+loc('»<br><br><em>Ты пишешь на полях</em><br>«')+line+loc('»<br><em>Внизу ещё остаётся место для ответа. Загляни завтра.</em>'),[{t:loc('Закрыть книгу')}]);
   return;
 }
 if(!state.seen[key+'_reply']){
   remember(key+'_reply',loc('Ответ на полях · ')+item.place,reply);saveGame();
 }
 page(loc('<em>Под твоей строчкой «')+line+loc('» появился ответ</em><br>«')+reply+'»',[{t:loc('Вернуть книгу на место')}]);
}

// All the display tables sit along existing shelving, away from the entrance.
function readingCorner(T,id,kit,decor){
 const {B,C,L,orb,post,plank,spot,shadow,block,world,PI,cream,gold,walnut,ink,accent}=kit;
 const {cloth,panel,lamp,random}=decor;
 const kids=id==='library',used=id==='books',press=id==='editions',atlas=id==='singer';
 const x=kids?-1.861:used?1.963:1.941,z=kids?1.02:used?.06:.33,y=kids?.694:.856;
 const paper='#efdcb3',red='#ad4739',sage='#577159',blue='#355572';
 const colors=[blue,red,'#ba823b','#487065','#8d4f5b'];
 const tableWidth=1.27;
 block(x,z,tableWidth,.744);shadow(x,z,.82,.519);
 plank(x,y-.041,z,tableWidth,.082,.744);
 for(const a of [-1,1]){
   for(const b of [-1,1]){
     const u=x+a*.529,v=z+b*.269;
     post(walnut,u,y*.5,v,.042,y);
     post(gold,u,.108,v,.049,.037);post(gold,u,y-.149,v,.053,.032);
   }
   B(walnut,x,y-.106,z+a*.281,1.1,.096,.067);
 }
 spot('margin',MARGINS[id].label,x,z+.359,1.23);
 lamp(x+.439,y,z-.161);
 const deskLight=new T.PointLight(0xffbf76,.99,2.35,2);
 deskLight.position.set(x+.433,y+.392,z-.113);world.add(deskLight);
 // A small two-page spread, including the ribbon hanging over the desk.
 const page=cloth(768,448,(c,W,H)=>{
   const g=c.createLinearGradient(0,0,W,0);
   for(const [t,col] of [[0,'#c5a97c'],[.11,'#fff1c9'],[.46,'#efe2bf'],[.5,'#ad8658'],[.55,'#f8eac6'],[.91,'#fff2d2'],[1,'#d6be96']])g.addColorStop(t,col);
   c.fillStyle=g;c.fillRect(0,0,W,H);
   c.fillStyle='#693930';c.font='italic 600 34px Cormorant,serif';
   c.fillText([loc('Трамвай'),loc('У моста'),loc('Фонтанка'),loc('Наш кит')][['books','singer','editions','library'].indexOf(id)],43,76);
   for(let i=0;i<15;i++){
     c.fillStyle='#564539';c.fillRect(44,111+18*i,196+random()*101,4);
     if(!kids&&!atlas)c.fillRect(426,71+18*i,188+random()*102,4);
   }
   if(kids)whale(c,561,235,.77);
   if(atlas){
     for(let i=0;i<7;i++){
       c.strokeStyle='#8d9b86';c.strokeRect(419+43*i,47,32,329);
       c.strokeRect(421,51+45*i,292,31);
     }
     c.strokeStyle=blue;c.lineWidth=26;c.beginPath();c.moveTo(430,361);c.bezierCurveTo(538,31,563,352,712,65);c.stroke();
   }
   c.fillStyle=red;c.font='italic 500 26px Cormorant,serif';c.fillText(loc('До завтра!'),519,397);
 });
 B(used?walnut:blue,x-.068,y+.019,z+.084,.646,.036,.411);
 B(paper,x-.068,y+.048,z+.084,.623,.049,.39);
 panel(page,x-.068,y+.075,z+.084,.619,.385,0,true);
 B(red,x-.068,y+.077,z+.273,.022,.006,.211);
 B(red,x-.068,y-.048,z+.377,.022,.249,.009);
 for(let i=0;i<3;i++){
   const dx=x-.495+.013*i,h=y+.026+.056*i;
   B(colors[i],dx,h,z-.064,.236,.055,.341,0,i*.093);
   B(cream,dx,h,z-.064,.239,.033,.336,0,i*.093);
 }
 function whale(c,u,v,k){
   c.save();c.translate(u,v);c.scale(k,k);c.fillStyle='#426399';
   c.beginPath();c.ellipse(-16,1,143,76,.1,0,2*PI);c.fill();
   for(const a of [-1,1]){
     c.beginPath();c.ellipse(131+a*27,-44,23,49,a*.74,0,2*PI);c.fill();
   }
   c.fillStyle='#f9e6b4';c.beginPath();c.ellipse(-41,37,91,24,.084,0,2*PI);c.fill();
   c.fillStyle='#152740';c.beginPath();c.arc(-92,-11,8,0,2*PI);c.fill();
   c.strokeStyle='#54a7b2';c.lineWidth=6;
   for(const a of [-1,1]){c.beginPath();c.moveTo(-39,-78);c.quadraticCurveTo(-38,-144,-39+a*56,-103);c.stroke()}
   c.restore();
 }
 function star(c,u,v,r){
   c.beginPath();
   for(let j=0;j<10;j++){
     const a=j*PI/5+PI/2;c.lineTo(u+Math.cos(a)*r*(j%2?.45:1),v-Math.sin(a)*r*(j%2?.45:1));
   }
   c.fill();
 }
 // Tiny hand-drawn covers placed face out, different in each shop.
 const titles=kids?[loc('Чей след?'),loc('Луна'),loc('Кит'),loc('Сказки'),loc('Сад'),loc('Звёзды')]:
   used?[loc('Трамваи'),loc('Север'),loc('Вечер'),loc('Листья'),loc('Нева'),loc('Письма')]:
   press?[loc('Оттиск'),loc('Литера'),loc('Поля'),loc('Тираж'),loc('Азбука'),loc('Перо')]:[loc('Острова'),loc('Шёлк'),loc('Север'),loc('Реки'),loc('Атлас'),loc('Мосты')];
 const jackets=titles.map((title,i)=>cloth(256,362,c=>{
   c.fillStyle=colors[i%5];c.fillRect(0,0,256,362);
   c.strokeStyle='#ecc584';c.lineWidth=4;c.strokeRect(16,16,224,330);
   c.fillStyle=paper;c.textAlign='center';c.font='600 40px Literata,serif';c.fillText(title,128,86,204);
   if(kids&&i===2)whale(c,125,223,.49);
   else if(i%2===0){
     c.fillStyle='#f7ce78';c.beginPath();c.arc(143,180,38,0,PI*2);c.fill();
     for(let j=0;j<12;j++){const h=35+random()*61;c.fillStyle=ink;c.fillRect(25+17*j,317-h,17,h);c.fillStyle=paper;c.fillRect(29+17*j,327-h,5,9)}
   }else{
     for(let j=0;j<13;j++)star(c,45+random()*164,129+random()*164,6+random()*16);
   }
 }));
 for(const side of [-1,1]){
   const rowX=side*(used?2.749:2.785);
   for(let j=0;j<6;j++){
     const bottom=used?.412+(j%3)*.42:.139+(j%3)*.48;
     const v=(used?-.57:-.6)+j*.598;
     panel(jackets[(j+(side===1?2:0))%6],rowX,bottom+.178,v,.234,.335,-side*PI/2);
     B(gold,rowX-side*.013,bottom+.018,v,.031,.027,.256);
   }
 }
 function strand(x1,x2,y0,v,drop,count){
   const point=k=>{const t=k/count;return [x1+(x2-x1)*t,y0-drop*Math.sin(PI*t)]};
   for(let j=0;j<count;j++){
     const [a,b]=point(j),[u,h]=point(j+1);
     B(walnut,(a+u)/2,(b+h)/2,v,Math.hypot(u-a,h-b)+.01,.012,.013,Math.atan2(h-b,u-a));
     if(j===0)continue;
     post(walnut,a,b-.034,v,.022,.071);
     L(j%4===2&&kids?'#95dfef':'#ffda91',a,b-.095,v,.052,.067,.048);
     orb('#f4bf76',a,b-.121,v,.034,.029,.034);
   }
 }
 if(kids||used){
   for(const a of [-1,1])post(walnut,a*2.968,3.556,-1.184,.011,.248);
   strand(-2.968,2.968,3.444,-1.184,.323,18);
 }
 // Small plants with hanging vines. Support comes from the side bookcases.
 for(const a of [-1,1]){
   const u=a*(used?3.097:3.12),v=used?.51:1.26,H=used?2.506:kids?1.567:3.007;
   post('#a56442',u,H+.102,v,.137,.204);post('#c78556',u,H+.196,v,.149,.039);
   for(let j=0;j<6;j++){
     let px=u,py=H+.222,pz=v;
     for(let k=1;k<=10;k++){
       const t=k/10,dx=u-a*Math.min(.421,t*1.21),dy=H+.21+.158*Math.sin(t*PI*1.63)-t*t*(.38+random()*.286),dz=v+Math.sin(j*2.4)*t*.32;
       B(sage,(dx+px)/2,(dy+py)/2,(dz+pz)/2,Math.hypot(dx-px,dy-py)+.009,.011,.016,Math.atan2(dy-py,dx-px));
       orb(['#63834b','#395c3d','#9b9e55'][j%3],dx,dy,dz,.046,.073,.031,j+k*.9,k*.84);
       px=dx;py=dy;pz=dz;
     }
   }
 }
 // The fittings above eye level establish a different silhouette on entry.
 if(kids){
   for(let j=0;j<54;j++){
     const u=random()*6-3,v=random()*7-3.5;
     L('#ffebad',u,3.664,v,.045,.012,.045,0,0,PI/4);
   }
   for(const a of [-1,1]){
     for(let j=0;j<9;j++){
       const u=a*(1.905+(j%3)*.386),v=-2.33+j*.588,h=2.527+random()*.652;
       B('#ddbc72',u,(3.68+h)/2,v,.006,3.68-h,.006);
       for(let k=0;k<5;k++){
         const angle=k*2*PI/5;
         L(j%3?'#ffda79':'#ffefb2',u+.052*Math.sin(angle),h+.052*Math.cos(angle),v,.041,.128,.021,-angle);
       }
     }
   }
   // A crescent cut from two arcs, suspended like a theatre prop.
   const moon=new T.Shape();moon.moveTo(.11,.331);
   moon.bezierCurveTo(-.477,.398,-.511,-.438,.197,-.285);
   moon.bezierCurveTo(-.141,-.197,-.151,.195,.11,.331);
   const mobile=new T.Mesh(new T.ExtrudeGeometry(moon,{depth:.035,bevelEnabled:false}),new T.MeshBasicMaterial({color:'#ffdc86'}));
   mobile.position.set(-1.728,2.493,-1.643);world.add(mobile);
   B(walnut,-1.737,3.236,-1.63,.009,.906,.009);
 }else if(atlas){
   // Long brass ribs and opaline pendants under a leaded skylight.
   for(const u of [-2.76,-1.56,0,1.56,2.76])B(gold,u,3.59,0,.078,.104,8.66);
   for(let j=-3;j<=3;j++){
     B(gold,0,3.567,j*1.19,6.88,.095,.059);
     for(const a of [-1,1])L(j%2?'#72b5ad':'#b8d6bd',a*.78,3.64,j*1.19,1.49,.036,1.125);
   }
   for(const a of [-1,1]){
     const u=a*1.728;
     for(const v of [-2.285,.147,2.64]){
       post(gold,u,3.235,v,.024,.877);
       for(let j=-1;j<=1;j++){
         B(gold,u+j*.147,2.938,v,.364,.026,.026,j*.56);
         orb('#f9e3ad',u+j*.312,2.758+Math.abs(j)*.181,v,.146,.17,.146);
         post(gold,u+j*.312,2.623+Math.abs(j)*.181,v,.069,.078);
       }
     }
   }
 }else if(press){
   for(const v of [-3.2,-1.1,1.1,3.2]){
     B(ink,0,3.449,v,6.984,.166,.099);
     for(const a of [-1,1])B(ink,a*2.001,3.144,v,1.27,.074,.086,.523*a);
   }
   for(const a of [-1,1]){
     post(ink,a*1.578,3.115,-.733,.017,1.057);
     C(ink,a*1.578,2.652,-.733,.088,.237,.301);
     L('#ffedbd',a*1.578,2.528,-.733,.397,.023,.397);
   }
   for(const a of [-1,1]){
     B(walnut,a*2.121,2.839,-2.419,1.512,.014,.014);
     for(const x of [1.37,2.87])post(walnut,a*x,3.254,-2.419,.008,.831);
   }
   for(const j of [-3,-2,-1,1,2,3]){
     const u=Math.sign(j)*(1.231+Math.abs(j)*.473);
     B(paper,u,2.534,-2.432,.391,.611,.009,.022*j);
     B(walnut,u,2.825,-2.41,.045,.123,.045);
     B(j%2?red:ink,u,2.654,-2.403,.282,.093,.008);
     for(let i=0;i<7;i++)B('#705343',u,2.531-i*.034,-2.403,.298-random()*.105,.008,.006);
   }
 }else{
   for(const u of [-2.4,-1.2,0,1.2,2.4])B(walnut,u,3.551,0,.146,.188,8.89);
   for(let i=-2;i<=2;i++)B(walnut,0,3.548,i*1.73,6.98,.184,.119);
   for(const a of [-1,1]){
     const u=a*1.574;
     post(walnut,u,3.146,-.634,.016,.926);
     C('#315b43',u,2.759,-.634,.142,.293,.358);
     post(gold,u,2.61,-.634,.362,.031);
     orb('#ffe998',u,2.579,-.634,.144,.122,.144);
   }
 }
 // The rear wall tells the local story without obscuring a clue.
 if(kids){
   const pageArt=cloth(640,396,(c,W,H)=>{
     c.fillStyle='#f7e3b8';c.fillRect(0,0,W,H);
     c.fillStyle='#e9a35a';star(c,77,69,29);star(c,540,104,26);
     whale(c,305,218,1.41);
     c.fillStyle='#65402c';c.textAlign='center';c.font='italic 500 38px Cormorant,serif';c.fillText(loc('Кит под Литейным'),320,355);
   });
   panel(pageArt,1.81,1.945,-1.476,1.019,.636);
   for(const a of [-1,1]){
     B(walnut,1.81+a*.431,2.92,-1.499,.008,1.438,.008);
     orb(red,1.81+a*.431,2.219,-1.45,.031,.032,.018);
   }
   // The five windows echo the exact colours of Sonya's quest drawing.
   const home=cloth(704,432,c=>{
     c.fillStyle=paper;c.fillRect(0,0,704,432);c.fillStyle='#506683';c.fillRect(43,161,618,211);
     c.fillStyle='#914631';c.beginPath();c.moveTo(24,161);c.lineTo(317,56);c.lineTo(677,161);c.fill();
     for(let i=0;i<5;i++){
       c.fillStyle=i===3?'#6093f4':'#ffce63';c.fillRect(74+i*115,212,88,109);
       c.fillStyle=walnut;c.fillRect(114+i*115,212,6,109);c.fillRect(74+i*115,247,88,5);
     }
     c.fillStyle='#394669';c.font='italic 500 31px Cormorant,serif';c.fillText(loc('Соня'),550,409);
   });
   panel(home,-1.97,1.31,-.691,1.043,.646);
 }else if(!used){
   const print=cloth(492,576,c=>{
     c.fillStyle='#eccd93';c.fillRect(0,0,492,576);c.strokeStyle='#794237';c.lineWidth=6;c.strokeRect(14,14,464,548);
     c.fillStyle='#753327';c.textAlign='center';c.font='400 58px Cormorant,serif';
     c.fillText(press?loc('ТИРАЖ'):loc('АТЛАС'),246,108);
     if(press){
       c.fillStyle=ink;c.font='400 260px Cormorant,serif';c.fillText(loc('Я'),246,394);
       c.font='italic 500 39px Cormorant,serif';c.fillText(loc('в один экземпляр'),246,495);
     }else{
       c.strokeStyle=ink;c.lineWidth=4;
       for(const u of [42,96,161]){c.beginPath();c.ellipse(246,303,u,161,0,0,2*PI);c.stroke()}
       for(let i=-2;i<3;i++){const w=Math.sqrt(161**2-(i*58)**2);c.beginPath();c.moveTo(246-w,303+i*58);c.lineTo(246+w,303+i*58);c.stroke()}
       c.font='italic 500 36px Cormorant,serif';c.fillText(loc('Два берега'),246,519);
     }
   });
   panel(print,0,press?2.047:1.977,-4.302,1.032,1.211);
 }else{
   // A dozing ginger cat above the till. The tail curls over the paws.
   spot('pet',loc('Погладить Корешка'),2.331,-1.29,.991);
   const u=2.286,h=1.146,v=-1.749;
   const ginger='#bd692f',dark='#773821';
   orb(ginger,u,h+.144,v,.386,.169,.211);
   orb(cream,u-.119,h+.103,v+.094,.221,.098,.141);
   orb(ginger,u-.262,h+.224,v+.07,.173,.155,.151);
   for(const a of [-1,1]){
     const k=u-.262+a*.096;
     orb(ginger,k,h+.347,v+.061,.057,.094,.051,-a*.31);
     orb('#cd8a75',k,h+.347,v+.1,.035,.058,.021,-a*.31);
     orb(cream,k,h+.066,v+.219,.079,.054,.093);
     orb(cream,u-.262+a*.038,h+.167,v+.201,.05,.043,.039);
     B(dark,u-.262+a*.073,h+.229,v+.213,.064,.011,.01,.14*a);
     for(let j=0;j<3;j++)B(cream,u-.262+a*.115,h+.16+j*.014,v+.24,.133,.004,.005,a*(j-1)*.12);
   }
   orb(dark,u-.262,h+.188,v+.235,.022,.017,.017);
   for(let j=0;j<15;j++){
     const a=j*.165;orb(j%4===0?dark:ginger,u+.342*Math.cos(a),h+.071,v+.224*Math.sin(a),.062,.057,.063);
   }
 }
}
