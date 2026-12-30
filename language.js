// Interface language. The Russian line is the key of every dictionary:
// texts-en.js, texts-es.js and texts-ar.js hold the same keys. The game can
// change language at any moment without a restart.
const LANGUAGES={ru:'Русский',en:'English',ar:'العربية',es:'Español'};
const LANGUAGE_TEXTS={en:ENGLISH_TEXT,es:SPANISH_TEXT,ar:ARABIC_TEXT};
// Lines with tags reach the page as separate pieces of text. All dictionaries
// have the same tags, so the pieces of a line correspond by position.
const textPieces=line=>line.split(/<[^>]*>/).map(piece=>piece.trim());
const LANGUAGE_PIECES={};
for(const [language,texts] of Object.entries(LANGUAGE_TEXTS)){
  const pieces=LANGUAGE_PIECES[language]=new Map();
  for(const [ru,line] of Object.entries(texts))if(ru.includes('<')){
    const translated=textPieces(line);
    textPieces(ru).forEach((piece,i)=>{if(/[а-яё]/i.test(piece)&&translated[i])pieces.set(piece,translated[i])});
  }
}
const knownLanguage=tag=>{
  const code=String(tag||'').toLowerCase().split(/[-_]/)[0];
  return code in LANGUAGES?code:'';
};
// IU Arena names the language of its own page. Elsewhere ask the browser.
function autoLanguage(){
  const tags=typeof navigator==='undefined'?[]:navigator.languages||[navigator.language];
  return knownLanguage(globalThis.IUArena?.language)||tags.map(knownLanguage).find(Boolean)||'en';
}
// A link such as #en asks for a language. It does not replace the saved choice.
const linkLanguage=typeof location==='undefined'?'':/^#(ru|en|es|ar)$/.exec(location.hash)?.[1]||'';
let languageChoice=linkLanguage;
if(!languageChoice)try{languageChoice=knownLanguage(gameStorage.get('language'))}catch{}
languageChoice=languageChoice||'auto';
let gameLanguage=languageChoice==='auto'?autoLanguage():languageChoice;

function translate(value,language=gameLanguage){
  if(language==='ru')return value;
  const key=value.trim(),text=LANGUAGE_TEXTS[language][key]??LANGUAGE_PIECES[language].get(key);
  return text===undefined?value:value.replace(key,()=>text);
}
// While the scripts load, loc() returns a mark with the Russian line inside.
// live() then turns the marks in a table into properties that always read in
// the current language. After textsReady() loc() returns plain text.
let readingTables=true;
const TEXT_MARK=/\uE000([^\uE001]*)\uE001/g;
const readText=(text,language)=>text.replace(TEXT_MARK,(_,key)=>translate(key,language));
function loc(value){return readingTables?'\uE000'+value+'\uE001':translate(value)}
function live(table){
  for(const key of Object.keys(table)){
    const value=table[key];
    if(typeof value==='string'&&value.includes('\uE000')){
      Object.defineProperty(table,key,{enumerable:true,configurable:true,
        get:()=>readingTables?value:readText(value)});
    }else if(value&&(Array.isArray(value)||Object.getPrototypeOf(value)===Object.prototype))live(value);
  }
  return table;
}
function textsReady(){readingTables=false}

// Text that is already on the page or in the journal. Find its dictionary
// lines, longest first, so that it can be read again in another language.
const linePatterns={};
function markText(text,language=gameLanguage){
  if(!text)return text;
  if(!linePatterns[language]){
    const keys=new Map();
    const source=language==='ru'?'en':language;
    for(const [ru,line] of [...Object.entries(LANGUAGE_TEXTS[source]),...LANGUAGE_PIECES[source]]){
      const shown=language==='ru'?ru:line;
      if(!keys.has(shown))keys.set(shown,ru);
    }
    linePatterns[language]={keys,pattern:null};
  }
  const lines=linePatterns[language],keys=lines.keys;
  const whole=keys.get(text.trim());
  if(whole!==undefined)return text.replace(text.trim(),()=>'\uE000'+whole+'\uE001');
  // Most labels are whole lines. The long pattern is built for the first mixed one.
  if(!lines.pattern){
    const letter=/[\p{L}\p{N}]/u;
    lines.pattern=new RegExp([...keys.keys()].filter(line=>line.length>=2).sort((a,b)=>b.length-a.length)
      .map(line=>(letter.test(line[0])?'(?<![\\p{L}\\p{N}])':'')+line.replace(/[.*+?^\x24{}()|[\]\\\/]/g,'\\$&')+
        (letter.test(line.at(-1))?'(?![\\p{L}\\p{N}])':'')).join('|'),'gu');
  }
  return text.replace(lines.pattern,line=>'\uE000'+keys.get(line)+'\uE001');
}
const retell=(text,from,to=gameLanguage)=>typeof text==='string'?readText(markText(text,from),to):text;

// Street, bridge and stop names of the survey. The common word is translated,
// the proper name is transliterated for the reader's alphabet.
const PLACE_WORDS={
  'улица':['Street','calle','شارع'],'ул.':['Street','calle','شارع'],
  'проспект':['Avenue','avenida','جادة'],'пр.':['Avenue','avenida','جادة'],
  'переулок':['Lane','callejón','زقاق'],'пер.':['Lane','callejón','زقاق'],
  'набережная':['Embankment','malecón','كورنيش'],'наб.':['Embankment','malecón','كورنيش'],
  'площадь':['Square','plaza','ساحة'],'пл.':['Square','plaza','ساحة'],
  'линия':['Line','línea','خط'],'линии':['Lines','líneas','خطوط'],
  'мост':['Bridge','puente','جسر'],'канал':['Canal','canal','قناة'],'канала':['Canal','canal','قناة'],
  'проезд':['Passage','pasaje','ممر'],'шоссе':['Road','carretera','طريق'],'бульвар':['Boulevard','bulevar','بولفار'],
  'сад':['Garden','jardín','حديقة'],'парк':['Park','parque','منتزه'],'сквер':['Garden','jardín','حديقة'],
  'остров':['Island','isla','جزيرة'],'острова':['Island','isla','جزيرة'],'реки':['River','río','نهر'],
  'аллея':['Alley','alameda','ممشى'],'дорога':['Road','camino','طريق'],'тупик':['Close','callejón','زقاق'],
  'дамба':['Causeway','dique','سد'],'пролив':['Strait','estrecho','مضيق'],'канавка':['Canal','canal','قناة'],'спуск':['Slope','bajada','منحدر'],
  'ст. метро':['Metro','metro','مترو'],'метро':['Metro','metro','مترو'],'вокзал':['Station','estación','محطة'],
  'угол':['corner of','esquina de','زاوية'],'уг.':['corner of','esquina de','زاوية'],'и':['and','y','و']
};
const LATIN={а:'a',б:'b',в:'v',г:'g',д:'d',е:'e',ё:'yo',ж:'zh',з:'z',и:'i',й:'y',к:'k',л:'l',м:'m',н:'n',о:'o',п:'p',р:'r',
  с:'s',т:'t',у:'u',ф:'f',х:'kh',ц:'ts',ч:'ch',ш:'sh',щ:'shch',ъ:'',ы:'y',ь:'',э:'e',ю:'yu',я:'ya'};
const ARABIC={а:'ا',б:'ب',в:'ف',г:'غ',д:'د',е:'ي',ё:'يو',ж:'ج',з:'ز',и:'ي',й:'ي',к:'ك',л:'ل',м:'م',н:'ن',о:'و',п:'ب',р:'ر',
  с:'س',т:'ت',у:'و',ф:'ف',х:'خ',ц:'تس',ч:'تش',ш:'ش',щ:'شتش',ъ:'',ы:'ي',ь:'',э:'إي',ю:'يو',я:'يا'};
const placeNames={};
function placeName(name){
  if(gameLanguage==='ru')return name;
  const known=LANGUAGE_TEXTS[gameLanguage][name];
  if(known!==undefined)return known;
  const names=placeNames[gameLanguage]??=new Map();
  if(names.has(name))return names.get(name);
  const column=gameLanguage==='en'?0:gameLanguage==='es'?1:2;
  // Side districts go last, short forms are written out, rivers are named
  // as on the map: «набережная реки Фонтанки» is the bank of «Фонтанка».
  let side='';
  const full=name.replace(/ Васильевского острова$/,' В.О.').replace(/ ([ВП])\.[ОС]\.$/,(_,k)=>{
    side=k==='В'?[', V.O.',', V. O.','، فاسيليفسكي'][column]:[', P.S.',', P. S.','، بتروغراد'][column];return '';
  }).replace(/(^|\s)([БМ])\. (\S+)/g,(_,gap,k,next)=>gap+(k==='Б'?'Больш':'Мал')+
    (/ая$/.test(next)?'ая ':k==='Б'?'ой ':'ый ')+next);
  const bank=/^(?:набережная|наб\.) (?:(канала) (.+)|(\S+) канала|реки (.+))$/i.exec(full);
  const metro=/^Метро (.+)$/.exec(full);
  const phrase=(kind,proper)=>column?kind+' '+proper:proper+' '+kind;
  const settle=text=>{text=(text+side).replace(/\s+/g,' ').trim();names.set(name,text);return text};
  if(metro)return settle(phrase(PLACE_WORDS['метро'][column],placeName(metro[1])));
  if(bank){
    const river=bank[4]?placeName(bank[4].replace(/ки$/,'ка')):
      placeName(bank[1]?'канал '+bank[2]:bank[3].replace(/ого$/,'ый').replace(/а$/,'')+' канал');
    return settle(phrase(PLACE_WORDS['набережная'][column],river));
  }
  const spell=word=>{
    const soft=word.toLowerCase().replace(/(ый|ий)$/,'ы');
    if(column===2){
      const text=[...soft.replace(/ая$/,'ая')].map(c=>ARABIC[c]??c).join('').replace(/^ا?و/,'و');
      return /^[аоуэ]/.test(soft)&&!/^[уо]/.test(soft)?text.replace(/^ا/,'أ'):/^[оу]/.test(soft)?'أ'+text:text;
    }
    const text=[...soft].map((c,i)=>c==='е'&&(!i||/[аеёиоуыэюяъь]/.test(soft[i-1]))?'ye':LATIN[c]??c).join('');
    return /[А-ЯЁ]/.test(word[0])?text[0].toUpperCase()+text.slice(1):text;
  };
  // Every part between commas or full names has at most one common word.
  const parts=full.split(/(, | \/ |\. (?=ст\. метро))/).map((part,i)=>{
    if(i%2)return part.replace('. ',', ');
    const common=[],rest=[];
    for(const word of part.replace(/ст\. ?м(етро|\.)/g,'метро').split(' ')){
      const entry=PLACE_WORDS[word.toLowerCase()];
      if(entry&&word!=='и')common.push(entry[column]);
      else if(entry)rest.push(entry[column]);
      else rest.push(word.replace(/(\d+)-([яй]|ая|ой)(?![а-яё])/g,(_,n)=>
        column?n:n+(/1[123]$/.test(n)?'th':['th','st','nd','rd'][n%10]||'th')).replace(/[а-яё]+/gi,spell));
    }
    const proper=rest.join(' '),kind=common.join(' ');
    return !kind?proper:column||/^(Metro|corner)/.test(kind)?kind+' '+proper:proper+' '+kind;
  });
  return settle(parts.join(''));
}

// Painted signs keep their paint function and are redrawn after a switch.
const paintedSigns=new Set();
function paintSign(texture,paint){
  const sign={texture,paint};
  paintedSigns.add(sign);
  texture.addEventListener?.('dispose',()=>paintedSigns.delete(sign));
}
const signText=text=>typeof text==='function'?text():text;
const languageListeners=[];
const onLanguage=listener=>languageListeners.push(listener);

function pageTexts(from){
  const app=document.getElementById('app'),found=[];
  const walker=document.createTreeWalker(app,NodeFilter.SHOW_TEXT);
  for(let node;node=walker.nextNode();){
    if(!node.data.trim()||node.parentElement.closest('[data-own-text],script,style'))continue;
    const marked=markText(node.data,from);
    if(marked!==node.data)found.push(()=>{node.data=readText(marked)});
  }
  for(const attr of ['title','aria-label','placeholder'])for(const el of app.querySelectorAll('['+attr+']')){
    const marked=markText(el.getAttribute(attr),from);
    found.push(()=>el.setAttribute(attr,readText(marked)));
  }
  const title=markText(document.title,from);
  found.push(()=>{document.title=readText(title)});
  return found;
}
function speakLanguage(code,from=gameLanguage){
  // The page itself is written in Russian.
  const texts=code===from?[]:pageTexts(from);
  gameLanguage=code;
  document.documentElement.lang=code;
  document.documentElement.dir=code==='ar'?'rtl':'ltr';
  texts.forEach(update=>update());
}
// Signs are painted on canvases, so their fonts have to arrive first.
const signFonts=()=>document.fonts?Promise.allSettled([
  '600 72px Cormorant','700 72px Cormorant','italic 500 64px Cormorant','450 19px Literata','550 24px Golos','600 24px Golos'
].map(font=>document.fonts.load(font,translate('Нева течёт по кругу')+' Ёж № 102 · Marel Hotel'))):Promise.resolve();
async function setLanguage(choice,remember=true){
  const from=gameLanguage,code=choice==='auto'?autoLanguage():knownLanguage(choice)||from;
  if(remember){
    languageChoice=choice==='auto'?'auto':code;
    try{gameStorage.set('language',languageChoice)}catch{}
    if(linkLanguage)try{history.replaceState(null,'',choice==='auto'?location.pathname+location.search:'#'+code)}catch{}
  }
  if(code!==from)speakLanguage(code,from);
  drawLanguageMenus();
  if(code===from)return;
  languageListeners.forEach(listener=>listener(from));
  await signFonts();
  if(gameLanguage!==code)return;
  for(const {texture,paint} of paintedSigns){paint();texture.needsUpdate=true}
}
const languageButtons=()=>['auto',...Object.keys(LANGUAGES)].map(code=>
  '<button type="button" class="btn '+(languageChoice===code?'gold':'')+'" data-language="'+code+'"'+
  (code==='auto'?'>'+translate('Авто'):' lang="'+code+'">'+LANGUAGES[code])+'</button>').join('');
function drawLanguageMenus(){
  document.getElementById('language').textContent=LANGUAGES[gameLanguage];
  document.querySelectorAll('.languages').forEach(menu=>{menu.innerHTML=languageButtons()});
}
function initLanguage(){
  speakLanguage(gameLanguage,'ru');
  const button=document.getElementById('language'),menu=document.getElementById('languageMenu');
  const open=on=>{menu.hidden=!on;button.setAttribute('aria-expanded',on)};
  button.onclick=()=>open(menu.hidden);
  document.addEventListener('click',e=>{
    const choice=e.target.closest?.('[data-language]')?.dataset.language;
    if(choice){open(false);setLanguage(choice)}
    else if(!button.contains(e.target))open(false);
  });
  drawLanguageMenus();
}
if(typeof document.getElementById==='function')initLanguage();
