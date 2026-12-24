import {key, mark} from '../lib/icons.js';

export function getStaticPaths() {
  return [{params:{key}}];
}

export function GET() {
  return new Response(mark,{headers:{'Content-Type':'image/svg+xml'}});
}
