import test from 'node:test';
import assert from 'node:assert/strict';
import {discover,imageUrl} from '../src/lib/gallery.mjs';
const photo={resource_type:'image',type:'upload',public_id:'unexpected',format:'jpg',width:3200,height:2100,secure_url:'https://res.cloudinary.com/demo/image/upload/v1/sample.jpg'};
test('new albums, nested public IDs, pagination, filtering, stable order',async()=>{
 const rows=await discover(async(m,p,c)=>m==='subfolders'?
  {folders:[{path:'gallery/albums/new-album'}]}:c?{resources:[{...photo,display_name:'2',width:900}]}:
  {resources:[{...photo,display_name:'10'},{...photo,type:'authenticated'},{...photo,resource_type:'video'}],next_cursor:'page2'});
 assert.equal(rows.length,2);assert.equal(rows[1].title,'New album');
 assert.deepEqual(rows[0].photos.map(x=>x.w),[900,3200]);
 assert.equal(imageUrl(photo.secure_url,480),'https://res.cloudinary.com/demo/image/upload/c_limit,w_480,f_auto,q_auto/v1/sample.jpg');
});
test('reject empty results',async()=>assert.rejects(discover(async()=>({folders:[],resources:[]})),/No public/));
import {scan,onRequestGet} from '../functions/api/gallery.js';
const env={CLOUDINARY_API_KEY:'fake',CLOUDINARY_API_SECRET:'testonly'};
test('live search filters folders and follows cursors',async()=>{
 const rows=await scan(env,async(url,opts)=>{
  assert.ok(opts.headers.Authorization.startsWith('Basic '));
  const asset={...photo,asset_folder:'gallery/albums/new-gig'};
  return Response.json(url.searchParams.has('next_cursor')?
    {resources:[{...photo,asset_folder:'gallery/arian'}]}:
    {resources:[asset,{...asset,access_control:[{}]},{...asset,asset_folder:'gallery/_private'}],next_cursor:'abc'});
 });
 assert.equal(rows[0].title,'New gig');
 assert.equal(rows.flatMap(x=>x.photos).length,2);
 assert.ok(!JSON.stringify(rows).includes('testonly'));
});
test('successful empty search stays empty', async()=>{
 const rows=await scan(env,async()=>Response.json({resources:[]}));
 assert.equal(rows.flatMap(x=>x.photos).length,0);
});
test('missing credentials fail closed',async()=>{
 const result=await onRequestGet({env:{},request:new Request('https://example.org/api/gallery')});
 assert.equal(result.status,503);
});
