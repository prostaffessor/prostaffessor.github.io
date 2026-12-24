import sharp from 'sharp';
import {icons, mark} from '../lib/icons.js';

export function getStaticPaths() {
  return [icons.png, icons.touch, '/apple-touch-icon.png'].map(url => ({
    params:{icon:url.slice(1,-4)}, props:{touch:url !== icons.png}
  }));
}

export async function GET({props:{touch}}) {
  const size = touch ? 180 : 32;
  const image = sharp(mark).resize(size,size);
  if(touch) image.flatten({background:'#09182c'});
  return new Response(await image.png().toBuffer(),{headers:{'Content-Type':'image/png'}});
}
