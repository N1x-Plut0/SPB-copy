// Files, size, forbidden calls, models, plan and dictionaries. No browser needed.
//   node tests/release.cjs
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const crypto=require('node:crypto'),vm=require('node:vm');
const root=path.join(__dirname,'..'),read=f=>fs.readFileSync(path.join(root,f),'utf8');
const LIMIT=16*1024*1024;

const page=read('index.html'),listed=new Set(['index.html']);
for(const [,file] of page.matchAll(/<(?:script|link)\b[^>]*?\b(?:src|href)="([^"]+)"/g))listed.add(file);
for(const file of [...listed])if(file.endsWith('.css'))
  for(const [,font] of read(file).matchAll(/url\('?([^')]+)'?\)/g))if(!font.startsWith('data:'))listed.add(font);
let plain=0,embedded=0;
for(const file of listed){
  assert.match(file,/^[A-Za-z0-9_./-]+$/,'File name: '+file);
  // The exact letter case matters on GitHub even when the local disk ignores it.
  assert.ok(fs.readdirSync(path.join(root,path.dirname(file))).includes(path.basename(file)),'Missing '+file);
  const size=fs.statSync(path.join(root,file)).size;
  plain+=size;embedded+=file.endsWith('.woff2')?Math.ceil(size/3)*4:size;
}
const built=fs.statSync(path.join(root,'dist/Petlya.html')).size;
assert.ok(listed.size<=96,listed.size+' files');
for(const size of [plain,embedded,built])assert.ok(size<=LIMIT,size+' bytes');
console.log(listed.size+' files,',plain,'bytes, embedded',embedded,'bytes, one-file build',built,'bytes');

assert.match(page,/^<!DOCTYPE html>/i);
assert.match(page,/<meta charset="utf-8">/i);
for(const language of ['ru','en','ar']){
  const title=page.match(new RegExp('<meta name="iu:title:'+language+'" content="([^"]+)"'))?.[1];
  assert.ok(title&&title.length>=2&&title.length<=54,'iu:title:'+language);
}
assert.match(page,/data-iu-start/);
const code=[...listed].filter(f=>f==='index.html'||f.endsWith('.js')&&!f.startsWith('vendor/')).map(f=>[f,read(f)]);
for(const [file,text] of code)for(const banned of [/\bfetch\s*\(/,/\bXMLHttpRequest\b/,/\bWebSocket\b/,/\bEventSource\b/,/\bsendBeacon\b/,
  /\bnew Function\b/,/\beval\s*\(/,/\bimport\s*\(/,/\bnew (?:Shared)?Worker\b/,/serviceWorker/,/<iframe/i,/<form\b/i,/type="module"/,/<script[^>]*\basync\b/,
  /\bwindow\.open\s*\(/,/\blocation\.(?:href|assign|replace)\s*[=(]/])
  assert.doesNotMatch(text,banned,file);

const sums=JSON.parse(read('tests/models.sha256.json'));
const get=(file,name)=>vm.runInNewContext(read(file)+';'+name);
const cast={...get('cast.js','CITY_CAST'),varya:get('varya.js','VARYA_PARTS')};
const actorParts=vm.runInNewContext(read('models.js')+';actorParts',{atob});
assert.deepEqual(Object.keys(cast).sort(),Object.keys(sums).sort());
for(const id in sums){
  const hash=crypto.createHash('sha256');
  for(const [key,part] of Object.entries(actorParts(cast[id]))){
    hash.update(JSON.stringify([key,part[0],part[1]]));
    for(let i=2;i<5;i++)hash.update(Buffer.from(part[i]||''));
  }
  assert.equal(hash.digest('hex'),sums[id],'Model '+id);
}
console.log(Object.keys(sums).length,'models equal the originals bit by bit');
assert.equal(read('plan.js'),require('../tools/pack-plan.cjs')(),'Run node tools/pack-plan.cjs');

const NAMES={en:'ENGLISH_TEXT',es:'SPANISH_TEXT',ar:'ARABIC_TEXT'};
const texts=Object.fromEntries(Object.entries(NAMES).map(([l,name])=>[l,get('texts-'+l+'.js',name)]));
const used=new Set();
for(const [file,text] of code)if(!file.startsWith('texts-'))
  for(const [,quote,line] of text.matchAll(/\bloc\((['"`])((?:\\.|(?!\1)[^\\])*)\1\)/g))
    used.add(vm.runInNewContext(quote+line+quote).trim());
const tags=line=>(line.match(/<[^>]*>/g)||[]).join('');
for(const [language,dictionary] of Object.entries(texts)){
  const missing=[...used].filter(key=>/[а-яё]/i.test(key)&&!dictionary[key]);
  assert.deepEqual(missing,[],language+' has no text');
  for(const [key,line] of Object.entries(dictionary)){
    assert.ok(line.trim(),language+': '+key);
    assert.equal(tags(line),tags(key),language+' tags: '+key);
    assert.doesNotMatch(line,/[а-яё]/i,language+': '+key);
  }
}
const general=Object.keys(texts.en).filter(key=>key in texts.es);
for(const key of general)assert.ok(texts.ar[key],'ar: '+key);
console.log(used.size,'lines in Russian, English, Spanish and Arabic');
console.log('Release checks passed');
