import spawn from "cross-spawn";
import {writeFile,rename} from 'node:fs/promises';
import {discover} from '../src/lib/gallery.mjs';
function run(cmd,args,options) {
 const result=spawn.sync(cmd,args,{...options,encoding:'utf8'});
 if(result.error) throw result.error;
 if(result.status!==0) throw Error(result.stderr || 'Cloudinary CLI request failed');
 return result;
}
try {
 const gallery=await discover(async(method,path,cursor)=>{
   console.log('Reading',path,cursor?'(next page)':'');
   const args=['admin',method,path];
   if(cursor) args.push('-o','next_cursor',cursor);
   const {stdout}=await run('cld',args,{maxBuffer:16*1024*1024,timeout:90000});
   const start=stdout.indexOf('{'), end=stdout.lastIndexOf('}');
   if(start<0 || end<start) throw Error('Expected JSON from cld. Check cld --version and cld login.');
   return JSON.parse(stdout.slice(start,end+1));
 });
 const file='src/gallery.json';
 await writeFile(file+'.tmp',JSON.stringify(gallery,null,2)+'\n');
 await rename(file+'.tmp',file);
 console.table(gallery.map(g=>({folder:g.path,photos:g.photos.length})));
 console.log('Local index updated. No remote changes made.');
} catch(e) {
 console.error('Index unchanged.', e.code==='ENOENT'?'Ensure cld.exe is on PATH in this terminal.':e.message);
 process.exitCode=1;
}
