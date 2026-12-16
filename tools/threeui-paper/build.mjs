import { build } from 'esbuild';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '../..');
const out = path.join(root, 'js/threeui-paper');
const source = path.join(root, 'src/shaders/3d-paper');
await mkdir(path.join(out, 'raw'), { recursive: true });
for (const name of ['3d-paper','3d-paper-site-of-the-year','3d-paper-japanese','3d-paper-certificate']) {
  const url = '../../../src/shaders/3d-paper/sources/' + (name==='3d-paper'?'3d-paper-krish':name) + '.html';
  const file = name==='3d-paper'?'3d-paper-profile':name;
  await writeFile(path.join(out, 'raw', file + '.mjs'),
    'const response = await fetch(new URL(' + JSON.stringify(url) + ', import.meta.url));\n' +
    'if (!response.ok) throw new Error("ThreeUI source could not be loaded");\n' +
    'export default await response.text();\n');
}
await build({
  absWorkingDir: root,
  entryPoints: [path.join(here,'Scene.tsx')],
  outfile: path.join(out,'paper-profile.mjs'),
  bundle: true, format: 'esm', target: ['es2022','safari15.4'], minify: true,
  jsx: 'automatic', legalComments:'inline', nodePaths:[path.join(here,'node_modules')],
  plugins: [{name:'registered-threeui-source',setup(b){
    b.onResolve({filter:/^@designcodeio\/threeui$/},()=>({path:path.join(source,'ThreeDPaper.tsx')}));
    // The static app includes the exact original stylesheet by link, so its relative paths are preserved.
    b.onResolve({filter:/^@designcodeio\/threeui\/style\.css$/},()=>({path:'threeui-style',namespace:'style-link'}));
    b.onLoad({filter:/.*/,namespace:'style-link'},()=>({contents:'',loader:'js'}));
    b.onResolve({filter:/\.html\?raw$/},args=>({path:'./raw/'+(path.basename(args.path,'.html?raw')==='3d-paper'?'3d-paper-profile':path.basename(args.path,'.html?raw'))+'.mjs',external:true}));
  }}]
});

