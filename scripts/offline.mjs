import {readFile,writeFile,cp,readdir} from 'node:fs/promises';
import {relative,dirname,join} from 'node:path';
const out=process.argv[2]||'preview';
await cp('dist',out,{recursive:true});
for(const name of await readdir(out,{recursive:true})){
  if(!/\.(html|css)$/.test(name))continue;
  const file=join(out,name);
  const rewrite=(m,start,path)=>start+(relative(dirname(file),join(out,path))||'.')+(path.endsWith('/')?'/index.html':'');
  const data=(await readFile(file,'utf8')).replace(/((?:href|src|poster|data-ko)="|url\(["']?)(\/(?!\/)[^"'\s?#)]*)/g,rewrite)
    .replace(/srcset="([^"]+)"/g,(_,v)=>'srcset="'+v.replace(/(^|, )(\/[^ ]+)/g,rewrite)+'"');
  await writeFile(file,data);
}
