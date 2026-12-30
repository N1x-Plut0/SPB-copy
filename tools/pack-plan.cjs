// The street survey 2d/bld.json as a plain script, so that the 3D game starts
// from local scripts only. Run after every change of 2d/bld.json.
const fs=require('node:fs'),path=require('node:path');
const root=path.join(__dirname,'..');
function packPlan(){
  const text=JSON.stringify(JSON.parse(fs.readFileSync(path.join(root,'2d/bld.json'),'utf8')));
  return '// Generated from 2d/bld.json by tools/pack-plan.cjs. Map data © OpenStreetMap contributors, ODbL.\n'+
    "const CITY_PLAN=JSON.parse('"+text.replace(/[\\']/g,'\\$&').replace(/\u2028|\u2029/g,' ')+"');\n";
}
if(require.main===module)fs.writeFileSync(path.join(root,'plan.js'),packPlan());
module.exports=packPlan;
