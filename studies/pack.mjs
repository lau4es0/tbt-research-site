import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
const read=path=>readFileSync(new URL(path,import.meta.url));
const folder=process.argv.includes('--folder'),review=process.argv.includes('--review');
let html=read(review?'review.html':folder?'folder.html':'endothelial.html').toString();
if(folder)html=html
  .replace('/* VIEWER STYLE */',()=>read('viewer.css').toString())
  .replace('<!-- VIEWER -->',()=>read('viewer.html').toString())
  .replace('/* ANALYSIS */',()=>['tiff.js','folder.js','strips.js','checks.js','viewer.js'].map(f=>read(f).toString()).join('\n'));
if(review)html=html
  .replace('/* BASE */',()=>read('folder.html').toString().split('/* FONTS */')[1].split('/* VIEWER STYLE */')[0])
  .replace('/* REVIEW */',()=>['tiff.js','strips.js','zip.js','review.js'].map(f=>read(f).toString()).join('\n'));
const fonts=read('../prototype/src/styles/main.css').toString().split(':root {')[0].replace(/\/fonts\/([\w-]+\.woff2)/g,(_,name)=>'data:font/woff2;base64,'+read('../prototype/public/fonts/'+name).toString('base64'));
const license=['albert-sans','newsreader'].map(s=>read('../prototype/public/fonts/'+s+'-OFL.txt').toString()).join('\n');
const JS=html.match(/<script>([\s\S]*?)<\/script>/)[1];
html=html.replace('__HASH__',createHash('sha256').update(JS).digest('base64')).replace('/* FONTS */',fonts)+'\n<!--\n'+license+'\n-->';
const target=process.argv.slice(2).find(s=>!s.startsWith('--'));
writeFileSync(target||fileURLToPath(new URL(review?'./Inceleme.html':folder?'./Klasor.html':'./Konfokal.html',import.meta.url)),html);
