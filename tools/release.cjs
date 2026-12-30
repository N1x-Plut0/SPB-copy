// One command before every push. Pages and IU Arena start from the same index.html.
//   node tools/release.cjs          files, build, game logic in four languages
//   node tools/release.cjs --full   and the browser tests (needs Playwright, about 40 minutes without a video card)
const {spawnSync}=require('node:child_process'),path=require('node:path');
const root=path.join(__dirname,'..');
const steps=[['tools/pack-plan.cjs'],['tools/build.cjs'],['tests/release.cjs'],['tools/check-lines.cjs'],
  ['tools/check-motion.cjs','dist/Petlya.html'],
  ...['en','es','ar'].map(language=>['tools/check-motion.cjs','dist/Petlya.html','--'+language])];
if(process.argv.includes('--full'))steps.push(['tests/arena.cjs'],['tests/demo.cjs']);
for(const step of steps){
  console.log('\n> node '+step.join(' '));
  const {status}=spawnSync(process.execPath,step,{cwd:root,stdio:'inherit'});
  if(status!==0){console.error('\nStopped at: node '+step.join(' ')+'. Do not push.');process.exit(status||1)}
}
console.log('\nReady to push');
