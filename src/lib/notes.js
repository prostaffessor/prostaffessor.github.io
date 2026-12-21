import {parse} from 'yaml';
import {getImage} from 'astro:assets';
const documents=import.meta.glob('../journal/*.md',{eager:true,query:'?raw',import:'default'});
const photos=import.meta.glob('../journal/*.{webp,jpg,jpeg,png}',{eager:true,import:'default'});

export async function entries(){
  const items=await Promise.all(Object.entries(documents).map(async ([file,text])=>{
    const parts=text.trim().replace(/\r/g,'').split(/^---\s*$/m);
    const {date,photo,caption={}}=parse(parts[1]);
    const src=photos['../journal/'+photo];
    if(!src||!/^\d{4}-\d\d-\d\d$/.test(date))throw Error('Check photo and date in '+file);
    const [ko,en]=parts.slice(2).join('---').split(/^<!-- en -->$/m).map(s=>s.trim());
    const sizes=await Promise.all([...new Set([640,1280,2400].map(w=>Math.min(w,src.width)))].map(width=>
      getImage({src,width,format:'webp',quality:85})));
    const last=sizes.at(-1);
    return {date,caption,ko,en,source:last.src,small:sizes[0].src,srcset:sizes.map(s=>s.src+' '+s.attributes.width+'w').join(', '),width:last.attributes.width,height:last.attributes.height};
  }));
  return items.sort((a,b)=>b.date.localeCompare(a.date));
}
