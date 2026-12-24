import sharp from 'sharp';
import {mark} from '../lib/icons.js';

const png = size => sharp(mark).resize(size, size).png().toBuffer();
// ICO directory entries point at complete PNG images. No extra image dependency is needed.
async function ico() {
  const sizes = [16,32,48];
  const frames = await Promise.all(sizes.map(png));
  const header = Buffer.alloc(6 + 16 * frames.length);
  header.writeUInt16LE(1,2);
  header.writeUInt16LE(frames.length,4);
  let offset = header.length;
  frames.forEach((frame,i) => {
    const pos = 6 + i * 16;
    header[pos] = header[pos+1] = sizes[i];
    header.writeUInt16LE(1,pos+4);
    header.writeUInt16LE(32,pos+6);
    header.writeUInt32LE(frame.length,pos+8);
    header.writeUInt32LE(offset,pos+12);
    offset += frame.length;
  });
  return Buffer.concat([header,...frames]);
}

export async function GET() {
  return new Response(await ico(),{headers:{'Content-Type':'image/x-icon'}});
}
