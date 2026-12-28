// 갤러리 원본: data/갤러리_Gallery.json. 원본 사진은 assets/gallery/에 그대로 보관합니다.
// 기존 Firebase 사진은 유지하며, 새 사진은 GitHub에서 관리합니다. 공개 DB에는 쓰지 않습니다.
import {readEntries,sortEntries} from './collections.js';
export async function loadGalleryEntries(){
 const local=fetch(new URL('./data/갤러리_Gallery.json',import.meta.url),{cache:'no-cache'})
  .then(r=>{if(!r.ok)throw Error('Gallery manifest unavailable');return r.json();})
  .then(data=>{if(data.version!==1||!Array.isArray(data.entries))throw Error('Invalid gallery manifest');
   return data.entries.filter(e=>typeof e.id==='string'&&typeof e.title==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(e.date)&&typeof e.caption==='string'&&/^assets\/gallery\/[a-z0-9-]+\/photo-\d+\.jpg$/.test(e.image));});
 let timer;
 try{
  const cloud=Promise.race([readEntries('gallery'),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Gallery cloud timeout')),5000);})]);
  const results=await Promise.allSettled([local,cloud]);
  if(results.every(r=>r.status==='rejected'))throw Error('Gallery unavailable');
  const photos=new Map();
  for(const result of results)if(result.status==='fulfilled')for(const photo of result.value)if(!photos.has(photo.id))photos.set(photo.id,photo);
  return [...photos.values()].sort(sortEntries);
 }finally{clearTimeout(timer);}
}
