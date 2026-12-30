function furnishAddress(T,id,kit){
 const {w,d,B,C,L,sign,orb,post,plank,block,spot,shadow,shade,room,vase,pick,volume,PI,wood,walnut,cream,gold,ink,accent}=kit;
 const hotel=id==='marel',museum=id==='hermitage',kids=id==='library',singer=id==='singer';
 room();
 function table(x,z,width,h){
   block(x,z,width,.89);shadow(x,z,width*.64,.63);
   plank(x,h-.048,z,width,.096,.89);
   for(const a of [-1,1])for(const b of [-1,1]){
     post(walnut,x+a*(width/2-.1),h/2,z+b*.33,.05,h);
     post(gold,x+a*(width/2-.1),.1,z+b*.33,.058,.074);
   }
 }
 function paper(x,y,z,c){
   B(c,x,y+.026,z,.57,.052,.4);B(cream,x,y+.056,z,.55,.012,.39);
   for(const a of [-1,1])for(let j=0;j<7;j++)B('#8c714a',x+a*.136,y+.064,z-.14+.043*j,.204,.003,.006);
 }
 function frame(x,y,z,width,h,empty=false){
   if(!empty)B(ink,x,y,z,width,.95*h,.09);
   for(const a of [-1,1])for(let i=0;i<3;i++){
     const c=[gold,'#f2cc7c','#966236'][i];
     B(c,x+a*(width*.5-i*.04),y,z+.06,.044,h,.12);
     B(c,x,y+a*(h*.5-i*.04),z+.06,width,.045,.12);
   }
 }
 function globe(x,y,z,r){
   post(walnut,x,y+.05,z,r*.85,.1);post(gold,x,y+r*.66,z,.035,r*1.22);
   for(let j=0;j<48;j++){
     const t=j*PI/24;
     B(gold,x+r*1.087*Math.sin(t),y+r*(1.39+1.087*Math.cos(t)),z,.016,.053,.021,PI/2-t,0,0,'metal');
   }
   for(const a of [-1,1])orb(gold,x,y+r*(1.39+a*1.06),z,.036,.042,.036);
 }
 function shelf(a,z,rows){
   const x=a*3.12;
   block(x,z,.54,2.96);
   for(const k of [-1,1])plank(x,(rows*.5)*.48,z+k*1.44,.49,rows*.48+.14,.081);
   for(let j=0;j<=rows;j++){
     const y=.1+j*.48;
     plank(x,y,z,.51,.054,2.9);
     if(j<rows)for(let k=0;k<29;k++)volume(x-a*.097,y+.029,z-1.31+k*.092,true);
   }
 }
 const met=ADDRESSES[id];
 sign(()=>met.sign,0,3.005,-d+.16,hotel?3.63:4.61,.595,0,accent,cream,()=>met.address);
 if(hotel){
   block(0,-4.19,3.14,.39);
   for(let i=-3;i<=3;i++)for(let j=0;j<3;j++){
     const x=i*.45,y=1.26+j*.47;
     B(walnut,x,y,-4.25,.428,.46,.24);B(wood,x,y,-4.12,.36,.39,.05);
     post(gold,x,y,-4.058,.019,.153);orb(gold,x,y+.092,-4.064,.061,.055,.028);
     B(gold,x+.024,y-.08,-4.062,.065,.028,.017);
   }
   table(0,-2.3,4.49,1.02);
   B(accent,0,.49,-1.9,4.41,.93,.09);
   for(let k=-2;k<=2;k++)B(gold,k*.98,.5,-1.84,.034,.86,.026);
   sign('102',0,.61,-1.806,.78,.31,0,accent,cream);
   paper(0,1.02,-2.09,walnut);vase(-1.64,1.02,-2.27,1.25);
   orb(gold,.78,1.126,-2.08,.119,.088,.119);post(ink,.78,1.062,-2.08,.133,.055);post(gold,.78,1.221,-2.08,.026,.062);
   spot('register',loc('Открыть гостевую книгу'),0,-1.74,1.78);
   for(const a of [-1,1]){
     const x=a*2.74;
     block(x,1.27,1.21,2.2);
     B(accent,x,.37,1.27,1.05,.62,2.2);B(accent,x+.41*a,.84,1.27,.32,.84,2.19);
     for(const j of [-1,0,1]){
       B('#9a5c54',x-.14*a,.666,1.27+j*.694,.76,.19,.676);
       orb(j===0?gold:accent,x+.17*a,.946,1.27+j*.683,.157,.32,.319,-.16*a);
     }
     for(const j of [-1,1])B(walnut,x,.64,1.27+j*1.095,1.04,.67,.112);
     shadow(x,1.27,.79,1.37);
   }
   return;
 }
 const x=-1.97,z=-.48;
 if(museum){
   for(const a of [-1,1]){
     for(const t of [-3,0,3]){
       kit.discBlock(a*2.96,t,.344);
       C('#c4a775',a*2.96,1.87,t,.223,3.2,.223,0,0,0,'marble');
       for(const y of [.21,.38,3.22,3.39])post(gold,a*2.96,y,t,.344,.136);
     }
     frame(a*2.18,1.62,-4.2,1.35,1.97);
     block(a*2.18,-4.17,1.4,.2);
   }
   frame(0,1.6,-4.18,2.11,2.03);
   block(0,-4.15,2.16,.2);
   table(0,-3.26,1.07,.84);
   const u=.324;
   post(gold,u,1.2,-3.22,.071,.71);
   C(gold,u,1.51,-3.22,.351,.135,.351,0,PI/2);
   C(cream,u,1.51,-3.139,.308,.033,.308,0,PI/2);
   for(let j=0;j<12;j++)orb(ink,u+.26*Math.sin(j*PI/6),1.51+.26*Math.cos(j*PI/6),-3.117,.015,.015,.01);
   B(ink,u,1.62,-3.106,.018,.24,.012);B(ink,u+.067,1.46,-3.106,.017,.18,.012,.94);
   table(x,z,1.12,.94);frame(x,1.63,z-.25,.95,1.29,true);paper(x,.94,z+.14,accent);
 }else{
   for(const a of [-1,1])for(const t of [-2.44,1.69])shelf(a,t,kids?3:6);
   table(x,z,1.19,.94);paper(x,.94,z+.14,accent);
   table(0,-3.18,3.61,.97);vase(1.36,.97,-3.18);
   for(let j=0;j<4;j++)B(pick([ink,gold,accent]),-1.28,1.003+j*.063,-3.2,.54,.059,.44,0,0,.11*j);
   if(kids){
     B(accent,x,1.31,z-.32,1.07,.66,.065);
     for(let i=-2;i<=2;i++)for(let j=0;j<4;j++){
       B(wood,i*.369,1.11+.287*j,-3.26,.355,.276,.51);
       B(gold,i*.369,1.11+.287*j,-2.987,.144,.085,.035);
     }
     for(let j=0;j<4;j++)orb(['#de8755','#8ca954','#dfb84c','#6393ab'][j],2,.244,-1.4+j*.95,.39,.242,.394);
     for(let j=0;j<4;j++)kit.discBlock(2,-1.4+j*.95,.394);
   }else if(singer){
     globe(x,1.045,z-.12,.347);
     B(ink,0,1.044,-3.16,1.13,.125,.55);B(ink,.32,1.394,-3.21,.252,.626,.249);
     B(ink,-.047,1.654,-3.21,.898,.188,.236);B(ink,-.419,1.54,-3.21,.159,.384,.215);
     post(gold,-.429,1.248,-3.21,.014,.27);C(gold,.499,1.58,-3.21,.241,.068,.241,0,0,PI/2);
     for(let i=0;i<8;i++)B('#ad4033',-.416+i*.04,1.112,-3.1,.04,.011,.016);
   }else{
     for(let j=0;j<4;j++)paper(x,.95+j*.063,z-.028,ink);
     for(const a of [-1,1])post(ink,a*.617,1.67,-3.24,.052,1.39);
     B(ink,0,2.33,-3.24,1.39,.124,.36);post(gold,0,1.98,-3.24,.091,.78);
     for(let j=0;j<10;j++)post(walnut,0,1.73+j*.057,-3.24,.132,.02);
     B(walnut,0,1.569,-3.24,1.23,.16,.616);paper(0,.98,-3.11,accent);
     B(gold,0,2.17,-3.06,1.56,.04,.06,-.15);
   }
 }
 const names={library:[loc('Рассмотреть рисунок'),loc('Открыть ящики')],singer:[loc('Изучить глобус'),loc('Проложить строчку')],editions:[loc('Прочесть оттиск'),loc('Набрать слово')],hermitage:[loc('Прочесть подпись'),loc('Перевести стрелки')]}[id];
 spot('clue.'+id,names[0],x,z+.29,1.45);spot('solve.'+id,names[1],0,-2.88,1.61);
}
