// The only place that knows where the game runs. IU Arena provides
// globalThis.IUArena, GitHub Pages and the offline file use localStorage.
// Without either (a sandboxed preview) progress lasts until the page closes.
const recordingDemo=globalThis.IUArenaRecording===true;
const gameStorage=(()=>{
  const iu=recordingDemo?null:globalThis.IUArena;
  const names=iu?.storage?
    {progress:'progress.v1',settings:'settings.v1',language:'language.v1'}:
    {progress:'petlya3d-save-v3',settings:'petlya3d-settings',language:'neva-language'};
  const memory=new Map();
  let store=null;
  if(iu?.storage)store=iu.storage;
  else if(!recordingDemo)try{localStorage.getItem(names.progress);store=localStorage}catch{}
  let confirm=[];
  iu?.on?.('saved',()=>{const waiting=confirm;confirm=[];waiting.forEach(done=>done())});
  return {
    get:name=>(store?store.getItem(names[name]):memory.get(names[name]))??null,
    set(name,value){if(store)store.setItem(names[name],value);else memory.set(names[name],value)},
    // Resolves when IU confirms the last write. Other storage is immediate.
    settled:()=>iu?.storage&&iu.on?new Promise(done=>{confirm.push(done);setTimeout(done,2500)}):Promise.resolve()
  };
})();
// The demo has its own clock and a fixed seed, so every recording is the same.
const demoClock={ms:0,seed:1824};
const gameClock=()=>recordingDemo?demoClock.ms:performance.now();
if(recordingDemo)Math.random=()=>{
  let n=demoClock.seed=demoClock.seed+0x6d2b79f5|0;
  n=Math.imul(n^n>>>15,n|1);
  n^=n+Math.imul(n^n>>>7,n|61);
  return ((n^n>>>14)>>>0)/4294967296;
};
