import Swup from 'swup';
import PhotoSwipeLightbox from 'photoswipe/lightbox';
import {imageUrl} from './lib/gallery.mjs';
import snapshot from './gallery.json';
import copy from './copy.json';

const swup=new Swup({animationSelector:false});
const dock=document.querySelector('aside')!, frame=dock.querySelector('iframe')!;
const resume=document.querySelector<HTMLButtonElement>('#resume')!;
let viewer:PhotoSwipeLightbox|undefined;
function menu(open:boolean){
 document.querySelector('#toggle')?.setAttribute('aria-expanded',String(open));
 document.querySelector('header')?.classList.toggle('open',open);
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
document.addEventListener('click',e=>{
 const el=(e.target as HTMLElement).closest('button,a') as HTMLElement;
 if(!el)return;
 if(el.id==='toggle')return menu(el.getAttribute('aria-expanded')!=='true');
 menu(false);
 const {track,post}=el.dataset;
 if(track||el===resume){
  if(track&&track!==frame.dataset.current){
   frame.dataset.current=track;
   frame.src='https://open.spotify.com/embed/track/'+track+'?theme=0';
   dock.querySelector('a')!.href='https://open.spotify.com/track/'+track;
  }
  dock.hidden=false;resume.hidden=true;
 }
 if(el.id==='hide'||el.id==='stop'){
  dock.hidden=true;resume.hidden=el.id==='stop';
  if(resume.hidden){frame.removeAttribute('src');delete frame.dataset.current}
 }
 if(post){
  const embed=document.createElement('iframe');
  embed.title='Instagram · Akam Trio';embed.src=post;embed.allowFullscreen=true;
  el.replaceWith(embed);
 }
});
function observeEntrances(){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const targets=document.querySelectorAll<HTMLElement>('.label,.split .art,.portrait-card,.photos a,.live .art,.story-image');
 const observer=new IntersectionObserver(entries=>{
  for(const entry of entries){
   if(entry.isIntersecting){
    entry.target.classList.add('in-view');
    observer.unobserve(entry.target);
   }
  }
 },{threshold:.12});
 targets.forEach(target=>observer.observe(target));
}
async function init(){
 const lang=document.getElementById('swup')!.dataset.lang!;
 const fa=lang==='fa';
 document.documentElement.lang=lang;document.documentElement.dir=fa?'rtl':'ltr';
 const langLink=document.querySelector<HTMLAnchorElement>('.lang')!;
 if(location.hash)langLink.hash=location.hash;
 const root=document.getElementById('gallery');
 if(!root)return;
 const {person,preview}=root.dataset;
 let groups:typeof snapshot;
 try{
  const r=await fetch('/api/gallery',{signal:AbortSignal.timeout(10000)});
  if(!r.ok)throw Error();
  groups=await r.json();if(!Array.isArray(groups))throw Error();
  root.dataset.source='cloudinary';
 }catch{groups=snapshot;root.dataset.source='snapshot'}
 if(!root.isConnected)return;
 groups=groups.filter(g=>g.photos.length&&(!person||g.path==='gallery/'+person));
 if(!groups.length){root.textContent=fa?'هنوز عکسی منتشر نشده است.':'No photographs yet.';return}
 root.replaceChildren();
 const grid=document.createElement('div');grid.className='photos';
 const filters=document.createElement('div');filters.className='filters';
 if(!person&&preview!=='yes')root.append(filters);
 root.append(grid);
 const names={'gallery':'گالری','gallery/albums/advent':'The Advent','gallery/albums/ayriliq':'آیریلیق','gallery/albums/gilgamesh':'گیلگمش','gallery/albums/torgheh-2026-oct':'طرقه · اکتبر ۲۰۲۶'};
 for(const id of ['arian','armin','arman'])names['gallery/'+id]=copy[id]['profile-hero'].fa[1];
 const photos=groups.flatMap(g=>g.photos.map((p,i)=>({...p,path:g.path,alt:(fa?names[g.path]||g.title:g.title)+' — '+(i+1)})));
 function show(path=''){
  viewer?.destroy();
  grid.replaceChildren();
  for(const btn of filters.children)btn.setAttribute('aria-pressed',String(btn.getAttribute('data-path')===path));
  let set=photos.filter(p=>!path||p.path===path);
  if(preview==='yes'){
   const pick=set.filter(p=>!p.path.startsWith('gallery/albums/')||groups.find(g=>g.path===p.path)?.photos.length>1);
   if(pick.length>=6)set=Array.from({length:6},(_,i)=>pick[Math.floor(i*pick.length/6)]);else set=set.slice(0,6)
  }
  for(const p of set){
   const a=document.createElement('a'),img=new Image();
   a.href=imageUrl(p.src,2400);a.target='_blank';a.rel='noopener';
   const k=Math.min(1,2400/p.w);
   a.dataset.pswpWidth=String(Math.round(p.w*k));a.dataset.pswpHeight=String(Math.round(p.h*k));
   img.alt=p.alt;img.loading='lazy';img.src=imageUrl(p.src,600);
   img.onerror=()=>{img.onerror=null;img.src=p.src};
   a.append(img);grid.append(a);
  }
  viewer=new PhotoSwipeLightbox({gallery:grid,children:'a',pswpModule:()=>import('photoswipe')});viewer.init()
 }
 for(const g of [{path:'',title:fa?'همه':'All'},...groups]){
  const btn=document.createElement('button');btn.dataset.path=g.path;
  btn.textContent=fa?names[g.path]||g.title:g.title;
  btn.onclick=()=>show(g.path);filters.append(btn)
 }
 show()
}
swup.hooks.before('content:replace',()=>viewer?.destroy());
swup.hooks.on('page:view',()=>{init()});
swup.hooks.on('page:view',()=>observeEntrances());
init();
observeEntrances();
