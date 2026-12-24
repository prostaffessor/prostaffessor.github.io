import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

// Change the URL when the mark changes, including for browsers with a separate favicon cache.
export const mark = readFileSync('public/mark.svg');
export const key = createHash('sha256').update(mark).digest('hex').slice(0,12);
export const icons = {
  svg: '/favicon-' + key + '.svg',
  png: '/favicon-' + key + '-32.png',
  touch: '/apple-touch-icon-' + key + '.png'
};
