import {readFile, readdir, access} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {parse} from 'yaml';
import sharp from 'sharp';

const text=file=>readFile(file,'utf8');
const files=await readdir('dist',{recursive:true});
const origin='https://prostaffessor.github.io';
const image=await sharp('dist/csl-cover-v3.jpg').metadata();
assert.equal(image.width,1200);
assert.equal(image.height,630);
for(const file of ['stage','magnetic','minimum','fourier','breaker','arcade','miniatures']){
  await access('dist/play/'+file+'.js');
}
const papers=parse(await text('src/data/publications.yaml'));
const count=Object.values(papers).flat().length;
const lab=parse(await text('src/data/lab.yaml'));
for(const lang of ['en','ko']){
  const html=await text('dist/'+(lang==='ko'?'ko/':'')+'index.html');
  assert(html.includes('data-mode="magnetic"')&&html.includes('/play/stage.js'));
  assert.equal((html.match(/data-index="/g)||[]).length,4);
  assert.equal((html.match(/class="preview-game"/g)||[]).length,3);
  const hero=html.split('class="focus"')[1].split('</ul>')[0];
  assert( hero.includes(lab.focus) );
  const rendered=[...hero.matchAll(/<li>(.*?)<\/li>/g)].map(m=>m[1].replaceAll('&amp;','&'));
  assert.deepEqual(rendered,lab.keywords.map(k=>k[lang]),'Keyword order in '+lang);
}
const sitemap=await text('dist/sitemap.xml');
assert(!sitemap.includes('/notes/'));
const keys=(await readdir('src/journal')).filter(f=>f.endsWith('.md'));
const gallery=await text('dist/notes/index.html');
const photos=Array.from(gallery.matchAll(/data-src="([^"]+)"/g),m=>m[1]);
assert.equal(photos.length,keys.length);
for(const img of photos){
  const info=await sharp('dist'+img).metadata();
  assert(!info.exif,'EXIF metadata in '+img);
}
const allPhotos=[...gallery.matchAll(/\/_astro\/[^\s"']+\.webp/g)].map(m=>m[0]);
let n=0;
for(const file of files.filter(f=>f.endsWith('index.html'))){
  const html=await text('dist/'+file), url=origin+'/'+file.slice(0,-10);
  assert(html.includes('property="og:image" content="'+origin+'/csl-cover-v3.jpg"'),file);
  assert(html.includes('name="twitter:image" content="'+origin+'/csl-cover-v3.jpg"'),file);
  if(file==='notes/index.html')assert(html.includes('noindex, nofollow, noimageindex'));
  else {
    assert(sitemap.includes('<loc>'+url+'</loc>'),file);
    assert(!allPhotos.some(s=>html.includes(s))&&!html.includes('/assets/photos/'),file);
    assert(html.includes('lang="'+(file.startsWith('ko/')?'ko':'en')+'"'));
    if(file.endsWith('publications/index.html'))assert.equal((html.match(/class="paper"/g)||[]).length,count);
    if(file.endsWith('positions/index.html'))assert(!html.includes('**'),'Check Markdown emphasis');
    n++;
  }
  for(const [,path] of html.matchAll(/(?:src|href|data-src)="(\/[^"#?]*)/g)){
    await access('dist'+path+(path.endsWith('/')?'index.html':''));
  }
}
console.log('Verified '+n+' lab pages, '+count+' publication records, '+photos.length+' journal entries and the 1200×630 share image.');
