const names = {'':'Gallery','albums/advent':'The Advent','albums/ayriliq':'Ayriliq','albums/gilgamesh':'Gilgamesh','albums/torgheh-2026-oct':'Torgheh · October 2026',arian:'Arian Fallah',arman:'Arman Fallah',armin:'Armin Fallah'};
export function imageUrl(src,width) {
  const url=new URL(src);
  if(url.protocol!=='https:'||!url.pathname.includes('/image/upload/')) throw Error('Invalid delivery URL');
  url.pathname=url.pathname.replace('/image/upload/','/image/upload/c_limit,w_'+width+',f_auto,q_auto/');
  return url.href;
}
export function allowed(path){
  return typeof path==='string' && /^gallery(?:\/[^/]+)*$/.test(path) &&
    !path.split('/').some(x=>/^[_.]/.test(x));
}
export function groupInfo(path){
  const slug=path.slice(8);
  return {path,slug,title:Object.hasOwn(names,slug)?names[slug]:slug.split('/').pop().replace(/[-_]+/g,' ').replace(/^./u,c=>c.toUpperCase())};
}
export function collect(byFolder){
  const groups=[];
  for(const path of [...byFolder.keys()].filter(allowed).sort()){
    const photos=byFolder.get(path)
      .filter(x=>!x.access_control?.length && x.access_mode!=='authenticated' && x.status!=='deleted' && x.resource_type==='image' && x.type==='upload' && x.width>0 && x.height>0 && /^(jpg|jpeg|webp|avif|png|heic|heif|gif|tif|tiff)$/i.test(x.format))
      .sort((a,b)=>(a.display_name||a.public_id).localeCompare(b.display_name||b.public_id,'en',{numeric:true})||a.public_id.localeCompare(b.public_id))
      .map(x=>{imageUrl(x.secure_url,640);return {src:x.secure_url,w:x.width,h:x.height}});
    if(photos.length)groups.push({...groupInfo(path),photos});
  }
  return groups;
}
export async function discover(request){
  async function list(method,path,field){
    const seen=new Set(),rows=[];
    let cursor;
    do{
      const page=await request(method,path,cursor);
      if(!Array.isArray(page[field])) throw Error('Unexpected response for '+path);
      rows.push(...page[field]);
      cursor=page.next_cursor;
      if(cursor && seen.has(cursor))throw Error('Repeated cursor');
      seen.add(cursor);
    }while(cursor);
    return rows;
  }
  const folders=new Map();
  const queue=new Set(['gallery']);
  for(const path of queue){
    folders.set(path,await list('resources_by_asset_folder',path,'resources'));
    for(const f of await list('subfolders',path,'folders')){
      if(allowed(f.path)&&f.path.startsWith(path+'/'))queue.add(f.path);
    }
  }
  const groups=collect(folders);
  if(!groups.length)throw Error('No public photos found. Prior snapshot kept.');
  return groups;
}
