import {scan} from '../functions/api/gallery.js';
export default async function handler(req,res) {
 if(req.method!=='GET')return res.status(405).end();
 if(process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) {
  try{
   const data=await scan(process.env);
   res.setHeader('Cache-Control','public, s-maxage=600, stale-while-revalidate=60');
   return res.status(200).json(data);
  }catch{}
 }
 return res.status(503).end();
}
