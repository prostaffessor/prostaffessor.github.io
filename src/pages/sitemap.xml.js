import { labels, langs, link } from '../lib/data';
export function GET({site}) {
  const paths=langs.flatMap(lang=>Object.keys(labels).map(key=>link(lang,key)));
  const entries=paths.map(path=>'<url><loc>'+new URL(path,site)+'</loc></url>').join('');
  return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+entries+'</urlset>', {headers:{'Content-Type':'application/xml'}});
}
