// Build the offline 3D game directly from the same entry point as the web version.
const fs = require('node:fs');
const path = require('node:path');
const { Script } = require('node:vm');

const root = path.resolve(__dirname, '..');
const read = (file, encoding = 'utf8') => fs.readFileSync(path.join(root, file), encoding);
const output = path.resolve(process.argv[2] || path.join(root, 'dist'), 'Petlya.html');
const license = file => '/*\n' + read('vendor/' + file + '-LICENSE') + '\n*/\n';
const css = (read('type.css') + read('city.css')).replace(/vendor\/[\w-]+\.woff2/g,
  file => 'data:font/woff2;base64,' + read(file, 'base64'));
const html = read('index.html')
  .replace('<script id="city-plan" type="application/json"></script>', () =>
    '<script id="city-plan" type="application/json">' + read('2d/bld.json').replace(/</g, '\\u003c') + '</script>')
  .replace(/<link rel="stylesheet" href="type\.css(?:\?v=[\w.-]+)?">/, '')
  .replace(/<link rel="stylesheet" href="city\.css(?:\?v=[\w.-]+)?">/, () =>
    '<style>' + css + license('cormorant') + license('literata') + license('golos-text') + '</style>')
  .replace(/<script src="((?:vendor\/)?[\w.-]+\.js)(?:\?v=[\w.-]+)?"><\/script>/g, (_, file) => {
    const source = (file === 'vendor/three.min.js' ? license('THREE') : '') + read(file);
    return '<script>\n' + source.replace(/<\/script/gi, '<\\/script') + '\n</script>';
  });

if (/<script\b[^>]*\bsrc=|<link\b[^>]*stylesheet|vendor\/[\w-]+\.woff2|data:image\//i.test(html)) {
  throw new Error('Unexpected external dependency or embedded image');
}
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)];
for (const [, source] of scripts) new Script(source);
// Keep the materials, the platform scene and the game in dependency order.
let previous = -1;
for (const entry of ['function metroRocks(', 'function buildPlatform(', 'function metroMenu(']) {
  const index = scripts.findIndex(([, source]) => source.includes(entry));
  if (index <= previous) throw new Error('Missing or out-of-order script: ' + entry);
  previous = index;
}
fs.mkdirSync(path.dirname(output), { recursive: true });
fs.writeFileSync(output, html);
if(process.argv.includes('--views')){
  fs.writeFileSync(path.join(path.dirname(output),'Petlya-Views.html'),
    html.replace("if(location.hash==='#views')openViews();","openViews();"));
}
console.log(output, Buffer.byteLength(html), 'bytes');
