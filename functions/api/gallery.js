import {collect,allowed} from '../../src/lib/gallery.mjs';
const cloud='x9zyey5z';
export async function scan(env,send=fetch) {
  const auth='Basic '+btoa(env.CLOUDINARY_API_KEY+':'+env.CLOUDINARY_API_SECRET);
  const byFolder=new Map(), seen=new Set();
  let cursor;
  do {
    const url=new URL('https://api.cloudinary.com/v1_1/'+cloud+'/resources/search');
    url.searchParams.set('expression','resource_type:image AND type:upload AND (asset_folder=gallery OR asset_folder:gallery/*)');
    url.searchParams.set('max_results','500');
    if(cursor) url.searchParams.set('next_cursor',cursor);
    const res=await send(url,{headers:{Authorization:auth},redirect:'error',signal:AbortSignal.timeout(9000)});
    if(!res.ok) throw Error('Cloudinary returned '+res.status);
    const page=await res.json();
    if(!Array.isArray(page.resources)) throw Error('Malformed result');
    for(const x of page.resources) {
      const path=x.asset_folder;
      if(!allowed(path)) continue;
      if(!byFolder.has(path)) byFolder.set(path,[]);
      byFolder.get(path).push(x);
    }
    cursor=page.next_cursor;
    if(cursor && (seen.has(cursor)||seen.size>=30)) throw Error('Unexpected cursor');
    seen.add(cursor);
  }while(cursor);
  return collect(byFolder);
}
export async function onRequestGet({env,request,waitUntil}) {
  const cache=globalThis.caches?.default;
  const key=new Request(new URL('/api/gallery',request.url).href);
  const hit=await cache?.match(key);
  if(hit) return hit;
  if(!env.CLOUDINARY_API_KEY||!env.CLOUDINARY_API_SECRET) return new Response('Gallery unconfigured',{status:503});
  try {
    const rows=await scan(env);
    const r=Response.json(rows,{headers:{'Cache-Control':'public, max-age=600'}});
    if(cache) waitUntil(cache.put(key,r.clone()));
    return r;
  }catch{
    return new Response('Gallery temporarily unavailable',{status:503,headers:{'Cache-Control':'no-store'}});
  }
}
