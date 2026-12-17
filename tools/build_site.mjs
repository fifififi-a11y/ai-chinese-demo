import {readdirSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import path from 'node:path';
const input=path.resolve(process.argv[2]||'.'), output=path.resolve('dist/server');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8',
  '.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp'};
const assets={};
for(const entry of readdirSync(input,{withFileTypes:true})) {
  const ext=path.extname(entry.name).toLowerCase();
  if(!entry.isFile()||!types[ext]) continue;
  assets['/'+entry.name]={type:types[ext],data:readFileSync(path.join(input,entry.name)).toString('base64')};
}
if(!assets['/index.html']) throw Error('缺少课堂首页');
const worker=readFileSync('server/site-worker.js','utf8');
mkdirSync(output,{recursive:true});
writeFileSync(path.join(output,'index.js'),'const ASSETS='+JSON.stringify(assets)+';\n'+worker);
