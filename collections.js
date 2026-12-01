/**
 * 뉴스·갤러리 공통 스키마 / Collection schema
 * 공통: id(읽기 시 문서ID), title(문자열), date(YYYY-MM-DD), revision(정수).
 * 관리자 뉴스: body(문자열). 갤러리: image(허용 URL/이미지), caption(문자열).
 * 주의: 저장소 뉴스 JSON의 title/body={ko,en} 구조와 Firebase 관리자 뉴스 구조는 다릅니다.
 * 새 필드는 표시 코드·저장 검증·firestore.rules를 함께 확인한 뒤 추가해야 합니다.
 */
// News and gallery entries are stored individually so photos never inflate the homepage document.
export const collectionKinds = {news:'newsItems', gallery:'galleryItems'};
export function validGalleryImage(source) {
  if(typeof source!=='string'||source.length>240000)return false;
  if(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+={0,2}$/.test(source))return true;
  try {const url=new URL(source);return source.length<=2048&&url.protocol==='https:'&&!!url.hostname&&!url.username&&!url.password;}catch{return false;}
}
export function validEntry(kind, entry) {
  return Object.hasOwn(collectionKinds,kind)&&entry&&typeof entry.title==='string'&&entry.title.trim().length>0&&entry.title.length<=200
    &&typeof entry.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(entry.date)&&Number.isFinite(Date.parse(entry.date))
    &&Number.isInteger(entry.revision)&&entry.revision>=0
    &&(kind==='gallery'?validGalleryImage(entry.image)&&typeof entry.caption==='string'&&entry.caption.length<=2000:
      typeof entry.body==='string'&&entry.body.trim().length>0&&entry.body.length<=10000);
}
export function sortEntries(a,b){return b.date.localeCompare(a.date)||a.id.localeCompare(b.id);}
export async function readEntries(kind) {
  if(!Object.hasOwn(collectionKinds,kind))throw Error('잘못된 게시판입니다.');
  const [{contentRef},{collection,getDocs}]=await Promise.all([import('./firebase-client.js'),import('https://www.gstatic.com/firebasejs/12.19.0/firebase-firestore.js')]);
  return (await getDocs(collection(contentRef.firestore,collectionKinds[kind]))).docs
    .map(doc=>({...doc.data(),id:doc.id})).filter(entry=>validEntry(kind,entry)).sort(sortEntries);
}
