// Four anonymous correspondents can be recognised on a later walk. Other
// passers-by keep their own lines. The first response is recorded per story.
const BYLINES=live({
  0:{id:'editions',name:loc('Корректор Семён'),lines:[
    loc('Скамейка у рояля — ваша идея? Тогда вы мне очень вовремя попались. Держите. <em>Он протягивает крошечную афишу. На ней одна строчка. «Сегодня, когда сядет туман».</em>'),
    loc('Я вчера долго искал, кто у нас играет в подвале. Потом вспомнил про вашу сноску. Пришлось спуститься и перевернуть страницу.')]}
 ,1:{id:'singer',name:loc('Вера Петровна'),lines:[
    loc('Это вы посоветовали моей внучке пришить две нитки? Дайте руку. Вот тут у меня в ладони река. А вот так, видите, мы с вами уже на другом берегу.'),
    loc('С нитяным мостом вы здорово придумали. Только внучке не говорите, что я умею завязывать эту петельку. Хочу, чтобы она ещё раз осталась до утра.')]}
 ,4:{id:'books',name:loc('Художница Ася'),lines:[
    loc('Вы про половицу писали? Я отвела папу в магазин. Он топнул у входа и сразу сказал, что доску пора менять. Мы с продавцом чуть не хором закричали, чтобы он не смел.'),
    loc('Я узнала ваш почерк. Это вы про трамвайный звонок. Папа сегодня всю дорогу держал меня за руку. Обычно я его держу.')]}
 ,10:{id:'library',name:loc('Миша из читального зала'),lines:[
    loc('Знаете, как понять, что кит уснул? Мост перестаёт дрожать. Только не проверяйте сейчас, я его еле уложил.'),
    loc('Вы про атлас написали? Я теперь в библиотеку с зонтиком хожу. А то кит чихает прямо в словари.')]}
});
const STREET_STORIES=live([
 [loc('Тихая минута'),loc('Мы с женой встречались у часов. Если она опаздывала, я чуть переводил свои назад. Вы когда-нибудь так делали?'),
  [loc('А она знала?'),loc('Однажды мы сличили наши часы. Её отставали от моих ровно на столько же.')],
  [loc('Давайте я тоже переведу свои'),loc('<em>Он прячет запястье в рукаве.</em> Спасибо. Теперь у нас со всем городом есть одна лишняя минута.')]],
 [loc('Пакет с яблоками'),loc('Мне внук велел брать четыре яблока. У него в школе новый мальчик обедает один. Как бы ему это четвёртое вручить?'),
  [loc('Разрезать все яблоки и пустить по кругу'),loc('Точно. Придётся ещё корицы купить. У меня без корицы ничего по кругу не ходит.')],
  [loc('Попросить его выбрать самое большое'),loc('А остальные пусть выбирают самое красное, самое круглое и самое смешное. Запомню.')]],
 [loc('Звуки двора'),loc('Я делаю для мамы звуковую открытку. Она переехала и скучает по двору. Что записать первым?'),
  [loc('Как хлопает тяжёлая дверь парадной'),loc('Обязательно со вторым щелчком. Мы в детстве до него успевали ещё раз крикнуть «пока»!')],
  [loc('Как сосед зовёт кота из окна'),loc('Хорошо бы успеть. Кот уже неделю дома, а сосед всё равно выходит в семь. Привык с нами здороваться.')]],
 [loc('Пара варежек'),loc('Нашёл на скамейке варежку. Пока вешал её на ветку, из кармана выпала моя. Теперь сомневаюсь, где какая.'),
  [loc('Примерить обе'),loc('<em>Обе оказываются левыми.</em> Ну вот, по крайней мере, кое-что о хозяине мы теперь знаем.')],
  [loc('Оставить их рядом'),loc('Смотрите, как смешно. Будто кто-то очень маленький машет нам с дерева.')]],
 [loc('Цвет Невы'),loc('В третий раз начинаю этот этюд. Только смешаю краску — вода уже другая. Какой цвет вы видите?'),
  [loc('Такой, как у ложки в стакане чая'),loc('<em>Она соскребает с палитры немного охры.</em> Я всё утро искала, куда деть это пятнышко.')],
  [loc('Цвет изнанки дождевого плаща'),loc('У папы был такой. Я под ним пряталась. Нарисую-ка я ещё одну фигуру на том берегу.')]],
 [loc('Домашний маяк'),loc('У нас в кухне всю ночь горела лампочка. Мама говорила, что иначе я с моря не найду дорогу.'),
  [loc('А вы находили?'),loc('Эту лампочку из порта не видно. А я всё равно умудрялся её разглядеть.')],
  [loc('Может, оставить свет и сегодня?'),loc('Я уже оставил. Там теперь сын готовится к экзамену. Я ему сказал, что мне так спокойнее.')]],
 [loc('Мел на асфальте'),loc('Мне велено смыть мел. А тут целая железная дорога со станциями. До какой, по-вашему, подмести?'),
  [loc('До конечной'),loc('Вот до неё и подмету. А конечная у них в Москве.')],
  [loc('Сегодня у поездов выходной'),loc('<em>Дворник переворачивает метлу и мелом выводит на ручке «Ремонт путей».</em>')]],
 [loc('Без номера'),loc('В заказе написано «там, где из окна пахнет пирогом». Я уже третий круг делаю. У меня в сумке как раз пирог.'),
  [loc('Поставить сумку и пройти ещё раз'),loc('Так ведь это я сам себя по всему двору и искал!')],
  [loc('Позвонить и попросить помахать'),loc('<em>В трубке смеются.</em> Говорят, они мне с первого круга машут, а я всё на окна смотрю. Они внизу.')]],
 [loc('Зонтик на двоих'),loc('Отец научил меня оставлять под зонтом место. Даже если идёшь одна. Говорил, так с тобой чаще знакомятся.'),
  [loc('Можно к вам?'),loc('Конечно. Только давайте тихонько постоим, пока вон та капля не сорвётся.')],
  [loc('А как познакомились ваши родители?'),loc('Он нёс зонт, а она шла рядом. Потом она спросила, не собирается ли он его открыть.')]],
 [loc('Обратный адрес'),loc('Пишу открытку самому себе. Подскажете, как подписать, чтобы через десять лет вспомнить именно этот день?'),
  [loc('Нарисовать свои ботинки'),loc('Тут на левом след краски от скамейки. Пожалуй, и скамейку прихвачу на рисунок.')],
  [loc('Положить в конверт билет'),loc('Хорошая мысль. Будет у меня хоть один обратный билет без даты.')]],
 [loc('Тайная почта'),loc('Я тут бумажный кораблик сложил. Он к самому морю пойдёт. Что на борту написать?'),
  [loc('«Ждите меня»'),loc('Пусть там на берегу хоть кто-нибудь подождёт. Так он быстрее доплывёт.')],
  [loc('«Место у окна»'),loc('Тогда я ещё окошко прорежу. Только высоко, чтобы не набрал воды.')]]
]);
function meetNeighbour(p,state,kind,hero,show,remember,saveGame){
 const author=BYLINES[p.type];
 if(author){
   const key='reader_'+author.id,note=state.f[key];
   if(note&&state.seen[key+'_reply']&&!state.seen[key+'_met']){
     const story=author.lines[note.choice];
     remember(key+'_met',author.name,story);saveGame();
     show(author.name,story);return;
   }
 }
 const [title,question,first,second]=STREET_STORIES[p.type];
 const key='walk_'+p.type,history=state.f[key],hour=state.t/60;
 if(history){
   const weather=state.wx==='rain'?loc('Дождь стучит по козырьку.'):state.wx==='fog'?loc('В тумане слышны шаги.'):
      hour<5||hour>=22?loc('Над крышами ещё светло.'):hour<10?loc('Из парадной пахнет свежим кофе.'):loc('За углом хлопает дверь.');
   show(kind.n,'<em>'+weather+'</em><br>'+kind.ph[(p.ph+state.day+Math.floor(hour/4))%kind.ph.length]);
   return;
 }
 const answer=option=>{
   state.f[key]={day:state.day,choice:option===first?0:1};
   remember(key,title,'<em>'+hero.name+loc(' · день ')+state.day+'</em><br>'+question+'<br>— '+option[0]+'<br>— '+option[1]);
   saveGame();show(kind.n,option[1]);
 };
 show(kind.n,question,[first,second].map(o=>({t:o[0],f:()=>answer(o)})).concat({t:loc('Попрощаться')}));
}

// In the distance above the canals, small groups of gulls bank and glide.
// Animate articulated wings independently from the flight path.
function riverBirds(T,scene,grid,W,H,unit,water){
 const group=new T.Group(),birds=[],white=new T.MeshPhongMaterial({color:0xe7e1d3}),
   slate=new T.MeshPhongMaterial({color:0x39424e}),bill=new T.MeshPhongMaterial({color:0xc58946});
 group.name=loc('Речные чайки');scene.add(group);
 const shape=new T.SphereGeometry(1,8,6);
 function part(parent,mat,x,y,z,w,h,d){
   const m=new T.Mesh(shape,mat);m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;
 }
 for(let k=0;k<5;k++){
   const gull=new T.Group(),wings=[];group.add(gull);
   part(gull,white,0,0,0,.082,.093,.246);
   part(gull,white,0,.061,.205,.075,.076,.088);
   part(gull,bill,0,.05,.297,.026,.024,.076);
   for(const a of [-1,1]){
     const hinge=new T.Group();gull.add(hinge);
     part(hinge,white,a*.213,.025,0,.267,.036,.105).rotation.z=a*.154;
     const tip=part(hinge,slate,a*.577,.004,-.085,.211,.021,.061);
     tip.rotation.set(0,.325*a,-.27*a);
     wings.push({a,hinge});
   }
   birds.push({gull,wings});
 }
 // Use fixed orbits in world space rather than moving with the camera.
 const perches=[];
 for(let j=3;j<H-3;j+=7)for(let i=3;i<W-3;i+=7){
   const ix=i+j*W;
   if(grid[ix]===water&&[1,-1,W,-W].filter(off=>grid[ix+off]===water).length>=3)
     perches.push([i*unit,j*unit]);
 }
 let origin=null;
 return function fly(t,x,z,h,quality,still){
   group.visible=false;
   if(still||h<4||h>=22.5||quality==='low')return;
   if(!origin||Math.hypot(x-origin[0],z-origin[1])>52){
     let nearest=46;origin=null;
     for(const p of perches){
       const d=Math.hypot(x-p[0],z-p[1]);if(d<nearest){origin=p;nearest=d}
     }
   }
   if(!origin)return;
   group.visible=true;group.position.set(origin[0],0,origin[1]);
   birds.forEach(({gull,wings},k)=>{
     const a=t*.305+.221*k,r=11+Math.sin(k*13)*3;
     gull.visible=k<3||quality==='high';
     gull.position.set(r*Math.cos(a),13+1.05*k+Math.sin(a*2+k)*1.4,r*Math.sin(a));
     gull.rotation.set(.07*Math.sin(a*2+k),-a,-.244,'YXZ');
     for(const {a:side,hinge} of wings)hinge.rotation.z=side*(.057+.46*Math.sin(t*11+k)*Math.max(0,Math.sin(1.2*t+k)));
   });
 };
}
